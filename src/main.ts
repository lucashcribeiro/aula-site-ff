import './env.js'; // primeiro, para as configurações valerem nos outros imports
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { setupStaticFiles } from './app.setup.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  setupStaticFiles(app);
  await app.listen(process.env.PORT ?? 3000);
}
// Sem await: a Vercel trava se o carregamento do módulo esperar o listen
void bootstrap();
