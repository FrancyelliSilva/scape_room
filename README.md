# Escape Room — Copa do Mundo & Análise Combinatória

Jogo educativo no estilo *escape room* em que o jogador responde desafios de **Análise Combinatória** para ajudar a Seleção Brasileira a conquistar o título da Copa do Mundo.

## Sobre o projeto

O jogo é composto por **5 fases** (salas) que representam a jornada da Seleção — da Fase de Grupos até a Grande Final. Cada fase contém 5 perguntas de múltipla escolha com dificuldade crescente. O jogador possui **3 vidas** e perde uma a cada resposta errada.

### Fases

| Sala | Nome |
|------|------|
| I | Fase de Grupos |
| II | Oitavas de Final |
| III | Quartas de Final |
| IV | Semifinal |
| V | Grande Final — O Desafio do Título |

### Conteúdo matemático

- Princípio multiplicativo
- Combinação simples — C(n,k)
- Arranjo simples — A(n,k)
- Permutação completa e com repetição
- Permutação circular
- Combinações mistas e com restrições

### Banco de questões

São **125 questões únicas** distribuídas em 5 fases × 5 ciclos × 5 perguntas. A cada novo jogo um ciclo diferente é selecionado, garantindo variedade mesmo em replays.

### Pontuação

Cada acerto vale `100 + (fase × 20)` pontos, recompensando avanço nas fases mais difíceis.

## Tecnologias

- HTML5, CSS3, JavaScript puro (sem frameworks ou dependências externas)
- **Web Audio API** — música de fundo sintetizada por código (fanfare Copa do Mundo), sem arquivos de áudio externos
- Google Fonts: Bebas Neue, Nunito

## Como executar

Não requer instalação. Basta abrir o arquivo no navegador:

```
index.html
```

Ou iniciar um servidor local simples:

```bash
npx serve .
# ou
python3 -m http.server
```

## Estrutura

```
scape_room/
├── index.html   # Estrutura e telas do jogo
├── script.js    # Lógica do jogo, banco de perguntas e síntese de áudio
├── styles.css   # Visual com paleta da Seleção (verde, amarelo, azul)
└── README.md
```
