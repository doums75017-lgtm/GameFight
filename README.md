# 🥊 GAME FIGHT

Jeu de combat tour par tour **Joueur vs IA** — Full-stack React + Node.js/Express + MongoDB.

---

## 📁 Structure du projet

```
GAMEFIGHT/
├── .env                          ← Variables d'environnement (à configurer)
├── .env.example                  ← Exemple de configuration
├── package.json                  ← Scripts racine (lance tout d'un coup)
│
├── backend/
│   ├── server.js                 ← Point d'entrée Express
│   ├── package.json
│   ├── seed.js                   ← Script de peuplement MongoDB (4 perso de démo)
│   ├── middlewares/
│   │   └── Auth.js               ← JWT + vérification rôle ADMIN
│   ├── models/
│   │   └── character.js          ← Schéma Mongoose (stats + 4 compétences)
│   └── routes/
│       └── server.js             ← Toutes les routes API REST
│
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js              ← Point d'entrée React
        ├── app.js                ← Routeur principal (Login → Sélection → Arène)
        ├── App.css               ← Styles globaux (thème cyberpunk sombre)
        ├── components/
        │   └── ProgressBar.jsx   ← Barre de vie/mana animée
        ├── hooks/
        │   └── useCombat.jsx     ← Toute la logique de combat (coups critiques, IA, etc.)
        └── pages/
            ├── Login.jsx         ← Connexion / Inscription
            ├── AdminDashboard.jsx ← CRUD des personnages (ADMIN seulement)
            ├── Selection.jsx     ← Choix du combattant (JOUEUR)
            └── Arena.jsx         ← Arène de combat avec animations
```

---

## ⚙️ Prérequis

- **Node.js** ≥ 18
- **MongoDB** installé et lancé (`mongod`) — ou un compte [MongoDB Atlas](https://www.mongodb.com/atlas)
- **npm** ≥ 9

---

## 🚀 Installation & Démarrage

### Option A — Tout lancer d'un coup (recommandé)

```bash
# 1. Installer les dépendances partout
npm run install:all

# 2. Peupler la base avec 4 personnages de démo
npm run seed

# 3. Lancer backend + frontend en parallèle
npm run dev
```

> Le frontend sera sur **http://localhost:3000**
> Le backend sera sur **http://localhost:5000**

---

### Option B — Manuellement

```bash
# Terminal 1 — Backend
cd backend
npm install
npm run dev       # nodemon server.js

# Terminal 2 — Frontend
cd frontend
npm install
npm start         # react-scripts start
```

---

## 🔑 Comptes par défaut

| Rôle   | Identifiant | Mot de passe |
|--------|-------------|--------------|
| ADMIN  | `admin`     | `admin123`   |
| JOUEUR | `joueur`    | `joueur123`  |

> Les comptes sont définis dans `backend/routes/server.js` (tableau `users` en mémoire).
> Pour une vraie prod, remplacez-les par un modèle User MongoDB.

---

## 🌐 API REST

| Méthode | Route | Accès | Description |
|---------|-------|-------|-------------|
| POST | `/api/register` | Public | Créer un compte |
| POST | `/api/login` | Public | Se connecter (retourne JWT) |
| GET | `/api/characters` | JOUEUR + ADMIN | Liste les perso (actifs seulement pour joueur) |
| POST | `/api/characters` | ADMIN | Créer un personnage |
| PUT | `/api/characters/:id` | ADMIN | Modifier un personnage |
| PATCH | `/api/characters/:id/toggle` | ADMIN | Activer/Désactiver |
| DELETE | `/api/characters/:id` | ADMIN | Supprimer |

---

## 🎮 Règles du jeu

- Chaque personnage a **4 stats** : PV, Attaque, Défense, Vitesse
- Chaque personnage a **4 compétences** (attaque, spéciale, soin, défense)
- Le joueur le plus **rapide** commence (Vitesse)
- **10% de chance de coup critique** → dégâts × 2
- Les compétences consomment du **mana** — impossible d'utiliser si mana insuffisant
- L'IA choisit automatiquement sa compétence (préfère se soigner si HP < 30%)
- Le combat est **tour par tour**, commenté dans le journal

---

## 🛠️ Configuration `.env`

```env
MONGO_URI=mongodb://localhost:27017/gamefight
JWT_SECRET=change_this_in_production
PORT=5000
```

Pour **MongoDB Atlas**, remplacez `MONGO_URI` par votre chaîne de connexion Atlas.