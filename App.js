/**
 * Menu Acessível
 * O cardápio que todo mundo consegue ler.
 * Aplicativo para pessoas com baixa visão lerem o cardápio de restaurantes
 * sozinhas: QR Code da mesa, letra que cresce, alto contraste e voz.
 *
 * Projeto Integrador App Developer (APP20262E), Centro Universitário ENIAC
 * Autora: Thaina Bitencourt (RA 202972017)
 * Tecnologia: React Native com Expo (roda no Expo Snack, no Expo Go e no navegador)
 *
 * Este arquivo é o ponto de entrada. Ele:
 *  1. carrega as preferências salvas (letra, cores e voz);
 *  2. entrega essas preferências para todas as telas pelo ConfigContext;
 *  3. controla a navegação entre as 5 telas (uma pilha simples);
 *  4. controla a leitura em voz alta, para só um item falar por vez.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, BackHandler, PixelRatio, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { CONFIG_PADRAO, ConfigContext, ESCALAS, NOMES_ESCALA, PERFIS } from './src/tema';
import * as armazenamento from './src/armazenamento';
import { falar, pararDeFalar } from './src/voz';
import InicioTela from './src/telas/InicioTela';
import LeitorQRTela from './src/telas/LeitorQRTela';
import CardapioTela from './src/telas/CardapioTela';
import ItemTela from './src/telas/ItemTela';
import AjustesTela from './src/telas/AjustesTela';

const TITULOS = {
  inicio: 'Menu Acessível',
  leitor: 'Ler QR Code',
  cardapio: 'Cardápio',
  item: 'Detalhes do prato',
  ajustes: 'Ajustes',
};

export default function App() {
  const [carregado, setCarregado] = useState(false);
  const [config, setConfig] = useState(CONFIG_PADRAO);
  const [ultimo, setUltimo] = useState(null); // último cardápio aberto
  const [falando, setFalando] = useState(null); // id do item que está sendo lido
  const [pilha, setPilha] = useState([{ nome: 'inicio', params: {} }]);
  const rota = pilha[pilha.length - 1];

  /* -------- Carrega as preferências salvas quando o app abre -------- */
  useEffect(() => {
    (async () => {
      const salvo = await armazenamento.carregarConfig();
      if (salvo) setConfig({ ...CONFIG_PADRAO, ...salvo });
      setUltimo(await armazenamento.carregarUltimoCardapio());
      setCarregado(true);
    })();
  }, []);

  // Sempre que a pessoa muda um ajuste, salva no aparelho.
  useEffect(() => {
    if (carregado) armazenamento.salvarConfig(config);
  }, [config, carregado]);

  /* ----------------------------- Navegação ----------------------------- */
  const irPara = useCallback((nome, params = {}, opcoes = {}) => {
    pararDeFalar();
    setFalando(null);
    setPilha((p) => (opcoes.substituir ? [...p.slice(0, -1), { nome, params }] : [...p, { nome, params }]));
  }, []);

  const voltar = useCallback(() => {
    pararDeFalar();
    setFalando(null);
    setPilha((p) => (p.length > 1 ? p.slice(0, -1) : p));
  }, []);

  // Botão "voltar" do Android volta uma tela em vez de fechar o app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pilha.length > 1) { voltar(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [pilha.length, voltar]);

  /* --------------------------- Voz (RF5) --------------------------- */
  // Toca no "Ouvir": começa a ler. Toca de novo: para.
  const alternarFala = useCallback((id, texto) => {
    if (falando === id) {
      pararDeFalar();
      setFalando(null);
      return;
    }
    setFalando(id);
    falar(texto, () => setFalando((atual) => (atual === id ? null : atual)));
  }, [falando]);

  const aoAbrirCardapio = useCallback((resumo) => {
    setUltimo(resumo);
    armazenamento.salvarUltimoCardapio(resumo);
  }, []);

  /* --------------- Valores que todas as telas enxergam --------------- */
  const valorContexto = useMemo(() => {
    const escala = ESCALAS[config.nivelFonte];
    return {
      config,
      setConfig,
      cores: PERFIS[config.perfil] || PERFIS.amareloPreto,
      fs: (tamanho) => Math.round(tamanho * escala),
      nomeEscala: NOMES_ESCALA[config.nivelFonte],
      mudarFonte: (passo) =>
        setConfig((c) => ({ ...c, nivelFonte: Math.min(ESCALAS.length - 1, Math.max(0, c.nivelFonte + passo)) })),
      restaurarPadrao: () => setConfig(CONFIG_PADRAO),
      falando,
      alternarFala,
    };
  }, [config, falando, alternarFala]);

  const cores = valorContexto.cores;
  const fs = valorContexto.fs;

  if (!carregado) {
    return (
      <View style={[estilos.centro, { backgroundColor: '#000' }]}>
        <ActivityIndicator size="large" color="#FFE14D" />
      </View>
    );
  }

  function renderizarTela() {
    const p = rota.params;
    switch (rota.nome) {
      case 'leitor':
        return <LeitorQRTela irPara={irPara} voltar={voltar} />;
      case 'cardapio':
        return <CardapioTela key={p.codigo} codigo={p.codigo} irPara={irPara} voltar={voltar} aoAbrirCardapio={aoAbrirCardapio} />;
      case 'item':
        return <ItemTela item={p.item} categoria={p.categoria} restaurante={p.restaurante} voltar={voltar} />;
      case 'ajustes':
        return <AjustesTela voltar={voltar} />;
      default:
        return <InicioTela irPara={irPara} ultimo={ultimo} />;
    }
  }

  const noInicio = rota.nome === 'inicio';
  const tituloTela = noInicio ? '' : TITULOS[rota.nome];
  // A barra do topo soma o tamanho escolhido no app com o tamanho de fonte do Android
  // (Configurações > Tela > Tamanho da fonte) e para em 24, para "Voltar" e "Aa Ajustes"
  // sempre caberem lado a lado. Correção feita depois do teste real no S23 Ultra.
  const escalaSistema = PixelRatio.getFontScale();
  const fsTopo = Math.min(fs(18) * escalaSistema, 24);
  const tituloNaLinha = fs(18) * escalaSistema <= 20; // só cabe na mesma linha com letra pequena

  return (
    <ConfigContext.Provider value={valorContexto}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }}>
          <StatusBar style={cores.barraStatus} />
          {/* Barra do topo: Voltar, título da tela e atalho para os Ajustes.
              A letra do topo cresce até um limite (26) para os botões nunca saírem da tela.
              Com letra muito grande, o título desce para uma segunda linha. */}
          <View style={[estilos.topo, { borderBottomColor: cores.borda }]}>
            <View style={estilos.linhaTopo}>
              {noInicio ? <View /> : (
                <TouchableOpacity
                  onPress={voltar}
                  accessibilityRole="button"
                  accessibilityLabel="Voltar"
                  style={[estilos.botaoTopo, { borderColor: cores.borda }]}
                >
                  <Text allowFontScaling={false} style={{ color: cores.texto, fontSize: fsTopo, fontWeight: '700' }}>‹ Voltar</Text>
                </TouchableOpacity>
              )}
              {tituloNaLinha ? (
                <Text allowFontScaling={false} accessibilityRole="header" numberOfLines={2} style={[estilos.tituloTopo, { color: cores.texto, fontSize: fsTopo }]}>
                  {tituloTela}
                </Text>
              ) : null}
              {rota.nome === 'ajustes' ? <View /> : (
                <TouchableOpacity
                  onPress={() => irPara('ajustes')}
                  accessibilityRole="button"
                  accessibilityLabel="Ajustes de letra, cores e voz"
                  style={[estilos.botaoTopo, { borderColor: cores.borda }]}
                >
                  <Text allowFontScaling={false} style={{ color: cores.texto, fontSize: fsTopo, fontWeight: '700' }}>Aa Ajustes</Text>
                </TouchableOpacity>
              )}
            </View>
            {!tituloNaLinha && tituloTela ? (
              <Text allowFontScaling={false} accessibilityRole="header" style={{ color: cores.texto, fontSize: fsTopo, fontWeight: '700', marginTop: 8 }}>
                {tituloTela}
              </Text>
            ) : null}
          </View>
          <View style={{ flex: 1, backgroundColor: cores.fundo }}>{renderizarTela()}</View>
        </SafeAreaView>
      </SafeAreaProvider>
    </ConfigContext.Provider>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topo: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 3,
  },
  linhaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tituloTopo: { flex: 1, fontWeight: '700', textAlign: 'center' },
  botaoTopo: {
    minHeight: 52,
    minWidth: 52,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
