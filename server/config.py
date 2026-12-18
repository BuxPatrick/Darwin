from pathlib import Path
from dotenv import load_dotenv
import os
load_dotenv(Path(__file__).resolve().parents[1] / '.env.local')

def settings():
    return {
        'GEMINI_API_KEY': os.getenv('GEMINI_API_KEY', ''),
        'GEMINI_MODEL': os.getenv('GEMINI_MODEL', 'gemini-3.5-flash-lite'),
        'FIREBASE_PROJECT_ID': os.getenv('FIREBASE_PROJECT_ID', ''),
        'DATABASE_URL': os.getenv('DATABASE_URL', ''),
        'USER_DAILY_LIMIT': int(os.getenv('USER_DAILY_LIMIT', '20')),
        'GLOBAL_DAILY_LIMIT': int(os.getenv('GLOBAL_DAILY_LIMIT', '100')),
        'USER_MINUTE_LIMIT': int(os.getenv('USER_MINUTE_LIMIT', '5')),
        'MAX_CONTENT_LENGTH': 24000,
    }
