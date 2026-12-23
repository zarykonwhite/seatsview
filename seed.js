const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// ─── Safe env loading (#47) ──────────────────────────────────────────────────
function loadEnv() {
  const envPath = path.resolve(__dirname, '.env.local');
  if (!fs.existsSync(envPath)) {
    console.error('❌ .env.local not found at', envPath);
    process.exit(1);
  }
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/^\s*MONGODB_URI\s*=\s*(.+)\s*$/m);
  if (!match) {
    console.error('❌ MONGODB_URI not found in .env.local');
    process.exit(1);
  }
  // Strip optional surrounding quotes and trailing \r
  return match[1].trim().replace(/^['"]|['"]$/g, '');
}

const MONGODB_URI = loadEnv();

// ─── Safety guard (#47) ──────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  console.error('❌ Refusing to run seed in production (would wipe all venues).');
  process.exit(1);
}

// ─── Schema (mirrors models/Venue.ts) ────────────────────────────────────────
const VenueSchema = new mongoose.Schema({
  name: String,
  slug: String,
  location: String,
  capacity: Number,
  imageUrl: String,
  sportType: String,
  views: Number,
  recentViews: Number,
  likes: Number,
  totalReviews: Number,
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const Venue = mongoose.models.Venue || mongoose.model('Venue', VenueSchema);

const venuesToSeed = [
  {
    name: 'Centre Court',
    slug: 'centre-court',
    location: 'Wimbledon, London, England',
    capacity: 14979,
    imageUrl: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=600&auto=format&fit=crop',
    sportType: 'Tennis',
    views: 7800000,
    recentViews: 12000,
    likes: 2800,
    totalReviews: 84500,
    isVerified: true,
  },
  {
    name: 'Rod Laver Arena',
    slug: 'rod-laver-arena',
    location: 'Melbourne Park, Melbourne, Australia',
    capacity: 10000,
    imageUrl: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=600&auto=format&fit=crop',
    sportType: 'Tennis',
    views: 3300000,
    recentViews: 950000,
    likes: 1200000,
    totalReviews: 12000,
    isVerified: true,
  },
  {
    name: 'Arthur Ashe Stadium',
    slug: 'arthur-ashe-stadium',
    location: 'Flushing Meadows, New York, USA',
    capacity: 14000,
    imageUrl: 'https://images.unsplash.com/photo-1560012057-4372e14c5085?q=80&w=600&auto=format&fit=crop',
    sportType: 'Tennis',
    views: 5300000,
    recentViews: 45000,
    likes: 1500,
    totalReviews: 35000,
    isVerified: true,
  },
  {
    name: 'Court Philippe-Chatrier',
    slug: 'court-philippe-chatrier',
    location: 'Roland Garros, Paris, France',
    capacity: 12075,
    imageUrl: 'https://images.unsplash.com/photo-1526676037777-05a232554f77?q=80&w=600&auto=format&fit=crop',
    sportType: 'Tennis',
    views: 3700000,
    recentViews: 8000,
    likes: 900,
    totalReviews: 25000,
    isVerified: true,
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected!');
    await Venue.deleteMany({});
    await Venue.insertMany(venuesToSeed);
    console.log('✅ Database seeded with slugs!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exitCode = 1;
  } finally {
    mongoose.connection.close();
    console.log('Database connection closed.');
  }
}
seedDatabase();