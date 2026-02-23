import bcrypt
from supabase import create_client
import os

supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_KEY")
)

def hash_password(password: str):
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str):
    return bcrypt.checkpw(password.encode(), hashed.encode())

def register_user(name, email, password):
    hashed = hash_password(password)

    res = supabase.table("users").insert({
        "name": name,
        "email": email,
        "password": hashed
    }).execute()

    return res.data 

def login_user(email, password):
    res = supabase.table("users").select("*").eq("email", email).execute()

    if not res.data:
        return None

    user = res.data[0]

    if not verify_password(password, user["password"]):
        return None

    return user