const mongoose = require('mongoose');
const Character = require('./models/character');
require('dotenv').config({ path: '../.env' });

const characters = [
  {
    name: 'Ryū le Draconique',
    avatar: '🐉',
    hp: 120,
    attack: 25,
    defense: 12,
    speed: 18,
    mana: 100,
    isActive: true,
    skills: [
      { name: 'Griffes de feu', type: 'attack',  power: 20, manaCost: 10, description: 'Lacère l\'ennemi avec des serres enflammées' },
      { name: 'Souffle draconique', type: 'special', power: 40, manaCost: 30, description: 'Crache un jet de flammes dévastateur' },
      { name: 'Écailles régénérantes', type: 'heal',    power: 25, manaCost: 20, description: 'Régénère les écailles blessées' },
      { name: 'Carapace de dragon',  type: 'defense', power: 15, manaCost: 15, description: 'Durcit les écailles pour réduire les dégâts' },
    ],
  },
  {
    name: 'Lyra l\'Enchanteresse',
    avatar: '🧙‍♀️',
    hp: 85,
    attack: 30,
    defense: 8,
    speed: 22,
    mana: 150,
    isActive: true,
    skills: [
      { name: 'Éclair arcanique', type: 'attack',  power: 22, manaCost: 12, description: 'Foudroie l\'ennemi d\'énergie magique' },
      { name: 'Tempête de mana',  type: 'special', power: 45, manaCost: 35, description: 'Libère une explosion magique concentrée' },
      { name: 'Régénération',     type: 'heal',    power: 30, manaCost: 25, description: 'Channelise la magie vitale' },
      { name: 'Bouclier de force', type: 'defense', power: 18, manaCost: 20, description: 'Crée un mur de force magique' },
    ],
  },
  {
    name: 'Gorak le Barbare',
    avatar: '🪓',
    hp: 160,
    attack: 35,
    defense: 18,
    speed: 10,
    mana: 60,
    isActive: true,
    skills: [
      { name: 'Frappe brute',    type: 'attack',  power: 28, manaCost: 8,  description: 'Coup de hache massif sans finesse' },
      { name: 'Rage berserk',    type: 'special', power: 55, manaCost: 35, description: 'Entre dans une fureur incontrôlable' },
      { name: 'Deuxième souffle', type: 'heal',   power: 35, manaCost: 20, description: 'Puise dans ses réserves vitales' },
      { name: 'Parade sauvage',  type: 'defense', power: 20, manaCost: 12, description: 'Bloque le coup avec sa hache' },
    ],
  },
  {
    name: 'Nyx l\'Assassin',
    avatar: '🗡️',
    hp: 90,
    attack: 32,
    defense: 6,
    speed: 30,
    mana: 90,
    isActive: true,
    skills: [
      { name: 'Lame empoisonnée', type: 'attack',  power: 24, manaCost: 10, description: 'Entaille et empoisonne la cible' },
      { name: 'Frappe fatale',    type: 'special', power: 50, manaCost: 30, description: 'Vise un point vital avec précision' },
      { name: 'Antidote de poche', type: 'heal',   power: 22, manaCost: 18, description: 'Applique un antidote régénérant' },
      { name: 'Esquive parfaite', type: 'defense', power: 16, manaCost: 14, description: 'Se fond dans l\'ombre pour éviter le coup' },
    ],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/gamefight');
  console.log('✅ Connecté à MongoDB');

  await Character.deleteMany({});
  console.log('🗑️  Anciens personnages supprimés');

  const created = await Character.insertMany(characters);
  console.log(`🎮 ${created.length} personnages créés :`);
  created.forEach(c => console.log(`   - ${c.avatar} ${c.name}`));

  await mongoose.disconnect();
  console.log('✅ Seed terminé !');
}

seed().catch(err => { console.error(err); process.exit(1); });