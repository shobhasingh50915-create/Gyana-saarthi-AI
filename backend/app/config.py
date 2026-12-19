import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "OStat Learn"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./ostat_learn.db")
    LLM_API_KEY: str = os.getenv("LLM_API_KEY", "")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-dev-key")

settings = Settings()
