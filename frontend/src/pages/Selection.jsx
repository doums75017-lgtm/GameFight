import React, { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api';

const Selection = ({ onSelect, onLogout }) => {
  const [characters, setCharacters] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch(`${API}/characters`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setCharacters(data.filter(c => c.isActive)); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="selection-page">
      <div className="selection-header">
        <h1>⚔️ Choisissez votre combattant</h1>
        <button className="btn btn-outline" onClick={onLogout}>Déconnexion</button>
      </div>

      {loading && <p className="loading-text">Chargement des personnages...</p>}
      {!loading && characters.length === 0 && <p className="empty">Aucun personnage disponible. Contactez l'admin.</p>}

      <div className="char-grid">
        {characters.map(c => (
          <div
            key={c._id}
            className={`char-card selectable ${selected?._id === c._id ? 'selected' : ''}`}
            onClick={() => setSelected(c)}
          >
            <div className="char-avatar big">{c.avatar}</div>
            <div className="char-name">{c.name}</div>
            <div className="char-stats">
              <span>❤️ {c.hp}</span>
              <span>⚔️ {c.attack}</span>
              <span>🛡️ {c.defense}</span>
              <span>💨 {c.speed}</span>
              <span>💧 {c.mana}</span>
            </div>
            <div className="char-skills">
              {c.skills.map((s, i) => (
                <span key={i} className={`skill-badge skill-${s.type}`}>{s.name}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="selection-cta">
          <button className="btn btn-primary btn-lg" onClick={() => onSelect(selected)}>
            ⚔️ Combattre avec {selected.name}!
          </button>
        </div>
      )}
    </div>
  );
};

export default Selection;