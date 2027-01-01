# Money

Contador de notas e moedas de real brasileiro em Astro. Cada alteração salva as quantidades no `localStorage` do navegador, na chave `money:counts:v1`. Os cálculos usam centavos inteiros. A aplicação é estática e funciona sem backend.

## Desenvolvimento

Com Node.js 26 e pnpm 12, execute `pnpm install` e `pnpm dev`.

Use `pnpm build` para verificar os tipos e gerar o site em `dist/`. Para testar a versão gerada, execute `pnpm preview`.

## Uso

Use os botões + e − para ajustar cada quantidade. No celular, toque em **Moedas** para expandir a lista. Em telas a partir de 920 px, notas e moedas ficam sempre visíveis lado a lado. **Copiar** copia o total em reais. **Limpar** pede confirmação antes de zerar a contagem.

A contagem fica restrita à origem e ao perfil do navegador. Apagar os dados do site remove a contagem salva.

Toque na quantidade entre os botões para digitar até seis algarismos. O total e o armazenamento são atualizados a cada edição.

## GitHub Pages

O workflow em `.github/workflows/deploy.yml` publica `dist/` em pushes para `main` e também aceita execução manual.

1. Em **Settings → Pages**, selecione **GitHub Actions** como origem.
2. Configure o domínio personalizado `money.giancarl021.com.br` no Pages. Com GitHub Actions, o arquivo `public/CNAME` sozinho não configura o domínio.
3. No DNS de `giancarl021.com.br`, aponte o CNAME `money` para `giancarl021.github.io`.
4. Após a validação do domínio e a emissão do certificado, habilite **Enforce HTTPS**.

[Guia de domínios personalizados do GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
