/**
 * armazenamento.js
 * Guarda as preferências da pessoa no próprio celular (AsyncStorage),
 * para que o tamanho da letra e o perfil de cor continuem iguais
 * na próxima vez que o app abrir (RF3, RF4 e RF7).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_CONFIG = '@menuacessivel:config';
const CHAVE_ULTIMO = '@menuacessivel:ultimoCardapio';

async function ler(chave) {
  try {
    const texto = await AsyncStorage.getItem(chave);
    return texto ? JSON.parse(texto) : null;
  } catch (erro) {
    console.warn('Erro ao ler dados salvos:', erro);
    return null;
  }
}

async function gravar(chave, valor) {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
  } catch (erro) {
    console.warn('Erro ao salvar dados:', erro);
  }
}

export const carregarConfig = () => ler(CHAVE_CONFIG);
export const salvarConfig = (config) => gravar(CHAVE_CONFIG, config);
export const carregarUltimoCardapio = () => ler(CHAVE_ULTIMO);
export const salvarUltimoCardapio = (resumo) => gravar(CHAVE_ULTIMO, resumo);
