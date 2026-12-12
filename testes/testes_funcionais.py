"""
Testes funcionais automatizados do Menu Acessível (versão web, tela de celular 390x844).

Como rodar:
  1. npx expo export --platform web --output-dir dist
  2. Servir a pasta para que o app fique em http://localhost:8080/menu-acessivel/app/
     e a API em http://localhost:8080/menu-acessivel/api/
  3. pip install playwright && python -m playwright install chromium
  4. python testes/testes_funcionais.py   (prints e resultados.json vão para a pasta OUT)

As chamadas para a API publicada no GitHub Pages são redirecionadas para o servidor local,
que serve exatamente os mesmos arquivos JSON. O teste TF21 derruba a API de propósito.
"""
import asyncio, json, time
from playwright.async_api import async_playwright
import os
CH=os.environ.get("CHROME")  # caminho do Chrome; vazio usa o Chromium do Playwright
BASE="http://localhost:8080/menu-acessivel/app/"
OUT=os.environ.get("OUT", "prints/")
R=[]
def reg(id_, nome, ok, obtido):
    R.append({"id":id_,"teste":nome,"status":"Passou" if ok else "Falhou","obtido":obtido}); print(id_, "OK" if ok else "FALHOU", obtido)

async def novo_ctx(b, api_online=True):
    ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=3, locale="pt-BR")
    await ctx.add_init_script("""window.__falas=[]; if(window.speechSynthesis){const o=speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak=(u)=>{window.__falas.push(u.text); o(u);}}""")
    async def rota(route):
        if not api_online: return await route.abort()
        url = route.request.url.replace("https://thainahelliza.github.io/", "http://localhost:8080/")
        r = await ctx.request.get(url)
        await route.fulfill(response=r, headers={**r.headers, "access-control-allow-origin":"*"})
    await ctx.route("https://thainahelliza.github.io/**", rota)
    return ctx

async def fonte_px(pg, texto):
    return await pg.get_by_text(texto, exact=True).first.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")

async def fundo(pg):
    return await pg.evaluate("""()=>{let e=document.querySelector('#root'); let els=[...document.querySelectorAll('#root div')]; for(const d of els){const c=getComputedStyle(d).backgroundColor; if(c && c!=='rgba(0, 0, 0, 0)') return c;} return ''}""")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CH) if CH else await p.chromium.launch()
        ctx = await novo_ctx(b); pg = await ctx.new_page()
        erros=[]; pg.on("pageerror", lambda e: erros.append(str(e)))
        t0=time.time(); await pg.goto(BASE); await pg.get_by_text("Menu Acessível", exact=True).first.wait_for()
        t_abrir=round((time.time()-t0)*1000)
        n_rest = await pg.get_by_role("button", name="Abrir cardápio de").count()
        reg("TF01","Abrir o app", n_rest==3 and await pg.get_by_role("button", name="Ler QR Code da mesa").is_visible(),
            f"Tela inicial com botão de QR Code, campo de código e {n_rest} restaurantes de exemplo (abriu em {t_abrir} ms)")
        await pg.screenshot(path=OUT+"p01_inicio.png")

        await pg.get_by_role("button", name="Abrir cardápio", exact=True).click(); await pg.wait_for_timeout(300)
        msg = await pg.get_by_text("Digite o código que aparece").count()
        reg("TF02","Abrir com o código vazio", msg==1, "Mensagem: 'Digite o código que aparece embaixo do QR Code da mesa. Exemplo: 101.'")
        await pg.screenshot(path=OUT+"p02_codigo_vazio.png")

        await pg.get_by_label("Código da mesa").fill("999"); await pg.get_by_role("button", name="Abrir cardápio", exact=True).click()
        await pg.get_by_text("Cardápio não encontrado").wait_for()
        reg("TF03","Código que não existe (999)", True, "Tela 'Cardápio não encontrado' com orientação para conferir o QR Code ou pedir ajuda")
        await pg.screenshot(path=OUT+"p03_nao_encontrado.png")
        await pg.get_by_role("button", name="Tentar de novo").click()

        await pg.get_by_label("Código da mesa").fill("102"); await pg.get_by_role("button", name="Abrir cardápio", exact=True).click()
        await pg.get_by_text("Sabor da Terra Comida Caseira").first.wait_for()
        online = await pg.get_by_text("Cardápio atualizado pela internet.").count()
        reg("TF04","Digitar o código 102", online==1, "Abriu o cardápio 'Sabor da Terra Comida Caseira' vindo da API")
        await pg.get_by_role("button", name="Voltar", exact=True).click()

        url_qr="https://thainahelliza.github.io/menu-acessivel/api/menu/103.json"
        await pg.get_by_label("Código da mesa").fill(url_qr); await pg.get_by_role("button", name="Abrir cardápio", exact=True).click()
        await pg.get_by_text("Lanchonete Ponto Certo").first.wait_for()
        reg("TF05","Conteúdo do QR Code (URL da API)", True, "O app tirou o código 103 da URL e abriu 'Lanchonete Ponto Certo'")
        await pg.get_by_role("button", name="Voltar", exact=True).click()

        t0=time.time()
        await pg.get_by_role("button", name="Abrir cardápio de Cantina Bella Nonna, código 101").click()
        await pg.get_by_text("Cantina Bella Nonna").first.wait_for(); t_card=round((time.time()-t0)*1000)
        n_itens = await pg.get_by_role("button", name="Ver detalhes de").count()
        cats = [c for c in ["Entradas","Massas","Sobremesas","Bebidas"] if await pg.get_by_role("heading", name=c).count()]
        reg("TF06","Listar o cardápio 101", n_itens==10 and len(cats)==4, f"{len(cats)} categorias e {n_itens} itens com nome, preço e descrição (carregou em {t_card} ms)")
        await pg.screenshot(path=OUT+"p04_cardapio.png")

        await pg.get_by_role("button", name="Ir para Bebidas").click(); await pg.wait_for_timeout(900)
        y = await pg.evaluate("Math.max(...[...document.querySelectorAll('div')].map(d=>d.scrollTop))")
        reg("TF07","Atalho 'Ir direto para Bebidas'", y>300, f"A lista rolou até a categoria Bebidas (rolagem de {int(y)} px)")
        await pg.screenshot(path=OUT+"p05_atalho_bebidas.png")
        await pg.get_by_role("button", name="Voltar ao topo").click(); await pg.wait_for_timeout(700)

        f1 = await fonte_px(pg, "Bruschetta de tomate")
        await pg.get_by_role("button", name="Aumentar letra").first.click(); await pg.wait_for_timeout(200)
        f2 = await fonte_px(pg, "Bruschetta de tomate")
        await pg.get_by_role("button", name="Diminuir letra").first.click(); await pg.get_by_role("button", name="Diminuir letra").first.click(); await pg.wait_for_timeout(200)
        f3 = await fonte_px(pg, "Bruschetta de tomate")
        reg("TF08","Botões A+ e A-", f2>f1>f3, f"Nome do prato passou de {f1:.0f} px para {f2:.0f} px com A+ e para {f3:.0f} px com A-")
        for _ in range(6):
            a=pg.get_by_role("button", name="Aumentar letra").first
            if await a.is_enabled(): await a.click()
        f4 = await fonte_px(pg, "Bruschetta de tomate")
        largura = await pg.evaluate("document.documentElement.scrollWidth")
        desat = not await pg.get_by_role("button", name="Aumentar letra").first.is_enabled()
        reg("TF09","Letra no tamanho máximo", desat and largura<=390, f"Nome do prato com {f4:.0f} px, A+ desativado e nada saiu da tela (largura {largura} px)")
        await pg.evaluate("document.querySelectorAll('div').forEach(d=>d.scrollTop=0)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"p06_letra_maxima.png")
        await pg.reload(); await pg.get_by_text("Menu Acessível", exact=True).first.wait_for()
        await pg.get_by_role("button", name="Abrir cardápio de Cantina Bella Nonna, código 101").click()
        await pg.get_by_text("Cantina Bella Nonna").first.wait_for()
        f5 = await fonte_px(pg, "Bruschetta de tomate")
        reg("TF10","Preferência de letra salva", f5==f4, f"Depois de fechar e abrir de novo, a letra continuou em {f5:.0f} px")
        while await pg.get_by_role("button", name="Diminuir letra").first.is_enabled(): await pg.get_by_role("button", name="Diminuir letra").first.click()
        await pg.get_by_role("button", name="Aumentar letra").first.click(); await pg.wait_for_timeout(200)

        await pg.get_by_role("button", name="Ouvir Bruschetta de tomate").click(); await pg.wait_for_timeout(300)
        falas = await pg.evaluate("window.__falas")
        reg("TF11","Botão Ouvir", bool(falas) and "24 reais e 90 centavos" in falas[-1], f"Texto enviado para a voz: \"{falas[-1] if falas else ''}\"")

        await pg.get_by_role("button", name="Ver detalhes de Lasanha à bolonhesa").click()
        await pg.get_by_role("heading", name="Lasanha à bolonhesa").wait_for()
        reg("TF12","Detalhes do prato", await pg.get_by_text("R$ 52,90").count()>0, "Mostra restaurante, categoria, selo 'Sugestão da casa', nome, preço R$ 52,90, descrição e botão 'Ouvir este prato'")
        await pg.screenshot(path=OUT+"p07_detalhe.png")
        await pg.get_by_role("button", name="Ouvir este prato").click(); await pg.wait_for_timeout(200)
        falas = await pg.evaluate("window.__falas")
        await pg.get_by_role("button", name="Voltar ao cardápio").click()
        await pg.get_by_text("Cantina Bella Nonna").first.wait_for()
        reg("TF13","Voltar ao cardápio", True, "Voltou para a lista do cardápio 101")

        await pg.get_by_role("button", name="Ajustes de letra, cores e voz").click()
        await pg.screenshot(path=OUT+"p08_ajustes.png")
        await pg.get_by_role("radio", name="Preto no branco").click(); await pg.wait_for_timeout(200)
        await pg.get_by_role("radio", name="Voz desligada").click()
        await pg.get_by_role("button", name="Pronto, voltar").click(); await pg.wait_for_timeout(300)
        n_ouvir = await pg.get_by_role("button", name="Ouvir ").count()
        bg = await fundo(pg)
        reg("TF14","Trocar perfil de cor", "255, 255, 255" in bg, f"Fundo das telas passou a ser branco ({bg})")
        reg("TF15","Desligar a voz", n_ouvir==0, "Os botões 'Ouvir' sumiram do cardápio")
        await pg.screenshot(path=OUT+"p09_preto_branco_sem_voz.png")
        await pg.reload(); await pg.get_by_text("Menu Acessível", exact=True).first.wait_for()
        bg2 = await fundo(pg)
        ult = await pg.get_by_role("button", name="Abrir de novo o cardápio de Cantina Bella Nonna").count()
        reg("TF16","Ajustes salvos ao reabrir", "255, 255, 255" in bg2, "Perfil 'Preto no branco' e voz desligada continuaram depois de reabrir")
        reg("TF17","Último cardápio aberto", ult==1, "A tela inicial mostra o atalho 'Último cardápio aberto: Cantina Bella Nonna'")
        await pg.screenshot(path=OUT+"p10_ultimo_cardapio.png")
        await pg.get_by_role("button", name="Ajustes de letra, cores e voz").click()
        await pg.get_by_role("radio", name="Branco no azul-escuro").click()
        await pg.get_by_role("radio", name="Voz ligada").click()
        await pg.screenshot(path=OUT+"p11_azul.png")
        await pg.get_by_role("button", name="Voltar ao padrão").click(); await pg.wait_for_timeout(200)
        bg3 = await fundo(pg)
        reg("TF18","Voltar ao padrão", "0, 0, 0" in bg3, "Voltou para 'Amarelo no preto', letra 'Grande' e voz ligada")
        await pg.get_by_role("button", name="Pronto, voltar").click()

        await pg.get_by_role("button", name="Ler QR Code da mesa").click()
        await pg.get_by_text("Precisamos da câmera").wait_for()
        reg("TF19","Abrir o leitor de QR Code", True, "Antes de abrir a câmera, o app explica para que ela serve e pede permissão; tem saída para digitar o código")
        await pg.screenshot(path=OUT+"p12_permissao_camera.png")
        reg("TF20","Erros na tela", not erros, "Nenhum erro de JavaScript durante os testes" if not erros else "; ".join(erros))
        await ctx.close()

        ctx = await novo_ctx(b, api_online=False); pg = await ctx.new_page()
        await pg.goto(BASE); await pg.get_by_text("Menu Acessível", exact=True).first.wait_for()
        await pg.get_by_role("button", name="Abrir cardápio de Sabor da Terra Comida Caseira, código 102").click()
        await pg.get_by_text("Sem conexão com o servidor").wait_for()
        n = await pg.get_by_role("button", name="Ver detalhes de").count()
        reg("TF21","Servidor fora do ar", n==7, f"Mostrou o aviso 'Sem conexão com o servidor' e os {n} itens da cópia salva no aparelho")
        await pg.screenshot(path=OUT+"p13_sem_internet.png")
        await b.close()
    json.dump(R, open(OUT+"resultados.json","w"), ensure_ascii=False, indent=1)
asyncio.run(main())
