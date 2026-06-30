# SPEC: Universal Dashboard - Nome: "Multidash"

## 1. Visão Geral do Projeto

Um aplicativo móvel atuando como um "dashboard universal" e altamente personalizável. Ele deve transitar perfeitamente entre cenários de alta mobilidade (suporte de moto, bicicleta, painel de carro) e cenários estáticos (apoiado em uma mesa de trabalho).

## 2. Restrições Técnicas e Stack (Diretrizes para o Antigravity)

* **Framework Core:** React Native com Expo.
* **Linguagem:** TypeScript em modo estrito (`strict: true`).
* **Navegação:** `expo-router` (file-based routing).
* **Gerenciamento de Estado:** Zustand (para estado global, como configurações de widgets, perfil de usuário e status de assinatura).
* **Animações e Gestos:** `react-native-reanimated` e `react-native-gesture-handler`. É expressamente proibido o uso da API legada `Animated` do React Native.
* **Estilização:** NativeWind (TailwindCSS para React Native).
* **Armazenamento Local:** `expo-secure-store` para salvar os layouts customizados.
* **Pagamentos e Assinaturas (IAP):** `react-native-purchases` (RevenueCat) para gerenciar assinaturas da App Store e Google Play, lidando com testes gratuitos (*Free Trials*) e unificação de *entitlements* (Premium/Ultra).

## 3. Modos de Uso e UI/UX (Obrigatório)

O aplicativo possui três "Modos de Visualização" principais que afetam toda a renderização da interface:

### 3.1. Action Mode (Moto, Bike, Carro)

* **Zonas de Toque:** Os botões e áreas interativas (`Touch Targets`) devem ter no mínimo 64x64 de densidade de pixels.
* **Contraste:** Uso de paletas de alto contraste.
* **Interação Primária:** Focada em gestos amplos (Swipes laterais para alternar telas, verticais para controle rápido).
* **Tela:** Deve utilizar a flag `expo-keep-awake` para impedir que o dispositivo bloqueie.

### 3.2. Ambient Mode (Mesa de Trabalho)

* **Zonas de Toque:** Tamanhos padrão do SO.
* **Estética:** Visual mais limpo, minimalista, focado em densidade de informações (exibindo mais widgets simultâneos).
* **Tela:** Respeita o bloqueio de tela nativo do sistema para economizar bateria. Opção para ativar o "Sempre ativo".

### 3.3. Sleep Mode (Modo de Sono)

* **Zonas de Toque:** Tamanhos grandes, poucos toques necessários.
* **Estética:** Visual de extrema suavidade, focado em uma tela limpa, com possível fundo suave, sons para dormir, relógio suave, alarmes, visualizadores. Tudo extremamente personalizável.
* **Tela:** Sempre ativa, mas naturalmente com brilho reduzido, menos cores simultâneas e com menos intensidade.

### 3.4. Importante (Proteção de Tela)

* Modo anti burn-in inteligente (Pixel Shifting) para telas OLED/AMOLED.
* Modo always-on com predominância de pixels pretos (desligados) para economia de bateria.

## 4. Requisitos de Funcionalidades (Core Features)

### A. Sistema de Layout Personalizável

* O usuário deve ser capaz de adicionar, remover e reordenar widgets.
* Implementação de uma grade invisível (Grid System) onde os widgets "encaixam".
* Salvar a disposição dos widgets localmente e carregá-la na inicialização.

### B. Carrossel de Widgets (Main View)

* Componente principal que permite o deslizamento horizontal entre diferentes "páginas" do dashboard.
* Renderização a 60~120fps constantes durante a rolagem.

### C. Módulos / Widgets Internos

* **Módulo de Mapa/Velocímetro:** Integração com `react-native-maps` e `expo-location` para mostrar o mapa em tempo real e a velocidade atual usando o GPS. Várias opções de aparência, além de personalização da cor de destaque. (No Tier Ultra, inclui Mapbox com navegação curva-a-curva).
* **Módulo de Mídia (Música):** Controles visuais de Play/Pause, Next, Prev.
* **Módulo de Atalhos (App Launcher):** Uma grade de botões que utiliza a API `Linking` para disparar Deep Links para aplicativos de terceiros (ex: `whatsapp://`, `spotify://`, `waze://`).
* **Módulo de Clima:** Consome uma API REST genérica (ex: OpenWeather) para exibir condições atuais com base no `expo-location`.
* **Módulo de Relógio:** Relógio que pode ser analógico ou digital, várias opções. Personalização de cores.
* **Módulo de Agenda:** Integração com Google Agenda ou da Apple via `expo-calendar`. Próximos compromissos.
* **Módulo de Tarefas:** Pode criar listas TO-DO, seja numeradas, bullet points ou até mesmo checkbox. Como se fosse post-its, mas de aparência digital limpa e minimalista.
* **Módulo de Trabalho:** Ferramentas de foco e produtividade, como timer pomodoro.
* **Módulos Específicos para Sleep Mode:** Ferramentas para auxílio no sono, como visualizadores, relógios grandes específicos, sons para dormir, etc.

## 5. Monetização e Tiers de Assinatura (In-App Purchases)

O aplicativo utiliza o sistema nativo das lojas (Apple App Store e Google Play) via RevenueCat. O acesso às funcionalidades é controlado pelos seguintes *Entitlements*:

* **Tier Free:** Padrão inicial. Limite de **1 perfil de layout** (contendo apenas 1 página), apenas Ambient Mode, mapas nativos (Google/Apple Maps sem navegação), sem recursos anti burn-in. Limite de personalização.
* **Tier Premium:** Desbloqueia páginas ilimitadas, **até 3 perfis de layout salvos** (ex: Moto, Mesa, Carro), Action Mode, App Launcher sem limites, estilos refinados, proteção Anti Burn-In básica e **Sleep Mode Limitado** (acesso a relógios básicos e interface suavizada, sem sons e visualizadores). Suporta *Free Trial* gerenciado pelas lojas. Personalização premium. Modo launcher.
* **Tier Ultra:** Acesso absoluto. Desbloqueia **tudo** do Premium + Sleep Mode completo (sons premium, visualizadores complexos), Navegação Curva-a-Curva interativa (SDK Mapbox) e **perfis de layout ilimitados**. Também suporta *Free Trial*. Personalização avançada.

## 6. Fora do Escopo (Non-Goals)

* **Widgets Nativos do Sistema Operacional:** O aplicativo NÃO tentará incorporar ou renderizar widgets reais do iOS (SwiftUI) ou Android (AppWidgets) dentro do dashboard, devido a limitações dos SOs. Todo widget será um componente interno do próprio React Native ou de apps de terceiros que permitem a incorporação.
* **Sistema de Contas/Login na Nuvem:** Nesta versão (V1), todo o layout e dados serão salvos estritamente localmente no dispositivo. Nenhum backend de autenticação próprio será construído agora.

## 7. Arquitetura de Dados Alvo

* **User Store (Zustand):** Adicionar variáveis de estado para gerenciar as permissões do RevenueCat: `subscriptionTier: 'FREE' | 'PREMIUM' | 'ULTRA'` e `isTrial: boolean`. Esse estado deve ser validado na inicialização do app.
* **Widget Store (Zustand):** Conter um array de objetos `WidgetConfig`.
* O modelo de dados deve suportar propriedades como `id`, `profileId` (para identificar a qual perfil o widget pertence), `type` (MAP, MEDIA, SHORTCUT, WEATHER, CLOCK, etc), `positionX`, `positionY`, `width`, `height` e `requiredTier` (para gerenciar o bloqueio de widgets e recursos caso o usuário não tenha o nível de assinatura necessário).
