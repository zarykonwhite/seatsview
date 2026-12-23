import mongoose from 'mongoose';

const ProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true },
    usernameLower: { type: String, required: true, unique: true, index: true },
    role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
    lastActiveAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Profile = mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);

export default Profile;