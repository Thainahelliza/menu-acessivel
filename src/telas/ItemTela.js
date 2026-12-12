/**
 * Tela 4: Detalhe do item
 * Mostra um prato só, com letra ainda maior, e o botão de ouvir (RF5).
 */
import React from 'react';
import { ScrollView } from 'react-native';
import { useConfig } from '../tema';
import { Botao, Cartao, Etiqueta, Texto, Titulo } from '../componentes';
import { precoNaTela, textoParaFalar } from '../formatos';

export default function ItemTela({ item, categoria, restaurante, voltar }) {
  const { cores, config, falando, alternarFala } = useConfig();
  const lendo = falando === item.id;

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Texto tamanho={18} cor={cores.suave} estilo={{ marginBottom: 6 }}>
        {restaurante} · {categoria}
      </Texto>
      {item.destaque ? <Etiqueta texto="Sugestão da casa" /> : null}
      <Titulo tamanho={32}>{item.nome}</Titulo>
      <Texto tamanho={34} peso="700" estilo={{ marginBottom: 16 }}>{precoNaTela(item.preco)}</Texto>

      <Cartao>
        <Texto tamanho={22}>{item.descricao}</Texto>
      </Cartao>

      {config.vozLigada ? (
        <Botao
          titulo={lendo ? 'Parar leitura' : 'Ouvir este prato'}
          onPress={() => alternarFala(item.id, textoParaFalar(item))}
          estilo={{ minHeight: 72, marginBottom: 12 }}
        />
      ) : (
        <Texto tamanho={18} cor={cores.suave} estilo={{ marginBottom: 12 }}>
          A leitura em voz alta está desligada nos Ajustes.
        </Texto>
      )}
      <Botao titulo="Voltar ao cardápio" variante="contorno" onPress={voltar} />
    </ScrollView>
  );
}
