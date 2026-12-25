<p align="center">
  <img src="src/icon.svg" width="96" alt="">
</p>

<h1 align="center">Zás</h1>

<p align="center">
  Um jogo calmo de cortar frutas, que instala pelo navegador e funciona sem internet, sem anúncios, sem conta e sem nada para comprar.<br>
  <a href="https://luisclicio.github.io/zas-game/"><b>Jogar</b></a> · <a href="README.md">Read in English</a>
</p>

![Três frutas cortadas de uma vez, no computador](docs/screenshots/desktop-classic.png)

O Zás é feito de papel recortado: o seu dedo abre uma fenda na mesa, e a fruta que estiver no caminho cai em duas. Caju, jabuticaba, maracujá, limão, laranja e melancia voam pela tela; a bomba também, e nela você não encosta. Dá para jogar com o dedo ou com o mouse, no celular e no computador.

Feito com HTML, CSS e JavaScript puros: sem build e sem dependências.

## Funcionalidades

**Modos**
- **Clássico**: três vidas. Fruta perdida ou bomba cortada custa uma.
- **Contra o tempo**: 60 segundos para cortar o que der. A bomba tira 10 pontos.
- **Zen**: sem bombas, sem placar e sem fim.
- **Desafio do dia**: as mesmas frutas para todos, novas a cada dia. Repita quantas vezes quiser; vale o melhor resultado do dia.

**O corte**
- Três frutas ou mais num corte só fazem um combo, e valem o dobro.
- Parar ou voltar o dedo encerra o corte, então esfregar a tela não adianta.
- A fruta é um pouco mais fácil de acertar do que parece, e a bomba, um pouco mais difícil.

**Resultados**
- Recordes de cada modo, guardados no seu aparelho.
- Compartilhe o resultado como imagem: pelo menu do celular, copiada ou salva em arquivo.

**Página Sobre**
- Um botão para compartilhar o jogo, com um banner no link.
- Uma curiosidade de cada fruta, quem fez o jogo e onde está o código.

**No seu aparelho**
- Instala pelo navegador, como um app com ícone e janela próprios.
- Funciona sem internet depois da primeira visita.
- Atualiza sozinho: a versão nova baixa em segundo plano e abre na tela de início, nunca no meio de uma partida.

**Conforto**
- Pausa sozinho quando você sai, e volta devagar.
- O botão de voltar do celular pausa a partida ou fecha o que estiver aberto, e só sai do jogo no início.
- Som, vibração e a opção de menos movimento, que já começa ligada se o seu sistema pedir.
- Ajustes avançados para a velocidade das frutas, o corte e as áreas de acerto.

| Início | Combo | Bomba |
|---|---|---|
| ![O início, com uma fruta para cada modo](docs/screenshots/home.png) | ![Três frutas num corte só](docs/screenshots/classic.png) | ![A bomba rasga a mesa](docs/screenshots/bomb.png) |

| Contra o tempo | Zen | Desafio do dia |
|---|---|---|
| ![Os últimos segundos de uma partida contra o tempo](docs/screenshots/timed.png) | ![O Zen, sem placar na mesa](docs/screenshots/zen.png) | ![A abertura do desafio do dia](docs/screenshots/daily.png) |

| Novo recorde | Recordes | Ajustes avançados |
|---|---|---|
| ![Um novo recorde](docs/screenshots/record.png) | ![Os recordes de cada modo](docs/screenshots/records.png) | ![Os ajustes avançados](docs/screenshots/advanced.png) |

| Sobre | A imagem que você compartilha |
|---|---|
| <img src="docs/screenshots/about.png" alt="A página Sobre, com as frutas" width="320"> | <img src="docs/screenshots/share-card.png" alt="Um resultado do desafio do dia como imagem" width="320"> |

## Instalar

Abra [o jogo](https://luisclicio.github.io/zas-game/), entre em Ajustes e escolha "Instalar no aparelho". No iPhone ou iPad, use o menu Compartilhar do Safari e "Adicionar à Tela de Início". Nos navegadores que não instalam, como o Firefox no computador, ele funciona como página.

## Rodar no computador

Abra `src/index.html` num navegador. Para jogar num celular da mesma rede, sirva a pasta e abra `http://<endereço do seu computador>:8123`:

```sh
just play       # ou: python3 -m http.server 8123 --directory src
```

Os testes, a organização do código e a publicação estão no [README em inglês](README.md#development).

## Planejado

- Música.

## Licença

[MIT](LICENSE). O jogo inclui a fonte Fredoka, sob a [SIL Open Font License](src/fonts/OFL-fredoka.txt).
