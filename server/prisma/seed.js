import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  const defaultFolders = [
    { name: 'Marvel', color: '#e62429' },
    { name: 'DC Comics', color: '#0074d9' },
    { name: 'Image Comics', color: '#000000' },
    { name: 'Dark Horse', color: '#8b0000' },
    { name: 'Indie', color: '#2ecc71' },
    { name: 'Manga', color: '#ff6b6b' }
  ];
  
  for (const folder of defaultFolders) {
    await prisma.folder.upsert({
      where: { name_parentId: { name: folder.name, parentId: null } },
      update: {},
      create: folder
    });
  }
  
  const defaultTags = [
    { name: 'Action', color: '#ef4444' },
    { name: 'Adventure', color: '#f97316' },
    { name: 'Comedy', color: '#eab308' },
    { name: 'Drama', color: '#84cc16' },
    { name: 'Fantasy', color: '#22c55e' },
    { name: 'Horror', color: '#14b8a6' },
    { name: 'Mystery', color: '#06b6d4' },
    { name: 'Sci-Fi', color: '#3b82f6' },
    { name: 'Superhero', color: '#8b5cf6' },
    { name: 'Romance', color: '#ec4899' }
  ];
  
  for (const tag of defaultTags) {
    await prisma.tag.upsert({
      where: { name: tag.name },
      update: {},
      create: tag
    });
  }
  
  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
