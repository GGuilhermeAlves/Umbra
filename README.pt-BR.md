<p align="center">
  <img src="docs/icon-512.png" width="112" alt="Ícone da Umbra: um eclipse total em pixel art" style="image-rendering: pixelated">
</p>
<h1 align="center">Umbra</h1>
<p align="center"><b>Sem text fringing nas letras. Sem cinza no lugar do preto.</b></p>
<p align="center">
  <a href="https://github.com/GGuilhermeAlves/Umbra/releases/latest"><img src="https://img.shields.io/github/v/release/GGuilhermeAlves/Umbra?label=release&color=1c1c1c" alt="Última versão"></a>
  <img src="https://img.shields.io/badge/Chromium-120%2B-1c1c1c?logo=googlechrome&logoColor=white" alt="Chromium 120+">
  <img src="https://img.shields.io/badge/Firefox-140%2B-1c1c1c?logo=firefoxbrowser&logoColor=white" alt="Firefox 140+">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/GGuilhermeAlves/Umbra?color=1c1c1c" alt="Licença MIT"></a>
</p>
<p align="center">
  <a href="README.md">English</a> · <b>Português (Brasil)</b><br>
  <a href="#instalação">Instalação</a> · <a href="#text-fringing-a-franja-colorida">Text fringing</a> · <a href="#funções">Funções</a> · <a href="#quais-telas-se-beneficiam">Telas</a> · <a href="#como-funciona">Como funciona</a> · <a href="#limites">Limites</a> · <a href="#privacidade">Privacidade</a>
</p>

<p align="center"><a href="docs/hero-pt_BR.png"><img src="docs/hero-pt_BR.png" width="100%" alt="A palavra Umbra ampliada pixel a pixel: à esquerda com bordas laranja e azuis do ClearType sobre fundo #141414, à direita em cinza sobre preto puro, com um eclipse total no céu"></a></p>
<p align="center"><sub>A palavra é uma captura real do Chrome com suavização colorida (como a do ClearType), ampliada. À esquerda, o texto como sai do ClearType; à direita, com a Umbra.</sub></p>

O Windows desenha o texto pensando num monitor LCD, com os subpixels vermelho, verde e azul lado a lado. Em painéis WOLED e QD-OLED, essa cor que deveria afinar cada letra vira uma borda laranja de um lado e azulada do outro: é o chamado text fringing. A Umbra faz o navegador desenhar as letras em tons de cinza, troca o #0f0f0f dos temas escuros por #000 de verdade (pixel do OLED apagado) e cuida do painel contra burn-in. Cada função tem o próprio botão, ajustes próprios e vale para todos os sites ou só para um.

## Instalação

Funciona no **Chrome, Edge, Brave, Opera, Vivaldi** (Chromium 120+) e no **Firefox 140+**, com o mesmo código. As lojas ainda não têm a Umbra; por enquanto, a instalação é manual a partir da [última versão](https://github.com/GGuilhermeAlves/Umbra/releases/latest).

| Navegador | Passos |
|---|---|
| Chromium | Baixe o `umbra-<versão>-chrome.zip` e extraia numa pasta que você não vá apagar. Abra `chrome://extensions` (ou `edge://extensions`, `brave://extensions`…), ative o **Modo do desenvolvedor**, clique em **Carregar sem compactação** e escolha a pasta extraída. |
| Firefox | Baixe o `umbra-<versão>-firefox.zip` e extraia. Abra `about:debugging#/runtime/this-firefox`, clique em **Carregar extensão temporária…** e escolha o `manifest.json` da pasta. |

Ao instalar, abre uma página de boas-vindas com a calibração do texto (dá para pular). As abas que já estavam abertas recebem a Umbra na hora, sem precisar recarregar.

## Text fringing (a franja colorida)

<p align="center"><a href="docs/demo-text-pt_BR.png"><img src="docs/demo-text-pt_BR.png" width="100%" alt="Parágrafo com texto claro no preto e escuro no claro, antes e depois da Umbra, com as letras ampliadas: 7.652 pixels coloridos antes e 0 depois; embaixo, a simulação de como um WOLED e um QD-OLED acendem cada versão"></a></p>

Capturas do mesmo parágrafo, com a Umbra desligada e ligada. **Pixels coloridos** são os pixels do texto em que um canal de cor se afasta dos outros (o rastro do ClearType): **7.652 → 0** no texto claro e **7.514 → 0** no escuro. A última linha desenha cada pixel do jeito que um WOLED (vermelho, branco, azul e verde em fila) e um QD-OLED (verde em cima, vermelho e azul embaixo) acenderiam os subpixels.

## Funções

### Correção do text fringing

- **Sem text fringing:** o texto passa a ser suavizado em cinza. Essa é a correção e funciona igual em qualquer painel, sem configurar nada.
- **Contraste inteligente:** o texto em cinza costuma parecer um pouco mais fino. Por padrão, o texto escuro ganha +0,2 px de espessura e o texto claro no preto perde 8% do brilho, que no OLED parece "vazar" para fora da letra. Os dois têm controle próprio.
- **Calibração com antes → depois:** três rodadas que mostram o seu texto atual ao lado da opção em que você passa o mouse, com Voltar e Próximo e um resumo antes de aplicar.

### Eclipse: true black

<p align="center"><a href="docs/demo-eclipse-pt_BR.png"><img src="docs/demo-eclipse-pt_BR.png" width="100%" alt="Página de vídeos escura cortada ao meio: à esquerda o fundo #0f0f0f, à direita #000; embaixo, o mapa de pixels acesos: 100% sem a Umbra, 46% com o Eclipse"></a></p>

Sites escuros quase nunca usam preto: o fundo comum é #0f0f0f, #121212 ou #1a1a1b, e cada um desses pixels fica aceso no OLED. O Eclipse leva esses fundos para #000. Os cinzas um pouco mais claros (cartões, menus) descem junto, mantendo a diferença entre eles, então a página não vira um bloco preto sem divisões. Nessa página de exemplo, os pixels acesos caem de **100% para 46%**. Um controle define até que tom ainda conta como quase preto. Subindo esse valor, o Eclipse pega também cinzas como o do Discord (#313338).

### Penumbra: proteção contra burn-in, e logo dimming

<p align="center"><a href="docs/demo-penumbra-pt_BR.png"><img src="docs/demo-penumbra-pt_BR.png" width="100%" alt="Página de vídeo antes e depois: a logo do canal sobre o vídeo fica quase transparente, e o cabeçalho e a barra lateral fixos ficam 15% mais escuros"></a></p>

O que fica sempre no mesmo lugar da tela é o que marca o OLED com o tempo.

- **Penumbra (elementos estáticos):** cabeçalhos e barras laterais fixos ficam um pouco mais escuros (15% por padrão, de 5% a 40%). A Umbra só mexe no que é fixo e ocupa uma área de verdade. Players e janelas em tela cheia ficam de fora.
- **Logo dimming:** a logo estática do canal que fica parada em cima dos vídeos do YouTube fica com 15% da visibilidade (ajustável).

### Corona: screen saver

<p align="center"><a href="docs/demo-corona-pt_BR.png"><img src="docs/demo-corona-pt_BR.png" width="100%" alt="Uma página parada e, ao lado, a mesma aba escurecida pela Corona: fundo preto com um eclipse"></a></p>

Se uma página fica parada por 5 minutos (de 1 a 30), sem nada tocando, ela escurece até o preto e mostra um eclipse se movendo bem devagar, para nunca deixar nada parado no mesmo ponto. Qualquer movimento do mouse ou tecla traz a página de volta, e o clique que acorda não chega a clicar em nada da página.

### Aurora: anti-flashbang

<p align="center"><a href="docs/demo-aurora-pt_BR.png"><img src="docs/demo-aurora-pt_BR.png" width="100%" alt="Quadros capturados durante o carregamento de uma página branca: sem Aurora ela aparece branca de uma vez; com Aurora ela surge do preto em cerca de 350 ms"></a></p>

Quadros reais do carregamento de uma página branca. Sem a Aurora, ela aparece inteira de uma vez (o famoso "flashbang"); com a Aurora, ela surge do preto em cerca de 350 ms. Por padrão, só age quando o sistema está no tema escuro, que é quando o clarão incomoda.

### Cursor parado

<p align="center"><a href="docs/demo-cursor-pt_BR.png"><img src="docs/demo-cursor-pt_BR.png" width="100%" alt="A mesma página de vídeo com o cursor do mouse sobre o vídeo e, 3 segundos depois, sem ele"></a></p>

O ponteiro do mouse some depois de 3 segundos parado (de 1 a 10) e volta no primeiro movimento. Isso evita mais um ponto fixo no meio da tela em vídeos e leituras longas. O ponteiro não aparece em capturas de tela, então ele está desenhado na imagem.

### Lupa de comparação

<p align="center"><a href="docs/demo-loupe-pt_BR.png"><img src="docs/demo-loupe-pt_BR.png" width="100%" alt="A lupa sobre um título: metade com bordas coloridas, metade em cinza; ao lado, a mesma lupa desenhando os subpixels de um QD-OLED"></a></p>

<kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>U</kbd> (ou o botão no popup) abre uma lupa que segue o mouse: metade como o navegador desenha sem a Umbra, metade com ela. O modo **Pixels** mostra o que sai do computador. Os modos **RGB**, **WOLED** e **QD-OLED** simulam como cada tipo de painel acende esses pixels. O atalho é da própria extensão e muda com um clique: aperte as novas teclas e pronto.

### Tudo ajustável, por site

<p align="center"><a href="docs/demo-settings-pt_BR.png"><img src="docs/demo-settings-pt_BR.png" width="100%" alt="O popup da Umbra com o seletor Todos os sites / orbita.video, e a calibração mostrando o texto atual e o depois lado a lado"></a></p>

- **Cada função liga e desliga sozinha**, e os ajustes dela abrem logo abaixo quando ela está ligada.
- **↺ em cada ajuste:** aparece só quando o valor saiu do padrão e o traz de volta. A página de ajustes ainda tem um **Restaurar tudo**.
- **Por site:** no popup, troque de *Todos os sites* para o site aberto, e o que você mudar vale só nele. A página de ajustes lista os sites com ajustes próprios.
- **Transições:** ligar ou desligar qualquer função faz fade nas cores, no brilho e na espessura do texto, em 450 ms por padrão (de 150 a 1000 ms, ou sem transição).
- Inglês e português.

## Quais telas se beneficiam

| Painel | Onde aparece | O que esperar |
|---|---|---|
| WOLED (vermelho, branco, azul e verde em fila) | Monitores e TVs com painel LG Display | A franja do texto some. Eclipse, Penumbra e Corona ajudam contra burn-in. |
| QD-OLED (subpixels em triângulo) | Monitores com painel Samsung Display | A franja lateral some. Uma borda bem mais leve, que vem do formato do painel, pode continuar acima e abaixo das letras. |
| OLED com subpixels RGB em fila | Alguns notebooks e painéis mais novos | O ClearType já combina com o painel, então a franja é pequena. As outras funções valem do mesmo jeito. |
| LCD IPS, VA ou TN (subpixels RGB) | A maioria dos monitores comuns | Não há text fringing: o ClearType foi feito para essa tela e ainda deixa o texto um pouco mais nítido na horizontal, então vale desligar a correção do texto. Também não há burn-in, porque a luz de fundo fica sempre acesa: Penumbra, logo dimming e Corona não são necessários. Aurora, cursor parado e contraste inteligente ajudam do mesmo jeito. No VA, o Eclipse deixa o preto um pouco mais fundo; no IPS e no TN, quase não muda. |
| LCD com subpixels BGR, ou monitor na vertical | Algumas TVs e monitores, e telas giradas para retrato | O ClearType erra a ordem das cores e aparece franja. A correção do texto ajuda aqui também. |
| Mini-LED (IPS ou VA com local dimming) | Monitores e notebooks com centenas de zonas de luz | Com fundo #000, o Eclipse deixa as zonas da luz de fundo apagarem de verdade, o que diminui o halo em volta do texto em páginas escuras. |
| macOS (qualquer tela) | — | O macOS já desenha o texto em cinza. O contraste inteligente e o resto das funções continuam valendo. |

## Como funciona

- **Texto em cinza (Chromium):** uma camada invisível cobre a página com um `backdrop-filter` SVG que não altera nada. Só por ela existir, o navegador passa a desenhar o texto embaixo em tons de cinza em vez de colorido.
- **Texto em cinza (Firefox):** um `filter: opacity(.9999)` na página tem o mesmo efeito.
- **Contraste inteligente:** cada elemento com texto é marcado como claro ou escuro pela cor dele. O escuro recebe `-webkit-text-stroke`; o claro recebe o traço e a cor com brilho reduzido.
- **Eclipse:** a Umbra lê a cor de fundo de cada elemento e pega os quase pretos neutros. O mais escuro vira #000, e os outros descem na mesma proporção, para cada tom continuar diferente do vizinho. Mudanças de tema do site são detectadas na hora.
- **Transições:** tudo é ligado por atributos `data-umbra-*` no `<html>`. Durante uma mudança, uma regra temporária faz as cores, os filtros e a espessura do texto mudarem com fade.
- **Aurora:** só nos sites em que está ligada, a Umbra registra uma folha de estilo com uma cobertura preta que desaparece assim que a página termina de ser desenhada. Se algo falhar, ela some sozinha em 1,6 s.
- **Lupa:** duas capturas da aba visível (sem e com as mudanças no texto), ampliadas no próprio navegador.

## Limites

- A Umbra muda o texto que as páginas desenham como texto. Menus do navegador, abas, páginas de configuração, o leitor de PDF embutido e texto dentro de imagens ou `<canvas>` não mudam.
- Bordas coloridas em fotos e ícones vêm do próprio painel, não da suavização do texto, e continuam.
- Só o navegador muda. O resto do Windows continua com o ClearType que estiver configurado.
- Os números desta página vêm de capturas num Chrome com suavização colorida ativada. O efeito no seu monitor depende do painel, da resolução e dos seus olhos. A lupa e a calibração estão aí para isso.

## Privacidade

A Umbra roda inteira no seu computador: sem estatísticas, sem servidores e sem nenhuma requisição de rede. As configurações ficam no `storage.sync` do navegador. As capturas da lupa e do fundo do popup ficam só na memória enquanto estão abertos. Detalhes e permissões na [política de privacidade](PRIVACY.md).

## Desenvolvimento

```sh
bash scripts/pack.sh               # gera dist/umbra-<versão>-chrome.zip e -firefox.zip
cd scripts && python3 make_icons.py   # ícones (o de 16 px é desenhado pixel a pixel em icon16.py)
python3 hero.py                    # a imagem do topo, a partir das capturas em hero-src/
```

O código fica em `extension/`: `src/content.js` (as funções nas páginas), `src/content.css` (as regras que elas ligam e desligam) e `src/ui.js` (a lista de funções do popup e da página de ajustes). Publicar uma release com a tag `v<versão>` gera e anexa os dois zips automaticamente.

## Licença

[MIT](LICENSE)
