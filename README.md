# Comparação: Robot Framework vs Playwright

Este repositório demonstra uma comparação prática entre **Robot Framework** (com Pabot) e **Playwright** para automação de testes de interface e API, utilizando a aplicação [JSONPlaceholder](https://jsonplaceholder.typicode.com/) como alvo de testes.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Paradigmas e Abordagens](#paradigmas-e-abordagens)
- [Comparação Detalhada](#comparação-detalhada)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Executando os Testes](#executando-os-testes)
- [Comparação de Tamanhos de Imagens](#comparação-de-tamanhos-de-imagens)

## 🎯 Visão Geral

Este projeto contém os mesmos testes implementados em dois frameworks diferentes:

- **Robot Framework**: Framework de automação baseado em palavras-chave (keyword-driven)
- **Playwright**: Framework de automação baseado em código (code-based)

Ambos os conjuntos de testes incluem:
- 2 testes de interface web (UI)
- 2 testes de API REST
- Execução paralela configurada
- Geração de screenshots para comparação

## 🔄 Paradigmas e Abordagens

### Robot Framework

**Paradigma**: Keyword-Driven Testing (KDT) / Acceptance Test-Driven Development (ATDD)

- **Sintaxe**: Baseada em palavras-chave em linguagem natural
- **Filosofia**: Testes legíveis por não-programadores, focados em comportamento
- **Abordagem**: Declarativa - você descreve **o que** fazer, não **como** fazer
- **Execução Paralela**: Requer ferramenta externa (Pabot)
- **Ideal para**: Equipes com QAs não-técnicos, documentação viva, testes de aceitação

**Exemplo de sintaxe:**
```robot
*** Test Cases ***
Verificar Título da Página
    Open Browser    https://jsonplaceholder.typicode.com/    chrome
    Title Should Be    JSONPlaceholder - Free Fake REST API
    Close Browser
```

### Playwright

**Paradigma**: Code-Based Testing / Programmatic Testing

- **Sintaxe**: JavaScript/TypeScript puro
- **Filosofia**: Controle total e flexibilidade para desenvolvedores
- **Abordagem**: Imperativa - você especifica **como** fazer cada passo
- **Execução Paralela**: Suporte nativo com workers
- **Ideal para**: Desenvolvedores, testes técnicos complexos, integração com CI/CD

**Exemplo de sintaxe:**
```javascript
test('Verificar Título da Página', async ({ page }) => {
  await page.goto('https://jsonplaceholder.typicode.com/');
  await expect(page).toHaveTitle('JSONPlaceholder - Free Fake REST API');
});
```

## 📊 Comparação Detalhada

| Aspecto | Robot Framework | Playwright |
|---------|----------------|------------|
| **Sintaxe** | Palavras-chave em linguagem natural | JavaScript/TypeScript |
| **Legibilidade** | Alta para não-programadores | Alta para programadores |
| **Curva de Aprendizado** | Baixa (mais fácil começar) | Média (requer conhecimento de JS/TS) |
| **Execução Paralela** | Pabot (ferramenta externa) | Workers nativos |
| **Suporte a Navegadores** | Via SeleniumLibrary | Chromium, Firefox, WebKit nativos |
| **Manutenibilidade** | Boa (palavras-chave reutilizáveis) | Excelente (código modular) |
| **Flexibilidade** | Limitada pela sintaxe | Total (código completo) |
| **Performance** | Boa | Excelente (controle direto do navegador) |
| **Debugging** | Logs detalhados | DevTools integrado |
| **Ecossistema** | Python (bibliotecas Python) | JavaScript/TypeScript (npm) |
| **CI/CD** | Integração fácil | Integração excelente |
| **Custo de Manutenção** | Médio (depende de bibliotecas) | Baixo (controle total) |

### Execução Paralela

#### Robot Framework + Pabot

```bash
pabot --processes 4 tests/
```

- **Abordagem**: Divide testes em processos separados
- **Granularidade**: Suite-level ou test-level (com `--testlevelsplit`)
- **Configuração**: Externa ao framework principal
- **Overhead**: Maior (múltiplos processos Python)

#### Playwright

```bash
npx playwright test --workers=4
```

- **Abordagem**: Workers nativos do framework
- **Granularidade**: Test-level automático
- **Configuração**: Integrada no `playwright.config.js`
- **Overhead**: Menor (otimizado internamente)

## 📁 Estrutura do Projeto

```
qa-comparison-robot-playwright/
├── robot-tests/              # Projeto Robot Framework
│   ├── tests/
│   │   ├── ui_tests.robot    # 2 testes de interface web
│   │   └── api_tests.robot   # 2 testes de API
│   ├── requirements.txt
│   ├── Dockerfile
│   └── README.md
├── playwright-tests/          # Projeto Playwright
│   ├── tests/
│   │   ├── ui.spec.js        # 2 testes de interface web
│   │   └── api.spec.js       # 2 testes de API
│   ├── package.json
│   ├── playwright.config.js
│   ├── Dockerfile
│   └── README.md
├── scripts/
│   └── compare-images.js      # Script de comparação de imagens
├── docker-compose.yml         # Orquestração dos containers
└── README.md                  # Este arquivo
```

## 🚀 Executando os Testes

### Pré-requisitos

- Docker e Docker Compose instalados
- Ou Python 3.9+ e Node.js 18+ localmente

### Opção 1: Docker Compose (Recomendado)

Execute ambos os conjuntos de testes:

```bash
docker-compose up --build
```

**⚠️ Importante:** Após executar os testes via Docker, você deve rodar os scripts de comparação para analisar os resultados:

```bash
# Comparar tamanhos de screenshots gerados
node scripts/compare-images.js

# Comparar tamanhos de imagens e containers Docker
node scripts/compare-containers.js

# Comparar tempos de execução dos testes
node scripts/compare-execution-times.js
```

Esses scripts geram relatórios comparativos em JSON:
- `image-comparison-report.json` - Comparação de screenshots
- `container-comparison-report.json` - Comparação de imagens e containers Docker
- `execution-time-comparison-report.json` - Comparação de tempos de execução

### Opção 2: Execução Individual

#### Robot Framework

```bash
cd robot-tests
docker build -t robot-tests .
docker run --rm robot-tests
```

Ou localmente:

```bash
cd robot-tests
pip install -r requirements.txt
pabot --processes 4 tests/
```

#### Playwright

```bash
cd playwright-tests
docker build -t playwright-tests .
docker run --rm playwright-tests
```

Ou localmente:

```bash
cd playwright-tests
npm install
npx playwright test --workers=4
```

## 📊 Scripts de Comparação

Após executar os testes via Docker, execute os scripts de comparação para analisar os resultados de ambos os frameworks.

### 1. Comparação de Screenshots

Compara os tamanhos dos screenshots gerados pelos testes de interface:

```bash
node scripts/compare-images.js
```

**O que o script faz:**
- Analisa screenshots gerados por Robot Framework e Playwright
- Compara tamanhos em bytes (total e médio)
- Identifica qual framework gera imagens menores
- Gera relatório JSON: `image-comparison-report.json`

**Resultados típicos:**
- Robot Framework geralmente gera screenshots menores
- Playwright pode gerar screenshots maiores devido a `fullPage: true` (captura página completa)

### 2. Comparação de Imagens e Containers Docker

Compara os tamanhos das imagens Docker e containers:

```bash
node scripts/compare-containers.js
```

**O que o script faz:**
- Analisa tamanhos das imagens Docker de ambos os frameworks
- Compara tamanhos dos containers (quando parados)
- Calcula diferenças percentuais
- Fornece recomendações baseadas nos resultados
- Gera relatório JSON: `container-comparison-report.json`

**Resultados típicos:**
- Robot Framework: ~1.76 GB (usa Chromium do sistema)
- Playwright: ~2.7 GB (inclui navegadores pré-instalados)
- Robot Framework é mais eficiente em termos de espaço em disco

### 3. Comparação de Tempos de Execução

Compara os tempos de execução dos testes entre os frameworks:

```bash
node scripts/compare-execution-times.js
```

**O que o script faz:**
- Analisa relatórios de execução (output.xml do Robot Framework e results.json do Playwright)
- Compara tempos totais de execução
- Compara tempos médios por teste
- Lista tempos individuais de cada teste
- Identifica qual framework executa os testes mais rapidamente
- Gera relatório JSON: `execution-time-comparison-report.json`

**Resultados típicos:**
- Playwright geralmente é mais rápido devido a workers nativos otimizados
- Robot Framework pode ser mais lento devido ao overhead do Selenium
- Tempos variam dependendo do tipo de teste (UI vs API)

### Fluxo Completo de Execução

```bash
# 1. Executar os testes via Docker
docker-compose up --build

# 2. Comparar screenshots gerados
node scripts/compare-images.js

# 3. Comparar imagens e containers Docker
node scripts/compare-containers.js

# 4. Comparar tempos de execução dos testes
node scripts/compare-execution-times.js

# 5. Verificar relatórios JSON gerados
cat image-comparison-report.json
cat container-comparison-report.json
cat execution-time-comparison-report.json
```

### Estrutura dos Relatórios

Todos os scripts geram relatórios JSON estruturados com:
- Timestamp da execução
- Dados detalhados de cada framework
- Comparações com diferenças percentuais
- Identificação do "vencedor" em cada categoria

**Resumo dos scripts de comparação:**
1. `compare-images.js` - Compara tamanhos de screenshots
2. `compare-containers.js` - Compara tamanhos de imagens e containers Docker
3. `compare-execution-times.js` - Compara tempos de execução dos testes

Execute todos os três scripts após rodar os testes para obter uma análise completa dos frameworks.

## 🎓 Quando Usar Cada Framework?

### Use Robot Framework quando:

- ✅ Equipe tem QAs não-técnicos
- ✅ Testes precisam ser legíveis para stakeholders
- ✅ Documentação viva é importante
- ✅ Integração com ferramentas Python é necessária
- ✅ Testes de aceitação são o foco principal

### Use Playwright quando:

- ✅ Equipe é composta por desenvolvedores
- ✅ Controle total e flexibilidade são necessários
- ✅ Performance é crítica
- ✅ Integração com stack JavaScript/TypeScript
- ✅ Testes técnicos complexos são necessários

## ✨ Boas Práticas

### Seletores de Elementos

Ao escrever testes de interface, é importante seguir uma hierarquia de preferência para seletores de elementos. Esta ordem garante testes mais robustos, manuteníveis e menos propensos a quebrar quando a estrutura HTML muda.

**Ordem de Preferência (do mais ao menos recomendado):**

1. **`data-testid` (ou atributo similar específico para testes)**
   - Atributos criados especificamente para testes
   - Mais estável e independente de mudanças de estilo ou estrutura
   - Exemplo: `data-testid="login-button"`

2. **`id`**
   - Identificadores únicos do HTML
   - Estável e performático
   - Exemplo: `id="submit-form"`

3. **`name`**
   - Atributo name de formulários
   - Comum em inputs, selects, etc.
   - Exemplo: `name="email"`

4. **Outro atributo HTML específico**
   - Atributos como `class`, `type`, `role`, etc.
   - Use quando o atributo for estável e específico
   - Exemplo: `class="primary-button"` ou `role="button"`

5. **CSS Selector**
   - Seletores CSS padrão
   - Mais flexível, mas pode quebrar com mudanças de estrutura
   - Exemplo: `div.container > button.primary`

6. **XPath** ⚠️ **Última opção**
   - Use apenas quando nenhuma das opções acima for viável
   - Mais frágil e difícil de manter
   - Exemplo: `xpath=/html/body/div[2]/main/table[1]`

### Boas Práticas para Robot Framework

- **Use palavras-chave reutilizáveis**: Crie keywords customizadas para ações comuns
- **Organize testes em suites lógicas**: Agrupe testes relacionados
- **Documente keywords**: Use `[Documentation]` para explicar o propósito
- **Use variáveis**: Centralize valores que podem mudar (URLs, timeouts, etc.)
- **Evite XPath quando possível**: Prefira seletores mais estáveis
- **Configure timeouts apropriados**: Use `Set Selenium Timeout` quando necessário
- **Capture screenshots em falhas**: Configure `Screenshot On Failure` no setup

**Exemplo:**
```robot
*** Settings ***
Documentation    Suite de testes de login
Library          SeleniumLibrary
Suite Setup      Open Browser    ${BASE_URL}    chrome
Suite Teardown   Close All Browsers

*** Variables ***
${BASE_URL}      https://example.com
${TIMEOUT}       10s

*** Test Cases ***
Login Válido
    [Documentation]    Testa login com credenciais válidas
    Input Text    id=username    user@example.com
    Input Text    id=password    senha123
    Click Button    data-testid=login-button
    Wait Until Page Contains    Dashboard    timeout=${TIMEOUT}
```

### Boas Práticas para Playwright

- **Use locators ao invés de seletores diretos**: `page.locator()` é mais robusto
- **Evite seletores genéricos**: Seja específico para evitar matches múltiplos
- **Use `first()` ou `nth()` quando necessário**: Para lidar com elementos duplicados
- **Configure timeouts apropriados**: Ajuste `timeout` nas expectativas quando necessário
- **Use Page Object Model**: Organize código em classes/páginas para reutilização
- **Capture screenshots e vídeos**: Configure no `playwright.config.js`
- **Use `waitFor` estrategicamente**: Aguarde elementos aparecerem antes de interagir
- **Evite XPath quando possível**: Prefira seletores mais estáveis

**Exemplo:**
```javascript
// ❌ Evite - seletor genérico que pode encontrar múltiplos elementos
await expect(page.locator('a[href="/posts"]')).toBeVisible();

// ✅ Prefira - seletor mais específico
const resourcesTable = page.locator('table').first();
await expect(resourcesTable.locator('a[href="/posts"]')).toBeVisible();

// ✅ Melhor ainda - use data-testid se disponível
await expect(page.locator('[data-testid="posts-link"]')).toBeVisible();
```

### Dicas Gerais

- **Mantenha testes independentes**: Cada teste deve poder rodar isoladamente
- **Use nomes descritivos**: Nomes de testes devem explicar o que está sendo testado
- **Evite testes frágeis**: Não dependa de ordem de execução ou estado compartilhado
- **Documente decisões**: Comente quando usar XPath ou seletores não-ideais
- **Revise e refatore**: Melhore seletores quando encontrar alternativas melhores

## 📚 Recursos Adicionais

- [Documentação Robot Framework](https://robotframework.org/)
- [Documentação Pabot](https://github.com/mkorpela/pabot)
- [Documentação Playwright](https://playwright.dev/)
- [JSONPlaceholder API](https://jsonplaceholder.typicode.com/)

## 🤝 Contribuindo

Este é um projeto de demonstração e comparação. Sinta-se livre para:
- Adicionar mais testes
- Melhorar a documentação
- Sugerir melhorias na comparação

## 📄 Licença

Este projeto é de código aberto e está disponível para fins educacionais e de demonstração.

