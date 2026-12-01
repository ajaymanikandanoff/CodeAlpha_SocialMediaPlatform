import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    caption: { type: String, default: '', maxlength: 2200, trim: true },
    images: [{ type: String }],
    hashtags: [{ type: String, lowercase: true, index: true }],
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    bookmarksCount: { type: Number, default: 0 },
    reports: [
      {
        reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        reason: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

postSchema.virtual('imageUrls').get(function imageUrls() {
  return this.images.map((name) => `/uploads/${name}`);
});

postSchema.index({ createdAt: -1 });
postSchema.index({ caption: 'text', hashtags: 'text' });

export default mongoose.model('Post', postSchema);
