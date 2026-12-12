"""
gerar_dados.py
Monta o banco de dados SQLite a partir dos arquivos SQL e gera:
  1. banco/menu.db            -> o banco relacional (abre no DB Browser for SQLite)
  2. api/menu/<codigo>.json   -> a "API" somente leitura (GET /menu/{codigo})
  3. api/restaurantes.json    -> lista de restaurantes disponíveis
  4. src/dados.js             -> cópia dos cardápios dentro do app (funciona sem internet)
  5. qrcodes/mesa_<codigo>.png -> QR Codes para imprimir e testar no celular

Como rodar:  python ferramentas/gerar_dados.py
"""
import json
import os
import sqlite3

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL_API = "https://thainahelliza.github.io/menu-acessivel/api"


def caminho(*partes):
    return os.path.join(RAIZ, *partes)


def criar_banco():
    arquivo = caminho("banco", "menu.db")
    if os.path.exists(arquivo):
        os.remove(arquivo)
    con = sqlite3.connect(arquivo)
    con.row_factory = sqlite3.Row
    for nome in ("schema.sql", "seed.sql"):
        with open(caminho("banco", nome), encoding="utf-8") as f:
            con.executescript(f.read())
    con.commit()
    return con


def montar_cardapio(con, codigo):
    """Faz a mesma consulta que a rota GET /menu/{codigo} faria no servidor."""
    r = con.execute("SELECT id, nome, codigo FROM restaurante WHERE codigo = ?", (codigo,)).fetchone()
    categorias = []
    for c in con.execute(
        "SELECT id, nome, ordem FROM categoria WHERE restaurante_id = ? ORDER BY ordem", (r["id"],)
    ):
        itens = [
            {
                "id": i["id"],
                "nome": i["nome"],
                "descricao": i["descricao"],
                "preco": round(float(i["preco"]), 2),
                "destaque": bool(i["destaque"]),
            }
            for i in con.execute(
                "SELECT id, nome, descricao, preco, destaque FROM item WHERE categoria_id = ? ORDER BY id",
                (c["id"],),
            )
        ]
        categorias.append({"id": c["id"], "nome": c["nome"], "itens": itens})
    return {"codigo": r["codigo"], "nome": r["nome"], "categorias": categorias}


def main():
    con = criar_banco()
    codigos = [row["codigo"] for row in con.execute("SELECT codigo FROM restaurante ORDER BY codigo")]
    cardapios = {}
    os.makedirs(caminho("api", "menu"), exist_ok=True)
    for codigo in codigos:
        dados = montar_cardapio(con, codigo)
        cardapios[codigo] = dados
        with open(caminho("api", "menu", f"{codigo}.json"), "w", encoding="utf-8") as f:
            json.dump(dados, f, ensure_ascii=False, separators=(",", ":"))
    lista = [{"codigo": c, "nome": cardapios[c]["nome"]} for c in codigos]
    with open(caminho("api", "restaurantes.json"), "w", encoding="utf-8") as f:
        json.dump(lista, f, ensure_ascii=False, indent=2)
    with open(caminho("api", "health.json"), "w", encoding="utf-8") as f:
        json.dump({"status": "ok"}, f)

    # Cópia local para o app (usada quando não há internet)
    with open(caminho("src", "dados.js"), "w", encoding="utf-8") as f:
        f.write("/**\n * dados.js (arquivo GERADO por ferramentas/gerar_dados.py, não editar à mão)\n")
        f.write(" * Cópia dos cardápios do banco, para o app funcionar mesmo sem internet.\n */\n")
        f.write("export const CARDAPIOS_LOCAIS = ")
        f.write(json.dumps(cardapios, ensure_ascii=False, indent=2))
        f.write(";\n")

    # QR Codes das mesas (o conteúdo é a URL da API, como na Sprint 2)
    try:
        import qrcode
        os.makedirs(caminho("qrcodes"), exist_ok=True)
        for codigo in codigos:
            img = qrcode.make(f"{URL_API}/menu/{codigo}.json", box_size=12, border=4)
            img.save(caminho("qrcodes", f"mesa_{codigo}.png"))
    except ImportError:
        print("Biblioteca qrcode não instalada: QR Codes não foram gerados (pip install qrcode pillow)")

    total = con.execute("SELECT COUNT(*) FROM item").fetchone()[0]
    print(f"Banco criado com {len(codigos)} restaurantes e {total} itens.")
    for codigo in codigos:
        tamanho = os.path.getsize(caminho("api", "menu", f"{codigo}.json"))
        print(f"  /menu/{codigo}: {tamanho} bytes")


if __name__ == "__main__":
    main()
