import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'sqlite',
  schema: './src/**/*.schema.server.ts',
  out: './drizzle',
  // Only Drizzle Studio opens the file. It is the one that the app uses.
  dbCredentials: { url: process.env.DATABASE_PATH || 'data/shelfboxd.db' },
})
