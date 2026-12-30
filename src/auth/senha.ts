import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function gerarHash(senha: string): string {
  const sal = randomBytes(16);
  return `${sal.toString('hex')}:${scryptSync(senha, sal, 64).toString('hex')}`;
}

export function conferirSenha(senha: string, hash: string): boolean {
  const [sal, chave] = hash.split(':');
  return timingSafeEqual(
    Buffer.from(chave, 'hex'),
    scryptSync(senha, Buffer.from(sal, 'hex'), 64),
  );
}
