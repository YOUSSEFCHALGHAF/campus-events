// Tests automatisés de l'API (bonus F17) — node:test + supertest.
// Base de données : MONGO_TEST_URI si défini, sinon une base MongoDB
// en mémoire (mongodb-memory-server). Lancer : npm test
import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';

let request, app, mongoose, seed, memory, DEMO_PASSWORD;

before(async () => {
  // Imports dynamiques : NODE_ENV doit être positionné avant le chargement de config/env.js
  ({ default: request } = await import('supertest'));
  ({ default: mongoose } = await import('mongoose'));
  ({ default: app } = await import('../src/app.js'));
  ({ seed, DEMO_PASSWORD } = await import('../src/seed/seed.js'));

  let uri = process.env.MONGO_TEST_URI;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memory = await MongoMemoryServer.create();
    uri = memory.getUri('campus-events-test');
  }
  await mongoose.connect(uri);
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (memory) await memory.stop();
});

let data;
const tokens = {};
async function loginAs(email) {
  const res = await request(app).post('/api/auth/login').send({ email, password: DEMO_PASSWORD });
  assert.equal(res.status, 200, `login ${email}`);
  return res.body.token;
}
const bearer = (who) => ({ Authorization: `Bearer ${tokens[who]}` });
const futureIso = (days = 30) => new Date(Date.now() + days * 864e5).toISOString();

beforeEach(async () => {
  data = await seed();
  for (const who of ['admin', 'sara', 'youssef', 'amira', 'mehdi']) tokens[who] = await loginAs(`${who}@campus.tn`);
});

const findEvent = async (title) => {
  const { Event } = await import('../src/models/Event.js');
  return Event.findOne({ title });
};

describe('F1 · Authentification', () => {
  test('T1 inscription valide → 201, jeton, pas de mot de passe', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Ines Gharbi', email: 'ines@campus.tn', password: 'motdepasse1' });
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'ines@campus.tn');
    assert.equal(res.body.user.password, undefined);
  });
  test('T2 email déjà utilisé → 409', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Sara', email: 'SARA@campus.tn', password: 'motdepasse1' });
    assert.equal(res.status, 409);
  });
  test('T3 mot de passe trop court → 422 avec le champ', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Test', email: 't@campus.tn', password: 'court' });
    assert.equal(res.status, 422);
    assert.ok(res.body.errors.some((e) => e.field === 'password'));
  });
  test('T5 mauvais mot de passe → 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'sara@campus.tn', password: 'faux-mot-de-passe' });
    assert.equal(res.status, 401);
  });
  test('T6 /auth/me sans jeton → 401, avec jeton → 200', async () => {
    assert.equal((await request(app).get('/api/auth/me')).status, 401);
    const res = await request(app).get('/api/auth/me').set(bearer('sara'));
    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, 'sara@campus.tn');
    assert.equal(res.body.user.password, undefined);
  });
  test('jeton falsifié → 401', async () => {
    const res = await request(app).get('/api/auth/me').set({ Authorization: 'Bearer abc.def.ghi' });
    assert.equal(res.status, 401);
  });
});

describe('F3 · F4 · F10 · Liste, recherche, pagination', () => {
  test('liste : à venir, publiés, triés par date, sans participants exposés', async () => {
    const res = await request(app).get('/api/events?limit=50');
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 9); // 10 événements dont 1 annulé
    const dates = res.body.items.map((e) => new Date(e.date).getTime());
    assert.deepEqual(dates, [...dates].sort((a, b) => a - b));
    assert.equal(res.body.items[0].participants, undefined);
    assert.ok('remainingSeats' in res.body.items[0]);
  });
  test('T7 recherche + catégorie côté API', async () => {
    const res = await request(app).get('/api/events?q=ROBOT&category=sciences');
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 1);
    assert.match(res.body.items[0].title, /robot/i);
  });
  test('catégorie inconnue → 422', async () => {
    assert.equal((await request(app).get('/api/events?category=cuisine')).status, 422);
  });
  test('pagination ?page=2&limit=4', async () => {
    const res = await request(app).get('/api/events?page=2&limit=4');
    assert.equal(res.body.items.length, 4);
    assert.equal(res.body.page, 2);
    assert.equal(res.body.totalPages, 3);
  });
});

describe('F5 · Détail', () => {
  test('détail : inscrits / capacité, isRegistered pour un connecté', async () => {
    const ev = await findEvent('Atelier robotique : construire un robot suiveur');
    const res = await request(app).get(`/api/events/${ev._id}`).set(bearer('sara'));
    assert.equal(res.status, 200);
    assert.equal(res.body.participantsCount, 3);
    assert.equal(res.body.remainingSeats, 1);
    assert.equal(res.body.isRegistered, true);
    assert.equal(res.body.organizer.name, 'Youssef Chalghaf');
  });
  test('T8 id inconnu → 404, id mal formé → 400', async () => {
    assert.equal((await request(app).get('/api/events/64b000000000000000000000')).status, 404);
    assert.equal((await request(app).get('/api/events/pas-un-id')).status, 400);
  });
});

describe('F6 · F7 · Publication, modification, suppression', () => {
  const valid = () => ({ title: 'Nouvel atelier', description: 'Description', club: 'Club Test', category: 'autre', date: futureIso(), location: 'Salle A1', capacity: 10 });

  test('publication → 201, organisateur = utilisateur du jeton', async () => {
    const res = await request(app).post('/api/events').set(bearer('amira')).send(valid());
    assert.equal(res.status, 201);
    assert.equal(res.body.organizer.name, 'Amira Khelifi');
    assert.equal(res.body.isOrganizer, true);
  });
  test('publication sans jeton → 401', async () => {
    assert.equal((await request(app).post('/api/events').send(valid())).status, 401);
  });
  test('T9 date passée, capacité 0, titre court → 422 avec 3 erreurs', async () => {
    const res = await request(app).post('/api/events').set(bearer('amira')).send({ ...valid(), title: 'AG', date: '2020-01-01', capacity: 0 });
    assert.equal(res.status, 422);
    const fields = res.body.errors.map((e) => e.field).sort();
    assert.deepEqual(fields, ['capacity', 'date', 'title']);
  });
  test('le client ne peut pas imposer organizer → 422', async () => {
    const res = await request(app).post('/api/events').set(bearer('amira')).send({ ...valid(), organizer: data.youssef._id });
    assert.equal(res.status, 422);
  });
  test('T10 modification par un autre étudiant → 403', async () => {
    const ev = await findEvent('Pitch day : présentez votre projet de startup');
    const res = await request(app).put(`/api/events/${ev._id}`).set(bearer('sara')).send({ location: 'Ailleurs' });
    assert.equal(res.status, 403);
  });
  test('modification par l’organisateur → 200', async () => {
    const ev = await findEvent('Pitch day : présentez votre projet de startup');
    const res = await request(app).put(`/api/events/${ev._id}`).set(bearer('mehdi')).send({ location: 'Amphi C' });
    assert.equal(res.status, 200);
    assert.equal(res.body.location, 'Amphi C');
  });
  test('T11 F13 modification par l’administrateur → 200', async () => {
    const ev = await findEvent('Pitch day : présentez votre projet de startup');
    const res = await request(app).put(`/api/events/${ev._id}`).set(bearer('admin')).send({ status: 'cancelled' });
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'cancelled');
  });
  test('T12 capacité sous le nombre d’inscrits → 409', async () => {
    const ev = await findEvent('Atelier robotique : construire un robot suiveur'); // 3 inscrits
    const res = await request(app).put(`/api/events/${ev._id}`).set(bearer('youssef')).send({ capacity: 2 });
    assert.equal(res.status, 409);
    const ok = await request(app).put(`/api/events/${ev._id}`).set(bearer('youssef')).send({ capacity: 3 });
    assert.equal(ok.status, 200);
  });
  test('T13 suppression par l’organisateur → 204 puis 404', async () => {
    const ev = await findEvent('Pitch day : présentez votre projet de startup');
    assert.equal((await request(app).delete(`/api/events/${ev._id}`).set(bearer('mehdi'))).status, 204);
    assert.equal((await request(app).get(`/api/events/${ev._id}`)).status, 404);
  });
});

describe('F8 · Inscriptions et règle des places', () => {
  test('T14 inscription → 201, places restantes − 1', async () => {
    const ev = await findEvent('Pitch day : présentez votre projet de startup');
    const res = await request(app).post(`/api/events/${ev._id}/registrations`).set(bearer('sara'));
    assert.equal(res.status, 201);
    assert.equal(res.body.remainingSeats, 14);
    assert.equal(res.body.isRegistered, true);
  });
  test('T15 double inscription → 409', async () => {
    const ev = await findEvent('Tournoi de football inter-filières'); // sara déjà inscrite
    const res = await request(app).post(`/api/events/${ev._id}/registrations`).set(bearer('sara'));
    assert.equal(res.status, 409);
    assert.match(res.body.message, /déjà inscrit/);
  });
  test('T16 événement complet → 409', async () => {
    const ev = await findEvent('Soirée théâtre : « Le Malade imaginaire »'); // 2/2
    const res = await request(app).post(`/api/events/${ev._id}/registrations`).set(bearer('youssef'));
    assert.equal(res.status, 409);
    assert.match(res.body.message, /complet/i);
  });
  test('événement annulé → 409', async () => {
    const ev = await findEvent('Concert de fin de semestre');
    const res = await request(app).post(`/api/events/${ev._id}/registrations`).set(bearer('youssef'));
    assert.equal(res.status, 409);
  });
  test('concurrence : 10 requêtes simultanées sur 1 place → 1 succès', async () => {
    const { User } = await import('../src/models/User.js');
    const ev = await findEvent('Atelier robotique : construire un robot suiveur'); // 1 place restante
    const users = await User.create(Array.from({ length: 10 }, (_, i) => ({ name: `Étudiant ${i}`, email: `e${i}@campus.tn`, password: 'motdepasse1' })));
    const toks = await Promise.all(users.map(async (u) => (await request(app).post('/api/auth/login').send({ email: u.email, password: 'motdepasse1' })).body.token));
    const results = await Promise.all(toks.map((t) => request(app).post(`/api/events/${ev._id}/registrations`).set({ Authorization: `Bearer ${t}` })));
    const ok = results.filter((r) => r.status === 201).length;
    const conflicts = results.filter((r) => r.status === 409).length;
    assert.equal(ok, 1);
    assert.equal(conflicts, 9);
    const after = await findEvent('Atelier robotique : construire un robot suiveur');
    assert.equal(after.participants.length, after.capacity);
  });
  test('T17 désinscription → 204, puis 404 si on recommence', async () => {
    const ev = await findEvent('Tournoi de football inter-filières');
    assert.equal((await request(app).delete(`/api/events/${ev._id}/registrations`).set(bearer('sara'))).status, 204);
    assert.equal((await request(app).delete(`/api/events/${ev._id}/registrations`).set(bearer('sara'))).status, 404);
  });
  test('T18 mes inscriptions', async () => {
    const res = await request(app).get('/api/me/registrations').set(bearer('sara'));
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 3);
    assert.ok(res.body.every((e) => e.isRegistered));
  });
});

describe('Fonctionnalités souhaitées (F9, F11, F12) et bonus F16', () => {
  test('F9 mes événements avec les inscrits (nom, email)', async () => {
    const res = await request(app).get('/api/me/events').set(bearer('youssef'));
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 2);
    const robot = res.body.find((e) => /robot/.test(e.title));
    assert.equal(robot.participants.length, 3);
    assert.ok(robot.participants[0].email);
  });
  test('F11 commentaires : lister, ajouter, supprimer (auteur seulement)', async () => {
    const ev = await findEvent('Atelier robotique : construire un robot suiveur');
    const list = await request(app).get(`/api/events/${ev._id}/comments`);
    assert.equal(list.body.length, 2);
    const created = await request(app).post(`/api/events/${ev._id}/comments`).set(bearer('sara')).send({ text: 'Super atelier !' });
    assert.equal(created.status, 201);
    assert.equal(created.body.author.name, 'Sara Ben Ali');
    assert.equal((await request(app).post(`/api/events/${ev._id}/comments`).set(bearer('sara')).send({ text: 'x'.repeat(501) })).status, 422);
    assert.equal((await request(app).delete(`/api/comments/${created.body._id}`).set(bearer('amira'))).status, 403);
    assert.equal((await request(app).delete(`/api/comments/${created.body._id}`).set(bearer('sara'))).status, 204);
  });
  test('F12 profil et mot de passe', async () => {
    const res = await request(app).put('/api/me').set(bearer('sara')).send({ field: 'Data science' });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.field, 'Data science');
    assert.equal((await request(app).put('/api/me/password').set(bearer('sara')).send({ currentPassword: 'faux', newPassword: 'nouveaumotdepasse' })).status, 422);
    assert.equal((await request(app).put('/api/me/password').set(bearer('sara')).send({ currentPassword: DEMO_PASSWORD, newPassword: 'nouveaumotdepasse' })).status, 204);
    const login = await request(app).post('/api/auth/login').send({ email: 'sara@campus.tn', password: 'nouveaumotdepasse' });
    assert.equal(login.status, 200);
  });
  test('F16 export CSV réservé à l’organisateur', async () => {
    const ev = await findEvent('Atelier robotique : construire un robot suiveur');
    assert.equal((await request(app).get(`/api/events/${ev._id}/participants.csv`).set(bearer('sara'))).status, 403);
    const res = await request(app).get(`/api/events/${ev._id}/participants.csv`).set(bearer('youssef'));
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/csv/);
    assert.match(res.text, /sara@campus\.tn/);
  });
  test('route inconnue → 404 JSON', async () => {
    const res = await request(app).get('/api/nimporte-quoi');
    assert.equal(res.status, 404);
    assert.ok(res.body.message);
  });
});
