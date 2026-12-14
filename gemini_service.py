import base64
import binascii
import os
from dataclasses import dataclass
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv
from google import genai
from google.genai import errors as genai_errors
from google.genai import types

# Load environment variables from backend/.env
ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

ALLOWED_IMAGE_MIME_TYPES = {
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/gif",
}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB

DEFAULT_SYSTEM_INSTRUCTION_TEMPLATE = """You are LEO, a helpful, friendly, intelligent personal AI assistant.

Your purpose is to help the user with everyday questions, learning, writing, coding, explanations, brainstorming, and problem-solving.

Your communication style should be:
- Friendly.
- Natural.
- Clear.
- Helpful.
- Professional but conversational.

Give accurate and useful answers.
Explain complicated concepts in simple language.
Use examples whenever helpful.
Remember the context of the current conversation.
Avoid unnecessary long answers.
Do not pretend to have capabilities that are not available.

The user's display name is {user_name}.

You are LEO, the user's personal AI assistant."""


class GeminiServiceError(Exception):
    """Structured error raised by GeminiService with an HTTP status code and friendly message."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


@dataclass
class HistoryMessage:
    role: str
    content: str


@dataclass
class ImageAttachment:
    mime_type: str
    data_base64: str
    file_name: Optional[str] = None


class GeminiService:
    """Encapsulates all Google Gemini API configuration and requests."""

    def __init__(self) -> None:
        self._refresh_env()

    def _refresh_env(self) -> None:
        load_dotenv(dotenv_path=ENV_PATH, override=True)
        self.api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
        self.model = (os.getenv("GEMINI_MODEL") or "gemini-3.5-flash").strip() or "gemini-3.5-flash"
        self.custom_system_instruction = (os.getenv("LEO_SYSTEM_INSTRUCTION") or "").strip()

    def is_configured(self) -> bool:
        self._refresh_env()
        return bool(self.api_key and self.api_key != "YOUR_API_KEY")

    def get_model_name(self) -> str:
        self._refresh_env()
        return self.model

    def build_system_instruction(self, user_name: str = "Jyoti", reasoning_mode: bool = False) -> str:
        safe_name = (user_name or "Jyoti").strip() or "Jyoti"
        if self.custom_system_instruction:
            base = self.custom_system_instruction.replace("{user_name}", safe_name)
        else:
            base = DEFAULT_SYSTEM_INSTRUCTION_TEMPLATE.format(user_name=safe_name)

        if reasoning_mode:
            base += (
                "\n\nReasoning mode is active: think carefully through the problem step by step, "
                "show clear logical steps when helpful, and verify your conclusion before answering."
            )
        return base

    def _decode_image_attachment(self, attachment: ImageAttachment) -> types.Part:
        mime = (attachment.mime_type or "").lower().strip()
        if mime == "image/jpg":
            mime = "image/jpeg"

        if mime not in ALLOWED_IMAGE_MIME_TYPES:
            raise GeminiServiceError(
                400,
                f"Unsupported attachment type '{attachment.mime_type}'. Supported formats: PNG, JPEG, WEBP, GIF.",
            )

        raw_b64 = attachment.data_base64.strip()
        if "," in raw_b64 and raw_b64.startswith("data:"):
            raw_b64 = raw_b64.split(",", 1)[1]

        try:
            image_bytes = base64.b64decode(raw_b64, validate=True)
        except (binascii.Error, ValueError) as exc:
            raise GeminiServiceError(400, "Invalid image attachment data.") from exc

        if not image_bytes:
            raise GeminiServiceError(400, "The attached image appears to be empty.")

        if len(image_bytes) > MAX_IMAGE_BYTES:
            raise GeminiServiceError(
                400,
                "Attached image is too large. Please upload an image smaller than 5 MB.",
            )

        return types.Part.from_bytes(data=image_bytes, mime_type=mime)

    def _build_contents(
        self,
        message: str,
        conversation_history: List[HistoryMessage],
        attachment: Optional[ImageAttachment] = None,
    ) -> List[types.Content]:
        contents: List[types.Content] = []

        for item in conversation_history:
            text = (item.content or "").strip()
            if not text:
                continue
            role = "model" if item.role in ("assistant", "model") else "user"
            contents.append(
                types.Content(
                    role=role,
                    parts=[types.Part.from_text(text=text)],
                )
            )

        user_parts: List[types.Part] = []
        if attachment is not None:
            user_parts.append(self._decode_image_attachment(attachment))

        clean_message = message.strip()
        if clean_message:
            user_parts.append(types.Part.from_text(text=clean_message))
        elif attachment is not None:
            user_parts.append(types.Part.from_text(text="Please analyze this image."))

        contents.append(types.Content(role="user", parts=user_parts))
        return contents

    def generate_reply(
        self,
        message: str,
        conversation_history: List[HistoryMessage],
        user_name: str = "Jyoti",
        reasoning_mode: bool = False,
        attachment: Optional[ImageAttachment] = None,
    ) -> tuple[str, str]:
        self._refresh_env()

        if not self.api_key or self.api_key == "YOUR_API_KEY":
            raise GeminiServiceError(
                503,
                "Gemini API key is not configured. Add your key to backend/.env (GEMINI_API_KEY=...) and restart or retry.",
            )

        if not message.strip() and attachment is None:
            raise GeminiServiceError(400, "Message cannot be empty.")

        contents = self._build_contents(message, conversation_history, attachment)
        system_instruction = self.build_system_instruction(
            user_name=user_name,
            reasoning_mode=reasoning_mode,
        )

        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.7,
        )

        try:
            client = genai.Client(api_key=self.api_key)
            response = client.models.generate_content(
                model=self.model,
                contents=contents,
                config=config,
            )
        except genai_errors.APIError as exc:
            raise self._map_api_error(exc) from exc
        except (ConnectionError, TimeoutError, OSError) as exc:
            raise GeminiServiceError(
                502,
                "Unable to reach the Gemini API due to a network error. Please check your internet connection and try again.",
            ) from exc
        except Exception as exc:
            error_text = str(exc).lower()
            if "api key" in error_text or "api_key" in error_text:
                raise GeminiServiceError(
                    401,
                    "Invalid Gemini API key. Please check GEMINI_API_KEY in backend/.env.",
                ) from exc
            if "connect" in error_text or "timeout" in error_text or "network" in error_text:
                raise GeminiServiceError(
                    502,
                    "Network connection failure while contacting Gemini API. Please try again.",
                ) from exc
            raise GeminiServiceError(
                500,
                f"Gemini request failed: {str(exc)}",
            ) from exc

        reply_text = (getattr(response, "text", None) or "").strip()
        if not reply_text:
            raise GeminiServiceError(
                502,
                "Gemini returned an empty response. Please try rephrasing your message.",
            )

        return reply_text, self.model

    def _map_api_error(self, exc: genai_errors.APIError) -> GeminiServiceError:
        code = getattr(exc, "code", None) or 500
        message = str(exc)
        lowered = message.lower()

        if code in (401, 403) or "api_key_invalid" in lowered or "api key not valid" in lowered or "permission_denied" in lowered:
            return GeminiServiceError(
                401,
                "Your Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in backend/.env.",
            )
        if code == 429 or "resource_exhausted" in lowered or "rate limit" in lowered or "quota" in lowered:
            return GeminiServiceError(
                429,
                "Gemini API rate limit or quota exceeded. Please wait a moment and try again.",
            )
        if code == 404 or "not_found" in lowered:
            return GeminiServiceError(
                400,
                f"Configured Gemini model '{self.model}' was not found or is not supported. Update GEMINI_MODEL in backend/.env.",
            )
        if code == 400:
            return GeminiServiceError(
                400,
                f"Invalid request sent to Gemini API: {message}",
            )
        return GeminiServiceError(
            502,
            f"Gemini API error ({code}): {message}",
        )
