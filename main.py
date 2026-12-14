from typing import List, Literal, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from gemini_service import (
    GeminiService,
    GeminiServiceError,
    HistoryMessage,
    ImageAttachment,
)

app = FastAPI(
    title="LEO Personal AI Assistant API",
    version="1.0.0",
    description="FastAPI backend connecting LEO web UI to Google Gemini API.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

gemini_service = GeminiService()


class HistoryItemModel(BaseModel):
    role: Literal["user", "assistant", "model"]
    content: str = Field(..., max_length=50000)


class AttachmentModel(BaseModel):
    mime_type: str
    data_base64: str
    file_name: Optional[str] = None


class ChatRequest(BaseModel):
    message: str = Field(default="", max_length=32000)
    conversation_history: List[HistoryItemModel] = Field(default_factory=list)
    user_name: str = Field(default="Jyoti", max_length=60)
    reasoning_mode: bool = Field(default=False)
    attachment: Optional[AttachmentModel] = None


class ChatResponse(BaseModel):
    response: str
    model: str


class HealthResponse(BaseModel):
    status: str
    gemini_configured: bool
    model: str


@app.get("/api/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    """Return backend health and Gemini API configuration status."""
    return HealthResponse(
        status="ok",
        gemini_configured=gemini_service.is_configured(),
        model=gemini_service.get_model_name(),
    )


@app.post("/api/chat", response_model=ChatResponse)
def chat_endpoint(payload: ChatRequest) -> ChatResponse:
    """Send user message and conversation history to Google Gemini and return the response."""
    if not payload.message.strip() and payload.attachment is None:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    history = [
        HistoryMessage(role=item.role, content=item.content)
        for item in payload.conversation_history
    ]

    attachment = None
    if payload.attachment is not None:
        attachment = ImageAttachment(
            mime_type=payload.attachment.mime_type,
            data_base64=payload.attachment.data_base64,
            file_name=payload.attachment.file_name,
        )

    try:
        reply_text, active_model = gemini_service.generate_reply(
            message=payload.message,
            conversation_history=history,
            user_name=payload.user_name,
            reasoning_mode=payload.reasoning_mode,
            attachment=attachment,
        )
        return ChatResponse(response=reply_text, model=active_model)
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
