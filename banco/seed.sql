-- Menu Acessível: cardápios de exemplo (RF6)
-- Os três restaurantes são FICTÍCIOS, criados só para testar o app e
-- para a apresentação. Preços e pratos foram inventados.

INSERT INTO restaurante (id, nome, codigo, criado_em) VALUES
  (1, 'Cantina Bella Nonna', '101', '2026-11-01'),
  (2, 'Sabor da Terra Comida Caseira', '102', '2026-11-01'),
  (3, 'Lanchonete Ponto Certo', '103', '2026-11-01');

-- Cantina Bella Nonna (cozinha italiana)
INSERT INTO categoria (id, restaurante_id, nome, ordem) VALUES
  (1, 1, 'Entradas', 1),
  (2, 1, 'Massas', 2),
  (3, 1, 'Sobremesas', 3),
  (4, 1, 'Bebidas', 4);

INSERT INTO item (categoria_id, nome, descricao, preco, destaque) VALUES
  (1, 'Bruschetta de tomate', 'Quatro fatias de pão italiano tostado com tomate, manjericão e azeite. Contém glúten.', 24.90, 0),
  (1, 'Pão de alho', 'Porção com seis pedaços de pão de alho assado na hora. Contém glúten e leite.', 18.00, 0),
  (2, 'Lasanha à bolonhesa', 'Massa fresca em camadas com molho de carne moída, presunto e queijo gratinado. Serve uma pessoa. Contém glúten e leite.', 52.90, 1),
  (2, 'Espaguete ao sugo', 'Espaguete com molho de tomate caseiro e manjericão. Opção vegetariana. Contém glúten.', 39.90, 0),
  (2, 'Nhoque de batata ao molho branco', 'Nhoque feito na casa com molho branco cremoso e queijo parmesão. Contém glúten e leite.', 44.90, 0),
  (3, 'Pudim de leite', 'Fatia de pudim de leite condensado com calda de caramelo. Contém leite e ovo.', 14.00, 0),
  (3, 'Tiramisu', 'Doce gelado com biscoito, café e creme de mascarpone. Contém glúten, leite e ovo.', 19.90, 1),
  (4, 'Suco de laranja natural', 'Copo de 300 ml, feito na hora, sem açúcar.', 12.00, 0),
  (4, 'Refrigerante lata', 'Lata de 350 ml. Sabores: cola, guaraná ou laranja.', 7.50, 0),
  (4, 'Água mineral sem gás', 'Garrafa de 500 ml.', 5.00, 0);

-- Sabor da Terra (comida caseira)
INSERT INTO categoria (id, restaurante_id, nome, ordem) VALUES
  (5, 2, 'Pratos do dia', 1),
  (6, 2, 'Porções', 2),
  (7, 2, 'Bebidas', 3);

INSERT INTO item (categoria_id, nome, descricao, preco, destaque) VALUES
  (5, 'Prato feito de frango grelhado', 'Arroz, feijão, salada de alface e tomate, batata frita e filé de frango grelhado.', 29.90, 1),
  (5, 'Feijoada completa', 'Servida aos sábados. Acompanha arroz, couve, farofa, torresmo e laranja.', 42.90, 0),
  (5, 'Omelete com salada', 'Omelete de três ovos com queijo e tomate, arroz e salada. Opção vegetariana. Contém ovo e leite.', 24.00, 0),
  (6, 'Mandioca frita', 'Porção para duas pessoas, servida com molho de alho.', 28.00, 0),
  (6, 'Bolinho de arroz', 'Doze unidades. Contém glúten, leite e ovo.', 22.00, 0),
  (7, 'Suco de maracujá', 'Copo de 300 ml, feito com a fruta.', 10.00, 0),
  (7, 'Café coado', 'Xícara de café passado na hora.', 5.00, 0);

-- Lanchonete Ponto Certo
INSERT INTO categoria (id, restaurante_id, nome, ordem) VALUES
  (8, 3, 'Lanches', 1),
  (9, 3, 'Pastéis', 2),
  (10, 3, 'Bebidas', 3);

INSERT INTO item (categoria_id, nome, descricao, preco, destaque) VALUES
  (8, 'X-salada', 'Pão, hambúrguer de carne, queijo, alface, tomate e maionese. Contém glúten, leite e ovo.', 26.90, 1),
  (8, 'X-burguer', 'Pão, hambúrguer de carne e queijo. Contém glúten e leite.', 22.90, 0),
  (8, 'Misto quente', 'Pão de forma com presunto e queijo na chapa. Contém glúten e leite.', 14.00, 0),
  (8, 'Sanduíche natural de frango', 'Pão integral, frango desfiado, cenoura ralada e alface. Contém glúten.', 18.90, 0),
  (9, 'Pastel de carne', 'Pastel grande com carne moída temperada. Contém glúten.', 12.00, 0),
  (9, 'Pastel de queijo', 'Pastel grande com queijo muçarela. Contém glúten e leite.', 12.00, 0),
  (9, 'Pastel de palmito', 'Pastel grande com palmito e molho branco. Contém glúten e leite.', 13.50, 0),
  (10, 'Caldo de cana', 'Copo de 300 ml, puro ou com limão.', 9.00, 0),
  (10, 'Vitamina de banana', 'Copo de 400 ml com banana, leite e aveia. Contém leite e glúten.', 11.00, 0),
  (10, 'Café expresso', 'Xícara pequena.', 6.00, 0);
