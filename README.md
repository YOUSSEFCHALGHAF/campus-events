# CampusEvents

Plateforme des événements des clubs étudiants — mini-projet Technologies Web Avancées (MPGL2).

- `server/` : API REST Node.js / Express / MongoDB
- `client/` : application React (Vite)
- `postman/` : collection Postman de l'API

## Lancer l'API

    cd server
    npm install
    cp .env.example .env    (puis remplir les valeurs)
    npm run seed
    npm run dev