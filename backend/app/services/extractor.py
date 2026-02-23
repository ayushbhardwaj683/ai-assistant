import re
from youtube_transcript_api import YouTubeTranscriptApi
from PyPDF2 import PdfReader
import io

def get_yt_transcript(url: str):

    match = re.search(r"(?:v=|\/)([0-9A-Za-z_-]{11})", url)
    if not match:
        raise ValueError("Could not extract a valid YouTube Video ID from the URL.")
    
    video_id = match.group(1)

    api = YouTubeTranscriptApi()
    transcript = api.fetch(video_id)

    text_parts = []
    for t in transcript:
        if hasattr(t, 'text'):
            text_parts.append(t.text)      
        elif isinstance(t, dict) and 'text' in t:
            text_parts.append(t['text'])   
        else:
            text_parts.append(str(t))  
            
    text = " ".join(text_parts)
    return text, video_id

def get_pdf_text(file_bytes: bytes):
    reader = PdfReader(io.BytesIO(file_bytes))
    return " ".join([page.extract_text() for page in reader.pages if page.extract_text()])

def chunk_text(text: str, size=1000):

    return [text[i:i+size] for i in range(0, len(text), size)]