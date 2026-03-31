import React, { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api';

const DEFAULT_SKILLS = [
  { name: 'Attaque simple', type: 'attack', power: 15, manaCost: 10, description: 'Frappe basique' },
  { name: 'Attaque spéciale', type: 'special', power: 30, manaCost: 25, description: 'Coup dévastateur' },
  { name: 'Soin', type: 'heal', power: 20, manaCost: 20, description: 'Récupère des PV' },
  { name: 'Défense', type: 'defense', power: 10, manaCost: 15, description: 'Réduit les dégâts' },
];

const emptyChar = () => ({
  name: '', avatar: '⚔️',
  hp: 100, attack: 20, defense: 10, speed: 15, mana: 100,
  skills: DEFAULT_SKILLS.map(s => ({ ...s })),
});

const AdminDashboard = ({ onLogout }) => {
  const [characters, setCharacters] = useState([]);
  const [form, setForm] = useState(emptyChar());
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tab, setTab] = useState('list');

  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchChars = async () => {
    const res = await fetch(`${API}/characters`, { headers });
    const data = await res.json();
    setCharacters(data);
  };

  useEffect(() => { fetchChars(); }, []);

  const handleFormChange = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const handleSkillChange = (idx, field, value) => {
    const skills = form.skills.map((s, i) => i === idx ? { ...s, [field]: field === 'name' || field === 'type' || field === 'description' ? value : Number(value) } : s);
    setForm(f => ({ ...f, skills }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const url = editing ? `${API}/characters/${editing}` : `${API}/characters`;
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message);
      setSuccess(editing ? '✅ Personnage modifié!' : '✅ Personnage créé!');
      setForm(emptyChar()); setEditing(null); setTab('list');
      fetchChars();
    } catch (err) { setError(err.message); }
  };

  const handleEdit = (char) => {
    setForm({ ...char });
    setEditing(char._id);
    setTab('form');
  };

  const handleToggle = async (id) => {
    await fetch(`${API}/characters/${id}/toggle`, { method: 'PATCH', headers });
    fetchChars();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce personnage?')) return;
    await fetch(`${API}/characters/${id}`, { method: 'DELETE', headers });
    fetchChars();
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>⚙️ Admin Dashboard</h1>
        <div>
          <button className="btn btn-outline" onClick={() => { setForm(emptyChar()); setEditing(null); setTab('form'); }}>+ Nouveau</button>
          <button className="btn btn-danger" onClick={onLogout} style={{ marginLeft: 8 }}>Déconnexion</button>
        </div>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'list' ? 'tab active' : 'tab'} onClick={() => setTab('list')}>Liste</button>
        <button className={tab === 'form' ? 'tab active' : 'tab'} onClick={() => setTab('form')}>
          {editing ? 'Modifier' : 'Créer'}
        </button>
      </div>

      {tab === 'list' && (
        <div className="char-grid">
          {characters.length === 0 && <p className="empty">Aucun personnage. Créez-en un !</p>}
          {characters.map(c => (
            <div key={c._id} className={`char-card ${!c.isActive ? 'inactive' : ''}`}>
              <div className="char-avatar">{c.avatar}</div>
              <div className="char-name">{c.name}</div>
              <div className="char-stats">
                <span>❤️ {c.hp}</span><span>⚔️ {c.attack}</span>
                <span>🛡️ {c.defense}</span><span>💨 {c.speed}</span>
              </div>
              <div className="char-status">{c.isActive ? '🟢 Actif' : '🔴 Inactif'}</div>
              <div className="char-actions">
                <button className="btn btn-sm" onClick={() => handleEdit(c)}>Modifier</button>
                <button className="btn btn-sm btn-outline" onClick={() => handleToggle(c._id)}>
                  {c.isActive ? 'Désactiver' : 'Activer'}
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c._id)}>Supprimer</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'form' && (
        <form className="char-form" onSubmit={handleSubmit}>
          <h2>{editing ? 'Modifier le personnage' : 'Nouveau personnage'}</h2>
          {error && <div className="error-msg">{error}</div>}
          {success && <div className="success-msg">{success}</div>}

          <div className="form-row">
            <label>Avatar (emoji)</label>
            <input value={form.avatar} onChange={e => handleFormChange('avatar', e.target.value)} maxLength={2} className="form-input small" />
            <label>Nom</label>
            <input value={form.name} onChange={e => handleFormChange('name', e.target.value)} required className="form-input" placeholder="Nom du personnage" />
          </div>

          <h3>📊 Caractéristiques</h3>
          <div className="form-row stats-row">
            {['hp', 'attack', 'defense', 'speed', 'mana'].map(stat => (
              <label key={stat} className="stat-label">
                {stat.toUpperCase()}
                <input type="number" value={form[stat]} min={1} max={999}
                  onChange={e => handleFormChange(stat, Number(e.target.value))} className="form-input stat-input" />
              </label>
            ))}
          </div>

          <h3>🎯 Compétences (4 requises)</h3>
          {form.skills.map((skill, i) => (
            <div key={i} className="skill-form-row">
              <span className="skill-num">#{i + 1}</span>
              <input placeholder="Nom" value={skill.name} onChange={e => handleSkillChange(i, 'name', e.target.value)} className="form-input" />
              <select value={skill.type} onChange={e => handleSkillChange(i, 'type', e.target.value)} className="form-select">
                <option value="attack">Attaque</option>
                <option value="special">Spéciale</option>
                <option value="heal">Soin</option>
                <option value="defense">Défense</option>
              </select>
              <label>Puissance<input type="number" value={skill.power} min={1} onChange={e => handleSkillChange(i, 'power', e.target.value)} className="form-input stat-input" /></label>
              <label>Mana<input type="number" value={skill.manaCost} min={0} onChange={e => handleSkillChange(i, 'manaCost', e.target.value)} className="form-input stat-input" /></label>
            </div>
          ))}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">{editing ? 'Sauvegarder' : 'Créer'}</button>
            <button type="button" className="btn btn-outline" onClick={() => { setForm(emptyChar()); setEditing(null); setTab('list'); }}>Annuler</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AdminDashboard;