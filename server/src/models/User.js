import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9._]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    bio: { type: String, default: '', maxlength: 280 },
    location: { type: String, default: '', maxlength: 80 },
    website: { type: String, default: '', maxlength: 120 },
    avatar: { type: String, default: '' },
    cover: { type: String, default: '' },
    isPrivate: { type: Boolean, default: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    followersCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
    postsCount: { type: Number, default: 0 },
    lastSeen: { type: Date, default: Date.now },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

userSchema.virtual('avatarUrl').get(function avatarUrl() {
  return this.avatar ? `/uploads/${this.avatar}` : '';
});

userSchema.virtual('coverUrl').get(function coverUrl() {
  return this.cover ? `/uploads/${this.cover}` : '';
});

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.index({ fullName: 'text', username: 'text', bio: 'text' });

export default mongoose.model('User', userSchema);
