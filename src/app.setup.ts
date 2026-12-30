import type { NestExpressApplication } from '@nestjs/platform-express';
import { fileURLToPath } from 'node:url';
import { pastaFotos } from './banco/banco.js';

// Funciona a partir de src/ (testes) e de dist/ (servidor). Os caminhos ficam
// escritos por extenso para a Vercel saber que precisa publicar essas pastas.
const paginas = fileURLToPath(new URL('../public', import.meta.url));
const designSystem = fileURLToPath(
  new URL('../monster-design-system', import.meta.url),
);

export function setupStaticFiles(app: NestExpressApplication) {
  app.useStaticAssets(paginas);
  app.useStaticAssets(designSystem, {
    prefix: '/design-system/',
  });
  app.useStaticAssets(pastaFotos(), {
    prefix: '/fotos/',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });
}
