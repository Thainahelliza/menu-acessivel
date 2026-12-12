/**
 * voz.js
 * Leitura em voz alta (Text-to-Speech) com o expo-speech (RF5).
 * Usa a voz em português do próprio celular, sem internet e sem custo.
 */
import * as Speech from 'expo-speech';

export function falar(texto, aoTerminar) {
  Speech.stop(); // se já estava lendo outra coisa, para antes
  Speech.speak(texto, {
    language: 'pt-BR',
    rate: 0.95,
    onDone: aoTerminar,
    onStopped: aoTerminar,
    onError: aoTerminar,
  });
}

export function pararDeFalar() {
  Speech.stop();
}
