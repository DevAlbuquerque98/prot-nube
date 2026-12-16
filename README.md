# Nube · Protótipo de Gestão Integrada

Protótipo 100% estático (HTML, CSS e JavaScript puros, sem instalação e sem build).
Os dados ficam no navegador de quem abre (localStorage) e são de demonstração.

## O que tem

| Página | Endereço | O que mostra |
|---|---|---|
| Site | `index.html` | Página inicial com campanha de Natal, categorias, como funciona, sabores e lojas |
| Cardápio | `cardapio.html` | Todos os produtos e preços do cardápio 2026 |
| Monte seu pedido | `montar.html` | Caixas, macarons, personalizados, lembrancinhas, torres, bolos, tortas, presentes e orçamento, com data, loja e Pix |
| Painel | `painel/` | Login de demonstração, tela principal com os setores, encomendas, produção, estoque, financeiro, clientes, balcão, cardápio e site |

Para reiniciar a demonstração: no painel, **Restaurar dados demo**. Os dados também se renovam sozinhos a cada dia.

## Publicar no GitHub Pages (grátis)

1. Crie uma conta em github.com (se ainda não tiver).
2. Clique em **New repository**, dê o nome `nube-prototipo` e marque **Public** (o Pages grátis só funciona em repositório público).
3. Na página do repositório, clique em **uploading an existing file** e arraste **todo o conteúdo desta pasta** (não a pasta em si: o `index.html` precisa ficar na raiz). Clique em **Commit changes**.
4. Vá em **Settings → Pages**. Em *Build and deployment*, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** e clique em **Save**.
5. Em 1 a 2 minutos o endereço aparece no topo da página: `https://SEU-USUARIO.github.io/nube-prototipo/`.
   O painel fica em `https://SEU-USUARIO.github.io/nube-prototipo/painel/`.

## Publicar na Cloudflare Pages (depois)

**Opção A · ligado ao GitHub (atualiza sozinho a cada mudança)**
1. Entre em dash.cloudflare.com → **Workers & Pages** → **Create** → aba **Pages** → **Connect to Git**.
2. Escolha o repositório `nube-prototipo`.
3. Em *Build settings*: Framework preset **None**, Build command **vazio**, Build output directory **/** (ou deixe vazio).
4. **Save and Deploy**. O endereço fica `https://nube-prototipo.pages.dev`.

**Opção B · sem GitHub (arrastar e soltar)**
1. **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
2. Dê o nome do projeto e arraste esta pasta (ou o arquivo .zip).
3. **Deploy site**.

Domínio próprio (ex.: `prototipo.seudominio.com.br`): no projeto da Cloudflare, **Custom domains → Set up a domain**.

## Observações

- Pix, QR Code e confirmação do banco são simulados. Na versão real, o Pix automático usa um banco ou gateway com webhook; a alternativa é o comprovante pelo WhatsApp com confirmação no painel (as duas opções podem ser trocadas em Painel → Site e Vitrine).
- Os botões de WhatsApp abrem a conversa sem número definido, para a demonstração nunca enviar mensagem para a loja real.
- Preços de vitrine do café marcados como "exemplo" e todos os números do financeiro são ilustrativos.
- O painel tem `noindex` para não aparecer no Google.
