/**
 * componentes.js
 * Peças reutilizadas em todas as telas. Todas seguem as mesmas regras:
 *  - letra sem serifa, que cresce junto com o ajuste de fonte (RNF2, RF3);
 *  - área de toque com no mínimo 56 de altura (RNF3 pede 48);
 *  - nome e papel informados ao leitor de tela, TalkBack ou VoiceOver (RNF4).
 */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useConfig } from './tema';

// Texto que respeita o perfil de cor e o tamanho escolhido.
export function Texto({ tamanho = 20, peso = '400', cor, estilo, children, ...resto }) {
  const { cores, fs } = useConfig();
  return (
    <Text
      style={[
        { color: cor || cores.texto, fontSize: fs(tamanho), lineHeight: fs(tamanho) * 1.35, fontWeight: peso },
        estilo,
      ]}
      {...resto}
    >
      {children}
    </Text>
  );
}

// Título de seção, marcado como "cabeçalho" para o leitor de tela pular de um para outro.
export function Titulo({ children, tamanho = 26, estilo }) {
  return (
    <Texto tamanho={tamanho} peso="700" accessibilityRole="header" estilo={[{ marginBottom: 8 }, estilo]}>
      {children}
    </Texto>
  );
}

// Botão grande. variante "cheio" (fundo colorido) ou "contorno" (só a borda).
export function Botao({ titulo, onPress, variante = 'cheio', acessibilidade, dica, estilo, desativado }) {
  const { cores, fs } = useConfig();
  const cheio = variante === 'cheio';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={desativado}
      accessibilityRole="button"
      accessibilityLabel={acessibilidade || titulo}
      accessibilityHint={dica}
      accessibilityState={{ disabled: !!desativado }}
      activeOpacity={0.7}
      style={[
        {
          minHeight: 56,
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderRadius: 14,
          borderWidth: 3,
          borderColor: cores.botao,
          backgroundColor: cheio ? cores.botao : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: desativado ? 0.5 : 1,
        },
        estilo,
      ]}
    >
      <Text
        style={{
          color: cheio ? cores.textoBotao : cores.texto,
          fontSize: fs(20),
          lineHeight: fs(20) * 1.3,
          fontWeight: '700',
          textAlign: 'center',
        }}
      >
        {titulo}
      </Text>
    </TouchableOpacity>
  );
}

// Caixa com borda, usada para cada item do cardápio.
export function Cartao({ children, estilo, ...resto }) {
  const { cores } = useConfig();
  return (
    <View
      style={[
        { backgroundColor: cores.cartao, borderColor: cores.borda, borderWidth: 2, borderRadius: 16, padding: 16, marginBottom: 14 },
        estilo,
      ]}
      {...resto}
    >
      {children}
    </View>
  );
}

// Etiqueta pequena e chamativa (ex.: "Sugestão da casa").
export function Etiqueta({ texto }) {
  const { cores, fs } = useConfig();
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: cores.destaque, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 8 }}>
      <Text style={{ color: cores.textoDestaque, fontSize: fs(16), fontWeight: '700' }}>{texto}</Text>
    </View>
  );
}

// Barra "A-  tamanho  A+" que aparece no cardápio e nas configurações (RF3).
export function BarraFonte() {
  const { config, mudarFonte, nomeEscala, cores, fs } = useConfig();
  const fsNome = Math.min(fs(18), 26); // o nome do tamanho não cresce além de 26 para caber entre A- e A+
  const noMinimo = config.nivelFonte === 0;
  const noMaximo = config.nivelFonte === 4;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
      <Botao
        titulo="A-"
        variante="contorno"
        acessibilidade="Diminuir letra"
        onPress={() => mudarFonte(-1)}
        desativado={noMinimo}
        estilo={{ minWidth: 72 }}
      />
      <View style={{ flex: 1, alignItems: 'center' }} accessible accessibilityLabel={`Tamanho da letra: ${nomeEscala}`}>
        <Texto tamanho={16} cor={cores.suave} estilo={{ fontSize: Math.min(fs(16), 22), lineHeight: Math.min(fs(16), 22) * 1.3 }}>Letra</Texto>
        <Texto tamanho={18} peso="700" estilo={{ textAlign: 'center', fontSize: fsNome, lineHeight: fsNome * 1.3 }}>{nomeEscala}</Texto>
      </View>
      <Botao
        titulo="A+"
        variante="contorno"
        acessibilidade="Aumentar letra"
        onPress={() => mudarFonte(1)}
        desativado={noMaximo}
        estilo={{ minWidth: 72 }}
      />
    </View>
  );
}
