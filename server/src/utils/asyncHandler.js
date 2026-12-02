// Express 4 n'attrape pas les erreurs des fonctions async :
// ce petit wrapper les transmet à next() pour qu'elles arrivent à errorHandler.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
