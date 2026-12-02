const { z } = require('zod');

const commentSchema = z.object({
  text: z.string({ required_error: 'Le commentaire est vide' }).trim()
    .min(1, 'Le commentaire est vide')
    .max(500, 'Le commentaire doit contenir au plus 500 caractères'),
});

module.exports = { commentSchema };
