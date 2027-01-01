import { useEffect } from 'react';
import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import CartPage from './pages/CartPage';
import HistoryPage from './pages/HistoryPage';
import AdminPage from './pages/AdminPage';
import RegisterPage from './pages/RegisterPage';
import CategoryPage from './pages/CategoryPage';
import { useAuth } from './context/AuthContext';

function App() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isLoading, logout, sessionExpired } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    if (sessionExpired) {
      navigate('/login');
    }
  }, [sessionExpired, navigate]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-800">
      <nav className="flex flex-wrap items-center gap-6 border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
        <Link to="/" className="text-sm font-semibold text-slate-900 transition hover:text-slate-600">Home</Link>
        <Link to="/cart" className="text-sm font-medium text-slate-600 transition hover:text-slate-900">Cart</Link>
        <Link to="/history" className="text-sm font-medium text-slate-600 transition hover:text-slate-900">Shopping History</Link>
        {isAuthenticated && isAdmin && (
          <Link to="/admin" className="text-sm font-medium text-slate-600 transition hover:text-slate-900">Admin</Link>
        )}
        {isAuthenticated ? (
          <button
            type="button"
            onClick={handleLogout}
            className="ms-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Logout
          </button>
        ) : (
          <Link
            to="/login"
            className="ms-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Login
          </Link>
        )}
      </nav>

      <main className="p-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/milk" element={<CategoryPage category="milk" />} />
          <Route path="/meat" element={<CategoryPage category="meat" />} />
          <Route path="/vegetables" element={<CategoryPage category="vegetables" />} />
          <Route path="/fruits" element={<CategoryPage category="fruits" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/admin" element={
            isLoading ? null : isAuthenticated && isAdmin ? (
              <AdminPage />
            ) : (
              <Navigate to="/" replace />
            )
          } />
        </Routes>
      </main>
    </div>
  );
}

export default App;