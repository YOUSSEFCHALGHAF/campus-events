const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Le nom est requis'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'L’email est requis'],
      unique: true,           // crée un index unique -> erreur 11000 si doublon
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email invalide'],
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
      select: false,          // jamais renvoyé par défaut dans les requêtes
    },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    field: { type: String, trim: true, maxlength: 80 }, // filière (optionnel)
  },
  { timestamps: true }
);

// Avant chaque enregistrement : si le mot de passe a changé, on le hache.
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare un mot de passe en clair avec le hash stocké.
userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password);
};

// Quand on convertit en JSON (res.json), on retire le mot de passe et __v.
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
