import type { NestExpressApplication } from '@nestjs/platform-express';
import { fileURLToPath } from 'node:url';
import { pastaFotos } from './banco/banco.js';

// Funciona a partir de src/ (testes) e de dist/ (servidor)
const fromRoot = (folder: string) =>
  fileURLToPath(new URL(`../${folder}`, import.meta.url));

export function setupStaticFiles(app: NestExpressApplication) {
  app.useStaticAssets(fromRoot('public'));
  app.useStaticAssets(fromRoot('monster-design-system'), {
    prefix: '/design-system/',
  });
  app.useStaticAssets(pastaFotos(), {
    prefix: '/fotos/',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });
}
