from supabase import create_client, Client
import os
from app.utils.gemini import get_embedding

supabase: Client = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))

def store_chunks(doc_id: str, chunks: list):
    for chunk in chunks[:50]:
        emb = get_embedding(chunk)
        if emb:
            supabase.table("documents").insert({
                "doc_id": doc_id,
                "content": chunk,
                "embedding": emb
            }).execute()

def get_rag_context(doc_id: str, query: str):
    query_emb = get_embedding(query)
    res = supabase.rpc('match_documents', {
        'query_embedding': query_emb,
        'match_threshold': 0.3, 
        'match_count': 4,
        'p_doc_id': doc_id
    }).execute()
    return "\n".join([m['content'] for m in res.data])

def get_full_text(doc_id: str):
    res = supabase.table("documents").select("content").eq("doc_id", doc_id).limit(15).execute()
    return " ".join([r['content'] for r in res.data])