# Logic Mastery 🤖

Uma aplicação educativa interativa para aprendizado de lógica matemática com sistema de gamificação e **IA Generativa Real** (OpenAI GPT).

## 🚀 Funcionalidades

### Core Features
- **Sistema de Exercícios**: Questões organizadas por níveis (Básico, Intermediário, Avançado)
- **Gamificação**: Sistema de pontuação, precisão, sequências e badges
- **Interface Moderna**: Design responsivo com animações suaves

### 🤖 IA Generativa (NEW!)
- **Geração Dinâmica de Questões**: LLM cria questões únicas baseadas no desempenho
- **Recomendações Inteligentes**: Sugestões personalizadas em tempo real
- **Feedback Educativo Personalizado**: Explicações adaptadas ao estilo de aprendizado
- **Sistema Adaptativo**: Ajuste automático de dificuldade
- **Fallback Inteligente**: Funciona offline com templates locais

## 🛠 Tecnologias

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion, Shadcn/ui
- **IA**: OpenAI GPT-3.5-turbo API
- **Backend**: Next.js API Routes

## ⚙️ Configuração

### 1. Instalação
```bash
git clone <repo>
cd logic-mastery
npm install
```

### 2. Configuração da IA (Opcional)
```bash
# Copie o arquivo de exemplo
cp .env.example .env.local

# Adicione sua chave da OpenAI
OPENAI_API_KEY=sk-your-key-here
```

### 3. Execução
```bash
npm run dev
# Acesse: http://localhost:3000
```

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── api/                    # APIs de IA
│   │   ├── generate-question/   # Geração de questões
│   │   ├── generate-recommendation/ # Recomendações
│   │   └── generate-feedback/   # Feedback personalizado
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   └── LogicSaaSApp.tsx        # Componente principal com IA
└── lib/
    └── utils.ts
```

## 🤖 Como Funciona a IA

1. **Análise de Performance**: Sistema monitora precisão, sequências e tópicos fracos
2. **Geração Adaptativa**: LLM cria questões focadas nas dificuldades do usuário
3. **Feedback Inteligente**: Explicações personalizadas baseadas no estilo de aprendizado
4. **Recomendações**: Sugestões motivacionais e educativas em tempo real

## 🔧 Configuração Avançada

### Variáveis de Ambiente
```env
OPENAI_API_KEY=sk-your-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Personalização da IA
- Modifique os prompts nas APIs para ajustar o comportamento
- Ajuste `temperature` e `max_tokens` conforme necessário
- Implemente outros modelos (GPT-4, Claude, etc.)

## 📊 Métricas e Analytics

- Precisão em tempo real
- Análise de tópicos fracos
- Sistema de conquistas
- Adaptação automática de dificuldade

---

**Nota**: A aplicação funciona completamente sem API key, usando templates locais como fallback.
