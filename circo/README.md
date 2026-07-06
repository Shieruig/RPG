# Grande Circo Digital — O Convite

Projeto separado em arquivos organizados para funcionar corretamente no **GitHub Pages**.

## Estrutura de pastas

```
circo/
├── index.html          → HTML puro (sem CSS/JS/imagem embutidos)
├── css/
│   └── style.css       → todo o CSS que estava no <style>
├── js/
│   └── main.js         → todo o JavaScript que estava no <script>
└── assets/
    └── stage-bg.png    → imagem que estava em base64 (extraída para PNG real)
```

## O que foi corrigido

1. **Imagem em base64 removida do JS**: ela estava embutida como uma string enorme
   (`data:image/png;base64,...`) dentro do `main.js`. Isso deixa o arquivo pesadíssimo
   e, em alguns casos, pode estourar limites de tamanho de linha/arquivo em certos
   ambientes — é um suspeito comum de erro no GitHub Pages.
   Agora a imagem virou um arquivo real: `assets/stage-bg.png`, referenciado por:
   ```js
   stageBg.style.backgroundImage = "url('assets/stage-bg.png')";
   ```

2. **CSS extraído** para `css/style.css` e ligado via:
   ```html
   <link rel="stylesheet" href="css/style.css">
   ```

3. **JavaScript extraído** para `js/main.js` e ligado no fim do `<body>`:
   ```html
   <script src="js/main.js"></script>
   ```

4. **Um único `<body>`** (no arquivo original havia um `<body>` duplicado por engano
   na montagem, o que por si só já poderia quebrar o layout/scripts).

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `grande-circo-digital`).
2. Copie o conteúdo **de dentro** desta pasta `circo/` (não a pasta em si) para a raiz
   do repositório — ou seja, `index.html`, `css/`, `js/` e `assets/` devem ficar
   direto na raiz do repositório.
3. Faça commit e push:
   ```bash
   git init
   git add .
   git commit -m "Site do Grande Circo Digital"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
   git push -u origin main
   ```
4. No GitHub, vá em **Settings → Pages**.
5. Em "Build and deployment", escolha **Deploy from a branch**, selecione a branch
   `main` e a pasta `/ (root)`.
6. Salve. Em alguns minutos o site estará disponível em:
   ```
   https://SEU_USUARIO.github.io/SEU_REPOSITORIO/
   ```

## Observações importantes

- Todos os caminhos (`css/style.css`, `js/main.js`, `assets/stage-bg.png`) são
  **relativos**, então funcionam tanto na raiz de um domínio próprio quanto em um
  subcaminho do tipo `usuario.github.io/repositorio/` (comum no GitHub Pages).
- O link do WhatsApp no botão "ENTRAR NO ESPETÁCULO" continua fixo no HTML:
  `https://chat.whatsapp.com/FCYooQuWv4bJDqXDJv1OYR` — troque se precisar.
- O projeto usa `AudioEngine` (Web Audio API) e efeitos em `<canvas>`, então é
  recomendável testar em um navegador com o site servido via HTTP (não abrindo o
  `index.html` direto como `file://`), pois alguns navegadores restringem áudio/canvas
  em `file://`. Para testar localmente:
  ```bash
  python3 -m http.server 8000
  ```
  e acesse `http://localhost:8000`.
