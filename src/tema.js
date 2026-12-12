/**
 * tema.js
 * Perfis de contraste, tamanhos de letra e o "contexto" de configuração.
 *
 * RF4: três perfis prontos. Todas as combinações de cor de texto e fundo
 * passam da relação de contraste de 4,5:1 pedida pela WCAG nível AA
 * (os valores medidos estão no README e no relatório).
 */
import { createContext, useContext } from 'react';

export const PERFIS = {
  amareloPreto: {
    nome: 'Amarelo no preto',
    fundo: '#000000',
    texto: '#FFE14D',
    suave: '#FFFFFF',
    cartao: '#141414',
    borda: '#FFE14D',
    botao: '#FFE14D',
    textoBotao: '#000000',
    destaque: '#FFFFFF',
    textoDestaque: '#000000',
    erro: '#FF8A80',
    barraStatus: 'light',
  },
  pretoBranco: {
    nome: 'Preto no branco',
    fundo: '#FFFFFF',
    texto: '#000000',
    suave: '#333333',
    cartao: '#F2F2F2',
    borda: '#000000',
    botao: '#000000',
    textoBotao: '#FFFFFF',
    destaque: '#000000',
    textoDestaque: '#FFFFFF',
    erro: '#B00020',
    barraStatus: 'dark',
  },
  brancoAzul: {
    nome: 'Branco no azul-escuro',
    fundo: '#0A1F44',
    texto: '#FFFFFF',
    suave: '#DCE6F5',
    cartao: '#13305F',
    borda: '#FFFFFF',
    botao: '#FFFFFF',
    textoBotao: '#0A1F44',
    destaque: '#FFE14D',
    textoDestaque: '#000000',
    erro: '#FFB4AB',
    barraStatus: 'light',
  },
};

// RF3: tamanhos de letra. O texto base já começa em 20 (maior que o comum, 14 a 16).
export const ESCALAS = [1, 1.25, 1.5, 1.75, 2];
export const NOMES_ESCALA = ['Normal', 'Grande', 'Muito grande', 'Enorme', 'Máximo'];

export const CONFIG_PADRAO = {
  perfil: 'amareloPreto', // o perfil que a autora usa no dia a dia
  nivelFonte: 1,          // posição na lista ESCALAS (começa em "Grande")
  vozLigada: true,        // RF7: liga e desliga a leitura em voz alta
};

export const ConfigContext = createContext(null);

// Atalho para qualquer tela pegar cores, tamanho da letra e ações.
export function useConfig() {
  return useContext(ConfigContext);
}
