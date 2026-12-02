const { port, mongoUri } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

connectDB(mongoUri)
  .then(() => {
    app.listen(port, () => console.log(`API CampusEvents : http://localhost:${port}/api`));
  })
  .catch((err) => {
    console.error('Connexion à MongoDB impossible :', err.message);
    process.exit(1);
  });
