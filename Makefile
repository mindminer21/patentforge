.PHONY: backend frontend seed dev install

backend:
	cd backend && uv run uvicorn app.main:app --reload --port 8000

frontend:
	cd frontend && npm run dev

seed:
	cd backend && uv run python -m app.seed

test:
	cd backend && uv run pytest tests/ -v

dev:
	@echo "Starting backend on :8000 and frontend on :3000"
	@(cd backend && uv run uvicorn app.main:app --reload --port 8000 &) && cd frontend && npm run dev

install:
	cd backend && uv sync
	cd frontend && npm install

build:
	cd frontend && npm run build
