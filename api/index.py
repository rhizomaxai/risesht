"""Vercel 서버리스 진입점: /api/* 요청을 FastAPI 앱(backend/main.py)으로 넘긴다."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.main import app  # noqa: E402,F401
