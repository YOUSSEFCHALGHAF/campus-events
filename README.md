# CampusEvents

Plateforme des événements des clubs étudiants : les étudiants consultent les événements du campus et s'y inscrivent dans la limite des places ; les organisateurs publient leurs événements et suivent les inscrits.

Mini-projet du module **Technologies Web Avancées** — Master Génie Logiciel MPGL2, Polytech, S1 2026/2027.

| | |
| --- | --- |
| Équipe | NOM Prénom (membre A) · NOM Prénom (membre B) |
| Enseignant | Karim Labidi |
| Version | v1.0 (13/12/2026) |

---

## 1. Fonctionnalités

| N° | Fonctionnalité | Priorité | État |
| --- | --- | --- | --- |
| F1 | Inscription / connexion (JWT) | Obligatoire | ✅ |
| F2 | Session conservée, pages protégées, retour à la connexion si le jeton expire | Obligatoire | ✅ |
| F3 | Liste des événements à venir, triés par date | Obligatoire | ✅ |
| F4 | Recherche par mot-clé et filtre par catégorie (côté API) | Obligatoire | ✅ |
| F5 | Détail d'un événement (inscrits / capacité) | Obligatoire | ✅ |
| F6 | Publication d'un événement avec validation côté API | Obligatoire | ✅ |
| F7 | Modification / annulation / suppression par l'organisateur (403 sinon) | Obligatoire | ✅ |
| F8 | Inscription / désinscription avec la règle des places, page « Mes inscriptions » | Obligatoire | ✅ |
| F9 | Mes événements organisés avec la liste des inscrits | Souhaitée | ✅ |
| F10 | Pagination côté API (`?page=&limit=`) | Souhaitée | ✅ |
| F11 | Commentaires (l'auteur peut supprimer le sien) | Souhaitée | ✅ |
| F12 | Profil : nom, filière, mot de passe | Souhaitée | ✅ |
| F13 | Rôle administrateur : modifier ou supprimer n'importe quel événement | Souhaitée | ✅ |
| F16 | Export CSV des inscrits par l'organisateur | Bonus | ✅ |

## 2. Architecture

```mermaid
flowchart LR
  subgraph Client["Frontend React (Vite) :5173"]
    P[Pages] --> C[Composants]
    P --> A[AuthContext]
    P --> H[Client HTTP unique<br/>api/client.js]
    A --> H
  end
  subgraph Serveur["API Node.js / Express :5000"]
    R[Routes] --> M[Middlewares<br/>auth JWT, validate Zod,<br/>isOwnerOrAdmin, erreurs]
    M --> CT[Contrôleurs]
    CT --> S[Services<br/>règles métier]
    S --> MO[Modèles Mongoose]
  end
  H -- "HTTP + JSON<br/>Authorization: Bearer" --> R
  MO --> DB[(MongoDB<br/>users · events · comments)]
```

Le navigateur ne parle qu'à l'API ; seule l'API accède à MongoDB. Une requête traverse toujours les couches dans le même ordre : **route → middlewares → contrôleur → service → modèle**.

```text
campus-events/
├── README.md
├── postman/CampusEvents.postman_collection.json   # 51 requêtes, toutes les routes
├── server/
│   ├── .env.example
│   ├── scripts/test-concurrence.js                 # démonstration de la règle des places
│   └── src/
│       ├── app.js, server.js
│       ├── config/       env.js, db.js
│       ├── models/       User.js, Event.js, Comment.js
│       ├── validators/   schémas Zod (auth, event, comment, me)
│       ├── middlewares/  auth.js, isOwnerOrAdmin.js, validate.js, errorHandler.js
│       ├── services/     logique métier (auth, event, registration, comment, me)
│       ├── controllers/  un contrôleur par ressource
│       ├── routes/       auth, event, me, comment
│       └── seed/seed.js
└── client/
    ├── .env.example
    └── src/
        ├── main.jsx, App.jsx, index.css
        ├── api/          client.js (client HTTP unique), auth.js, events.js, me.js
        ├── context/      AuthContext.jsx, auth-context.js
        ├── hooks/        useAuth.js
        ├── components/   EventCard, EventForm, Comments, Navbar, ProtectedRoute, FormField, …
        └── pages/        EventsList, EventDetail, EventCreate, EventEdit, MyRegistrations, MyEvents, Profile, Login, Register, NotFound
```

## 3. Modèle de données

```text
users    { name, email (unique), password (haché bcrypt, select:false), role: "student"|"admin", field, createdAt }
events   { title (3-100), description, club, category: "sport"|"culture"|"sciences"|"autre",
           date (future), location, capacity (>= 1), organizer → users, participants: [→ users],
           status: "published"|"cancelled", createdAt, updatedAt }
comments { event → events, author → users, text (<= 500), createdAt }
```

Les inscriptions sont le tableau `participants` de l'événement. L'API ajoute deux champs calculés : `participantsCount` et `remainingSeats`.

**Règle des places.** L'inscription est une seule mise à jour atomique : `findOneAndUpdate` avec la condition « publié, à venir, non inscrit, `size(participants) < capacity` » et l'opérateur `$addToSet`. Si deux étudiants cliquent en même temps sur la dernière place, MongoDB applique les mises à jour l'une après l'autre : la seconde ne correspond plus au filtre et reçoit 409. Démonstration : `npm run test:places` (résultat `[201, 409]`, `Inscrits : 1 / 1`).

## 4. Routes de l'API

Base : `http://localhost:5000/api`. Les routes « Connecté » demandent l'en-tête `Authorization: Bearer <token>`.

| Méthode | Route | Accès | Codes |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | 201, 409, 422 |
| POST | `/auth/login` | Public | 200, 401, 422 |
| GET | `/auth/me` | Connecté | 200, 401 |
| GET | `/events?q=&category=&page=&limit=` | Public | 200, 422 |
| GET | `/events/:id` | Public | 200, 400, 404 |
| POST | `/events` | Connecté | 201, 401, 422 |
| PUT | `/events/:id` | Organisateur ou admin | 200, 401, 403, 404, 409, 422 |
| DELETE | `/events/:id` | Organisateur ou admin | 204, 401, 403, 404 |
| POST | `/events/:id/registrations` | Connecté | 201, 400, 401, 404, 409 |
| DELETE | `/events/:id/registrations` | Connecté | 204, 400, 401, 404 |
| GET | `/me/registrations` | Connecté | 200, 401 |
| GET | `/me/events` | Connecté | 200, 401 |
| PUT | `/me` | Connecté | 200, 401, 422 |
| PUT | `/me/password` | Connecté | 204, 401, 422 |
| GET | `/events/:id/comments` | Public | 200, 400 |
| POST | `/events/:id/comments` | Connecté | 201, 401, 404, 422 |
| DELETE | `/comments/:id` | Auteur ou admin | 204, 401, 403, 404 |
| GET | `/events/:id/participants.csv` | Organisateur ou admin | 200, 401, 403, 404 |

Format d'erreur unique : `{ "message": "…", "errors": [ { "field": "…", "message": "…" } ] }` (`errors` seulement pour 422).

## 5. Installation et lancement

Prérequis : Node.js 18+, MongoDB 7+ (local ou Atlas), Git.

```bash
git clone https://github.com/VOTRE-COMPTE/campus-events.git
cd campus-events

# API
cd server
npm install
cp .env.example .env        # Windows : copy .env.example .env, puis remplir JWT_SECRET
npm run seed
npm run dev                 # http://localhost:5000/api

# Frontend (second terminal)
cd client
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```

### Variables d'environnement

| Fichier | Variable | Exemple | Rôle |
| --- | --- | --- | --- |
| `server/.env` | `PORT` | `5000` | Port de l'API |
| `server/.env` | `MONGO_URI` | `mongodb://127.0.0.1:27017/campus-events` | Connexion MongoDB |
| `server/.env` | `JWT_SECRET` | longue chaîne aléatoire | Signature des jetons |
| `server/.env` | `JWT_EXPIRES_IN` | `1d` | Durée de validité du jeton |
| `server/.env` | `CLIENT_URL` | `http://localhost:5173` | Origine autorisée par CORS |
| `client/.env` | `VITE_API_URL` | `http://localhost:5000/api` | Adresse de l'API |

### Comptes de démonstration (créés par `npm run seed`)

| Compte | Email | Mot de passe | Rôle |
| --- | --- | --- | --- |
| Administrateur | admin@campus.tn | Admin1234 | admin |
| Sara | sara@campus.tn | Student123 | student |
| Youssef | youssef@campus.tn | Student123 | student |

Le seed crée aussi 10 événements (dont un complet, un à une place, un annulé) et 2 commentaires.

### Scripts

| Dossier | Commande | Rôle |
| --- | --- | --- |
| server | `npm run dev` | API avec rechargement automatique |
| server | `npm run seed` | Réinitialise la base de démonstration |
| server | `npm run test:places` | Deux inscriptions simultanées à la dernière place |
| client | `npm run dev` | Frontend en développement |
| client | `npm run build` | Version de production dans `client/dist` |

## 6. Tests

- **Postman** : importer `postman/CampusEvents.postman_collection.json`, lancer `npm run seed`, puis *Run collection*. Les 51 requêtes vérifient elles-mêmes leur code de réponse (succès, 401, 403, 404, 409, 422).
- **Règle des places** : `npm run test:places`.

## 7. Sécurité

- Mots de passe hachés avec bcrypt, jamais renvoyés (`select: false` + suppression dans `toJSON`).
- Secret JWT dans `.env` (ignoré par Git) ; `.env.example` fourni.
- Droits vérifiés côté serveur (`auth`, `isOwnerOrAdmin`) : un appel direct depuis Postman reçoit aussi 403.
- Toutes les entrées validées par Zod ; champs inconnus ignorés (le client ne peut pas imposer `organizer` ou `participants`).
- CORS limité à l'origine du frontend.

## 8. Captures d'écran

| Liste des événements | Détail et inscription |
| --- | --- |
| ![Liste](docs/screenshots/liste.png) | ![Détail](docs/screenshots/detail.png) |

| Publier un événement | Mes événements et inscrits |
| --- | --- |
| ![Formulaire](docs/screenshots/formulaire.png) | ![Mes événements](docs/screenshots/mes-evenements.png) |

## 9. Répartition du travail

| Membre | Backend | Frontend | Transverse |
| --- | --- | --- | --- |
| A — NOM Prénom | Config, erreurs, auth (F1), publication / modification / suppression (F6, F7), profil (F12), admin (F13) | AuthContext, client HTTP, routage, Connexion / Inscription, EventForm, Profil | README |
| B — NOM Prénom | Modèle Event, liste / filtre / détail (F3–F5), règle des places (F8), mes événements (F9), commentaires (F11), CSV (F16) | Liste, Détail, EventCard, Mes inscriptions, Mes événements, Commentaires | Seed, Postman, script de concurrence |
