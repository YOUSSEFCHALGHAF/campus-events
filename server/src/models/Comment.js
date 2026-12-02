const mongoose = require('mongoose');

// F11 (souhaitée) : commentaires des étudiants sur un événement.
const commentSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: {
      type: String,
      required: [true, 'Le commentaire est vide'],
      trim: true,
      maxlength: [500, 'Le commentaire doit contenir au plus 500 caractères'],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

commentSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Comment', commentSchema);
