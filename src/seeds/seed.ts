import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { User } from '../entities/user.entity';
import { databaseConfig } from '../config/database.config';

const seedUsers = [
  {
    username: 'admin',
    password: 'admin123',
    name: '系统管理员',
    role: Role.ADMIN,
    email: 'admin@example.com',
  },
  {
    username: 'dealer',
    password: 'dealer123',
    name: '张三 - 经销商',
    role: Role.DEALER,
    email: 'dealer@example.com',
  },
  {
    username: 'warehouse',
    password: 'warehouse123',
    name: '李四 - 仓库管理员',
    role: Role.WAREHOUSE,
    email: 'warehouse@example.com',
  },
  {
    username: 'inspector',
    password: 'inspector123',
    name: '王五 - 质检员',
    role: Role.INSPECTOR,
    email: 'inspector@example.com',
  },
  {
    username: 'cs',
    password: 'cs123',
    name: '赵六 - 客服',
    role: Role.CUSTOMER_SERVICE,
    email: 'cs@example.com',
  },
];

async function runSeed() {
  const AppDataSource = new DataSource(databaseConfig);

  try {
    await AppDataSource.initialize();
    console.log('Data Source has been initialized for seeding!');

    const userRepository = AppDataSource.getRepository(User);

    for (const userData of seedUsers) {
      const existingUser = await userRepository.findOne({
        where: { username: userData.username },
      });

      if (existingUser) {
        console.log(`User ${userData.username} already exists, skipping...`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = userRepository.create({
        username: userData.username,
        password: hashedPassword,
        name: userData.name,
        role: userData.role,
        email: userData.email,
        isActive: true,
      });

      await userRepository.save(user);
      console.log(`Created user: ${userData.username} (${userData.role})`);
    }

    console.log('');
    console.log('========================================');
    console.log('Seeding completed successfully!');
    console.log('========================================');
    console.log('');
    console.log('Test accounts created:');
    console.log('--------------------------------------------------');
    console.log('| Username    | Password     | Role             |');
    console.log('--------------------------------------------------');
    console.log('| admin       | admin123     | admin            |');
    console.log('| dealer      | dealer123    | dealer           |');
    console.log('| warehouse   | warehouse123 | warehouse        |');
    console.log('| inspector   | inspector123 | inspector        |');
    console.log('| cs          | cs123        | customer_service |');
    console.log('--------------------------------------------------');
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
  }
}

runSeed();
