const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config({ path: '../.env' });

const characterRoutes = require('./routes/router');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', characterRoutes);

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/gamefight')
  .then(() => console.log('✅ MongoDB connecté'))
  .catch(err => console.error('❌ Erreur MongoDB:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Serveur démarré sur le port ${PORT}`));