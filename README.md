# Personal Expense Tracker

A full-stack expense tracker built with React (Vite), FastAPI and PostgreSQL.

## Features
- User registration and login with hashed passwords and JWT authentication.
- Each user can access only their own categories and expenses.
- Create personal expense categories.
- Add expenses with amount, category and date.
- View expenses newest first and see total spending.
- Delete expenses.
- Responsive dashboard UI.

## Requirements
- Node.js (LTS)
- Python 3.10+
- PostgreSQL 14+
- VS Code (recommended)

## 1. Create the PostgreSQL database
Open pgAdmin or the PostgreSQL SQL Shell and run:

```sql
CREATE DATABASE expense_tracker;
```

## 2. Configure and start the backend (Windows PowerShell)
Open a terminal in the project root:

```powershell
cd backend
python -m venv venv
.env\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and replace `YOUR_POSTGRES_PASSWORD` with the password you set for PostgreSQL. Also replace `SECRET_KEY` with a long random value.

If PowerShell blocks virtual-environment activation, run this once in that terminal:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.env\Scripts\Activate.ps1
```

Start the API:
```powershell
uvicorn main:app --reload
```

API health check: http://localhost:8000/
Interactive API docs: http://localhost:8000/docs

## 3. Start the frontend
Open a second VS Code terminal at the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173/

## 4. Try the application
1. Create an account with your name, email and a password of at least 8 characters.
2. Log in.
3. Add a custom category if needed.
4. Add expenses and verify the total and history.
5. Delete an expense and verify the total changes.

## Database tables
- `users`: user accounts and password hashes.
- `categories`: categories owned by a user.
- `expenses`: expenses linked to both the owning user and a category.

Tables are created automatically by the backend on first start.

## Security and configuration notes
- Never commit your `.env` file or real credentials.
- `.env.example` is a template only.
- Passwords are hashed using Argon2.
- API routes for categories and expenses require a valid JWT.
- Queries are scoped to the authenticated user.

## Assumptions
- Currency is displayed as Indian Rupees (₹).
- The application uses one currency per installation.
- Expenses are listed by date, newest first; same-day entries show newest first.
- The initial categories are created for each new user and can be supplemented with custom categories.
- Optional bonus features such as editing, filtering, CSV export, budgets and deployment are not included in this core version.
