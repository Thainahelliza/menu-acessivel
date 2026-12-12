/**
 * Tela 2: Leitor de QR Code (RF1)
 * Usa a câmera do celular (expo-camera) para ler o QR Code da mesa.
 * Tem botão de lanterna, porque restaurante costuma ter pouca luz,
 * e uma saída para digitar o código caso a câmera não funcione.
 */
import React, { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useConfig } from '../tema';
import { Botao, Texto, Titulo } from '../componentes';
import { extrairCodigo } from '../api';

export default function LeitorQRTela({ irPara, voltar }) {
  const { cores } = useConfig();
  const [permissao, pedirPermissao] = useCameraPermissions();
  const [lanterna, setLanterna] = useState(false);
  const [erro, setErro] = useState('');
  const jaLeu = useRef(false); // evita abrir o cardápio duas vezes seguidas

  function aoLer({ data }) {
    if (jaLeu.current) return;
    const codigo = extrairCodigo(data);
    if (!codigo) {
      setErro('Esse QR Code não é de um cardápio. Tente outro ou digite o código.');
      return;
    }
    jaLeu.current = true;
    irPara('cardapio', { codigo }, { substituir: true });
  }

  if (!permissao) {
    return <Texto estilo={{ padding: 20 }}>Preparando a câmera...</Texto>;
  }

  if (!permissao.granted) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Titulo>Precisamos da câmera</Titulo>
        <Texto estilo={{ marginBottom: 20 }}>
          Para ler o QR Code da mesa, o app precisa usar a câmera. Nenhuma foto é salva.
        </Texto>
        <Botao titulo="Permitir câmera" onPress={pedirPermissao} estilo={{ marginBottom: 12 }} />
        <Botao titulo="Prefiro digitar o código" variante="contorno" onPress={voltar} />
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        enableTorch={lanterna}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={aoLer}
        accessibilityLabel="Câmera aberta. Aponte para o QR Code da mesa."
      />
      <View style={{ padding: 16, backgroundColor: cores.fundo, gap: 10 }}>
        <Texto peso="700" accessibilityLiveRegion="polite">
          {erro || 'Aponte a câmera para o QR Code da mesa.'}
        </Texto>
        <Botao
          titulo={lanterna ? 'Desligar lanterna' : 'Ligar lanterna'}
          variante="contorno"
          onPress={() => setLanterna(!lanterna)}
        />
        <Botao titulo="Digitar o código" variante="contorno" onPress={voltar} />
      </View>
    </View>
  );
}
