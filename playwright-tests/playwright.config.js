// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Configuração do Playwright para execução paralela
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',
  
  /* Tempo máximo para um teste completo */
  timeout: 30 * 1000,
  
  /* Tempo de espera entre ações */
  expect: {
    timeout: 5000
  },
  
  /* Executar testes em paralelo */
  fullyParallel: true,
  
  /* Falhar o build se houver testes com .only */
  forbidOnly: !!process.env.CI,
  
  /* Retry em CI */
  retries: process.env.CI ? 2 : 0,
  
  /* Número de workers para execução paralela */
  workers: process.env.CI ? 4 : 4,
  
  /* Reporter para usar */
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['list']
  ],
  
  /* Configurações compartilhadas para todos os projetos */
  use: {
    /* URL base para navegação */
    baseURL: 'https://jsonplaceholder.typicode.com',
    
    /* Coletar trace quando retentar o teste falho */
    trace: 'on-first-retry',
    
    /* Capturar screenshot em falhas */
    screenshot: 'only-on-failure',
    
    /* Capturar vídeo em falhas */
    video: 'retain-on-failure',
  },

  /* Configurar projetos para diferentes navegadores */
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        headless: true,
      },
    },
  ],

  /* Executar servidor de desenvolvimento local antes de iniciar os testes */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://127.0.0.1:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

