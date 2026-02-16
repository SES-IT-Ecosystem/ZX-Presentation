import { defineConfig } from '@mikro-orm/postgresql';

export default defineConfig({
  dbName: 'zameenx_dev',
  host: 'localhost',
  port: 5432,
  user: 'harikirannaik',
  password: '',
  entities: ['dist/**/*.entity.js'],
  entitiesTs: ['src/**/*.entity.ts'],
  migrations: {
    path: 'dist/migrations',
    pathTs: 'src/migrations',
  },
});
