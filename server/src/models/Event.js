const mongoose = require('mongoose');

const CATEGORIES = ['sport', 'culture', 'sciences', 'autre'];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
      minlength: [3, 'Le titre doit contenir au moins 3 caractères'],
      maxlength: [100, 'Le titre doit contenir au plus 100 caractères'],
    },
    description: { type: String, required: [true, 'La description est requise'], trim: true },
    club: { type: String, required: [true, 'Le club est requis'], trim: true },
    category: { type: String, enum: CATEGORIES, required: [true, 'La catégorie est requise'] },
    date: { type: Date, required: [true, 'La date est requise'] },
    location: { type: String, required: [true, 'Le lieu est requis'], trim: true },
    capacity: {
      type: Number,
      required: [true, 'La capacité est requise'],
      min: [1, 'La capacité doit être d’au moins 1'],
      validate: { validator: Number.isInteger, message: 'La capacité doit être un nombre entier' },
    },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: { type: String, enum: ['published', 'cancelled'], default: 'published' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Index : la liste est filtrée et triée par date.
eventSchema.index({ date: 1 });

// Champs calculés (non stockés) renvoyés dans le JSON.
eventSchema.virtual('participantsCount').get(function participantsCount() {
  return this.participants ? this.participants.length : 0;
});
eventSchema.virtual('remainingSeats').get(function remainingSeats() {
  return this.capacity - (this.participants ? this.participants.length : 0);
});

// Nettoyage du JSON : on garde "id" (virtuel) et on retire __v.
eventSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Event', eventSchema);
module.exports.CATEGORIES = CATEGORIES;
