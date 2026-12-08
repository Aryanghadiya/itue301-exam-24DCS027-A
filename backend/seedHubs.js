require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');

const sampleHubs = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: true,
  },
  {
    name: 'Vadodara Maintenance Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();
    const existingCount = await Hub.countDocuments();
    if (existingCount > 0) {
      console.log(`Hubs already exist (${existingCount} found). Skipping seed.`);
    } else {
      const inserted = await Hub.insertMany(sampleHubs);
      console.log(`Seeded ${inserted.length} hubs successfully.`);
    }
  } catch (err) {
    console.error('Failed to seed hubs:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedHubs();
