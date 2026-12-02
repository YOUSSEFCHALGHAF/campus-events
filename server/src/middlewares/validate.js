const ApiError = require('../utils/ApiError');

// Valide req[source] (body, query ou params) avec un schéma Zod.
// Si c'est valide, remplace les données par la version nettoyée (types convertis, champs inconnus retirés).
// Sinon -> 422 avec la liste des champs en erreur.
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(ApiError.unprocessable('Données invalides', errors));
  }
  if (source === 'query') req.validatedQuery = result.data; // req.query n'est pas modifiable proprement
  else req[source] = result.data;
  next();
};

module.exports = validate;
