import google.generativeai as genai
import os
import json
import re

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def get_embedding(text: str) -> list:
    try:
        result = genai.embed_content(
            model="models/gemini-embedding-001",
            content=text,
            task_type="retrieval_document",
            output_dimensionality=768  
        )
        return result['embedding']
    except Exception as e:
        print(f"Embedding error: {e}")
        return []

def generate_json(prompt: str):
    model = genai.GenerativeModel('gemini-2.5-flash', generation_config={"response_mime_type": "application/json"})
    response = model.generate_content(prompt)
    
    text = response.text.strip()
    
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        print(f"⚠️ AI JSON Typo Detected: {e}")
        
        fixed_text = re.sub(r'\}\s*\{', '}, {', text)
        
        try:
            return json.loads(fixed_text)
        except:
            print("🚨 Could not auto-fix the AI's JSON. Returning empty array to prevent crash.")
            return []

def generate_text(prompt: str):
    model = genai.GenerativeModel('gemini-2.5-flash')
    response = model.generate_content(prompt)
    return response.text