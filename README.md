# 🌿 Sons do Pantanal — Jogo da Memória Sonora
 
Protótipo funcional de jogo educativo digital com temática da fauna do Pantanal, desenvolvido como teste prático para a vaga de bolsista do CNPq.


![Preview do jogo](./assets/preview.gif)

## 🚀 Como executar
 
O projeto é totalmente client-side, sem necessidade de servidor ou instalação.
 
1. Baixe ou clone o repositório:
   ```bash
   git clone https://github.com/marianinhaUFMT/pantanal-memoria.git 
   ```
2. Abra o arquivo 
    ```bash
    index.html
    ```
3. Execute diretamente no navegador (Chrome, Firefox, Edge ou Safari)
4. Clique em Start para iniciar o jogo

### Ou acesse a versão online:
[https://marianinhaufmt.github.io/pantanal-memoria/](https://marianinhaufmt.github.io/pantanal-memoria/)

## 🎮 Como jogar
 
1. **Vire uma carta sonora** (identificada com 🔊) — o som do animal será reproduzido
2. **Encontre a carta do animal** correspondente ao som ouvido
3. **Acerto** → as cartas ficam viradas, uma curiosidade aparece na tela e você ganha pontos
4. **Erro** → as cartas voltam ao estado original — tente lembrar onde cada uma estava!
5. Complete todos os pares para ganhar o bônus de tempo e ver sua pontuação final
### Pontuação
- **+100 pontos** base por par encontrado
- **+bônus de tempo** baseado no tempo restante (quanto mais rápido, mais pontos)
- **+bônus de conclusão** ao terminar o nível (varia por dificuldade)

## 📁 Estrutura do projeto
```
pantanal-memoria
├─ README.md
├─ assets
│  ├─ audio
│  │  └─ arquivos mp3
│  ├─ img
│  │  └─ imagens webp 
│  └─ preview.gif
├─ index.html
├─ script.js
└─ style.css

```

## 🛠️ Tecnologias utilizadas

| Tecnologia            | Uso                                                                  |
| --------------------- | -------------------------------------------------------------------- |
| **HTML5**             | Estrutura e semântica da aplicação                                   |
| **CSS3**              | Estilização, animações (flip 3D, shake, ripple) e responsividade     |
| **JavaScript (ES6+)** | Lógica do jogo, gerenciamento de estado e interações                 |
| **Web Audio API**     | Reprodução avançada de áudio (controle de volume, fade, interrupção) |
| **HTMLAudioElement**  | Fallback para reprodução de áudio                                    |
| **Google Fonts**      | Tipografia (Fraunces + DM Sans)                                      |

## 🎯 Decisões técnicas

### 📁 Arquitetura modular (HTML + CSS + JS)

O projeto foi estruturado em arquivos separados (`index.html`, `style.css`, `script.js`) para melhorar **organização, manutenção e escalabilidade**.
Ainda assim, a aplicação continua leve e executa diretamente no navegador, sem necessidade de servidor.

---

### 🔊 Sistema de áudio híbrido (Web Audio + arquivos reais)

O projeto agora utiliza **arquivos de áudio reais (.mp3)** dos animais.

A reprodução foi implementada com uma abordagem híbrida:

* **Web Audio API** para controle fino (fade out, interrupção, mixagem)
* **Fallback com `<audio>`** para garantir compatibilidade

Também foi implementado:

* Pré-carregamento dos áudios (`fetch + decodeAudioData`)
* Interrupção de sons ao trocar de carta
* Fade suave para melhorar a experiência

Essa abordagem garante:

* Melhor realismo (sons reais dos animais)
* Controle de reprodução mais refinado

---

### 📱 Responsividade

O layout utiliza **CSS Grid** adaptativo:

* Desktop: até 6 colunas
* Mobile: redução automática para 4 ou 3 colunas

Interface pensada para:

* computadores
* tablets
* possíveis totens interativos

---
*Desenvolvido para o processo seletivo de bolsista — Perfil 2: Desenvolvimento de Aplicações Interativas/Jogos Educativos*
