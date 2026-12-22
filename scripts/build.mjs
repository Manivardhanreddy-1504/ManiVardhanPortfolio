import { cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
await rm(root + 'dist', { recursive: true, force: true });
await cp(root + 'public', root + 'dist', { recursive: true });
console.log('Production site is ready in dist/.');
