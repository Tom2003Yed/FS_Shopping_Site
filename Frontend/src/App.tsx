import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import CartPage from './pages/CartPage';
import HistoryPage from './pages/HistoryPage';
import AdminPage from './pages/AdminPage';
import RegisterPage from './pages/RegisterPage';

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center gap-6 border-b border-slate-800 px-6 py-4">
        <Link to="/" className="font-semibold hover:text-cyan-400">Home</Link>
        <Link to="/cart" className="hover:text-cyan-400">Cart</Link>
        <Link to="/history" className="hover:text-cyan-400">Shopping History</Link>
        <Link to="/admin" className="hover:text-cyan-400">Admin</Link>
        <Link to="/login" className="ms-auto hover:text-cyan-400">Login</Link>
      </nav>

      <main className="p-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;