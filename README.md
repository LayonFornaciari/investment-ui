# 💻 FinSight UI - Painel de Investimento Moderno

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Fast_Build-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-Material_UI-007FFF?style=for-the-badge&logo=mui&logoColor=white)

Este é o **Frontend Client** do sistema **FinSight**. Uma Single Page Application (SPA) moderna, responsiva e performática, projetada para oferecer uma experiência de usuário fluida na gestão de ativos financeiros.

A interface consome a API Backend para exibir cotações em tempo real, gerenciar carteiras e apresentar insights de inteligência artificial.

---

## 🎨 Arquitetura de Frontend

O projeto foi construído focando em **Componentização** e **Developer Experience (DX)**. Utilizei o **Vite** para um ambiente de desenvolvimento ultra-rápido.

### Fluxo de Interação

```mermaid
graph LR
    User((Usuário))
    Browser["Navegador / React App"]
    
    subgraph "Camada de Serviços"
        Router["React Router"]
        Axios["Axios Client"]
    end
    
    API["Backend API (Localhost:8000)"]

    User -->|Interage| Browser
    Browser -->|Navegação| Router
    Browser -->|Requisita Dados| Axios
    Axios -->|JSON| API
```
## ✨ Funcionalidades da Interface

* 📊 **Dashboard Interativo:** Visualização de cards com todas as carteiras e seus valores totais atualizados.
* ⚡ **CRUD Intuitivo:**
    * **Criar/Editar:** Modais elegantes para gestão de portfólios.
    * **Excluir:** Ações protegidas com confirmação de segurança.
* 📈 **Detalhes do Portfólio:**
    * Tabela de ativos com cálculo automático de posição.
    * Exibição visual do "Insight de Risco" gerado pela IA.
* 🎨 **UI/UX Polido:** Uso do **Material UI (MUI)** com tema escuro (Dark Mode) e feedbacks visuais (Chips coloridos, Loaders, Toasts).

---

## 🧠 Arquitetura da Solução

O sistema segue o modelo de **SPA (Single Page Application)** consumindo uma API REST. Abaixo, o diagrama C4 do sistema completo:

```mermaid
graph TD
    User((Usuário))

    subgraph "Navegador"
        UI["FinSight UI (React)"]
    end

    subgraph "Docker Container"
        API[FinSight API]
        DB[(SQLite)]
    end

    Yahoo[Yahoo Finance]
    Groq[Groq AI]

    User -->|Acessa| UI
    UI -->|HTTP/Axios| API
    API -->|Persistência| DB
    API -->|Cotação| Yahoo
    API -->|Análise| Groq
```
---

## 📸 Screenshots

Veja o projeto em funcionamento:

### 1. Dashboard Principal
Visão geral das carteiras criadas. O sistema calcula o valor total investido em tempo real (via Yahoo Finance).

![Dashboard Inicial](./assets/Dashboard.png)

### 2. Detalhes da Carteira & Análise de IA
Ao entrar em uma carteira, o usuário vê seus ativos e recebe um **insight de risco** gerado pela IA generativa (Groq/Llama 3), que analisa a diversificação do portfólio.

![Detalhes com Análise de IA](./assets/Carteira.png)

### 3. Editar Carteira
Modal intuitivo para renomear carteiras existentes de forma rápida.

![Editar Carteira](./assets/EditarCarteira.png)

### 4. Deletar Carteira
Diálogo de confirmação com estilo de alerta visual (vermelho) para impedir exclusões acidentais de portfólios e seus ativos.

![Deletar Carteira](./assets/DeletarCarteira.png)

### 5. Comprar Ativo
Modal de transação que busca a cotação em tempo real (Yahoo Finance) assim que o ticker é digitado, calculando o total estimado antes da confirmação.

![Comprar Ativo](./assets/ComprarAtivo.png)

---

## 🛠️ Tech Stack

* **Core:** React 18 + TypeScript
* **Build Tool:** Vite
* **UI Framework:** Material UI (MUI) v5
* **Routing:** React Router Dom
* **HTTP Client:** Axios
* **Ícones:** Material Icons

---

## 📂 Estrutura do Projeto

A estrutura segue os padrões de organização do Vite/React:

```text
/src
├── /pages        # Páginas principais (Dashboard, PortfolioDetails)
├── /services     # Integração com API (Axios)
├── App.tsx       # Componente Raiz e Rotas
└── main.tsx      # Ponto de entrada
```

## 🚀 Como Rodar o Projeto

Para este MVP, adotei uma estratégia de execução **Híbrida**: O Backend roda em container (Docker) para isolar o ambiente Python, enquanto o Frontend roda nativamente via Node.js para garantir a melhor performance de desenvolvimento (Hot Reload).

### Pré-requisitos
* Node.js (v18 ou superior)
* Backend rodando na porta `8000`

### Passo a Passo

1.  **Instalar Dependências:**
    ```bash
    npm install
    ```

2.  **Rodar em Modo Desenvolvimento:**
    ```bash
    npm run dev
    ```

3.  **Acessar a Aplicação:**
    Abra o navegador em: 👉 **[http://localhost:5173](http://localhost:5173)**

---

## 🔌 Integração com Backend

O frontend está configurado para buscar a API na URL padrão local.

Caso precise alterar o endereço da API, edite o arquivo `src/services/api.ts` ou configure a variável de ambiente (opcional):

```typescript
// src/services/api.ts
const api = axios.create({
    baseURL: 'http://localhost:8000', // Endereço do Backend Python
});
