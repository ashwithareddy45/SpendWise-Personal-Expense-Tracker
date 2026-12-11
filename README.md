# SpendWise – Personal Expense Tracker

A full-stack personal expense management application built to help users track, organize, and manage their daily expenses.

SpendWise provides a simple dashboard where users can register, log in, create expense categories, record transactions, and monitor their spending.

## Features

- **User Authentication:** Register and log in securely using JWT authentication.
- **Personal Dashboard:** View total spending, transaction count, and available categories.
- **Expense Management:** Add and delete expenses with amount, category, and date.
- **Category Management:** Create and manage personalized expense categories.
- **Expense History:** View recorded transactions with category, date, and amount.
- **Database Integration:** Store user accounts, categories, and expenses in PostgreSQL.
- **Responsive Interface:** Clean and user-friendly React interface.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Security | Argon2 |
| API Communication | Axios |
| Development Tools | VS Code, Git, GitHub |

## Project Structure

```text
Personal-Expense-Tracker/
│
├── backend/
│   ├── routers/
│   │   ├── auth_routes.py
│   │   ├── category_routes.py
│   │   └── expense_routes.py
│   ├── auth.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Python 3.12 (or another compatible Python 3 version)
- Node.js (LTS)
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ashwithareddy45/SpendWise-Personal-Expense-Tracker.git
cd SpendWise-Personal-Expense-Tracker
```

### 2. Set Up the PostgreSQL Database

Open pgAdmin or PostgreSQL SQL Shell and execute:

```sql
CREATE DATABASE expense_tracker;
```

### 3. Set Up the Backend

Open a terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Open `backend/.env` and configure your PostgreSQL database connection and a secure secret key.

Start the backend:

```powershell
uvicorn main:app --reload
```

Backend API:

`http://localhost:8000`

Interactive API documentation:

`http://localhost:8000/docs`

### 4. Set Up the Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the application:

`http://localhost:5173`

## How to Use SpendWise

1. Open the application in your browser.
2. Register a new account.
3. Log in using your credentials.
4. View your dashboard and spending summary.
5. Create expense categories.
6. Add expenses with their amount, category, and date.
7. View your expense history.
8. Delete an expense when required.

## Database Design

The application uses PostgreSQL with the following main tables:

- **Users:** Stores user account information.
- **Categories:** Stores expense categories associated with users.
- **Expenses:** Stores expense records associated with users and categories.

## Security

- Passwords are securely hashed.
- JWT authentication protects private API routes.
- User-specific data is scoped to the authenticated account.
- Database credentials and secret keys are stored in environment variables.
- Environment files are excluded from Git using `.gitignore`.

**Important:** Never upload your actual `.env` file or private credentials to GitHub.

## Future Enhancements

Potential improvements include:

- Expense editing
- Monthly expense reports
- Date and category filters
- CSV export
- Monthly budget tracking
- Data visualization and spending charts
- Cloud deployment

## Author

**Ashwitha Reddy**

B.Tech – Information Technology

GitHub: [ashwithareddy45](https://github.com/ashwithareddy45)

Project Repository: [SpendWise – Personal Expense Tracker](https://github.com/ashwithareddy45/SpendWise-Personal-Expense-Tracker)

---

*SpendWise – Making personal expense tracking simple and organized.*
## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.jpeg)

### Login Page
![Login](screenshots/login.jpeg)

### Expenses Page
![Expenses](screenshots/expenses.jpeg)

### Categories Page
![Categories](screenshots/categories.jpeg)