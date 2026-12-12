/**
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

/* =================== src/tema.js =================== */
/**
 * tema.js
 * Perfis de contraste, tamanhos de letra e o "contexto" de configuração.
 *
 * RF4: três perfis prontos. Todas as combinações de cor de texto e fundo
 * passam da relação de contraste de 4,5:1 pedida pela WCAG nível AA
 * (os valores medidos estão no README e no relatório).
 */

const PERFIS = {
  amareloPreto: {
    nome: 'Amarelo no preto',
    fundo: '#000000',
    texto: '#FFE14D',
    suave: '#FFFFFF',
    cartao: '#141414',
    borda: '#FFE14D',
    botao: '#FFE14D',
    textoBotao: '#000000',
    destaque: '#FFFFFF',
    textoDestaque: '#000000',
    erro: '#FF8A80',
    barraStatus: 'light',
  },
  pretoBranco: {
    nome: 'Preto no branco',
    fundo: '#FFFFFF',
    texto: '#000000',
    suave: '#333333',
    cartao: '#F2F2F2',
    borda: '#000000',
    botao: '#000000',
    textoBotao: '#FFFFFF',
    destaque: '#000000',
    textoDestaque: '#FFFFFF',
    erro: '#B00020',
    barraStatus: 'dark',
  },
  brancoAzul: {
    nome: 'Branco no azul-escuro',
    fundo: '#0A1F44',
    texto: '#FFFFFF',
    suave: '#DCE6F5',
    cartao: '#13305F',
    borda: '#FFFFFF',
    botao: '#FFFFFF',
    textoBotao: '#0A1F44',
    destaque: '#FFE14D',
    textoDestaque: '#000000',
    erro: '#FFB4AB',
    barraStatus: 'light',
  },
};

// RF3: tamanhos de letra. O texto base já começa em 20 (maior que o comum, 14 a 16).
const ESCALAS = [1, 1.25, 1.5, 1.75, 2];
const NOMES_ESCALA = ['Normal', 'Grande', 'Muito grande', 'Enorme', 'Máximo'];

const CONFIG_PADRAO = {
  perfil: 'amareloPreto', // o perfil que a autora usa no dia a dia
  nivelFonte: 1,          // posição na lista ESCALAS (começa em "Grande")
  vozLigada: true,        // RF7: liga e desliga a leitura em voz alta
};

const ConfigContext = createContext(null);

// Atalho para qualquer tela pegar cores, tamanho da letra e ações.
function useConfig() {
  return useContext(ConfigContext);
}

/* =================== src/armazenamento.js =================== */
/**
 * js
 * Guarda as preferências da pessoa no próprio celular (AsyncStorage),
 * para que o tamanho da letra e o perfil de cor continuem iguais
 * na próxima vez que o app abrir (RF3, RF4 e RF7).
 */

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

const carregarConfig = () => ler(CHAVE_CONFIG);
const salvarConfig = (config) => gravar(CHAVE_CONFIG, config);
const carregarUltimoCardapio = () => ler(CHAVE_ULTIMO);
const salvarUltimoCardapio = (resumo) => gravar(CHAVE_ULTIMO, resumo);

/* =================== src/dados.js =================== */
/**
 * dados.js (arquivo GERADO por ferramentas/gerar_dados.py, não editar à mão)
 * Cópia dos cardápios do banco, para o app funcionar mesmo sem internet.
 */
const CARDAPIOS_LOCAIS = {
  "101": {
    "codigo": "101",
    "nome": "Cantina Bella Nonna",
    "categorias": [
      {
        "id": 1,
        "nome": "Entradas",
        "itens": [
          {
            "id": 1,
            "nome": "Bruschetta de tomate",
            "descricao": "Quatro fatias de pão italiano tostado com tomate, manjericão e azeite. Contém glúten.",
            "preco": 24.9,
            "destaque": false
          },
          {
            "id": 2,
            "nome": "Pão de alho",
            "descricao": "Porção com seis pedaços de pão de alho assado na hora. Contém glúten e leite.",
            "preco": 18.0,
            "destaque": false
          }
        ]
      },
      {
        "id": 2,
        "nome": "Massas",
        "itens": [
          {
            "id": 3,
            "nome": "Lasanha à bolonhesa",
            "descricao": "Massa fresca em camadas com molho de carne moída, presunto e queijo gratinado. Serve uma pessoa. Contém glúten e leite.",
            "preco": 52.9,
            "destaque": true
          },
          {
            "id": 4,
            "nome": "Espaguete ao sugo",
            "descricao": "Espaguete com molho de tomate caseiro e manjericão. Opção vegetariana. Contém glúten.",
            "preco": 39.9,
            "destaque": false
          },
          {
            "id": 5,
            "nome": "Nhoque de batata ao molho branco",
            "descricao": "Nhoque feito na casa com molho branco cremoso e queijo parmesão. Contém glúten e leite.",
            "preco": 44.9,
            "destaque": false
          }
        ]
      },
      {
        "id": 3,
        "nome": "Sobremesas",
        "itens": [
          {
            "id": 6,
            "nome": "Pudim de leite",
            "descricao": "Fatia de pudim de leite condensado com calda de caramelo. Contém leite e ovo.",
            "preco": 14.0,
            "destaque": false
          },
          {
            "id": 7,
            "nome": "Tiramisu",
            "descricao": "Doce gelado com biscoito, café e creme de mascarpone. Contém glúten, leite e ovo.",
            "preco": 19.9,
            "destaque": true
          }
        ]
      },
      {
        "id": 4,
        "nome": "Bebidas",
        "itens": [
          {
            "id": 8,
            "nome": "Suco de laranja natural",
            "descricao": "Copo de 300 ml, feito na hora, sem açúcar.",
            "preco": 12.0,
            "destaque": false
          },
          {
            "id": 9,
            "nome": "Refrigerante lata",
            "descricao": "Lata de 350 ml. Sabores: cola, guaraná ou laranja.",
            "preco": 7.5,
            "destaque": false
          },
          {
            "id": 10,
            "nome": "Água mineral sem gás",
            "descricao": "Garrafa de 500 ml.",
            "preco": 5.0,
            "destaque": false
          }
        ]
      }
    ]
  },
  "102": {
    "codigo": "102",
    "nome": "Sabor da Terra Comida Caseira",
    "categorias": [
      {
        "id": 5,
        "nome": "Pratos do dia",
        "itens": [
          {
            "id": 11,
            "nome": "Prato feito de frango grelhado",
            "descricao": "Arroz, feijão, salada de alface e tomate, batata frita e filé de frango grelhado.",
            "preco": 29.9,
            "destaque": true
          },
          {
            "id": 12,
            "nome": "Feijoada completa",
            "descricao": "Servida aos sábados. Acompanha arroz, couve, farofa, torresmo e laranja.",
            "preco": 42.9,
            "destaque": false
          },
          {
            "id": 13,
            "nome": "Omelete com salada",
            "descricao": "Omelete de três ovos com queijo e tomate, arroz e salada. Opção vegetariana. Contém ovo e leite.",
            "preco": 24.0,
            "destaque": false
          }
        ]
      },
      {
        "id": 6,
        "nome": "Porções",
        "itens": [
          {
            "id": 14,
            "nome": "Mandioca frita",
            "descricao": "Porção para duas pessoas, servida com molho de alho.",
            "preco": 28.0,
            "destaque": false
          },
          {
            "id": 15,
            "nome": "Bolinho de arroz",
            "descricao": "Doze unidades. Contém glúten, leite e ovo.",
            "preco": 22.0,
            "destaque": false
          }
        ]
      },
      {
        "id": 7,
        "nome": "Bebidas",
        "itens": [
          {
            "id": 16,
            "nome": "Suco de maracujá",
            "descricao": "Copo de 300 ml, feito com a fruta.",
            "preco": 10.0,
            "destaque": false
          },
          {
            "id": 17,
            "nome": "Café coado",
            "descricao": "Xícara de café passado na hora.",
            "preco": 5.0,
            "destaque": false
          }
        ]
      }
    ]
  },
  "103": {
    "codigo": "103",
    "nome": "Lanchonete Ponto Certo",
    "categorias": [
      {
        "id": 8,
        "nome": "Lanches",
        "itens": [
          {
            "id": 18,
            "nome": "X-salada",
            "descricao": "Pão, hambúrguer de carne, queijo, alface, tomate e maionese. Contém glúten, leite e ovo.",
            "preco": 26.9,
            "destaque": true
          },
          {
            "id": 19,
            "nome": "X-burguer",
            "descricao": "Pão, hambúrguer de carne e queijo. Contém glúten e leite.",
            "preco": 22.9,
            "destaque": false
          },
          {
            "id": 20,
            "nome": "Misto quente",
            "descricao": "Pão de forma com presunto e queijo na chapa. Contém glúten e leite.",
            "preco": 14.0,
            "destaque": false
          },
          {
            "id": 21,
            "nome": "Sanduíche natural de frango",
            "descricao": "Pão integral, frango desfiado, cenoura ralada e alface. Contém glúten.",
            "preco": 18.9,
            "destaque": false
          }
        ]
      },
      {
        "id": 9,
        "nome": "Pastéis",
        "itens": [
          {
            "id": 22,
            "nome": "Pastel de carne",
            "descricao": "Pastel grande com carne moída temperada. Contém glúten.",
            "preco": 12.0,
            "destaque": false
          },
          {
            "id": 23,
            "nome": "Pastel de queijo",
            "descricao": "Pastel grande com queijo muçarela. Contém glúten e leite.",
            "preco": 12.0,
            "destaque": false
          },
          {
            "id": 24,
            "nome": "Pastel de palmito",
            "descricao": "Pastel grande com palmito e molho branco. Contém glúten e leite.",
            "preco": 13.5,
            "destaque": false
          }
        ]
      },
      {
        "id": 10,
        "nome": "Bebidas",
        "itens": [
          {
            "id": 25,
            "nome": "Caldo de cana",
            "descricao": "Copo de 300 ml, puro ou com limão.",
            "preco": 9.0,
            "destaque": false
          },
          {
            "id": 26,
            "nome": "Vitamina de banana",
            "descricao": "Copo de 400 ml com banana, leite e aveia. Contém leite e glúten.",
            "preco": 11.0,
            "destaque": false
          },
          {
            "id": 27,
            "nome": "Café expresso",
            "descricao": "Xícara pequena.",
            "preco": 6.0,
            "destaque": false
          }
        ]
      }
    ]
  }
};

/* =================== src/api.js =================== */
/**
 * api.js
 * Busca o cardápio de um restaurante (RF1 e RF2).
 *
 * O QR Code da mesa guarda uma URL, por exemplo:
 *   https://thainahelliza.github.io/menu-acessivel/api/menu/101.json
 * O app tira dessa URL o código do restaurante (101), chama a API
 * (GET /menu/{codigo}) e recebe um JSON leve com categorias e itens.
 *
 * Se a internet falhar, o app usa a cópia guardada em dados.js,
 * para a pessoa nunca ficar sem o cardápio.
 */

const URL_API = 'https://thainahelliza.github.io/menu-acessivel/api';
const TEMPO_LIMITE = 4000; // 4 segundos

/**
 * Aceita a URL completa lida no QR Code ou só o código digitado.
 * Devolve o código (ex.: "101") ou null quando não entende o texto.
 */
function extrairCodigo(texto) {
  if (!texto) return null;
  const limpo = String(texto).trim();
  const daUrl = limpo.match(/\/menu\/([A-Za-z0-9_-]+?)(?:\.json)?\/?$/);
  if (daUrl) return daUrl[1];
  if (/^[A-Za-z0-9_-]{1,20}$/.test(limpo)) return limpo;
  return null;
}

// fetch com tempo limite, para o app não ficar "carregando" para sempre.
async function buscarComLimite(url) {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), TEMPO_LIMITE);
  try {
    const resposta = await fetch(url, { signal: controle.signal });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    return await resposta.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Retorna { cardapio, origem, tempoMs } ou lança um erro com mensagem amigável.
 * origem: "internet" quando veio da API, "copia" quando veio do aparelho.
 */
async function buscarCardapio(codigo) {
  const inicio = Date.now();
  try {
    const cardapio = await buscarComLimite(`${URL_API}/menu/${codigo}.json`);
    if (!cardapio || !Array.isArray(cardapio.categorias)) throw new Error('formato');
    return { cardapio, origem: 'internet', tempoMs: Date.now() - inicio };
  } catch (erro) {
    const local = CARDAPIOS_LOCAIS[codigo];
    if (local) return { cardapio: local, origem: 'copia', tempoMs: Date.now() - inicio };
    const naoAchou = new Error(
      `Não encontramos o cardápio de código ${codigo}. Confira o QR Code ou peça ajuda ao atendente.`
    );
    naoAchou.amigavel = true;
    throw naoAchou;
  }
}

// Lista usada na tela inicial ("Restaurantes de exemplo", RF6).
function restaurantesDeExemplo() {
  return Object.values(CARDAPIOS_LOCAIS).map((c) => ({ codigo: c.codigo, nome: c.nome }));
}

/* =================== src/formatos.js =================== */
/**
 * formatos.js
 * Funções pequenas de texto: preço na tela e preço falado pela voz.
 */

// 52.9 -> "R$ 52,90"
function precoNaTela(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

// 52.9 -> "52 reais e 90 centavos" (a voz lê melhor do que "R$ 52,90")
function precoFalado(valor) {
  const centavosTotais = Math.round(Number(valor) * 100);
  const reais = Math.floor(centavosTotais / 100);
  const centavos = centavosTotais % 100;
  const parteReais = reais === 1 ? '1 real' : `${reais} reais`;
  if (centavos === 0) return parteReais;
  return `${parteReais} e ${centavos} centavos`;
}

// Texto completo que a voz lê para um item (RF5: nome, descrição e preço).
function textoParaFalar(item) {
  return `${item.nome}. ${item.descricao} Preço: ${precoFalado(item.preco)}.`;
}

/* =================== src/voz.js =================== */
/**
 * voz.js
 * Leitura em voz alta (Text-to-Speech) com o expo-speech (RF5).
 * Usa a voz em português do próprio celular, sem internet e sem custo.
 */

function falar(texto, aoTerminar) {
  Speech.stop(); // se já estava lendo outra coisa, para antes
  Speech.speak(texto, {
    language: 'pt-BR',
    rate: 0.95,
    onDone: aoTerminar,
    onStopped: aoTerminar,
    onError: aoTerminar,
  });
}

function pararDeFalar() {
  Speech.stop();
}

/* =================== src/componentes.js =================== */
/**
 * componentes.js
 * Peças reutilizadas em todas as telas. Todas seguem as mesmas regras:
 *  - letra sem serifa, que cresce junto com o ajuste de fonte (RNF2, RF3);
 *  - área de toque com no mínimo 56 de altura (RNF3 pede 48);
 *  - nome e papel informados ao leitor de tela, TalkBack ou VoiceOver (RNF4).
 */



// Texto que respeita o perfil de cor e o tamanho escolhido.
function Texto({ tamanho = 20, peso = '400', cor, estilo, children, ...resto }) {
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
function Titulo({ children, tamanho = 26, estilo }) {
  return (
    <Texto tamanho={tamanho} peso="700" accessibilityRole="header" estilo={[{ marginBottom: 8 }, estilo]}>
      {children}
    </Texto>
  );
}

// Botão grande. variante "cheio" (fundo colorido) ou "contorno" (só a borda).
function Botao({ titulo, onPress, variante = 'cheio', acessibilidade, dica, estilo, desativado }) {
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
function Cartao({ children, estilo, ...resto }) {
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
function Etiqueta({ texto }) {
  const { cores, fs } = useConfig();
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: cores.destaque, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 8 }}>
      <Text style={{ color: cores.textoDestaque, fontSize: fs(16), fontWeight: '700' }}>{texto}</Text>
    </View>
  );
}

// Barra "A-  tamanho  A+" que aparece no cardápio e nas configurações (RF3).
function BarraFonte() {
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

/* =================== src/telas/InicioTela.js =================== */
/**
 * Tela 1: Início
 * Ponto de partida: ler o QR Code da mesa, digitar o código ou abrir
 * um dos restaurantes de exemplo (RF1 e RF6).
 */





function InicioTela({ irPara, ultimo }) {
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

/* =================== src/telas/LeitorQRTela.js =================== */
/**
 * Tela 2: Leitor de QR Code (RF1)
 * Usa a câmera do celular (expo-camera) para ler o QR Code da mesa.
 * Tem botão de lanterna, porque restaurante costuma ter pouca luz,
 * e uma saída para digitar o código caso a câmera não funcione.
 */






function LeitorQRTela({ irPara, voltar }) {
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

/* =================== src/telas/CardapioTela.js =================== */
/**
 * Tela 3: Cardápio (RF2)
 * Mostra as categorias e os itens, um embaixo do outro, em lista que rola.
 * No topo ficam o ajuste rápido de letra (RF3) e atalhos para cada categoria.
 * Cada item tem botão "Ouvir" (RF5) e "Detalhes".
 */






function CardapioTela({ codigo, irPara, voltar, aoAbrirCardapio }) {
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

/* =================== src/telas/ItemTela.js =================== */
/**
 * Tela 4: Detalhe do item
 * Mostra um prato só, com letra ainda maior, e o botão de ouvir (RF5).
 */





function ItemTela({ item, categoria, restaurante, voltar }) {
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

/* =================== src/telas/AjustesTela.js =================== */
/**
 * Tela 5: Ajustes (RF7)
 * Um lugar só para escolher o tamanho da letra (RF3), o perfil de cor (RF4)
 * e ligar ou desligar a voz (RF5). Tudo vale para o app inteiro e fica salvo.
 */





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

function AjustesTela({ voltar }) {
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

/* =================== App.js =================== */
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
      const salvo = await carregarConfig();
      if (salvo) setConfig({ ...CONFIG_PADRAO, ...salvo });
      setUltimo(await carregarUltimoCardapio());
      setCarregado(true);
    })();
  }, []);

  // Sempre que a pessoa muda um ajuste, salva no aparelho.
  useEffect(() => {
    if (carregado) salvarConfig(config);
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
    salvarUltimoCardapio(resumo);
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
