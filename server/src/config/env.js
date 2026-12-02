// Charge le fichier .env et vérifie que les variables indispensables existent.
require('dotenv').config({ quiet: true });

const required = ['MONGO_URI', 'JWT_SECRET'];
for (const name of required) {
  if (!process.env[name]) {
    console.error(`Variable d'environnement manquante : ${name} (voir .env.example)`);
    process.exit(1);
  }
}

module.exports = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
