import { NestFactory } from '@nestjs/core';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { setupStaticFiles } from './app.setup.js';

// Configurações locais, como o token do frete (o arquivo .env é opcional)
const env = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(env)) process.loadEnvFile(env);

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  setupStaticFiles(app);
  await app.listen(process.env.PORT ?? 3000);
}
// Sem await: a Vercel trava se o carregamento do módulo esperar o listen
void bootstrap();
