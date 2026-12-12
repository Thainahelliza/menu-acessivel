/**
 * Tela 1: Início
 * Ponto de partida: ler o QR Code da mesa, digitar o código ou abrir
 * um dos restaurantes de exemplo (RF1 e RF6).
 */
import React, { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { useConfig } from '../tema';
import { Botao, Texto, Titulo } from '../componentes';
import { extrairCodigo, restaurantesDeExemplo } from '../api';

export default function InicioTela({ irPara, ultimo }) {
  const { cores, fs } = useConfig();
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState('');

  function abrirDigitado() {
    const c = extrairCodigo(codigo);
    if (!c) {
      setErro('Digite o código que aparece embaixo do QR Code da mesa. Exemplo: 101.');
      return;
    }
    setErro('');
    irPara('cardapio', { codigo: c });
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Titulo tamanho={30}>Menu Acessível</Titulo>
      <Texto cor={cores.suave} estilo={{ marginBottom: 20 }}>
        O cardápio que todo mundo consegue ler.
      </Texto>

      <Botao
        titulo="Ler QR Code da mesa"
        dica="Abre a câmera para ler o QR Code"
        onPress={() => irPara('leitor')}
        estilo={{ minHeight: 72, marginBottom: 28 }}
      />

      <Titulo tamanho={22}>Ou digite o código da mesa</Titulo>
      <TextInput
        value={codigo}
        onChangeText={(t) => { setCodigo(t); setErro(''); }}
        placeholder="Exemplo: 101"
        placeholderTextColor={cores.suave}
        keyboardType="number-pad"
        returnKeyType="go"
        onSubmitEditing={abrirDigitado}
        accessibilityLabel="Código da mesa"
        style={{
          minHeight: 60,
          borderWidth: 3,
          borderColor: erro ? cores.erro : cores.borda,
          borderRadius: 14,
          paddingHorizontal: 16,
          color: cores.texto,
          backgroundColor: cores.cartao,
          fontSize: fs(24),
          marginBottom: 8,
        }}
      />
      {erro ? (
        <Texto cor={cores.erro} peso="700" accessibilityLiveRegion="polite" estilo={{ marginBottom: 8 }}>
          {erro}
        </Texto>
      ) : null}
      <Botao titulo="Abrir cardápio" variante="contorno" onPress={abrirDigitado} estilo={{ marginBottom: 28 }} />

      {ultimo ? (
        <View style={{ marginBottom: 28 }}>
          <Titulo tamanho={22}>Último cardápio aberto</Titulo>
          <Botao
            titulo={ultimo.nome}
            variante="contorno"
            acessibilidade={`Abrir de novo o cardápio de ${ultimo.nome}`}
            onPress={() => irPara('cardapio', { codigo: ultimo.codigo })}
          />
        </View>
      ) : null}

      <Titulo tamanho={22}>Restaurantes de exemplo</Titulo>
      <Texto tamanho={18} cor={cores.suave} estilo={{ marginBottom: 10 }}>
        Cardápios fictícios para testar o app.
      </Texto>
      {restaurantesDeExemplo().map((r) => (
        <Botao
          key={r.codigo}
          titulo={`${r.nome} (${r.codigo})`}
          variante="contorno"
          acessibilidade={`Abrir cardápio de ${r.nome}, código ${r.codigo}`}
          onPress={() => irPara('cardapio', { codigo: r.codigo })}
          estilo={{ marginBottom: 10 }}
        />
      ))}

      <Botao
        titulo="Ajustes: letra, cores e voz"
        onPress={() => irPara('ajustes')}
        estilo={{ marginTop: 18 }}
      />
    </ScrollView>
  );
}
