# Nexus Finance 📊

Nexus Finance é um simulador financeiro e imobiliário interativo de alta precisão projetado com uma interface moderna em **Bento Grid**. O aplicativo é totalmente modular, escrito em **React (v19)**, **Vite**, **TypeScript** e estilizado com **Tailwind CSS**.

Ele permite simular projeções de capital, calcular o valor presente de financiamentos, estimar o valor de mercado de imóveis com base no m² regional e simular resgates pontuais de investimentos com relatórios dinâmicos.

---

## 🚀 Funcionalidades Principais

1. **Projeção de Capital (Valor Futuro - VF)**:
   - Projete o montante futuro com base em aportes iniciais, taxas de juros mensais compostas e aportes adicionais recorrentes.
   
2. **Cálculo de Financiamento (Valor Presente - VP)**:
   - Descubra o valor presente de parcelas reincidentes (anuidades/financiamento) ou de uma meta de valor único projetada para o futuro.

3. **Avaliação Imobiliária**:
   - Estime o valor de mercado sugerido de qualquer imóvel multiplicando sua área total pelo valor do m² na região desejada.
   - Inclui tabela de referência para as zonas mais valorizadas de São Paulo (Zona Sul, Zona Oeste, Centro, Zona Norte, Zona Leste).
   - Permite transferir o valor estimado do imóvel instantaneamente para o módulo de simulação de financiamento (Valor Presente) com um único clique.

4. **Extrato Programado & Simulação de Resumos**:
   - Visualize a evolução do saldo mês a mês no período restante de investimento (do mês 11 ao 24).
   - Simule saques interativos (Resgates imediatos) em meses específicos, atualizando todo o extrato dinamicamente em tempo real.

5. **Gerador de Código em Tempo Real (C# .NET & JavaScript)**:
   - Exporte instantaneamente o algoritmo matemático e os loops equivalentes em linguagem **C# (.NET)** ou **JavaScript (ES6)** contendo seus valores dinâmicos de entrada! Copie com um único clique para usar em seus próprios sistemas ou APIs.

---

## 📁 Estrutura de Pastas do Projeto

O projeto está totalmente organizado e limpo para ser commitado diretamente no seu GitHub:

```text
├── .env.example          # Exemplo de variáveis de ambiente do app
├── .gitignore            # Arquivos ignorados no Git (node_modules, dist, etc)
├── index.html            # Ponto de entrada HTML5 com fontes configuradas
├── package.json          # Manifest do Node.js com scripts e dependências
├── tsconfig.json         # Configurações de compilação do TypeScript
├── vite.config.ts        # Arquivo de configuração ultra Rápido do Vite
├── src/                  # Código-fonte principal
│   ├── main.tsx          # Ponto de entrada do React
│   ├── index.css         # Configuração de temas e fontes globais via Tailwind
│   ├── App.tsx           # Componente principal do App (Controle e Bento Layout)
│   ├── types.ts          # Definições de Tipos e Interfaces do TypeScript
│   ├── utils.ts          # Motores matemáticos das fórmulas financeiras em português
│   └── components/
│       └── CodeDisplay.tsx # Widget de visualização e cópia de códigos (C# e JS)
```

---

## 🛠️ Como Executar Localmente

### Pré-requisitos
Certifique-se de ter instalado em sua máquina:
- **Node.js** (versão 18 ou superior)
- **npm** (incluso com o Node.js) ou **Yarn**

### Passo a Passo

1. **Baixar o Projeto:**
   Se tiver exportado o ZIP do AI Studio, extraia-o em uma pasta. Se clonar do Git, use:
   ```bash
   git clone <URL_DO_SEU_REPOSITORIO>
   cd <NOME_DA_PASTA>
   ```

2. **Instalar Dependências:**
   Instale todas as bibliotecas necessárias declaradas no `package.json`:
   ```bash
   npm install
   ```

3. **Iniciar Servidor de Desenvolvimento:**
   Execute o Vite localmente para testar e ver as alterações em tempo real:
   ```bash
   npm run dev
   ```
   Acesse a URL gerada no terminal (geralmente [http://localhost:3000](http://localhost:3000)).

4. **Gerar Versão de Produção (Build para Deploy):**
   Para gerar o bundle estático otimizado pronto para deploy (na pasta `/dist`):
   ```bash
   npm run build
   ```

---

## 📦 Como Subir para o seu GitHub

Para publicar esta pasta em um repositório pessoal ou corporativo no GitHub, siga estes passos no terminal de sua máquina local:

1. **Inicializar o repositório local:**
   ```bash
   git init
   ```

2. **Adicionar todos os arquivos ao commit inicial:**
   ```bash
   git add .
   ```

3. **Criar o primeiro commit:**
   ```bash
   git commit -m "feat: inicializando de Nexus Finance com Bento Grid e gerador C#/JS"
   ```

4. **Configurar a branch principal:**
   ```bash
   git branch -M main
   ```

5. **Vincular ao seu repositório remoto do GitHub:**
   *(Crie um repositório vazio no GitHub e copie o link `.git` fornecido)*
   ```bash
   git remote add origin <LINK_DO_SEU_REPOSITORIO_GIT>
   ```

6. **Enviar para o GitHub:**
   ```bash
   git push -u origin main
   ```

Tudo pronto! Seu projeto Nexus Finance estará disponível no GitHub com documentação e estrutura impecáveis.
