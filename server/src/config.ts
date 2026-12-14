import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
/** Project root (works from both server/src and server/dist) */
export const rootDir = path.resolve(here, '..', '..');

const isProd = process.env.NODE_ENV === 'production';

export const config = {
  // API_PORT wins. PORT is only used in production (set by most hosts), so a stray PORT
  // in a dev shell cannot collide with the Vite dev server.
  port: Number(process.env.API_PORT ?? (isProd ? process.env.PORT : undefined) ?? 3001),
  isProd,
  enquiryFile: path.resolve(rootDir, process.env.ENQUIRY_FILE ?? 'server/data/enquiries.json'),
  /** Built frontend, served by Express in production */
  staticDir: path.resolve(rootDir, 'dist'),
};
