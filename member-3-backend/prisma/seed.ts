import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@urbanmobility.com' },
    update: {},
    create: {
      email: 'admin@urbanmobility.com',
      username: 'admin',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isActive: true,
      emailVerified: true,
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create test user
  const testPassword = await bcrypt.hash('test123', 12);
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      username: 'testuser',
      passwordHash: testPassword,
      firstName: 'Test',
      lastName: 'User',
      role: 'USER',
      isActive: true,
      emailVerified: true,
    },
  });
  console.log('✅ Created test user:', testUser.email);

  // Create sample reports
  const reports = [
    {
      title: 'Monthly Network Performance',
      type: 'Performance',
      format: 'PDF',
      status: 'Ready',
      filePath: '/reports/monthly-performance.pdf',
      fileSizeBytes: BigInt(2400000),
      generatedBy: admin.id,
      generatedAt: new Date('2026-02-01'),
    },
    {
      title: 'Environmental Impact Audit',
      type: 'Environmental',
      format: 'PDF',
      status: 'Ready',
      filePath: '/reports/environmental-audit.pdf',
      fileSizeBytes: BigInt(1800000),
      generatedBy: admin.id,
      generatedAt: new Date('2026-02-05'),
    },
    {
      title: 'Weekly Traffic Anomalies',
      type: 'Security',
      format: 'CSV',
      status: 'Generating',
      fileSizeBytes: BigInt(850000),
    },
  ];

  for (const report of reports) {
    await prisma.report.create({ data: report });
  }
  console.log(`✅ Created ${reports.length} sample reports`);

  // Create sample saved locations for test user
  const locations = [
    {
      userId: testUser.id,
      locationType: 'home',
      name: 'Home',
      address: 'Koramangala, Bengaluru',
      latitude: 12.9352,
      longitude: 77.6245,
    },
    {
      userId: testUser.id,
      locationType: 'work',
      name: 'Work',
      address: 'Whitefield, Bengaluru',
      latitude: 12.9698,
      longitude: 77.7500,
    },
  ];

  for (const location of locations) {
    await prisma.savedLocation.create({ data: location });
  }
  console.log(`✅ Created ${locations.length} saved locations`);

  // Create sample system settings
  const settings = [
    {
      key: 'site_name',
      value: { value: 'Urban Mobility Platform' },
      description: 'Application name',
    },
    {
      key: 'maintenance_mode',
      value: { enabled: false },
      description: 'Enable maintenance mode',
    },
    {
      key: 'max_upload_size',
      value: { bytes: 5242880 },
      description: 'Maximum file upload size in bytes',
    },
  ];

  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }
  console.log(`✅ Created ${settings.length} system settings`);

  console.log('✅ Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
