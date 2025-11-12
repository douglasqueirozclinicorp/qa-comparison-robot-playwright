FROM python:3.11-slim

# Instalar dependências do sistema para Selenium
RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    unzip \
    curl \
    chromium \
    chromium-driver \
    xvfb \
    && rm -rf /var/lib/apt/lists/*

# Criar symlink para chrome (Selenium espera 'google-chrome' ou 'chromium')
RUN ln -s /usr/bin/chromium /usr/bin/google-chrome || true

WORKDIR /app

# Copiar e instalar dependências Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar testes
COPY tests/ ./tests/

# Criar diretório para resultados
RUN mkdir -p results

# Executar testes com Pabot em paralelo
CMD ["pabot", "--processes", "4", "--outputdir", "results", "tests/"]

