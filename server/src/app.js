const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { clientUrl } = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const eventRoutes = require('./routes/event.routes');
const meRoutes = require('./routes/me.routes');
const commentRoutes = require('./routes/comment.routes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Seuls les frontends autorisés peuvent appeler l'API depuis un navigateur.
// CLIENT_URL peut contenir plusieurs adresses séparées par des virgules (local + site déployé).
const allowedOrigins = clientUrl.split(',').map((url) => url.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));     // lit le corps JSON des requêtes
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev')); // journal des requêtes dans la console

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/me', meRoutes);
app.use('/api/comments', commentRoutes);

app.use(notFound);       // toujours après les routes
app.use(errorHandler);   // toujours en dernier

module.exports = app;
