const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('johndoe123', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: { 
      role: 'INSTRUCTOR', 
      password: hash,
      name: 'John Doe'
    },
    create: {
      email: 'john@doe.com',
      name: 'John Doe',
      password: hash,
      role: 'INSTRUCTOR'
    }
  });
  
  console.log('Admin user created:', user);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
