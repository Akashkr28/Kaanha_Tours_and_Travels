import { config } from './config.js';
import { createApp } from './app.js';
import { JsonFileEnquiryStore, PrismaEnquiryStore } from './services/enquiryStore.js';
import { EnquiryService } from './services/enquiryService.js';
import { logNotifier } from './services/notifier.js';
import { logger } from './lib/logger.js';

// Enquiries go to Postgres when a database is configured (production), else to a JSON file.
// Add an email or WhatsApp notifier alongside logNotifier here.
const store = process.env.DATABASE_URL
  ? new PrismaEnquiryStore((await import('./lib/prisma.js')).prisma)
  : new JsonFileEnquiryStore(config.enquiryFile);
const service = new EnquiryService(store, [logNotifier]);
const app = createApp(service);

app.listen(config.port, () => {
  logger.info(`API listening on http://localhost:${config.port}`, {
    env: config.isProd ? 'production' : 'development',
    enquiries: process.env.DATABASE_URL ? 'postgres' : config.enquiryFile,
  });
});
