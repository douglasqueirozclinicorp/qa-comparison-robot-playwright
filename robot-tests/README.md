# Robot Framework - Testes de Interface e API

Este diretório contém os testes implementados usando **Robot Framework** com execução paralela via **Pabot**.

## 📋 Sobre Robot Framework

Robot Framework é um framework de automação de código aberto baseado em palavras-chave (keyword-driven). Ele utiliza uma sintaxe em linguagem natural que facilita a leitura e escrita de testes, especialmente para equipes com QAs não-técnicos.

### Características Principais

- **Sintaxe baseada em palavras-chave**: Testes legíveis em linguagem natural
- **ATDD (Acceptance Test-Driven Development)**: Foco em testes de aceitação
- **Extensível**: Bibliotecas Python podem ser facilmente integradas
- **Multi-plataforma**: Suporta Windows, Linux e macOS

## 🚀 Instalação

### Local

```bash
pip install -r requirements.txt
```

### Docker

```bash
docker build -t robot-tests .
```

## 📝 Estrutura dos Testes

### Testes de Interface (`tests/ui_tests.robot`)

1. **Verificar Título e Elementos da Página**
   - Acessa a página principal do JSONPlaceholder
   - Valida o título da página
   - Verifica elementos principais da interface

2. **Navegar e Verificar Seção de Recursos**
   - Navega pela página
   - Verifica a seção de recursos disponíveis
   - Valida links e elementos interativos

### Testes de API (`tests/api_tests.robot`)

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

#### Execução Sequencial (Robot padrão)

```bash
robot --outputdir results tests/
```

#### Execução Paralela (Pabot)

```bash
# Execução paralela com 4 processos
pabot --processes 4 --outputdir results tests/

# Execução paralela no nível de teste (não apenas suite)
pabot --testlevelsplit --processes 4 --outputdir results tests/
```

### Execução com Docker

```bash
# Build da imagem
docker build -t robot-tests .

# Executar testes
docker run --rm -v $(pwd)/results:/app/results robot-tests
```

## ⚙️ Configuração do Pabot

### Opções Principais

- `--processes N`: Define número de processos paralelos (padrão: 2 por core)
- `--testlevelsplit`: Divide execução no nível de teste, não apenas suite
- `--outputdir DIR`: Define diretório de saída dos resultados
- `--verbose`: Mais informações sobre execução paralela

### Exemplo Completo

```bash
pabot \
  --processes 4 \
  --testlevelsplit \
  --outputdir results \
  --verbose \
  tests/
```

## 📊 Resultados

Após a execução, os resultados estarão em `results/`:

- `output.xml`: Resultados em XML
- `log.html`: Log detalhado em HTML
- `report.html`: Relatório resumido em HTML
- Screenshots (se configurados)

## 🔧 Dependências

- **robotframework**: Framework principal
- **robotframework-seleniumlibrary**: Automação de navegador
- **robotframework-requests**: Testes de API REST
- **robotframework-pabot**: Execução paralela
- **selenium**: Driver do Selenium

## 📚 Recursos

- [Documentação Robot Framework](https://robotframework.org/)
- [Documentação Pabot](https://github.com/mkorpela/pabot)
- [SeleniumLibrary](https://robotframework.org/SeleniumLibrary/SeleniumLibrary.html)
- [RequestsLibrary](https://marketsquare.github.io/robotframework-requests/doc/robotframework-requests.html)

## 💡 Dicas

1. **Screenshots**: Configure captura automática de screenshots em falhas
2. **Timeouts**: Ajuste timeouts conforme necessário para sua aplicação
3. **Variáveis**: Use arquivos de variáveis para diferentes ambientes
4. **Tags**: Organize testes com tags para execução seletiva

## 🐛 Troubleshooting

### Chrome não encontrado
Certifique-se de que o Chrome/ChromeDriver está instalado e no PATH.

### Erros de timeout
Aumente os timeouts padrão nas configurações dos testes.

### Problemas com Pabot
Verifique se todos os processos têm acesso aos recursos necessários (arquivos, variáveis, etc.).

