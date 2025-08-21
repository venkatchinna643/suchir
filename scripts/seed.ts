#!/usr/bin/env tsx

import { seedDatabase } from '../lib/seed-data';

async function main() {
  try {
    console.log('Starting database seed...');
    await seedDatabase();
    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

main();