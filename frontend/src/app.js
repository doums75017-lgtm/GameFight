import React, { useState } from 'react';
import './App.css';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import Selection from './pages/Selection';
import Arena from './pages/Arena';

function App() {
  const [role, setRole] = useState(localStorage.getItem('role') || null);
  const [page, setPage] = useState(role ? (role === 'ADMIN' ? 'admin' : 'selection') : 'login');
  const [selectedChar, setSelectedChar] = useState(null);

  const handleLogin = (userRole) => {
    setRole(userRole);
    setPage(userRole === 'ADMIN' ? 'admin' : 'selection');
  };

  const handleLogout = () => {
    localStorage.clear();
    setRole(null);
    setPage('login');
    setSelectedChar(null);
  };

  const handleSelect = (char) => {
    setSelectedChar(char);
    setPage('arena');
  };

  if (page === 'login') return <Login onLogin={handleLogin} />;
  if (page === 'admin') return <AdminDashboard onLogout={handleLogout} />;
  if (page === 'selection') return <Selection onSelect={handleSelect} onLogout={handleLogout} />;
  if (page === 'arena') return <Arena character={selectedChar} onBack={() => setPage('selection')} />;
  return null;
}

export default App;