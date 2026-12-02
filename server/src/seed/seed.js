// Remplit la base avec des données de démonstration : npm run seed
// ATTENTION : vide d'abord les collections users et events.
const mongoose = require('mongoose');
const { mongoUri } = require('../config/env');
const User = require('../models/User');
const Event = require('../models/Event');
const Comment = require('../models/Comment');

// Date à J+jours, à l'heure indiquée (les événements restent toujours « à venir »).
function inDays(days, hour, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function seed() {
  await mongoose.connect(mongoUri);
  console.log('Connecté à MongoDB, nettoyage…');
  await Promise.all([User.deleteMany({}), Event.deleteMany({}), Comment.deleteMany({})]);

  // User.create (et pas insertMany) pour que le hook de hachage s'exécute.
  const admin = await User.create({ name: 'Admin CampusEvents', email: 'admin@campus.tn', password: 'Admin1234', role: 'admin' });
  const sara = await User.create({ name: 'Sara Ben Ali', email: 'sara@campus.tn', password: 'Student123', field: 'Génie logiciel' });
  const youssef = await User.create({ name: 'Youssef Chalghaf', email: 'youssef@campus.tn', password: 'Student123', field: 'Génie logiciel' });

  const events = [
    { title: 'Atelier robotique : bras articulé', club: 'Club Robotique', category: 'sciences', date: inDays(10, 14), location: 'Salle B12', capacity: 20, organizer: youssef._id,
      description: 'Construisez en équipe un bras robotique à trois axes piloté par une carte Arduino. Matériel fourni.', participants: [sara._id] },
    { title: 'Tournoi de futsal inter-filières', club: 'Club Sport', category: 'sport', date: inDays(14, 16, 30), location: 'Gymnase', capacity: 2, organizer: sara._id,
      description: 'Tournoi amical entre les filières. Équipes de 5, inscription individuelle.', participants: [youssef._id, admin._id] }, // COMPLET -> démontre le 409
    { title: 'Soirée théâtre d’improvisation', club: 'Club Théâtre', category: 'culture', date: inDays(15, 18), location: 'Amphi A', capacity: 120, organizer: sara._id,
      description: 'Spectacle d’improvisation ouvert à tous, suivi d’un atelier découverte.' },
    { title: 'Pitch night : vos idées de startup', club: 'Club Entrepreneuriat', category: 'autre', date: inDays(16, 17), location: 'Espace coworking', capacity: 60, organizer: youssef._id,
      description: 'Trois minutes pour présenter votre idée devant un jury d’enseignants et d’anciens.' },
    { title: 'Initiation à l’Arduino', club: 'Club Robotique', category: 'sciences', date: inDays(17, 10), location: 'Labo électronique', capacity: 2, organizer: youssef._id,
      description: 'Premiers pas avec Arduino : LED, capteurs et moteurs.', participants: [sara._id] }, // 1 place restante
    { title: 'Ciné-débat : l’IA au cinéma', club: 'Club Culture', category: 'culture', date: inDays(19, 18, 30), location: 'Amphi B', capacity: 150, organizer: sara._id,
      description: 'Projection d’extraits de films suivie d’un débat sur l’intelligence artificielle.' },
    { title: 'Hackathon Green Campus', club: 'Club Informatique', category: 'sciences', date: inDays(24, 9), location: 'Hall principal', capacity: 30, organizer: sara._id,
      description: '24 heures pour proposer une application qui réduit l’empreinte écologique du campus.' },
    { title: 'Course solidaire du campus', club: 'Club Sport', category: 'sport', date: inDays(28, 8), location: 'Parc du campus', capacity: 200, organizer: youssef._id,
      description: 'Course de 5 km au profit d’une association locale.' },
    { title: 'Club lecture : rencontre d’auteur', club: 'Club Lecture', category: 'culture', date: inDays(21, 17, 30), location: 'Bibliothèque', capacity: 25, organizer: sara._id,
      description: 'Rencontre avec une autrice tunisienne autour de son dernier roman.', status: 'cancelled' }, // annulé -> n'apparaît pas dans la liste
    { title: 'Atelier CV et LinkedIn', club: 'Club Entrepreneuriat', category: 'autre', date: inDays(12, 13), location: 'Salle A04', capacity: 40, organizer: admin._id,
      description: 'Relecture de CV et conseils pour un profil LinkedIn efficace.' },
  ];
  const created = await Event.insertMany(events);

  // Quelques commentaires sur l'atelier robotique (F11)
  const robotique = created[0];
  await Comment.create([
    { event: robotique._id, author: sara._id, text: 'Faut-il savoir programmer pour participer ?' },
    { event: robotique._id, author: youssef._id, text: 'Non, on part de zéro : le code est expliqué pendant l’atelier.' },
  ]);

  console.log(`Seed terminé : ${await User.countDocuments()} utilisateurs, ${await Event.countDocuments()} événements, ${await Comment.countDocuments()} commentaires.`);
  console.log('Comptes : admin@campus.tn / Admin1234 · sara@campus.tn / Student123 · youssef@campus.tn / Student123');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Erreur pendant le seed :', err);
  await mongoose.disconnect();
  process.exit(1);
});
