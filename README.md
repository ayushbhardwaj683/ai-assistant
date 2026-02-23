
# 🧠 AI Learning

A full-stack AI-powered study assistant that transforms YouTube videos and PDF documents into interactive learning experiences. Users can upload educational content and instantly generate flashcards, quizzes, and chat with the material using a Retrieval-Augmented Generation (RAG) pipeline.

## 🚀 Features
* **User Authentication:** Secure registration and login using bcrypt password hashing.
* **Multimodal Input:** * Paste any YouTube URL to instantly extract and process the video transcript.
  * Upload PDF documents for automated text extraction.
* **Vector Search (RAG):** Content is chunked, embedded using Google's Gemini Embedding model, and stored in Supabase (pgvector) for blazing-fast semantic search.
* **AI Chat Tutor:** Chat contextually with the specific document or video you uploaded.
* **Automated Flashcards:** Generate interactive Q&A flashcards from the material.
* **Automated Quizzes:** Generate multiple-choice quizzes with hide/reveal answers.
* **Resource Management:** Save, revisit, and delete past study materials.

---

## 🏗️ System Architecture



**Frontend:** Next.js (App Router), React, Tailwind CSS, Lucide Icons
**Backend:** FastAPI, Python
**AI / LLM:** Google Gemini API (`gemini-2.5-flash` & `gemini-embedding-001`)
**Database:** Supabase (PostgreSQL + `pgvector`)
**Extractors:** `youtube-transcript-api`, `PyPDF2`

---

## 🛠️ Setup Instructions

### 1. Database Setup (Supabase)
1. Create a new project on [Supabase](https://supabase.com/).
2. Go to the **SQL Editor** and run the following setup script to create your tables and functions:

```sql
-- Enable vector extension
create extension if not exists vector;

-- Create Documents table
create table documents (
  id bigserial primary key,
  doc_id text, 
  content text,
  embedding vector(768) 
);

-- Create RAG Search Function
create or replace function match_documents (
  query_embedding vector(768),
  match_threshold float,
  match_count int,
  p_doc_id text
)
returns table (id bigint, content text, similarity float)
language plpgsql as $$
begin
  return query
  select documents.id, documents.content, 1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where documents.doc_id = p_doc_id 
  and 1 - (documents.embedding <=> query_embedding) > match_threshold
  order by similarity desc limit match_count;
end;
$$;

-- Create Users table for Auth
create table if not exists users (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text unique not null,
  password text not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Disable RLS for MVP local development
alter table users disable row level security;

```

### 2. Backend Setup

Navigate to the `backend` directory:

```bash
cd backend

```

Create a virtual environment and activate it:

```bash
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

```

Install dependencies:

```bash
python -m pip install fastapi uvicorn google-generativeai supabase python-multipart youtube-transcript-api PyPDF2 pydantic python-dotenv bcrypt

```

Create a `.env` file in the `backend` root directory:

```env
GEMINI_API_KEY="your_gemini_api_key"
SUPABASE_URL="your_supabase_project_url"
SUPABASE_KEY="your_supabase_anon_key"

```

Start the backend server:

```bash
python -m uvicorn app.main:app --reload

```

*The backend will run on `http://127.0.0.1:8000*`

### 3. Frontend Setup

Open a new terminal and navigate to the `frontend` directory:

```bash
cd frontend

```

Install dependencies:

```bash
npm install
npm install sonner lucide-react

```

Start the frontend server:

```bash
npm run dev

```

*The frontend will run on `http://localhost:3000*`

---

## 🔌 API Endpoints

### Authentication

* `POST /auth/register` - Registers a new user (hashes password).
* `POST /auth/login` - Authenticates user and returns session data.

### Document Processing

* `POST /process-video` - Expects `{ "url": "..." }`. Extracts transcript, chunks, embeds, and stores in DB.
* `POST /process-pdf` - Expects a form-data file upload. Extracts PDF text, chunks, embeds, and stores in DB.

### AI Generation

* `POST /chat` - Expects `{ "message": "...", "doc_id": "..." }`. Performs vector search and returns an AI response based on the context.
* `POST /generate-flashcards` - Expects `{ "doc_id": "..." }`. Returns an array of Q&A JSON objects.
* `POST /generate-quiz` - Expects `{ "doc_id": "..." }`. Returns an array of Multiple Choice JSON objects.

---

## 🎮 Demo Instructions

1. Open `http://localhost:3000` in your browser.
2. Click **Register here** to create a new account, then log in.
3. On the dashboard, either paste a YouTube video URL (e.g., an educational TED Talk) or upload a PDF document.
4. Click **Process**. Wait for the AI to extract and embed the knowledge.
5. You will be automatically redirected to the **AI Chat**. Ask questions like, *"Summarize this document in 3 bullet points."*
6. Navigate to the **Flashcards** or **Quiz** tabs and click the Generate buttons to test your knowledge!
