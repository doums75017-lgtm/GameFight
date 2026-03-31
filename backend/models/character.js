const mongoose = require('mongoose');
 
const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['attack', 'special', 'heal', 'defense'], required: true },
  power: { type: Number, required: true },
  manaCost: { type: Number, required: true },
  description: { type: String, default: '' },
});
 
const characterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  avatar: { type: String, default: '⚔️' },
  
  hp: { type: Number, required: true, default: 100 },
  attack: { type: Number, required: true, default: 20 },
  defense: { type: Number, required: true, default: 10 },
  speed: { type: Number, required: true, default: 15 },
  mana: { type: Number, required: true, default: 100 },
 
  skills: {
    type: [skillSchema],
    validate: {
      validator: (v) => v.length === 4,
      message: 'Un personnage doit avoir exactement 4 compétences',
    },
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
 
module.exports = mongoose.model('Character', characterSchema);