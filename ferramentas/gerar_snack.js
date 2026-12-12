/**
 * gerar_snack.js
 * Junta todos os arquivos do app em um só (snack/App.js), para colar no Expo Snack
 * sem precisar criar pasta por pasta. Rodar com: node ferramentas/gerar_snack.js
 */
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const ordem = [
  'src/tema.js', 'src/armazenamento.js', 'src/dados.js', 'src/api.js', 'src/formatos.js', 'src/voz.js',
  'src/componentes.js', 'src/telas/InicioTela.js', 'src/telas/LeitorQRTela.js', 'src/telas/CardapioTela.js',
  'src/telas/ItemTela.js', 'src/telas/AjustesTela.js', 'App.js',
];

const cabecalho = `/**
 * Menu Acessível (versão em arquivo único para o Expo Snack)
 * O cardápio que todo mundo consegue ler.
 * Projeto Integrador App Developer (APP20262E), Centro Universitário ENIAC
 * Autora: Thaina Bitencourt (RA 202972017)
 * Código organizado em pastas: https://github.com/Thainahelliza/menu-acessivel
 *
 * Este arquivo junta todos os arquivos do projeto em um só, na ordem:
 * tema, armazenamento, dados, API, formatos, voz, componentes, as 5 telas e o App.
 * Dependências (o Snack oferece "Add dependency" sozinho): expo-camera, expo-speech,
 * @react-native-async-storage/async-storage e react-native-safe-area-context.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, BackHandler, PixelRatio, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Speech from 'expo-speech';
`;

let corpo = '';
for (const arq of ordem) {
  let txt = fs.readFileSync(path.join(raiz, arq), 'utf8');
  txt = txt.replace(/^import[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '');
  if (arq !== 'App.js') {
    txt = txt.replace(/^export default function /gm, 'function ');
  }
  txt = txt.replace(/^export (const|function|async function) /gm, '$1 ');
  txt = txt.replace(/\barmazenamento\./g, '');
  corpo += `\n/* =================== ${arq} =================== */\n` + txt.trim() + '\n';
}
const destino = path.join(raiz, 'snack', 'App.js');
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, cabecalho + corpo);
console.log('Gerado', destino, fs.statSync(destino).size, 'bytes');
