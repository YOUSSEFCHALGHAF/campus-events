// Express 4 ne transmet pas les erreurs des fonctions async :
// ce wrapper les envoie au middleware d'erreurs avec next(err).
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
