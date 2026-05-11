import { DataSource } from 'typeorm';
import { databaseConfig } from '../config/database.config';

async function runMigrations() {
  const dataSource = new DataSource(databaseConfig);

  try {
    await dataSource.initialize();
    console.log('Data Source has been initialized!');

    console.log('Running migrations...');
    const migrations = await dataSource.runMigrations();
    console.log(`Migrations executed: ${migrations.length}`);

    if (migrations.length > 0) {
      migrations.forEach((migration) => {
        console.log(`  - ${migration.name}`);
      });
    } else {
      console.log('  No migrations to run (database is up to date)');
    }

    console.log('Migrations completed successfully!');
  } catch (error) {
    console.error('Error during migration:', error);
    process.exit(1);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

runMigrations();
