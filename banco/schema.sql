-- Menu Acessível: estrutura do banco de dados (relacional)
-- Três tabelas, como definido na Sprint 2:
--   restaurante 1 ---- N categoria 1 ---- N item
-- O campo "codigo" do restaurante é o que vai dentro do QR Code da mesa.

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS item;
DROP TABLE IF EXISTS categoria;
DROP TABLE IF EXISTS restaurante;

CREATE TABLE restaurante (
  id         INTEGER PRIMARY KEY,
  nome       TEXT    NOT NULL,
  codigo     TEXT    NOT NULL UNIQUE,      -- vai no QR Code (ex.: 101)
  criado_em  TEXT    NOT NULL DEFAULT (date('now'))
);

CREATE TABLE categoria (
  id              INTEGER PRIMARY KEY,
  restaurante_id  INTEGER NOT NULL REFERENCES restaurante(id) ON DELETE CASCADE,
  nome            TEXT    NOT NULL,
  ordem           INTEGER NOT NULL DEFAULT 1  -- ordem em que aparece na tela
);

CREATE TABLE item (
  id            INTEGER PRIMARY KEY,
  categoria_id  INTEGER NOT NULL REFERENCES categoria(id) ON DELETE CASCADE,
  nome          TEXT    NOT NULL,
  descricao     TEXT    NOT NULL,
  preco         NUMERIC NOT NULL CHECK (preco >= 0),
  destaque      INTEGER NOT NULL DEFAULT 0     -- 1 = prato da casa / sugestão
);

CREATE INDEX idx_categoria_restaurante ON categoria(restaurante_id);
CREATE INDEX idx_item_categoria ON item(categoria_id);
