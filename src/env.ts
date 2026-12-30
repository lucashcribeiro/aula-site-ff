import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Configurações locais, como o token do frete (o arquivo .env é opcional)
const env = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(env)) process.loadEnvFile(env);
