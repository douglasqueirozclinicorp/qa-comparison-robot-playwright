FROM mcr.microsoft.com/playwright:v1.40.0-focal

WORKDIR /app

# Copiar arquivos de dependências
COPY package.json package-lock.json* ./

# Instalar dependências
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copiar testes e configuração
COPY tests/ ./tests/
COPY playwright.config.js ./

# Criar diretório para resultados
RUN mkdir -p test-results

# Executar testes com workers paralelos
CMD ["npx", "playwright", "test", "--workers=4"]
