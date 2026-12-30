import { Injectable, Logger } from '@nestjs/common';

export interface OpcaoFrete {
  id: number;
  nome: string;
  precoCentavos: number;
  prazoDias: number | null;
}

interface Servico {
  id: number;
  name: string;
  price: number | string;
  delivery_time?: number;
  has_error?: boolean;
}

// PAC, SEDEX, Jadlog e Loggi
const SERVICOS = '1,2,3,31';

const numero = (valor = '') => Number(valor.replace(',', '.'));

// Tudo vem do arquivo .env (veja .env.example)
function lerConfig() {
  const env = process.env;
  const config = {
    url:
      env.SUPERFRETE_AMBIENTE === 'producao'
        ? 'https://api.superfrete.com'
        : 'https://sandbox.superfrete.com',
    token: env.SUPERFRETE_TOKEN ?? '',
    origem: (env.SUPERFRETE_CEP_ORIGEM ?? '').replace(/\D/g, ''),
    contato: env.SUPERFRETE_CONTATO ?? '',
    weight: numero(env.PACOTE_PESO_KG),
    height: numero(env.PACOTE_ALTURA_CM),
    width: numero(env.PACOTE_LARGURA_CM),
    length: numero(env.PACOTE_COMPRIMENTO_CM),
  };
  const completa =
    config.token &&
    config.origem.length === 8 &&
    config.contato &&
    [config.weight, config.height, config.width, config.length].every(
      (n) => n > 0,
    );
  return completa ? config : null;
}

@Injectable()
export class FreteService {
  private readonly log = new Logger(FreteService.name);

  // Lista vazia = sem cotação; o site usa então o frete fixo por região
  async cotar(cep: string, quantidade: number): Promise<OpcaoFrete[]> {
    const config = lerConfig();
    if (!config) return [];
    const { url, token, origem, contato, ...pacote } = config;

    try {
      const resposta = await fetch(`${url}/api/v0/calculator`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'User-Agent': `Monster3D 1.0 (${contato})`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: { postal_code: origem },
          to: { postal_code: cep },
          services: SERVICOS,
          products: [{ quantity: quantidade, ...pacote }],
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

      const corpo = (await resposta.json()) as
        Servico[] | { services?: Servico[] };
      const servicos = Array.isArray(corpo) ? corpo : (corpo.services ?? []);

      return servicos
        .filter((s) => !s.has_error && Number(s.price) > 0)
        .map((s) => ({
          id: s.id,
          nome: s.name,
          precoCentavos: Math.round(Number(s.price) * 100),
          prazoDias: s.delivery_time ?? null,
        }))
        .sort((a, b) => a.precoCentavos - b.precoCentavos);
    } catch (erro) {
      this.log.warn(`Cotação na SuperFrete falhou: ${(erro as Error).message}`);
      return [];
    }
  }
}
