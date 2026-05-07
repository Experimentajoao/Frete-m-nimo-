# LIZ — Cálculo Piso de Frete (PWA)

Aplicativo web mobile, off-line, que reproduz exatamente as fórmulas e
dados da planilha original `LIZ_-_Calculo_Piso_Frete.xlsx`.

## Conteúdo

- `index.html`     — App completo (HTML + CSS + JS num arquivo só)
- `sw.js`          — Service Worker (faz funcionar offline)
- `manifest.json`  — Permite "Adicionar à tela inicial" no celular
- `icon-192.png` / `icon-512.png` — Ícones do app

## O que está pré-preenchido

8 destinos cadastrados, cada um com KM e pedágio por nº de eixos:

| Sigla | Cidade | KM |
|-------|--------|----|
| BSB | Brasília | 730 |
| GO | Cidade Ocidental | 690 |
| GYN | Goiânia / Entorno | 880 |
| APS | Anápolis | 825 |
| ITB | Itumbiara | 696 |
| RV | Rio Verde | 900 |
| SC | Senador Canedo | 900 |
| CN | Caldas Novas | 730 |

Mais a opção **"Outra (digitar)"** para destino livre.

Coeficientes ANTT de Carga Geral (2, 3, 4, 5, 6, 7 e 9 eixos) já carregados.
Modo **Naldo + FOB** (BSB) e modo **Tração/Imposto** (GO) — alternáveis.

## Fórmulas (idênticas à planilha)

```
Frete            = Coef × KM             [D = B*C]
Total            = Frete + C/D + Pedágio [G = D+E+F]
Frete/Tonelada   = Total ÷ Carga         [I = G/H]
Frete/Saco       = Frete/Ton ÷ 20        [J = I/20]
Preço Final      = Frete/Saco + FOB      [L = J+K]
```

## Como hospedar

Funciona em **qualquer host estático** — basta enviar os 5 arquivos.
Requer apenas que o site rode em **HTTPS** (necessário para o Service Worker).

### Opções fáceis (gratuitas)

1. **GitHub Pages**
   - Crie um repositório, suba os arquivos.
   - Settings → Pages → Branch: main → Save.
   - URL pública pronta em ~1 min.

2. **Netlify Drop** — https://app.netlify.com/drop
   - Arraste a pasta `frete-app` na página.
   - URL pública gerada na hora.

3. **Vercel** — https://vercel.com
   - "Add New" → Project → upload da pasta.

4. **Cloudflare Pages**, **Firebase Hosting**, **Surge.sh** etc — todos servem.

### Hospedagem própria

Qualquer servidor web (Apache, Nginx, IIS) servindo os arquivos via HTTPS funciona.

## Como usar no celular

1. Abra a URL no celular.
2. **Android (Chrome):** menu ⋮ → "Instalar aplicativo" / "Adicionar à tela inicial".
3. **iPhone (Safari):** botão Compartilhar → "Adicionar à Tela de Início".
4. Após instalado, abre como app, **funciona sem internet**.

## Editar dados pré-preenchidos

Abra `index.html` em qualquer editor e localize:

- `const COEF_KM` e `const COEF_CD`  → tabela ANTT (R$/km e Carga/Descarga)
- `const CIDADES`                    → cidades, KM, pedágio, tração e carga padrão

Após editar, recarregue o app (puxe para baixo no Chrome ou force-refresh).
