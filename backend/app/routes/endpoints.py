from fastapi import APIRouter, UploadFile, File, HTTPException
from app.schemas.models import VideoRequest, DocRequest, ChatRequest
from app.services import extractor, db
from app.utils import gemini
import uuid

router = APIRouter()


@router.post("/process-video")
async def process_video(req: VideoRequest):
    try:
        print(f"\n--- 1. STARTING VIDEO PROCESSING FOR: {req.url} ---")
        text, doc_id = extractor.get_yt_transcript(req.url)
        
        print(f"--- 2. TRANSCRIPT EXTRACTED! Length: {len(text)} characters. DOC_ID: {doc_id} ---")
        chunks = extractor.chunk_text(text)
        
        print(f"--- 3. CHUNKING COMPLETE! {len(chunks)} chunks created. Sending to Supabase & Gemini... ---")
        db.store_chunks(doc_id, chunks)
        
        print("--- 4. SUCCESS! Saved to database. ---")
        return {"status": "success", "doc_id": doc_id, "message": f"Processed {len(chunks)} chunks."}
        
    except Exception as e:
        print(f"\n!!! 🚨 FATAL ERROR IN PROCESS_VIDEO 🚨 !!!")
        print(f"Error Details: {str(e)}")
        import traceback
        traceback.print_exc() 
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/process-pdf")
async def process_pdf(file: UploadFile = File(...)):
    try:
        content = await file.read()
        text = extractor.get_pdf_text(content)
        chunks = extractor.chunk_text(text)
        doc_id = str(uuid.uuid4()) 
        db.store_chunks(doc_id, chunks)
        return {"status": "success", "doc_id": doc_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-flashcards")
async def generate_flashcards(req: DocRequest):
    text = db.get_full_text(req.doc_id)
    prompt = f"""
    Create 10 flashcards from this content.
    Return ONLY a JSON array with this exact structure, no markdown formatting:
    [{{"question": "...", "answer": "..."}}]
    
    Content: {text}
    """
    return gemini.generate_json(prompt)

@router.post("/generate-quiz")
async def generate_quiz(req: DocRequest):
    text = db.get_full_text(req.doc_id)
    prompt = f"""
    Create 5 Multiple Choice Questions with 4 options and the correct answer based on the content.
    Return ONLY a JSON array with this exact structure, no markdown formatting:
    [{{"question": "...", "options": ["A", "B", "C", "D"], "answer": "..."}}]
    
    Content: {text}
    """
    return gemini.generate_json(prompt)

@router.post("/chat")
async def chat(req: ChatRequest):
    context = db.get_rag_context(req.doc_id, req.message)
    prompt = f"""
    Answer the user's question using ONLY this context:
    {context}
    
    Question: {req.message}
    """
    answer = gemini.generate_text(prompt)
    return {"answer": answer}