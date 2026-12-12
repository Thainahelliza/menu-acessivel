/**
 * api.js
 * Busca o cardápio de um restaurante (RF1 e RF2).
 *
 * O QR Code da mesa guarda uma URL, por exemplo:
 *   https://thainahelliza.github.io/menu-acessivel/api/menu/101.json
 * O app tira dessa URL o código do restaurante (101), chama a API
 * (GET /menu/{codigo}) e recebe um JSON leve com categorias e itens.
 *
 * Se a internet falhar, o app usa a cópia guardada em dados.js,
 * para a pessoa nunca ficar sem o cardápio.
 */
import { CARDAPIOS_LOCAIS } from './dados';

export const URL_API = 'https://thainahelliza.github.io/menu-acessivel/api';
const TEMPO_LIMITE = 4000; // 4 segundos

/**
 * Aceita a URL completa lida no QR Code ou só o código digitado.
 * Devolve o código (ex.: "101") ou null quando não entende o texto.
 */
export function extrairCodigo(texto) {
  if (!texto) return null;
  const limpo = String(texto).trim();
  const daUrl = limpo.match(/\/menu\/([A-Za-z0-9_-]+?)(?:\.json)?\/?$/);
  if (daUrl) return daUrl[1];
  if (/^[A-Za-z0-9_-]{1,20}$/.test(limpo)) return limpo;
  return null;
}

// fetch com tempo limite, para o app não ficar "carregando" para sempre.
async function buscarComLimite(url) {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), TEMPO_LIMITE);
  try {
    const resposta = await fetch(url, { signal: controle.signal });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    return await resposta.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Retorna { cardapio, origem, tempoMs } ou lança um erro com mensagem amigável.
 * origem: "internet" quando veio da API, "copia" quando veio do aparelho.
 */
export async function buscarCardapio(codigo) {
  const inicio = Date.now();
  try {
    const cardapio = await buscarComLimite(`${URL_API}/menu/${codigo}.json`);
    if (!cardapio || !Array.isArray(cardapio.categorias)) throw new Error('formato');
    return { cardapio, origem: 'internet', tempoMs: Date.now() - inicio };
  } catch (erro) {
    const local = CARDAPIOS_LOCAIS[codigo];
    if (local) return { cardapio: local, origem: 'copia', tempoMs: Date.now() - inicio };
    const naoAchou = new Error(
      `Não encontramos o cardápio de código ${codigo}. Confira o QR Code ou peça ajuda ao atendente.`
    );
    naoAchou.amigavel = true;
    throw naoAchou;
  }
}

// Lista usada na tela inicial ("Restaurantes de exemplo", RF6).
export function restaurantesDeExemplo() {
  return Object.values(CARDAPIOS_LOCAIS).map((c) => ({ codigo: c.codigo, nome: c.nome }));
}
