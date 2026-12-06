import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

try {
  await connectDB(env.mongoUri);
  app.listen(env.port, () => {
    console.log(`API CampusEvents : http://localhost:${env.port}/api`);
  });
} catch (err) {
  console.error('Impossible de démarrer le serveur :', err.message);
  process.exit(1);
}
