/**
 * Tela 3: Cardápio (RF2)
 * Mostra as categorias e os itens, um embaixo do outro, em lista que rola.
 * No topo ficam o ajuste rápido de letra (RF3) e atalhos para cada categoria.
 * Cada item tem botão "Ouvir" (RF5) e "Detalhes".
 */
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useConfig } from '../tema';
import { BarraFonte, Botao, Cartao, Etiqueta, Texto, Titulo } from '../componentes';
import { buscarCardapio } from '../api';
import { precoNaTela, textoParaFalar, precoFalado } from '../formatos';

export default function CardapioTela({ codigo, irPara, voltar, aoAbrirCardapio }) {
  const { cores, config, falando, alternarFala } = useConfig();
  const [estado, setEstado] = useState({ carregando: true });
  const rolagem = useRef(null);
  const posicoes = useRef({}); // onde cada categoria começa na tela

  useEffect(() => {
    let ativo = true;
    buscarCardapio(codigo)
      .then((r) => {
        if (!ativo) return;
        setEstado({ carregando: false, ...r });
        aoAbrirCardapio({ codigo: r.cardapio.codigo, nome: r.cardapio.nome });
      })
      .catch((e) => ativo && setEstado({ carregando: false, erro: e.amigavel ? e.message : 'Não foi possível abrir o cardápio.' }));
    return () => { ativo = false; };
  }, [codigo]);

  if (estado.carregando) {
    return (
      <View style={{ padding: 20, alignItems: 'center' }} accessible accessibilityLabel="Carregando cardápio">
        <ActivityIndicator size="large" color={cores.texto} />
        <Texto estilo={{ marginTop: 12 }}>Abrindo o cardápio...</Texto>
      </View>
    );
  }

  if (estado.erro) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Titulo>Cardápio não encontrado</Titulo>
        <Texto estilo={{ marginBottom: 20 }} accessibilityLiveRegion="polite">{estado.erro}</Texto>
        <Botao titulo="Tentar de novo" onPress={voltar} />
      </ScrollView>
    );
  }

  const { cardapio, origem } = estado;

  return (
    <ScrollView ref={rolagem} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Titulo tamanho={28}>{cardapio.nome}</Titulo>
      <Texto tamanho={16} cor={cores.suave} estilo={{ marginBottom: 14 }}>
        {origem === 'internet'
          ? 'Cardápio atualizado pela internet.'
          : 'Sem conexão com o servidor: mostrando a cópia salva no aparelho.'}
      </Texto>

      <BarraFonte />

      <Texto tamanho={18} peso="700" estilo={{ marginBottom: 8 }}>Ir direto para:</Texto>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {cardapio.categorias.map((cat) => (
          <Botao
            key={cat.id}
            titulo={cat.nome}
            variante="contorno"
            acessibilidade={`Ir para ${cat.nome}`}
            onPress={() => rolagem.current?.scrollTo({ y: posicoes.current[cat.id] || 0, animated: true })}
          />
        ))}
      </View>

      {cardapio.categorias.map((cat) => (
        <View key={cat.id} onLayout={(e) => { posicoes.current[cat.id] = e.nativeEvent.layout.y; }}>
          <Titulo tamanho={26} estilo={{ marginTop: 10, borderBottomWidth: 3, borderBottomColor: cores.borda, paddingBottom: 4 }}>
            {cat.nome}
          </Titulo>
          {cat.itens.map((item) => {
            const lendoEste = falando === item.id;
            return (
              <Cartao key={item.id}>
                {item.destaque ? <Etiqueta texto="Sugestão da casa" /> : null}
                <View
                  accessible
                  accessibilityLabel={`${item.nome}. ${precoFalado(item.preco)}. ${item.descricao}`}
                >
                  <Texto tamanho={22} peso="700">{item.nome}</Texto>
                  <Texto tamanho={24} peso="700" estilo={{ marginVertical: 4 }}>{precoNaTela(item.preco)}</Texto>
                  <Texto tamanho={18} cor={cores.suave}>{item.descricao}</Texto>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                  {config.vozLigada ? (
                    <Botao
                      titulo={lendoEste ? 'Parar' : 'Ouvir'}
                      acessibilidade={lendoEste ? `Parar leitura de ${item.nome}` : `Ouvir ${item.nome}`}
                      onPress={() => alternarFala(item.id, textoParaFalar(item))}
                      estilo={{ flexGrow: 1, minWidth: 120 }}
                    />
                  ) : null}
                  <Botao
                    titulo="Detalhes"
                    variante="contorno"
                    acessibilidade={`Ver detalhes de ${item.nome}`}
                    onPress={() => irPara('item', { item, categoria: cat.nome, restaurante: cardapio.nome })}
                    estilo={{ flexGrow: 1, minWidth: 120 }}
                  />
                </View>
              </Cartao>
            );
          })}
        </View>
      ))}

      <Botao titulo="Voltar ao topo" variante="contorno" onPress={() => rolagem.current?.scrollTo({ y: 0, animated: true })} />
    </ScrollView>
  );
}
