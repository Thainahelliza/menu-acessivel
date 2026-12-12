/**
 * Tela 5: Ajustes (RF7)
 * Um lugar só para escolher o tamanho da letra (RF3), o perfil de cor (RF4)
 * e ligar ou desligar a voz (RF5). Tudo vale para o app inteiro e fica salvo.
 */
import React from 'react';
import { ScrollView, TouchableOpacity, View, Text } from 'react-native';
import { PERFIS, useConfig } from '../tema';
import { BarraFonte, Botao, Cartao, Texto, Titulo } from '../componentes';
import { falar } from '../voz';

function Opcao({ marcada, titulo, onPress, amostra }) {
  const { cores, fs } = useConfig();
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: marcada }}
      accessibilityLabel={titulo}
      style={{
        minHeight: 64,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: 14,
        borderWidth: marcada ? 4 : 2,
        borderColor: cores.borda,
        marginBottom: 10,
      }}
    >
      <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 3, borderColor: cores.texto, alignItems: 'center', justifyContent: 'center' }}>
        {marcada ? <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: cores.texto }} /> : null}
      </View>
      {/* Nome em cima e amostra embaixo: assim o nome ganha a largura toda e
          "azul-escuro" não quebra no meio da palavra com letra grande (teste no S23). */}
      <View style={{ flex: 1 }}>
        <Text style={{ color: cores.texto, fontSize: fs(20), fontWeight: marcada ? '700' : '400' }}>{titulo}</Text>
        {amostra ? (
          <View style={{ alignSelf: 'flex-start', marginTop: 6, backgroundColor: amostra.fundo, borderColor: cores.borda, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 2 }}>
            <Text style={{ color: amostra.texto, fontSize: fs(16), fontWeight: '700' }}>Aa</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

export default function AjustesTela({ voltar }) {
  const { config, setConfig, restaurarPadrao } = useConfig();

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Titulo>Tamanho da letra</Titulo>
      <BarraFonte />
      <Cartao>
        <Texto>Exemplo: Lasanha à bolonhesa, R$ 52,90</Texto>
      </Cartao>

      <Titulo estilo={{ marginTop: 10 }}>Cores da tela</Titulo>
      <View accessibilityRole="radiogroup">
        {Object.entries(PERFIS).map(([chave, p]) => (
          <Opcao
            key={chave}
            titulo={p.nome}
            amostra={p}
            marcada={config.perfil === chave}
            onPress={() => setConfig({ ...config, perfil: chave })}
          />
        ))}
      </View>

      <Titulo estilo={{ marginTop: 10 }}>Leitura em voz alta</Titulo>
      <View accessibilityRole="radiogroup">
        <Opcao titulo="Voz ligada" marcada={config.vozLigada} onPress={() => setConfig({ ...config, vozLigada: true })} />
        <Opcao titulo="Voz desligada" marcada={!config.vozLigada} onPress={() => setConfig({ ...config, vozLigada: false })} />
      </View>
      {config.vozLigada ? (
        <Botao
          titulo="Testar a voz"
          variante="contorno"
          onPress={() => falar('Olá! Esta é a voz do Menu Acessível.')}
          estilo={{ marginBottom: 20 }}
        />
      ) : null}

      <Botao titulo="Pronto, voltar" onPress={voltar} estilo={{ marginBottom: 12 }} />
      <Botao titulo="Voltar ao padrão" variante="contorno" onPress={restaurarPadrao} />
    </ScrollView>
  );
}
