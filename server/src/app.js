import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

// L'application est créée ici, sans démarrer le serveur :
// les tests l'importent directement avec supertest.
const app = express();

app.use(cors({ origin: env.clientUrl })); // CORS limité au frontend (NF-S5)
app.use(express.json({ limit: '100kb' }));
if (env.nodeEnv === 'development') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', apiRoutes);

app.use(notFound);      // route inconnue → 404
app.use(errorHandler);  // middleware d'erreurs centralisé (NF-Q2)

export default app;
