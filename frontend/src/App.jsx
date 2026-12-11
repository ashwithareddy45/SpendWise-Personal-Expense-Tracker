
import { useEffect, useMemo, useState } from 'react';
import api from './api';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('expense_token'));
  const [userName, setUserName] = useState(localStorage.getItem('expense_name') || '');
  const [authMode, setAuthMode] = useState('login');
  const [activePage, setActivePage] = useState('dashboard');

  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [categoryName, setCategoryName] = useState('');

  const [form, setForm] = useState({
    amount: '',
    category_id: '',
    date: new Date().toLocaleDateString('en-CA')
  });

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const total = useMemo(
    () => expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [expenses]
  );

  const formattedTotal = total.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  async function loadData() {
    try {
      const [categoryResponse, expenseResponse] = await Promise.all([
        api.get('/categories'),
        api.get('/expenses')
      ]);

      const fetchedCategories = categoryResponse.data || [];
      const fetchedExpenses = expenseResponse.data || [];

      setCategories(fetchedCategories);
      setExpenses(fetchedExpenses);

      setForm(current => ({
        ...current,
        category_id: fetchedCategories.some(
          category => String(category.id) === String(current.category_id)
        )
          ? String(current.category_id)
          : String(fetchedCategories[0]?.id || '')
      }));

      setError('');
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        return;
      }

      setError(
        err.response?.data?.detail || 'Could not load your data. Please try again.'
      );
    }
  }

  useEffect(() => {
    if (token) {
      loadData();
    }
  }, [token]);

  async function submitAuth(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      const endpoint =
        authMode === 'register' ? '/auth/register' : '/auth/login';

      const payload =
        authMode === 'register'
          ? {
              name: authForm.name.trim(),
              email: authForm.email.trim().toLowerCase(),
              password: authForm.password
            }
          : {
              email: authForm.email.trim().toLowerCase(),
              password: authForm.password
            };

      const response = await api.post(endpoint, payload);

      localStorage.setItem('expense_token', response.data.access_token);
      localStorage.setItem('expense_name', response.data.name || '');

      setToken(response.data.access_token);
      setUserName(response.data.name || '');
      setAuthForm({ name: '', email: '', password: '' });
      setActivePage('dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem('expense_token');
    localStorage.removeItem('expense_name');

    setToken(null);
    setUserName('');
    setCategories([]);
    setExpenses([]);
    setActivePage('dashboard');
    setError('');
    setNotice('');
  }

  async function addCategory(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    const name = categoryName.trim();

    if (!name) {
      setError('Please enter a category name.');
      return;
    }

    try {
      await api.post('/categories', { name });
      setCategoryName('');
      await loadData();
      setNotice('Category created successfully.');
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not create category.');
    }
  }

  async function addExpense(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!form.amount || Number(form.amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    if (!form.category_id) {
      setError('Please select a category.');
      return;
    }

    try {
      await api.post('/expenses', {
        amount: Number(form.amount),
        category_id: Number(form.category_id),
        date: form.date
      });

      setForm(current => ({
        ...current,
        amount: ''
      }));

      await loadData();
      setNotice('Expense added successfully.');
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not add expense.');
    }
  }

  async function deleteExpense(id) {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    setError('');
    setNotice('');

    try {
      await api.delete(`/expenses/${id}`);
      setExpenses(previous => previous.filter(item => item.id !== id));
      setNotice('Expense deleted successfully.');
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not delete expense.');
    }
  }

  function changePage(page) {
    setActivePage(page);
    setError('');
    setNotice('');
  }

  const navStyle = {
    width: '100%',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    font: 'inherit'
  };

  if (!token) {
    return (
      <div className="auth-page">
        <form className="auth-card" onSubmit={submitAuth}>
          <div className="brand-mark">₹</div>
          <p className="eyebrow">PERSONAL FINANCE</p>

          <h1>
            {authMode === 'login'
              ? 'Welcome back'
              : 'Create your account'}
          </h1>

          <p className="muted">
            Keep your everyday spending organised.
          </p>

          {error && <div className="alert error">{error}</div>}

          {authMode === 'register' && (
            <label>
              Full name
              <input
                required
                value={authForm.name}
                onChange={e =>
                  setAuthForm({ ...authForm, name: e.target.value })
                }
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              required
              type="email"
              value={authForm.email}
              onChange={e =>
                setAuthForm({ ...authForm, email: e.target.value })
              }
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              required
              minLength={8}
              type="password"
              value={authForm.password}
              onChange={e =>
                setAuthForm({ ...authForm, password: e.target.value })
              }
              placeholder="At least 8 characters"
            />
          </label>

          <button className="primary full" disabled={loading}>
            {loading
              ? 'Please wait...'
              : authMode === 'login'
                ? 'Log in'
                : 'Create account'}
          </button>

          <p className="switch-auth">
            {authMode === 'login'
              ? 'New here?'
              : 'Already have an account?'}

            <button
              type="button"
              className="link-button"
              onClick={() => {
                setAuthMode(
                  authMode === 'login' ? 'register' : 'login'
                );
                setError('');
              }}
            >
              {authMode === 'login'
                ? 'Create an account'
                : 'Log in'}
            </button>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark small">₹</span>
          <span>SpendWise</span>
        </div>

        <p className="side-label">WORKSPACE</p>

        <button
          type="button"
          style={navStyle}
          className={`nav-item ${activePage === 'dashboard' ? 'active' : ''}`}
          onClick={() => changePage('dashboard')}
        >
          ▦ <span>Dashboard</span>
        </button>

        <button
          type="button"
          style={navStyle}
          className={`nav-item ${activePage === 'expenses' ? 'active' : ''}`}
          onClick={() => changePage('expenses')}
        >
          ↗ <span>Expenses</span>
        </button>

        <button
          type="button"
          style={navStyle}
          className={`nav-item ${activePage === 'categories' ? 'active' : ''}`}
          onClick={() => changePage('categories')}
        >
          ▤ <span>Categories</span>
        </button>

        <div className="sidebar-bottom">
          <div className="avatar">
            {(userName || 'U').charAt(0).toUpperCase()}
          </div>

          <div className="user-info">
            <strong>{userName}</strong>
            <span>Personal account</span>
          </div>

          <button
            type="button"
            className="logout"
            onClick={logout}
            title="Log out"
          >
            ↪
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">
              {activePage === 'dashboard'
                ? 'OVERVIEW'
                : activePage === 'expenses'
                  ? 'TRANSACTIONS'
                  : 'PERSONALISE'}
            </p>

            <h1>
              {activePage === 'dashboard'
                ? 'Your dashboard'
                : activePage === 'expenses'
                  ? 'Your expenses'
                  : 'Your categories'}
            </h1>
          </div>

          <div className="today">
            {new Date().toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </div>
        </header>

        {error && <div className="alert error">{error}</div>}
        {notice && <div className="alert success">{notice}</div>}

        {activePage === 'dashboard' && (
          <>
            <section className="summary-grid">
              <div className="summary-card total-card">
                <div className="summary-top">
                  <span>Total spending</span>
                  <span className="summary-icon">₹</span>
                </div>
                <div className="total-value">₹{formattedTotal}</div>
                <p>Across all your recorded expenses</p>
              </div>

              <div className="mini-card">
                <span className="mini-icon purple">▤</span>
                <p>Total transactions</p>
                <strong>{expenses.length}</strong>
                <small>Recorded expenses</small>
              </div>

              <div className="mini-card">
                <span className="mini-icon green">▦</span>
                <p>Your categories</p>
                <strong>{categories.length}</strong>
                <small>Available categories</small>
              </div>
            </section>

            <section className="content-grid">
              <ExpenseForm
                form={form}
                setForm={setForm}
                categories={categories}
                onSubmit={addExpense}
              />

              <CategoryForm
                categoryName={categoryName}
                setCategoryName={setCategoryName}
                onSubmit={addCategory}
                categories={categories}
                compact
              />
            </section>

            <ExpenseHistory
              expenses={expenses}
              onDelete={deleteExpense}
            />
          </>
        )}

        {activePage === 'expenses' && (
          <>
            <section className="summary-grid">
              <div className="summary-card total-card">
                <div className="summary-top">
                  <span>Total spending</span>
                  <span className="summary-icon">₹</span>
                </div>
                <div className="total-value">₹{formattedTotal}</div>
                <p>Across all your recorded expenses</p>
              </div>

              <div className="mini-card">
                <span className="mini-icon purple">▤</span>
                <p>Total transactions</p>
                <strong>{expenses.length}</strong>
                <small>Recorded expenses</small>
              </div>
            </section>

            <section className="panel">
              <ExpenseForm
                form={form}
                setForm={setForm}
                categories={categories}
                onSubmit={addExpense}
              />
            </section>

            <ExpenseHistory
              expenses={expenses}
              onDelete={deleteExpense}
            />
          </>
        )}

        {activePage === 'categories' && (
          <>
            <section className="summary-grid">
              <div className="summary-card total-card">
                <div className="summary-top">
                  <span>Available categories</span>
                  <span className="summary-icon">▦</span>
                </div>
                <div className="total-value">{categories.length}</div>
                <p>Categories in your account</p>
              </div>
            </section>

            <CategoryForm
              categoryName={categoryName}
              setCategoryName={setCategoryName}
              onSubmit={addCategory}
            />

            <section className="panel history-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">YOUR CATEGORIES</p>
                  <h2>All categories</h2>
                </div>
                <span className="muted">
                  {categories.length} categories
                </span>
              </div>

              {categories.length === 0 ? (
                <div className="empty-state">
                  <strong>No categories yet</strong>
                  <p>Create your first category above.</p>
                </div>
              ) : (
                <div className="category-chips">
                  {categories.map(category => (
                    <span className="chip" key={category.id}>
                      {category.name}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <footer>SpendWise · Personal Expense Tracker</footer>
      </main>
    </div>
  );
}

function ExpenseForm({ form, setForm, categories, onSubmit }) {
  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">TRANSACTION</p>
          <h2>Add an expense</h2>
        </div>
        <span className="panel-symbol">＋</span>
      </div>

      <form className="stack-form" onSubmit={onSubmit}>
        <label>
          Amount (₹)
          <input
            type="number"
            min="0.01"
            step="0.01"
            required
            placeholder="e.g. 450"
            value={form.amount}
            onChange={e =>
              setForm({ ...form, amount: e.target.value })
            }
          />
        </label>

        <label>
          Category
          <select
            required
            value={form.category_id}
            onChange={e =>
              setForm({ ...form, category_id: e.target.value })
            }
          >
            <option value="">Select a category</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input
            type="date"
            required
            value={form.date}
            onChange={e =>
              setForm({ ...form, date: e.target.value })
            }
          />
        </label>

        <button className="primary" type="submit">
          Add expense
        </button>
      </form>
    </div>
  );
}

function CategoryForm({
  categoryName,
  setCategoryName,
  onSubmit,
  categories,
  compact = false
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">PERSONALISE</p>
          <h2>{compact ? 'Your categories' : 'Create a category'}</h2>
        </div>
        <span className="panel-symbol">◇</span>
      </div>

      <form className="category-form" onSubmit={onSubmit}>
        <input
          required
          maxLength={80}
          placeholder={compact ? 'e.g. Healthcare' : 'Enter category name'}
          value={categoryName}
          onChange={e => setCategoryName(e.target.value)}
        />
        <button className="primary" type="submit">
          {compact ? 'Add' : 'Add category'}
        </button>
      </form>

      {compact && (
        <>
          <div className="category-chips">
            {categories.map(category => (
              <span className="chip" key={category.id}>
                {category.name}
              </span>
            ))}
          </div>
          <p className="helper">
            Create categories that match the way you spend.
          </p>
        </>
      )}
    </section>
  );
}

function ExpenseHistory({ expenses, onDelete }) {
  return (
    <section className="panel history-panel">
      <div className="panel-heading history-heading">
        <div>
          <p className="eyebrow">YOUR ACTIVITY</p>
          <h2>Recent expenses</h2>
        </div>
        <span className="muted">{expenses.length} records</span>
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state">
          <div>↗</div>
          <strong>No expenses yet</strong>
          <p>Add your first expense to see it here.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>DESCRIPTION</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th className="align-right">AMOUNT</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {expenses.map(item => (
                <tr key={item.id}>
                  <td><strong>Expense</strong></td>
                  <td>
                    <span className="table-chip">
                      {item.category_name || item.category?.name || 'Uncategorised'}
                    </span>
                  </td>
                  <td>
                    {new Date(`${item.date}T00:00:00`).toLocaleDateString('en-IN')}
                  </td>
                  <td className="align-right amount">
                    ₹{Number(item.amount).toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => onDelete(item.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default App;
