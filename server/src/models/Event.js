import mongoose from 'mongoose';

export const CATEGORIES = ['sport', 'culture', 'sciences', 'autre'];
export const STATUSES = ['published', 'cancelled'];

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    description: { type: String, required: true, trim: true },
    club: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: { type: String, enum: STATUSES, default: 'published' },
  },
  { timestamps: true }
);

// Index pour la liste triée par date et la recherche par catégorie (NF-P1)
eventSchema.index({ date: 1 });
eventSchema.index({ category: 1, date: 1 });

export const Event = mongoose.model('Event', eventSchema);
