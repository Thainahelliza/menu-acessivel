/**
 * formatos.js
 * Funções pequenas de texto: preço na tela e preço falado pela voz.
 */

// 52.9 -> "R$ 52,90"
export function precoNaTela(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

// 52.9 -> "52 reais e 90 centavos" (a voz lê melhor do que "R$ 52,90")
export function precoFalado(valor) {
  const centavosTotais = Math.round(Number(valor) * 100);
  const reais = Math.floor(centavosTotais / 100);
  const centavos = centavosTotais % 100;
  const parteReais = reais === 1 ? '1 real' : `${reais} reais`;
  if (centavos === 0) return parteReais;
  return `${parteReais} e ${centavos} centavos`;
}

// Texto completo que a voz lê para um item (RF5: nome, descrição e preço).
export function textoParaFalar(item) {
  return `${item.nome}. ${item.descricao} Preço: ${precoFalado(item.preco)}.`;
}
