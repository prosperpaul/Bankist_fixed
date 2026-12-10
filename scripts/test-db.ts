import { prisma } from '../lib/db';

async function main() {
  const userCount = await prisma.user.count();
  const accountCount = await prisma.account.count();
  const txCount = await prisma.transaction.count();
  console.log(
    `DB connection OK. users=${userCount}, accounts=${accountCount}, transactions=${txCount}`
  );
}

main()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('DB connection failed:', err);
    process.exit(1);
  });
