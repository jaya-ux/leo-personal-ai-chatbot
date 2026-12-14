# LEO – Personal AI Chatbot

LEO is a personal AI assistant web application built with **React + TypeScript + Vite + Tailwind CSS** on the frontend and **Python + FastAPI + Google GenAI SDK** on the backend.

## Features

- **Personalized Time-Aware Greeting**: Automatically updates between *Good Morning*, *Good Afternoon*, *Good Evening*, and *Good Night* in the user's local timezone (`Jyoti` by default, editable in Settings).
- **Google Gemini Integration**: Connects securely to the official `google-genai` Python SDK via a FastAPI backend (`POST /api/chat`, `GET /api/health`).
- **Conversation Context & History**: Multi-turn context sent to Gemini and persisted in browser `localStorage` across refreshes, grouped by *Today*, *Yesterday*, *Previous 7 Days*, and *Older*.
- **Search, Rename & Delete**: Search conversation titles and previous user messages (`Ctrl+K` / `Cmd+K`), rename conversations inline, or delete them.
- **Image Attachments & Reasoning Mode**: Upload supported images (`PNG`, `JPEG`, `WEBP`, `GIF` up to 5 MB) for Gemini image understanding, or toggle step-by-step **Reasoning** mode.
- **Library, Explore & Settings**: Save helpful responses to **Library**, pick starter prompts in **Explore**, and customize display name, app name, or light/dark theme in **Settings**.

---

## Project Structure

```text
.
├── backend/
│   ├── main.py               # FastAPI server & REST endpoints
│   ├── gemini_service.py     # Google GenAI SDK integration & error handling
│   ├── requirements.txt      # Python dependencies
│   ├── .env.example          # Environment variable template
│   └── .env                  # Local secrets (gitignored)
├── frontend/
│   ├── src/
│   │   ├── components/       # Sidebar, Greeting, GlowingOrb, MessageInput, etc.
│   │   ├── pages/            # ExploreView, LibraryView, HistoryView
│   │   ├── services/         # chatApi.ts
│   │   ├── hooks/            # useLocalStorage.ts
│   │   ├── types/            # chat.ts
│   │   └── utils/            # helpers.ts
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

---

## Getting a Gemini API Key

1. Visit **Google AI Studio**: https://aistudio.google.com/apikey
2. Sign in with your Google account and click **Create API Key**.
3. Copy your API key. Never paste or commit your API key into frontend code or GitHub.

---

## Backend Setup (Python + FastAPI)

1. Open a terminal in the `backend` folder:

   ```bash
   cd backend
   ```

2. Create and activate a virtual environment:

   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Configure `backend/.env` (copy from `.env.example` if needed) with your Gemini API key and a supported Gemini model (such as `gemini-3.5-flash`):

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash
   ```

5. Start the backend server:

   ```bash
   uvicorn main:app --reload
   ```

   The backend API will run at `http://127.0.0.1:8000` (`/api/health` and `/api/chat`).

---

## Frontend Setup (React + Vite)

1. Open a second terminal in the `frontend` folder:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Vite development server:

   ```bash
   npm run dev
   ```

4. Open the application in your browser at:

   `http://localhost:5173`

---

## Security Notes

- `GEMINI_API_KEY` is read **only** in Python (`backend/.env`).
- `.gitignore` excludes `backend/.env`, `venv/`, and `node_modules/`.
- Markdown responses are rendered safely via `react-markdown` without raw HTML injection.
