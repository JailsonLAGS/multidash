# DESIGN: Multidash - Universal Dashboard

Este documento detalha o design de software, arquitetura, design visual (UI/UX) e decisões de engenharia para o desenvolvimento do **Multidash**, um aplicativo de dashboard universal altamente personalizável construído em React Native com Expo.

---

## 1. Arquitetura do Software

Para manter o código limpo, escalável e alinhado aos princípios **SOLID** e **Clean Code**, o projeto será estruturado em uma arquitetura orientada a **Features** (Feature-Based Architecture).

```
src/
├── app/                  # Rotas do Expo Router (Navegação)
│   ├── (auth)/           # Telas de onboarding/assinatura (RevenueCat)
│   ├── (tabs)/           # Layouts principais (Dashboard, Configurações, Perfis)
│   └── _layout.tsx       # Root layout, provê Providers globais
├── components/           # Componentes compartilhados / UI base (design system)
│   ├── ui/               # Componentes atômicos (Button, Card, Typography, etc.)
│   └── feedback/         # Overlays de Premium, Modal de Confirmação, Toast
├── features/             # Módulos funcionais isolados
│   ├── dashboard/        # Layout Grid, Drag & Drop, Carousel
│   ├── widgets/          # Componentes de widgets individuais
│   │   ├── speedometer/  # Velocímetro e Mapa (Nativo / Mapbox)
│   │   ├── media/        # Controle de mídia
│   │   ├── weather/      # Clima com OpenWeather
│   │   ├── launcher/     # App Launcher (Deep Links)
│   │   ├── clock/        # Relógio Analógico e Digital
│   │   ├── calendar/     # Agenda (Apple/Google)
│   │   ├── tasks/        # Notas / TO-DOs estilo Post-it
│   │   ├── focus/        # Pomodoro / Timer
│   │   └── sleep/        # Sons de sono, visualizadores e relaxamento
│   └── store/            # Gerenciamento de estado (Zustand Stores)
├── hooks/                # Hooks globais (ex: useKeepAwake, usePixelShift)
├── services/             # Integrações externas (RevenueCat, APIs, Location)
└── utils/                # Funções utilitárias e constantes
```

---

## 2. Design Visual & Temas (UI/UX)

O Multidash adota o paradigma **Bento Box UI** (inspirado nos widgets do iOS 17 e no Standby Mode Pro). Os widgets são tratados como recipientes físicos modulares com bordas perfeitamente arredondadas (*squarcles*). As transições entre os modos e as interações do usuário utilizam física de mola real, tipografia sob medida e uma estética ultra-premium com alto controle de contraste.

### 2.1. Refatoração Visual dos Modos

```
┌──────────────────────────────────────────────────────────────────┐
│                           VIEW MODES                             │
├─────────────────┬────────────────────────┬───────────────────────┤
│   ACTION MODE   │      AMBIENT MODE      │      SLEEP MODE       │
│  (Utilitário)   │      (Premium)         │       (Melatonin)     │
│   #09090B bg    │   Mesh Gradient bg     │       #000000 bg      │
│  Bordas Zinc    │     Glassmorphic       │    Vermelho Dim 40%   │
│  Bold & Haptic  │   Scale Spring (0.95)  │    Fade Out (>=1.5s)  │
└─────────────────┴────────────────────────┴───────────────────────┘
```

#### A. Action Mode (Atividade Física e Condução)
* **Filosofia:** 100% utilitário, com foco em legibilidade sob movimento e zero ruído decorativo.
* **Paleta Cromática:**
  * Fundo Base: `#09090B` (Zinc 950)
  * Bordas e Divisores: `#27272A` (Zinc 800) com destaque ativo em `#3F3F46` (Zinc 700)
  * Textos e Ícones: `#FFFFFF` (Puro) e `#F4F4F5` (Zinc 100)
  * Acentos Funcionais de Alerta: `#EF4444` (Red 500)
* **Tipografia e Iconografia:**
  * Peso da fonte predominante: **Bold / Extra Bold / Black** (700 a 900)
  * Iconografia: SF Symbols ou Lucide React Native com peso de traço em **Bold/Heavy** (Stroke Width: `2.5px`).
* **Interações:**
  * Touch Targets: Área de toque estritamente expandida para **64 x 64 px**.
  * Feedback Háptico: Disparos de impacto pesado (`Haptics.ImpactFeedbackStyle.Heavy`) a cada interação física nos botões gigantes de controle.
  * Tela: Força o estado ativo (`expo-keep-awake`) para evitar o bloqueio durante a pilotagem ou atividade.

#### B. Ambient Mode (Mesa de Trabalho / Dock)
* **Filosofia:** Visual de alto luxo, com percepção de profundidade tridimensional e sofisticação de estúdio.
* **Paleta Cromática:**
  * Fundo Base: *Mesh Gradients* gerados dinamicamente com cores de base escura como `#09090B` e manchas orgânicas de `#1E1B4B` (Indigo 950) e `#311042` (Violet 950) com desfoque Gaussiano de `80px`.
  * Cartões Glassmorphic: Fundo `rgba(24, 24, 27, 0.65)` (Zinc 900 com 65% de opacidade) com borda gradiente sutil de `rgba(255, 255, 255, 0.08)`.
  * Textos e Títulos: `#FAFAFA` (Zinc 50) e subtextos em `#A1A1AA` (Zinc 400).
  * Acesso de Realce: `#6366F1` (Indigo 500) ou `#EC4899` (Pink 500).
* **Tipografia e Iconografia:**
  * Peso da fonte: **Medium** (500) para cabeçalhos e **Regular** (400) para corpo.
  * Iconografia: Peso de traço médio (Stroke Width: `1.75px`).
* **Interações:**
  * Efeito de Pressionamento: Redução física instantânea na escala do widget para `0.95` ao toque, retornando à escala normal através de molas rígidas.
  * Bloqueio: Segue as configurações do sistema operacional, com chave manual para manter ativado.

#### C. Sleep Mode (Modo de Sono / Cabeceira)
* **Filosofia:** Minimalismo absoluto. Reduz a atividade ocular e preserva a secreção de melatonina durante a noite.
* **Paleta Cromática:**
  * Fundo Base: `#000000` (True Black) para desligamento completo de pixels em telas AMOLED/OLED.
  * Textos e Indicadores: Vermelho utilitário atenuado a 40% de opacidade (`#661A00` ou `#8B1A10`, baseados em `#EF4444` atenuado) ou Âmbar escurecido (`#78350F`).
  * Sem bordas ou divisores visíveis para evitar linhas de luz agressivas.
* **Tipografia e Iconografia:**
  * Peso da fonte: **Light / Thin / Ultra Light** (100 a 300) em tamanhos ampliados.
  * Iconografia: Linhas ultra-finas (Stroke Width: `1.0px`).
* **Interações:**
  * Controle de Tela: Always-On habilitado de forma otimizada.
  * Transições de Estado: Quaisquer alterações (ex: toque para espiar, alarmes, mudança de faixa) utilizam animações de fade extremamente lentas ($\ge 1.5\text{s}$) sem qualquer deslocamento espacial (*fade in/out* estrito).

### 2.2. Proteção de Tela & Anti Burn-in (OLED/AMOLED)
* **Pixel Shifting:** O hook `usePixelShift` realiza pequenos deslocamentos cíclicos imperceptíveis nas coordenadas cartesianas de translação a cada 60 segundos baseando-se em números primos para evitar repetição linear de pixels:
  $$\Delta x = 4 \sin\left(\frac{2\pi \cdot t}{17}\right), \quad \Delta y = 4 \cos\left(\frac{2\pi \cdot t}{23}\right)$$
  onde $t$ é o tempo em minutos e o deslocamento máximo fica restrito ao intervalo $[-4\text{ px}, +4\text{ px}]$.
* **Always-On Otimizado:** Nos estados estáticos do Sleep Mode, apenas a interface de dados mínima necessária permanece iluminada, limitando o APL (*Average Picture Level*) a menos de 3% da tela.

---

## 3. Sistema de Layout & Bento Grid

O Bento Grid organiza dinamicamente os widgets do dashboard usando relações matemáticas precisas entre tamanho de tela, espaçamento e raios de arredondamento.

### 3.1. Regras Matemáticas do Grid

Para calcular as dimensões reais dos widgets com base no número de colunas configuradas ($C$) e evitar distorções, o sistema segue as seguintes equações físicas de layout:

1. **Largura de uma única coluna ($C_{\text{width}}$):**
   $$C_{\text{width}} = \frac{W - 2M - (C - 1)G}{C}$$
   Onde:
   * $W$: Largura total da tela do dispositivo em pixels lógicos.
   * $M$: Margem externa do grid (fixada em $16\text{ px}$ em modo retrato e $24\text{ px}$ em modo paisagem/Standby).
   * $G$: Espaçamento (*gap*) entre os widgets (uniformemente $12\text{ px}$).
   * $C$: Número de colunas (padrão: $4$ em celulares em pé, $8$ ou $12$ em tablets ou modo Standby horizontal).

2. **Dimensões Físicas de um Widget ($W_{\text{widget}}, H_{\text{widget}}$):**
   Dado um widget com largura de grid $w$ (número de colunas que ocupa) e altura de grid $h$ (número de linhas), o tamanho final renderizado é:
   $$W_{\text{widget}} = w \cdot C_{\text{width}} + (w - 1)G$$
   $$H_{\text{widget}} = h \cdot C_{\text{width}} + (h - 1)G \quad \text{(proporção de grade quadrada)}$$

3. **Curvatura Contínua (Squarcles):**
   O raio de borda externa dos widgets ($R_{\text{outer}}$) é definido uniformemente como $24\text{ px}$. Para componentes aninhados dentro do widget (como botões internos de controle ou imagens), o raio interno ($R_{\text{inner}}$) é calculado matematicamente para evitar o efeito "moiré" e manter o paralelismo visual:
   $$R_{\text{inner}} = R_{\text{outer}} - P_{\text{adding}}$$
   Onde $P_{\text{adding}}$ é o espaçamento interno do widget (ex: se $P_{\text{adding}} = 12\text{ px}$, então $R_{\text{inner}} = 12\text{ px}$).

```typescript
export interface WidgetConfig {
  id: string;
  profileId: string; // Ex: 'moto-profile', 'ambient-profile'
  type: WidgetType;  // 'MAP_SPEEDO' | 'MEDIA' | 'WEATHER' | 'LAUNCHER' | 'CLOCK' | 'CALENDAR' | 'TASKS' | 'FOCUS' | 'SLEEP'
  x: number;         // Posição no eixo horizontal da grade (coluna inicial)
  y: number;         // Posição no eixo vertical da grade (linha inicial)
  w: number;         // Largura em unidades de coluna (ex: 1, 2, 4)
  h: number;         // Altura em unidades de linha (ex: 1, 2)
  requiredTier: 'FREE' | 'PREMIUM' | 'ULTRA';
  allowedModes: ('ACTION' | 'AMBIENT' | 'SLEEP')[]; // Modos permitidos para o widget
  settings?: Record<string, any>;
}
```

### 3.3. Ecossistemas Isolados por Modo & Galeria de Widgets (AutoZen Paradigm)

Para maximizar a usabilidade do produto e reduzir a carga cognitiva, os widgets são distribuídos de acordo com o modo de visualização ativo. Cada modo opera com um subconjunto restrito de componentes:

#### A. Action Mode Widgets
Focados em alta legibilidade e interação sob movimento.
* **Velocímetro & Mapa Gigante** ($4\times3$)
* **Controle de Mídia Massivo** ($4\times2$ ou $2\times2$)
* **Atalhos Rápidos Expandidos** ($4\times2$ ou $2\times2$)
* **Relógio Digital de Alto Contraste** ($4\times2$ ou $2\times2$)

#### B. Ambient Mode Widgets
Focados em densidade informativa e estética de mesa de trabalho.
* **Relógio** ($2\times2$ ou $2\times1$)
* **Clima e Previsão** ($2\times2$ ou $2\times1$)
* **Controle de Mídia Padrão** ($4\times2$ ou $2\times2$)
* **Lançador de Apps** ($4\times2$ ou $2\times2$)
* **Calendário & Compromissos** ($2\times2$ ou $2\times1$)
* **Lista de Tarefas (Post-its)** ($2\times2$ ou $2\times1$)
* **Timer Pomodoro (Foco)** ($2\times2$ ou $2\times1$)
* **Velocímetro & Mapa Standard** ($4\times3$)

#### C. Sleep Mode Widgets
Focados em conforto visual noturno e relaxamento.
* **Relógio Gigante Minimalista** ($4\times2$ ou $4\times4$)
* **Sons de Sono & Visualizador de Respiração** ($4\times2$ ou $4\times4$)

#### D. Galeria de Widgets Categorizada com Prévias Reais
A inserção de widgets é feita por meio de uma **Galeria de Widgets Categorizada**, acessível por meio de um Bottom Sheet de alto nível. A galeria organiza os widgets em:
1. **Navegação** (Mapas e Velocímetros)
2. **Mídia** (Músicas e Players)
3. **Tempo** (Clima e Previsões)
4. **Produtividade** (Calendário, Foco, Relógio, Tarefas)
5. **Sono** (Sons e Visualizadores)

Cada opção na galeria renderiza uma **prévia visual em escala (mockup)** do componente real em vez de uma lista textual, permitindo ao usuário antever o visual final no Bento Grid antes de adicioná-lo.


### 3.4. Sistema de Variantes e Redimensionamento Responsivo (AutoZen / iOS 17 Paradigm)

Para oferecer flexibilidade estética mantendo a coerência estrutural, o ecossistema de widgets adota o paradigma de variantes de estilo e redimensionamento físico dinâmico:

#### A. Variantes de Estilo (Carrosséis de Seleção)
Os widgets são categorizados em grupos funcionais. Ao interagir com uma categoria na Galeria, o usuário visualiza um **carrossel horizontal** com as variantes de estilo disponíveis:
* **Relógio**: "Analógico Clássico", "Analógico Minimalista", "Digital Retrô", "Digital Empilhado".
* **Clima**: "Resumo Diário", "Previsão Semanal".
* **Mídia**: "Player Compacto", "Controle Estendido".
* **Lançador**: "Atalhos Grid", "Barra Rápida".

Cada variante possui sua própria assinatura estética, opções de configuração padrão (`settings`) e limites de redimensionamento específicos.

#### B. Redimensionamento Físico Dinâmico & Limites de Grid (Handles)
Ao entrar em modo de edição, os widgets exibem uma **alça de redimensionamento (resize handle)** no canto inferior direito. O redimensionamento opera de forma contínua:
* **Gesto e Métrica**: O arraste calcula a variação em pixels e a traduz para incrementos lógicos do grid ($\Delta w, \Delta h$).
* **Física da Animação**: O feedback visual de redimensionamento ocorre de forma instantânea e fluida a 60fps usando shared values do Reanimated.
* **Limites de Tamanho Mínimo**: Cada variante dita o tamanho mínimo permitido (`minW`, `minH`).
  * *Exceção obrigatória:* Todas as variantes da categoria **Relógio** suportam redimensionamento até o tamanho limite de $1\times1$. Outros widgets densos (como previsão semanal ou sons de sono) limitam o encolhimento a $2\times2$ ou $4\times2$.

#### C. Responsividade do Conteúdo Interno
O layout dos widgets é flexível. Ao mudar as dimensões no grid, o componente interno recebe as novas dimensões (`w`, `h`) e adapta-se dinamicamente:
* **Adaptação Flexbox**: Elementos mudam de horizontal para vertical.
* **SVG Escalonado**: Faces analógicas de relógios redimensionam automaticamente.
* **Omissão Otimizada**: Indicadores secundários (como segundos e datas) são ocultados em formatos ultra-compactos ($1\times1$).


### 3.2. Mecânica de Movimento & Física do Reanimated

A experiência física premium é garantida através de controladores do `react-native-reanimated` e `react-native-gesture-handler`.

#### A. Arrastar e Reordenar (Drag & Drop)
Ao iniciar o gesto de pressionar e segurar um widget, ele é destacado fisicamente:
* **Escala do Item Flutuante:** Transição de `1` para `1.06` usando:
  ```typescript
  withSpring(1.06, { mass: 0.5, damping: 12, stiffness: 200 })
  ```
* **Opacidade e Sombra:** Redução de opacidade para `0.9` e elevação de sombra dinâmica.
* **Mecanismo de Deslizamento dos Vizinhos:**
  Quando um widget é arrastado e cruza o limite de colisão (onde a área de interseção $\ge 35\%$ da área do widget vizinho), o vizinho reposiciona-se para a vaga lógica temporária calculada. Esta transição física utiliza uma mola com inércia amortecida para simular massa real:
  ```typescript
  withSpring(targetPosition, {
    mass: 0.8,
    damping: 15,
    stiffness: 120,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01
  })
  ```

#### B. Modo de Edição Oscilante ("Jiggle Mode")
Ao entrar no modo de edição (ativado após `longPress` prolongado de 800ms), todos os widgets passam a balançar sutilmente para expressar instabilidade física:
* **Curva de Rotação:** O balanço oscila continuamente entre $-1.2^\circ$ e $+1.2^\circ$.
* **Implementação Técnica:**
  ```typescript
  // Loop de oscilação contínua
  rotationValue.value = withRepeat(
    withSequence(
      withTiming(-1.2, { duration: 100, easing: Easing.inOut(Easing.ease) }),
      withTiming(1.2, { duration: 100, easing: Easing.inOut(Easing.ease) })
    ),
    -1, // Repetição infinita
    true // Modo espelhado (yoyo)
  );
  ```
* **Evitando Sincronia Mecânica:** Cada widget recebe um deslocamento inicial aleatório no início do efeito (`Math.random() * 200` ms) para que a oscilação de toda a tela pareça orgânica e não robótica.
* **Botão de Exclusão (Badge):** Surge no canto superior esquerdo com animação de escala instantânea baseada em mola:
  ```typescript
  deleteScale.value = withSpring(isEditing ? 1 : 0, {
    damping: 12,
    stiffness: 160
  });
  ```

#### C. Transição de Páginas (Carousel Horizontal)
A troca de telas (painéis do dashboard) é feita por meio de deslizamento horizontal. Em vez de um scroll linear padrão, o grid se deforma de forma tridimensional durante a transição:
* **Interpolação de Scroll Nativo:**
  Baseado no `scrollOffset` do carrossel, a escala e a rotação de cada página mudam dependendo da distância até o centro da tela:
  ```typescript
  const animatedStyle = useAnimatedStyle(() => {
    // Calcula a posição relativa da página [-1, 0, 1]
    const relativePosition = (scrollOffset.value - pageIndex * screenWidth) / screenWidth;

    // Escala encolhe suavemente nas bordas
    const scale = interpolate(
      relativePosition,
      [-1, 0, 1],
      [0.90, 1, 0.90],
      Extrapolation.CLAMP
    );

    // Efeito flip 3D suave nas laterais
    const rotateY = interpolate(
      relativePosition,
      [-1, 0, 1],
      [30, 0, -30],
      Extrapolation.CLAMP
    );

    return {
      transform: [
        { scale },
        { perspective: 1000 },
        { rotateY: `${rotateY}deg` }
      ],
      opacity: interpolate(
        relativePosition,
        [-1, -0.5, 0, 0.5, 1],
        [0.4, 0.8, 1, 0.8, 0.4],
        Extrapolation.CLAMP
      )
    };
  });
  ```

---

## 4. Gerenciamento de Estado (Zustand Stores)

Toda a persistência local será feita usando um adapter customizado que envelopa o `expo-secure-store`.

### 4.1. `useUserStore`
* Gerencia o perfil do usuário, tema global e status da assinatura.
```typescript
interface UserState {
  subscriptionTier: 'FREE' | 'PREMIUM' | 'ULTRA';
  isTrial: boolean;
  activeProfileId: string; // ID do perfil de layout ativo
  userProfiles: Array<{ id: string; name: string; icon: string }>;
  viewMode: 'ACTION' | 'AMBIENT' | 'SLEEP';
  setSubscription: (tier: 'FREE' | 'PREMIUM' | 'ULTRA', isTrial: boolean) => void;
  setViewMode: (mode: 'ACTION' | 'AMBIENT' | 'SLEEP') => void;
  setActiveProfile: (profileId: string) => void;
}
```

### 4.2. `useWidgetStore`
* Gerencia os layouts dos widgets de forma isolada por modo (Workspaces Independentes) e controla o estado de edição.
```typescript
interface WidgetState {
  layouts: Record<'ACTION' | 'AMBIENT' | 'SLEEP', WidgetConfig[]>;
  isEditingLayout: boolean;
  setEditingLayout: (isEditing: boolean) => void;
  addWidget: (
    widget: Omit<WidgetConfig, 'id'>,
    subscriptionTier: 'FREE' | 'PREMIUM' | 'ULTRA'
  ) => { success: boolean; error?: string };
  removeWidget: (id: string) => void;
  updateWidgetPosition: (id: string, x: number, y: number, page: number) => void;
  updateWidgetSettings: (id: string, settings: Record<string, any>) => void;
  getWidgetsByProfileAndPage: (profileId: string, page: number) => WidgetConfig[];
  getPagesCount: (profileId: string) => number;
  addPage: (profileId: string, subscriptionTier: 'FREE' | 'PREMIUM' | 'ULTRA') => { success: boolean; error?: string };
}
```

#### Isolamento de Workspaces por Modo
Para evitar que a alteração de visualização atue apenas como uma troca de tema cosmética, a persistência e o gerenciamento de estado mantêm mapeamentos de layout totalmente isolados (`layouts[ViewMode]`). Quando o usuário transita entre os modos:
1. O componente do dashboard ativo desmonta ou re-renderiza lendo a nova chave do estado.
2. O estado local do workspace correspondente é carregado de forma limpa.
3. As operações de edição (adição, movimentação, exclusão de widgets) ocorrem exclusivamente sobre o array do layout correspondente ao modo ativo.

---

## 5. Engenharia de Monetização (RevenueCat Core)

O aplicativo usará a biblioteca nativa `react-native-purchases` envelopada em um serviço robusto (`SubscriptionService`):

1. **Validação na Inicialização:** O app carrega o histórico de compras do usuário. Se houver entitlements válidos para "Premium" ou "Ultra", o Zustand atualiza o `subscriptionTier`.
2. **Controle de Bloqueio (Tier-Lock):**
   * Se o usuário estiver no **Tier Free** e tentar trocar para *Action Mode* ou *Sleep Mode*, um bottom sheet ou modal de paywall é exibido.
   * Se o usuário tentar adicionar mais de 1 página ou exceder 1 perfil de layout, o fluxo de criação é interrompido com o paywall.
   * Widgets específicos de Tiers superiores (ex: Navegação Mapbox do Ultra ou sons premium) exibem um overlay visual cinza com um cadeado e botão "Upgrade".

---

## 6. Próximos Passos de Desenvolvimento (Milestones)

1. **Setup do Projeto:**
   * Inicialização com `npx create-expo-app` configurando TypeScript, `expo-router` e NativeWind.
   * Configuração de permissões no `app.json` (GPS para velocímetro/clima, Agenda, Calendário).
2. **Implementação do Design System e Temas:**
   * Configuração das cores de contraste para os três modos (Action, Ambient, Sleep) no arquivo `tailwind.config.js`.
   * Criação do hook `useTheme` para transição dinâmica de cores baseada no modo ativo.
3. **Core de Estado e Persistência:**
   * Criação das Stores do Zustand e testes de persistência com `expo-secure-store`.
4. **Layout Grid Customizado:**
   * Implementação do carrossel horizontal de páginas com Reanimated.
   * Desenvolvimento do mecanismo de arrastar e reordenar widgets com colisões de grid.
5. **Implementação dos Widgets Individuais:**
   * Velocímetro / Mapas (com fallback de tier).
   * App Launcher (validador de Deep Links).
   * Relógio, Clima, Notas (Post-its), e Pomodoro.
   * Sleep Mode com player de áudio nativo (sons relaxantes).
6. **Integração do RevenueCat (IAP):**
   * Configuração do SDK e Paywalls nativos/customizados.
7. **Polimento e Testes:**
   * Otimizações de renderização para garantir 60fps/120fps.
   * Validação de Pixel Shifting anti burn-in.
