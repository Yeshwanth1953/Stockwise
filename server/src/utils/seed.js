import dotenv from 'dotenv';

dotenv.config();

import connectDB from '../config/db.js';
import User from '../models/User.js';
import InventoryItem from '../models/InventoryItem.js';
import Activity from '../models/Activity.js';
import Transaction from '../models/Transaction.js';

// Generic placeholder data for development/demo screenshots. Real GAAC data
// will be entered by the club once the application is finished - this seed
// is intentionally not GAAC-specific.
const run = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany(),
    InventoryItem.deleteMany(),
    Activity.deleteMany(),
    Transaction.deleteMany(),
  ]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
  });

  await User.create({
    name: 'Mentor User',
    email: 'mentor@example.com',
    password: 'mentor123',
    role: 'mentor',
  });

  const items = await InventoryItem.insertMany([
    {
      name: 'Acrylic Sheet (A4)',
      category: 'consumable',
      unit: 'pcs',
      quantity: 40,
      minThreshold: 10,
      purchasePrice: 60,
      supplier: 'Local Supplier',
      purchaseDate: new Date('2026-07-10'),
      createdBy: admin._id,
    },
    {
      name: 'Jumper Wires (Pack)',
      category: 'consumable',
      unit: 'pack',
      quantity: 4,
      minThreshold: 5,
      purchasePrice: 80,
      supplier: 'Online Store',
      purchaseDate: new Date('2026-08-01'),
      createdBy: admin._id,
    },
    {
      name: 'M3 Screws (Box)',
      category: 'consumable',
      unit: 'box',
      quantity: 12,
      minThreshold: 3,
      purchasePrice: 120,
      supplier: 'Hardware Shop',
      purchaseDate: new Date('2026-08-05'),
      createdBy: admin._id,
    },
    {
      name: 'Brushless Motor',
      category: 'equipment',
      unit: 'pcs',
      quantity: 6,
      minThreshold: 2,
      purchasePrice: 650,
      status: 'available',
      supplier: 'Parts Co',
      purchaseDate: new Date('2026-09-01'),
      createdBy: admin._id,
    },
    {
      name: 'Flight Controller Board',
      category: 'equipment',
      unit: 'pcs',
      quantity: 3,
      minThreshold: 1,
      purchasePrice: 2200,
      status: 'available',
      supplier: 'Parts Co',
      purchaseDate: new Date('2026-09-01'),
      createdBy: admin._id,
    },
    {
      name: 'RC Transmitter',
      category: 'equipment',
      unit: 'pcs',
      quantity: 2,
      minThreshold: 1,
      purchasePrice: 4500,
      status: 'available',
      supplier: 'RC Store',
      purchaseDate: new Date('2026-06-15'),
      createdBy: admin._id,
    },
    {
      name: 'Digital Multimeter',
      category: 'equipment',
      unit: 'pcs',
      quantity: 2,
      minThreshold: 1,
      purchasePrice: 900,
      status: 'available',
      supplier: 'Tools Supplier',
      purchaseDate: new Date('2026-05-20'),
      createdBy: admin._id,
    },
  ]);

  const activities = await Activity.insertMany([
    {
      type: 'project',
      name: 'Sample Robotics Build',
      description: 'Demo project used to test inventory and finance linking',
      status: 'ongoing',
      startDate: new Date('2026-09-10'),
      teamMembers: ['Member A', 'Member B'],
      createdBy: admin._id,
    },
    {
      type: 'event',
      name: 'Sample Tech Showcase',
      description: 'Demo event used to test expenditure/revenue tracking',
      status: 'planned',
      startDate: new Date('2026-11-01'),
      teamMembers: ['Member C'],
      createdBy: admin._id,
    },
  ]);

  await Transaction.insertMany([
    {
      type: 'budget',
      amount: 50000,
      category: 'Annual Budget',
      date: new Date('2026-07-01'),
      description: 'Annual budget allocation',
      createdBy: admin._id,
    },
    {
      type: 'purchase',
      amount: 2400,
      category: 'Electronics',
      item: items[3]._id,
      date: new Date('2026-09-01'),
      description: 'Purchased brushless motors',
      createdBy: admin._id,
    },
    {
      type: 'expense',
      amount: 1500,
      category: 'Project Materials',
      activity: activities[0]._id,
      date: new Date('2026-09-12'),
      description: 'Materials for robotics build',
      createdBy: admin._id,
    },
    {
      type: 'income',
      amount: 1000,
      category: 'Event Revenue',
      activity: activities[1]._id,
      date: new Date('2026-11-02'),
      description: 'Showcase entry fees',
      createdBy: admin._id,
    },
  ]);

  console.log('Seed data created.');
  console.log('Admin login:  admin@example.com / admin123');
  console.log('Mentor login: mentor@example.com / mentor123');
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
