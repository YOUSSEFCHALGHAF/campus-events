# CampusEvents — plateforme des événements des clubs étudiants

Mini-projet du module **Technologies Web Avancées** (Master Génie Logiciel MPGL2, Polytech, 2026/2027).

Ce dépôt contient :

| Dossier | Contenu | État |
| --- | --- | --- |
| `server/` | API REST Node.js / Express / MongoDB (Mongoose), authentification JWT | ✅ livré |
| `client/` | Interface React (Vite, React Router), fidèle à la maquette Figma | ✅ livré |
| `postman/` | Collection Postman couvrant toutes les routes | ✅ livré |

---

## 1. Installation et lancement de l'API (`server/`)

### Prérequis

- **Node.js 18 ou plus** (`node -v`)
- **MongoDB** : soit installé en local (MongoDB Community Server + MongoDB Compass), soit un cluster gratuit **MongoDB Atlas**.

### Étapes

```bash
cd server
npm install                 # 1. installer les dépendances
cp .env.example .env        # 2. créer le fichier d'environnement (Windows : copy .env.example .env)
#    → ouvrir .env et changer JWT_SECRET (et MONGO_URI si vous utilisez Atlas)
npm run seed                # 3. remplir la base avec les données de démonstration
npm run dev                 # 4. démarrer l'API avec rechargement automatique
```

L'API répond sur **http://localhost:5000/api** (test rapide : `GET /api/health` → `{ "status": "ok" }`).

### Variables d'environnement (`server/.env`)

| Variable | Exemple | Rôle |
| --- | --- | --- |
| `PORT` | `5000` | Port de l'API |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/campus-events` | Connexion MongoDB |
| `JWT_SECRET` | une longue chaîne aléatoire | Signature des jetons (obligatoire) |
| `JWT_EXPIRES_IN` | `1d` | Durée de validité d'un jeton |
| `CLIENT_URL` | `http://localhost:5173` | Seule origine autorisée par CORS |

Le fichier `.env` est ignoré par Git ; seul `.env.example` est versionné.

### Comptes de démonstration (créés par `npm run seed`)

Mot de passe commun : **`Campus2026!`**

| Email | Rôle | Particularité |
| --- | --- | --- |
| `admin@campus.tn` | administrateur | peut modifier / supprimer tous les événements |
| `sara@campus.tn` | étudiante | inscrite à 3 événements, organise le théâtre (complet) |
| `youssef@campus.tn` | étudiant | organise l'atelier robotique (1 place restante) |
| `amira@campus.tn` | étudiante | organise le tournoi de football |
| `mehdi@campus.tn` | étudiant | organise le pitch day et le hackathon |

Le seed crée aussi **10 événements** (dates calculées à partir du jour du seed) : un presque complet, un complet, un annulé, et 2 commentaires.

---

## 2. Installation et lancement de l'interface React

Dans un **second terminal** (l'API doit tourner) :

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```

Par défaut l'interface appelle `http://localhost:5000/api`. Pour une autre adresse, copier `client/.env.example` en `client/.env` et modifier `VITE_API_URL`.

### Pages

| Route | Page | Accès | Fonctionnalités |
| --- | --- | --- | --- |
| `/` | Liste, recherche, filtre par catégorie, pagination (filtres gardés dans l'URL) | Public | F3, F4, F10 |
| `/events/:id` | Détail, jauge des places, S'inscrire / Se désinscrire, commentaires | Public | F5, F8, F11 |
| `/login`, `/register` | Connexion et création de compte, erreurs de l'API sous les champs | Public | F1 |
| `/events/new`, `/events/:id/edit` | Formulaire `EventForm` (publication, modification, annulation, suppression) | Connecté | F6, F7 |
| `/me/registrations` | Mes inscriptions (à venir et passées) | Connecté | F8 |
| `/me/events` | Mes événements, tableau des inscrits, export CSV | Connecté | F9, F16 |
| `/me/profile` | Profil et mot de passe | Connecté | F12 |
| `*` | Page 404 | Public | — |

### Organisation du code

```
client/src/
├── main.jsx, App.jsx        # point d'entrée et routes React Router
├── api/client.js            # client HTTP unique : jeton Bearer, erreurs ApiError, 401 → déconnexion
├── api/endpoints.js         # une fonction par route de l'API
├── context/AuthContext.jsx  # utilisateur, login, register, logout ; jeton dans localStorage (F2)
├── hooks/useAsync.js        # états chargement / erreur / données (NF-E1)
├── components/              # EventCard, EventForm, Navbar, ProtectedRoute, FormField, Pagination, ui (badges, alertes, états)
├── pages/                   # une page par route
├── utils/format.js          # dates en français, statut des places
└── styles/global.css        # couleurs et typographie de la maquette (variables CSS), responsive
```

Points notables :

- **Session (F2)** : le jeton survit au rechargement ; une page réservée redirige vers `/login` puis revient à la page demandée ; un jeton expiré (réponse 401) déconnecte l'utilisateur.
- **Droits** : les boutons Modifier / Supprimer ne s'affichent que pour l'organisateur ou l'administrateur, mais la vraie protection reste le 403 de l'API.
- **Responsive (NF-E3)** : grille 3 → 2 → 1 colonne, menu repliable sous 760 px.

---

## 3. Architecture

```
Navigateur (React)  ──HTTP/JSON + Bearer token──▶  API Express  ──Mongoose──▶  MongoDB
```

L'API est organisée en couches : **routes → middlewares → contrôleurs → services → modèles**.

```
server/
├── .env.example
├── package.json
├── src/
│   ├── app.js                  # configuration Express (CORS, JSON, routes, erreurs)
│   ├── server.js               # connexion MongoDB puis démarrage
│   ├── config/                 # env.js (variables), db.js (connexion)
│   ├── models/                 # User, Event, Comment (Mongoose)
│   ├── validators/schemas.js   # schémas Zod de toutes les entrées
│   ├── middlewares/            # auth (JWT), isOwnerOrAdmin (403), validate (422/400), errorHandler, notFound
│   ├── controllers/            # requête HTTP → service → réponse
│   ├── services/               # logique métier (dont la règle des places)
│   ├── routes/                 # /api/auth, /api/events, /api/me, /api/comments
│   ├── utils/                  # ApiError, asyncHandler, serializeEvent
│   └── seed/seed.js            # npm run seed
└── tests/api.test.js           # tests automatisés (npm test)
```

### Modèle de données

- **users** : `name`, `email` (unique), `password` (haché bcrypt, jamais renvoyé), `role` (`student` | `admin`), `field`, dates.
- **events** : `title` (3-100 car.), `description`, `club`, `category` (`sport` | `culture` | `sciences` | `autre`), `date` (future), `location`, `capacity` (≥ 1), `organizer` → users, `participants` → [users], `status` (`published` | `cancelled`), dates.
- **comments** : `event` → events, `author` → users, `text` (≤ 500 car.), `createdAt`.

### La règle des places

L'inscription utilise **une seule** opération atomique MongoDB :

```js
Event.findOneAndUpdate(
  { _id, status: 'published', date: { $gt: maintenant },
    participants: { $ne: userId },
    $expr: { $lt: [{ $size: '$participants' }, '$capacity'] } },
  { $addToSet: { participants: userId } },
  { new: true }
)
```

Si deux étudiants cliquent en même temps sur la dernière place, MongoDB applique les deux mises à jour l'une après l'autre ; la seconde ne correspond plus au filtre, renvoie `null`, et l'API répond **409 « Événement complet »**. Lire l'événement, vérifier en JavaScript puis enregistrer laisserait passer les deux inscriptions. La modification de capacité utilise le même principe (`$expr` : capacité ≥ nombre d'inscrits, sinon 409).

---

## 4. Routes de l'API

Les routes « Connecté » exigent l'en-tête `Authorization: Bearer <token>`.

| Méthode | Route | Accès | Rôle | Codes |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Créer un compte → `{ token, user }` | 201, 409, 422 |
| POST | `/api/auth/login` | Public | Se connecter → `{ token, user }` | 200, 401, 422 |
| GET | `/api/auth/me` | Connecté | Utilisateur du jeton | 200, 401 |
| GET | `/api/events?q=&category=&page=&limit=` | Public | Événements à venir, filtrés, paginés | 200, 422 |
| GET | `/api/events/:id` | Public | Détail (+ `isRegistered`, `isOrganizer` si connecté) | 200, 400, 404 |
| POST | `/api/events` | Connecté | Publier | 201, 401, 422 |
| PUT | `/api/events/:id` | Organisateur / admin | Modifier (dont `status: "cancelled"`) | 200, 401, 403, 404, 409, 422 |
| DELETE | `/api/events/:id` | Organisateur / admin | Supprimer | 204, 401, 403, 404 |
| POST | `/api/events/:id/registrations` | Connecté | S'inscrire | 201, 401, 404, 409 |
| DELETE | `/api/events/:id/registrations` | Connecté | Se désinscrire | 204, 401, 404 |
| GET | `/api/me/registrations` | Connecté | Mes inscriptions | 200, 401 |
| GET | `/api/me/events` | Connecté | Mes événements + inscrits (S) | 200, 401 |
| GET | `/api/events/:id/comments` | Public | Commentaires (S) | 200, 404 |
| POST | `/api/events/:id/comments` | Connecté | Commenter (S) | 201, 401, 404, 422 |
| DELETE | `/api/comments/:id` | Auteur / admin | Supprimer un commentaire (S) | 204, 403, 404 |
| PUT | `/api/me` | Connecté | Modifier nom / filière (S) | 200, 422 |
| PUT | `/api/me/password` | Connecté | Changer de mot de passe (S) | 204, 422 |
| GET | `/api/events/:id/participants.csv` | Organisateur / admin | Export CSV des inscrits (bonus) | 200, 403 |

Format d'erreur unique : `{ "message": "...", "errors": [{ "field": "date", "message": "La date doit être dans le futur" }] }`.

Réponse de la liste : `{ items, page, limit, total, totalPages }`. Chaque événement contient `participantsCount` et `remainingSeats` ; la liste des participants n'est visible que par l'organisateur via `/api/me/events`.

---

## 5. Tests

### Postman

Importer `postman/CampusEvents.postman_collection.json`, lancer `npm run seed`, puis exécuter la collection dans l'ordre (Runner) : 36 requêtes, chacune avec son test de statut. Les jetons et les ids sont enregistrés automatiquement dans les variables de la collection.

### Tests automatisés (bonus F17)

```bash
cd server
npm test
```

33 scénarios (`node:test` + `supertest`) : authentification, liste et filtres, droits 403, validation 422, règle des places dont **10 inscriptions simultanées sur 1 place → 1 seul succès**, commentaires, profil, export CSV.

Par défaut les tests démarrent une base MongoDB en mémoire (`mongodb-memory-server`, qui télécharge MongoDB au premier lancement). Pour utiliser votre MongoDB local à la place :

```bash
# macOS / Linux
MONGO_TEST_URI=mongodb://127.0.0.1:27017/campus-events-test npm test
# Windows PowerShell
$env:MONGO_TEST_URI="mongodb://127.0.0.1:27017/campus-events-test"; npm test
```

⚠️ Les tests vident la base indiquée : n'utilisez jamais la base de développement.

---

## 6. Correspondance avec le cahier des charges

| Fonctionnalité | Où dans le code |
| --- | --- |
| F1 Inscription / connexion | `services/auth.service.js`, `routes/auth.routes.js` |
| F2 Session et pages protégées | API : `middlewares/auth.js` · Interface : `context/AuthContext.jsx`, `components/ProtectedRoute.jsx` |
| F3 F4 F10 Liste, recherche, pagination | `services/event.service.js → list` |
| F5 Détail | `controllers/event.controller.js → getById`, `utils/serializeEvent.js` |
| F6 F7 Publication, modification, suppression | `services/event.service.js`, `middlewares/isOwnerOrAdmin.js` |
| F8 Inscriptions + règle des places | `services/registration.service.js` |
| F9 Mes événements organisés | `controllers/me.controller.js → myEvents` |
| F11 Commentaires | `services/comment.service.js` |
| F12 Profil | `services/user.service.js` |
| F13 Administrateur | `middlewares/isOwnerOrAdmin.js` (`role === 'admin'`) |
| F16 Export CSV (bonus) | `services/event.service.js → participantsCsv` |
| F17 Tests automatisés (bonus) | `tests/api.test.js` |

> Note : le hachage utilise `bcryptjs`, implémentation JavaScript de bcrypt (même algorithme, aucune compilation native nécessaire sous Windows).

---

## 7. Captures d'écran

Captures des pages principales, prises avec les données de démonstration du seed (compte `sara@campus.tn`).

| Liste des événements (F3, F4, F10) | Détail et inscription (F5, F8, F11) |
| --- | --- |
| ![Liste des événements](docs/captures/01-liste.png) | ![Détail d'un événement](docs/captures/02-detail.png) |

| Connexion (F1) | Création de compte : email déjà utilisé (409) |
| --- | --- |
| ![Connexion](docs/captures/03-connexion.png) | ![Création de compte](docs/captures/04-inscription.png) |

| Publication : erreurs de validation (F6, 422) | Mes inscriptions (F8) |
| --- | --- |
| ![Publier un événement](docs/captures/05-publier.png) | ![Mes inscriptions](docs/captures/06-mes-inscriptions.png) |

| Mes événements organisés et inscrits (F9, F16) | Version mobile (NF-E3) |
| --- | --- |
| ![Mes événements](docs/captures/07-mes-evenements.png) | ![Version mobile](docs/captures/08-mobile.png) |

---

## 8. Répartition du travail

> À compléter par le binôme avant le tag v1.0 (le sujet demande la répartition réelle).

| Membre | Fonctionnalités (API + interface) | Parties transverses |
| --- | --- | --- |
| _Nom Prénom (membre A)_ | F1, F2, F6, F7, F12, F13 | Middlewares JWT et erreurs, AuthContext, client HTTP |
| _Nom Prénom (membre B)_ | F3, F4, F5, F8, F9, F10, F11 | Seed, collection Postman, README |

Documents de conception : cahier des charges, diagrammes UML (PlantUML) et maquette Figma.
