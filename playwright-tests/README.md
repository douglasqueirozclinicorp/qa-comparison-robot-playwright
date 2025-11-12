# Playwright - Testes de Interface e API

Este diretório contém os testes implementados usando **Playwright** com execução paralela nativa via workers.

## 📋 Sobre Playwright

Playwright é uma biblioteca de automação de navegador desenvolvida pela Microsoft. Ele oferece suporte nativo para execução paralela, controle fino sobre navegadores e APIs modernas para testes de interface e API.

### Características Principais

- **Execução Paralela Nativa**: Workers integrados ao framework
- **Multi-navegador**: Chromium, Firefox e WebKit
- **API Moderna**: Async/await nativo em JavaScript/TypeScript
- **Auto-wait**: Espera automática por elementos e condições
- **Network Interception**: Controle total sobre requisições HTTP
- **Screenshots e Vídeos**: Captura automática em falhas

## 🚀 Instalação

### Local

```bash
npm install
```

### Docker

```bash
docker build -t playwright-tests .
```

## 📝 Estrutura dos Testes

### Testes de Interface (`tests/ui.spec.js`)

1. **Verificar Título e Elementos da Página**
   - Acessa a página principal do JSONPlaceholder
   - Valida o título da página
   - Verifica elementos principais da interface

2. **Navegar e Verificar Seção de Recursos**
   - Navega pela página
   - Verifica a seção de recursos disponíveis
   - Valida links e elementos interativos

### Testes de API (`tests/api.spec.js`)

1. **GET /posts/1 - Validar Estrutura**
   - Realiza requisição GET para obter um post específico
   - Valida estrutura da resposta JSON
   - Verifica campos obrigatórios

2. **POST /posts - Criar Novo Post**
   - Cria um novo post via API
   - Valida resposta de criação
   - Verifica dados retornados

## ▶️ Executando os Testes

### Execução Local

#### Todos os Testes

```bash
npm test
```

#### Apenas Testes de Interface

```bash
npm run test:ui
```

#### Apenas Testes de API

```bash
npm run test:api
```

#### Modo Headed (com navegador visível)

```bash
npm run test:headed
```

#### Modo Debug

```bash
npm run test:debug
```

### Execução com Docker

```bash
# Build da imagem
docker build -t playwright-tests .

# Executar testes
docker run --rm -v $(pwd)/test-results:/app/test-results playwright-tests
```

## ⚙️ Configuração de Workers (Execução Paralela)

A execução paralela é configurada no arquivo `playwright.config.js`:

```javascript
module.exports = defineConfig({
  // Número de workers para execução paralela
  workers: 4,
  
  // Executar testes em paralelo
  fullyParallel: true,
});
```

### Opções de Workers

- **Número fixo**: `workers: 4` - Executa 4 testes em paralelo
- **Por CPU**: `workers: '50%'` - 50% dos cores disponíveis
- **Automático**: `workers: process.env.CI ? 2 : undefined` - Ajusta conforme ambiente

### Exemplo de Execução com Workers Customizados

```bash
# Executar com 8 workers
npx playwright test --workers=8

# Executar com 1 worker (sequencial)
npx playwright test --workers=1
```

## 📊 Resultados

Após a execução, os resultados estarão em `test-results/`:

- `playwright-report/`: Relatório HTML interativo
- `results.json`: Resultados em JSON
- Screenshots: Capturados automaticamente em falhas
- Vídeos: Gravados automaticamente em falhas
- Traces: Disponíveis para debug

### Visualizar Relatório HTML

```bash
npx playwright show-report
```

## 🔧 Dependências

- **@playwright/test**: Framework principal de testes

## 📚 Recursos

- [Documentação Playwright](https://playwright.dev/)
- [Guia de Execução Paralela](https://playwright.dev/docs/test-parallel)
- [API Reference](https://playwright.dev/docs/api/class-test)
- [Best Practices](https://playwright.dev/docs/best-practices)

## 💡 Dicas

1. **Auto-wait**: Playwright espera automaticamente por elementos, não precisa de waits explícitos na maioria dos casos
2. **Selectors**: Use seletores estáveis (data-testid, role, etc.)
3. **Fixtures**: Aproveite fixtures para setup/teardown compartilhado
4. **Network**: Use `page.route()` para mockar requisições quando necessário
5. **Screenshots**: Configure captura automática em falhas no `playwright.config.js`

## 🐛 Troubleshooting

### Navegadores não instalados
Execute: `npx playwright install`

### Timeouts
Ajuste `timeout` e `expect.timeout` no `playwright.config.js`

### Workers
Se houver problemas de recursos, reduza o número de workers

### Debug
Use `npm run test:debug` para executar com Playwright Inspector

## 🆚 Diferenças do Robot Framework

- **Sintaxe**: JavaScript/TypeScript vs. Palavras-chave
- **Execução Paralela**: Nativa vs. Pabot externo
- **Controle**: Total controle programático vs. Abstração por palavras-chave
- **Performance**: Otimizado internamente vs. Múltiplos processos Python
- **Debugging**: DevTools integrado vs. Logs detalhados

