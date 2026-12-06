// npm run seed — remplit la base avec des données de démonstration.
// ATTENTION : vide d'abord les collections users, events et comments.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Event } from '../models/Event.js';
import { Comment } from '../models/Comment.js';

// Dates relatives à aujourd'hui : le seed reste valable quel que soit le jour.
const inDays = (days, hour = 14, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
};

export const DEMO_PASSWORD = 'Campus2026!';

export async function seed() {
  await Promise.all([User.deleteMany({}), Event.deleteMany({}), Comment.deleteMany({})]);

  // User.create (et non insertMany) pour déclencher le hachage du mot de passe
  const [admin, sara, youssef, amira, mehdi] = await User.create([
    { name: 'Administrateur', email: 'admin@campus.tn', password: DEMO_PASSWORD, role: 'admin' },
    { name: 'Sara Ben Ali', email: 'sara@campus.tn', password: DEMO_PASSWORD, field: 'Génie logiciel' },
    { name: 'Youssef Chalghaf', email: 'youssef@campus.tn', password: DEMO_PASSWORD, field: 'Génie logiciel' },
    { name: 'Amira Khelifi', email: 'amira@campus.tn', password: DEMO_PASSWORD, field: 'Génie électrique' },
    { name: 'Mehdi Trabelsi', email: 'mehdi@campus.tn', password: DEMO_PASSWORD, field: 'Informatique' },
  ]);

  const events = await Event.create([
    {
      title: 'Atelier robotique : construire un robot suiveur',
      description: "En trois heures, construisez par équipe de deux un petit robot capable de suivre une ligne noire. Le club fournit les kits (châssis, moteurs, capteurs et carte Arduino). Aucune connaissance préalable n'est nécessaire.",
      club: 'Club Robotique', category: 'sciences', date: inDays(6, 14), location: 'Salle B12, bâtiment Polytech',
      capacity: 4, organizer: youssef._id, participants: [sara._id, amira._id, mehdi._id], // presque complet : 1 place
    },
    {
      title: 'Tournoi de football inter-filières',
      description: 'Équipes de 7 joueurs, matchs de 2 × 15 minutes. Inscription individuelle, les équipes sont formées sur place.',
      club: 'Club Sport', category: 'sport', date: inDays(7, 9), location: 'Terrain du campus',
      capacity: 28, organizer: amira._id, participants: [sara._id, youssef._id],
    },
    {
      title: 'Soirée théâtre : « Le Malade imaginaire »',
      description: 'La troupe du club joue la comédie de Molière. Entrée libre sur inscription.',
      club: 'Club Théâtre', category: 'culture', date: inDays(10, 18, 30), location: 'Amphithéâtre A',
      capacity: 2, organizer: sara._id, participants: [amira._id, mehdi._id], // complet
    },
    {
      title: 'Pitch day : présentez votre projet de startup',
      description: "Cinq minutes pour convaincre un jury d'enseignants et d'entrepreneurs. Les trois meilleurs projets sont accompagnés par l'incubateur.",
      club: 'Club Entrepreneuriat', category: 'autre', date: inDays(11, 10), location: 'Salle de conférences',
      capacity: 15, organizer: mehdi._id, participants: [],
    },
    {
      title: "Initiation à l'Arduino pour débutants",
      description: 'Premiers pas en électronique : LED, capteurs et premiers programmes.',
      club: 'Club Robotique', category: 'sciences', date: inDays(13, 13), location: "Laboratoire d'électronique",
      capacity: 20, organizer: youssef._id, participants: [sara._id, amira._id],
    },
    {
      title: 'Ciné-club : projection et débat',
      description: 'Projection suivie d’un débat animé par le club.',
      club: 'Club Culture', category: 'culture', date: inDays(15, 19), location: 'Amphithéâtre B',
      capacity: 40, organizer: sara._id, participants: [youssef._id],
    },
    {
      title: 'Hackathon IA : 24 heures pour un prototype',
      description: 'Par équipes de 3 à 4, construisez un prototype utilisant un modèle d’IA. Repas offerts.',
      club: 'Club Informatique', category: 'sciences', date: inDays(20, 9), location: 'Bibliothèque, espace projet',
      capacity: 32, organizer: mehdi._id, participants: [youssef._id, amira._id],
    },
    {
      title: 'Course solidaire de 5 km',
      description: 'Course ouverte à tous ; les dons sont reversés à une association locale.',
      club: 'Club Sport', category: 'sport', date: inDays(22, 8), location: 'Départ devant le bâtiment principal',
      capacity: 100, organizer: amira._id, participants: [],
    },
    {
      title: 'Atelier CV et entretiens',
      description: 'Relecture de CV et simulations d’entretien avec des anciens élèves.',
      club: 'Club Entrepreneuriat', category: 'autre', date: inDays(25, 15), location: 'Salle C04',
      capacity: 12, organizer: mehdi._id, participants: [],
    },
    {
      title: 'Concert de fin de semestre',
      description: 'Les musiciens du campus sur scène. Événement annulé faute de salle disponible.',
      club: 'Club Musique', category: 'culture', date: inDays(28, 20), location: 'Hall principal',
      capacity: 150, organizer: sara._id, participants: [], status: 'cancelled',
    },
  ]);

  await Comment.create([
    { event: events[0]._id, author: amira._id, text: "Faut-il venir avec son propre câble USB pour l'Arduino ?" },
    { event: events[0]._id, author: youssef._id, text: 'Non, tout le matériel est fourni par le club. Juste votre ordinateur.' },
  ]);

  return { users: 5, events: events.length, admin, sara, youssef, amira, mehdi };
}

// Exécution directe : node src/seed/seed.js
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  try {
    await connectDB(env.mongoUri);
    const result = await seed();
    console.log(`Seed terminé : ${result.users} utilisateurs, ${result.events} événements, 2 commentaires.`);
    console.log(`Comptes de démonstration (mot de passe : ${DEMO_PASSWORD}) :`);
    console.log('  admin@campus.tn (administrateur), sara@campus.tn, youssef@campus.tn, amira@campus.tn, mehdi@campus.tn');
  } catch (err) {
    console.error('Échec du seed :', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
