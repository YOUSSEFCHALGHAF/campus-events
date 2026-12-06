import dotenv from 'dotenv';

dotenv.config();

// Centralise la lecture des variables d'environnement (voir .env.example).
export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus-events',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
};

if (!env.jwtSecret) {
  if (env.nodeEnv === 'test') {
    env.jwtSecret = 'test-secret';
  } else {
    throw new Error('JWT_SECRET manquant : copiez .env.example en .env et renseignez-le.');
  }
}
