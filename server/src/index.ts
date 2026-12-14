import { config } from './config.js';
import { createApp } from './app.js';
import { JsonFileEnquiryStore } from './services/enquiryStore.js';
import { EnquiryService } from './services/enquiryService.js';
import { logNotifier } from './services/notifier.js';
import { logger } from './lib/logger.js';

// Swap the store for a database implementation, or add an email notifier, here.
const store = new JsonFileEnquiryStore(config.enquiryFile);
const service = new EnquiryService(store, [logNotifier]);
const app = createApp(service);

app.listen(config.port, () => {
  logger.info(`API listening on http://localhost:${config.port}`, {
    env: config.isProd ? 'production' : 'development',
    enquiryFile: config.enquiryFile,
  });
});
