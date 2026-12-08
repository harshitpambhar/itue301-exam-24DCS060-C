require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

async function seedDatabase() {
  await connectDB();

  // Seed at least 3 hubs (including one with isOperational: false)
  const existingHubs = await Hub.countDocuments();
  if (existingHubs === 0) {
    await Hub.insertMany([
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Surat Diamond Hub',
        city: 'Surat',
        pincode: '395003',
        isOperational: true,
      },
      {
        name: 'Vadodara North Depot',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: false,
      },
    ]);
    console.log('Seeded 3 hubs (1 non-operational).');
  } else {
    console.log(`Hubs already exist (${existingHubs} found). Skipping hub seed.`);
  }

  // Seed an agent account directly in MongoDB (role: 'agent')
  const agentEmail = 'agent@swiftparcel.in';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    await Customer.create({
      name: 'Ravi Agent',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log('Seeded agent account: agent@swiftparcel.in / Agent@123');
  }

  // Seed a sample customer account
  const customerEmail = 'harshit@swiftparcel.in';
  const existingCustomer = await Customer.findOne({ email: customerEmail });
  if (!existingCustomer) {
    const hashedPassword = await bcrypt.hash('Customer@123', 10);
    await Customer.create({
      name: 'Harshit Pambhar',
      email: customerEmail,
      password: hashedPassword,
      phone: '9876500001',
      role: 'customer',
    });
    console.log('Seeded customer account: harshit@swiftparcel.in / Customer@123');
  }

  await mongoose.disconnect();
  console.log('Seed completed.');
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
