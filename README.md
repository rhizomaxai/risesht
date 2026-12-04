# 삼일 데이터 놀이터

삼일공업고등학교 학생들의 데이터 분석 작품을 모아 보여주는 페이지입니다.

- 프론트엔드: React + Vite (`src/`)
- 백엔드: FastAPI (`backend/main.py`, Vercel에서는 `api/index.py`가 진입점)
- DB: Supabase(Postgres). `DATABASE_URL`이 없으면 로컬 SQLite 사용
- 작품 추가·삭제는 관리자 비밀번호(`ADMIN_PASSWORD`)가 있어야 가능

## Vercel 환경변수

| 이름 | 값 |
| --- | --- |
| `DATABASE_URL` | Supabase → **Connect** → **Transaction pooler**(포트 6543) 연결 문자열. `[YOUR-PASSWORD]` 부분을 DB 비밀번호로 바꿔 넣기 |
| `ADMIN_PASSWORD` | 작품 추가·삭제에 쓸 관리자 비밀번호 (길고 추측하기 어렵게) |

`projects` 표는 첫 요청 때 자동으로 만들어지고 예시 작품 6개가 들어갑니다.
환경변수를 바꾼 뒤에는 Vercel에서 **Redeploy** 해야 적용됩니다.

## 로컬 실행

```powershell
npm install
python -m pip install -r requirements.txt

# 터미널 1 — 백엔드 (DATABASE_URL을 빼면 data/app.db SQLite 사용)
$env:DB_PATH="$PWD\data\app.db"; $env:ADMIN_PASSWORD="로컬용비밀번호"; python -m uvicorn backend.main:app --port 8000

# 터미널 2 — 프론트엔드
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다.
