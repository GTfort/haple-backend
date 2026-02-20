import prisma from '../src/config/database';

const categories = [
  'Food & Beverage',
  'Tutoring',
  'Handmade Crafts',
  'Clothing',
  'Electronics',
  'Services',
  'Other',
];

async function main() {
  console.log('Seeding categories...');
  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log('Seeding completed.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
