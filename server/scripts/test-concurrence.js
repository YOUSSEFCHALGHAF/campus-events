// Démontre la règle des places : deux étudiants s'inscrivent EN MÊME TEMPS à la dernière place.
// Prérequis : npm run seed, puis npm run dev dans un autre terminal.
// Lancement : npm run test:places   -> résultat attendu : [ 201, 409 ] (dans un ordre ou l'autre)
const API = process.env.API_URL || 'http://localhost:5000/api';

async function call(method, path, token, body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json();
  return { status: res.status, data };
}

const login = async (email, password) => (await call('POST', '/auth/login', null, { email, password })).data.token;

(async () => {
  const admin = await login('admin@campus.tn', 'Admin1234');
  const sara = await login('sara@campus.tn', 'Student123');
  const youssef = await login('youssef@campus.tn', 'Student123');

  // L'admin crée un événement avec UNE seule place.
  const date = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
  const created = await call('POST', '/events', admin, {
    title: 'Test de concurrence', description: 'Une seule place', club: 'Club Test',
    category: 'autre', date, location: 'Salle test', capacity: 1,
  });
  const id = created.data.id;
  console.log('Événement créé :', id);

  // Les deux inscriptions partent en même temps.
  const results = await Promise.all([
    call('POST', `/events/${id}/registrations`, sara),
    call('POST', `/events/${id}/registrations`, youssef),
  ]);
  console.log('Codes reçus :', results.map((r) => r.status));
  console.log('Messages :', results.map((r) => r.data?.message || 'inscrit'));

  const final = await call('GET', `/events/${id}`);
  console.log(`Inscrits : ${final.data.participantsCount} / ${final.data.capacity}`);
  await call('DELETE', `/events/${id}`, admin); // nettoyage
})().catch((err) => {
  console.error('Erreur :', err.message, '(l’API est-elle lancée ?)');
  process.exit(1);
});
