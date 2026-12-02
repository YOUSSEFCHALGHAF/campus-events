const mongoose = require('mongoose');

// Ouvre la connexion à MongoDB. Le serveur ne démarre que si elle réussit.
async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log(`MongoDB connecté : ${mongoose.connection.name}`);
}

module.exports = connectDB;
