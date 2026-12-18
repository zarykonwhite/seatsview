// import mongoose, { Schema, Document } from 'mongoose';

// export interface IVenue extends Document {
//   name: string;
//   slug: string;
//   location: string;
//   capacity: number;          // The user-provided capacity
//   officialCapacity?: number; // 🚨 NEW: Your manual override
//   imageUrl: string;
//   sportType: string;
//   views: number;             // 🚨 Web traffic
//   recentViews: number;
//   likes: number;
//   totalReviews: number;
//   createdAt: Date;
// }

// const VenueSchema: Schema = new Schema({
//   name: { type: String, required: true },
//   slug: { type: String, required: true, unique: true },
//   location: { type: String, required: true },
//   capacity: { type: Number, required: true },
//   officialCapacity: { type: Number }, // 🚨 NEW
//   imageUrl: { type: String, required: true },
//   sportType: { type: String, required: true },
//   views: { type: Number, default: 0 },
//   recentViews: { type: Number, default: 0 },
//   likes: { type: Number, default: 0 },
//   totalReviews: { type: Number, default: 0 },
//   createdAt: { type: Date, default: Date.now },
// });

// export default mongoose.models.Venue || mongoose.model<IVenue>('Venue', VenueSchema);


import mongoose, { Schema, Document } from 'mongoose';

export interface IVenue extends Document {
  name: string;
  slug: string;
  location: string;
  capacity: number;
  officialCapacity?: number;
  imageUrl: string;
  sportType: string;
  views: number;
  recentViews: number;
  likes: number;
  totalReviews: number;
  createdAt: Date;
}

const VenueSchema: Schema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  capacity: { type: Number, required: true },
  officialCapacity: { type: Number },
  imageUrl: { type: String, required: true },
  sportType: { type: String, required: true },
  views: { type: Number, default: 0 },
  recentViews: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

// 🚨 ADD TEXT INDEX FOR FAST SEARCHING
VenueSchema.index({ name: 'text', location: 'text', sportType: 'text' });

export default mongoose.models.Venue || mongoose.model<IVenue>('Venue', VenueSchema);