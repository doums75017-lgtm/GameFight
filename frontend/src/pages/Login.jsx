import React, { useState } from 'react';

const API = 'http://localhost:5000/api';

const Login = ({ onLogin }) => {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      if (mode === 'register') {
        setMode('login');
        setError('✅ Compte créé ! Connectez-vous.');
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        localStorage.setItem('username', data.username);
        onLogin(data.role);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-title">
          <span className="glitch">GAME</span>
          <span className="accent"> FIGHT</span>
          <span className="emoji"> 🥊</span>
        </div>
        <div className="login-tabs">
          <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Connexion</button>
          <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>Inscription</button>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
            className="login-input"
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            className="login-input"
          />
          {error && <div className={`login-error ${error.startsWith('✅') ? 'success' : ''}`}>{error}</div>}
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Chargement...' : mode === 'login' ? 'Se connecter' : "S'inscrire"}
          </button>
        </form>
        <div className="login-hint">
          <small>🔑 Admin: <b>admin</b> / <b>admin123</b> &nbsp;|&nbsp; 🎮 Joueur: <b>joueur</b> / <b>joueur123</b></small>
        </div>
      </div>
    </div>
  );
};

export default Login;