from pydantic import BaseModel

class VideoRequest(BaseModel):
    url: str

class DocRequest(BaseModel):
    doc_id: str

class ChatRequest(BaseModel):
    message: str
    doc_id: str
    