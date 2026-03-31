const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Character = require('../models/character');
const { authMiddleware, adminMiddleware } = require('../middlewares/Auth');

const users = [
  { id: 1, username: 'admin', password: bcrypt.hashSync('admin123', 10), role: 'ADMIN' },
  { id: 2, username: 'joueur', password: bcrypt.hashSync('joueur123', 10), role: 'JOUEUR' },
];

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Champs manquants' });
  if (users.find(u => u.username === username)) return res.status(409).json({ message: 'Utilisateur déjà existant' });
  const hashed = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), username, password: hashed, role: 'JOUEUR' };
  users.push(newUser);
  res.status(201).json({ message: 'Compte créé avec succès' });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Identifiants incorrects' });
  }
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET || 'secret_gamefight',
    { expiresIn: '24h' }
  );
  res.json({ token, role: user.role, username: user.username });
});

router.get('/characters', authMiddleware, async (req, res) => {
  try {
    const filter = req.user.role === 'ADMIN' ? {} : { isActive: true };
    const characters = await Character.find(filter);
    res.json(characters);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', err });
  }
});

router.post('/characters', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const character = new Character(req.body);
    await character.save();
    res.status(201).json(character);
  } catch (err) {
    res.status(400).json({ message: 'Erreur création', error: err.message });
  }
});

router.put('/characters/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const character = await Character.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!character) return res.status(404).json({ message: 'Personnage introuvable' });
    res.json(character);
  } catch (err) {
    res.status(400).json({ message: 'Erreur mise à jour', error: err.message });
  }
});

router.patch('/characters/:id/toggle', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) return res.status(404).json({ message: 'Personnage introuvable' });
    character.isActive = !character.isActive;
    await character.save();
    res.json(character);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

router.delete('/characters/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Character.findByIdAndDelete(req.params.id);
    res.json({ message: 'Personnage supprimé' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;