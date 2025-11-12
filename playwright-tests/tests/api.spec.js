const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://jsonplaceholder.typicode.com';

test.describe('Testes de API REST - JSONPlaceholder', () => {
  
  test('GET /posts/1 - Validar Estrutura', async ({ request }) => {
    // Realizar requisição GET
    const response = await request.get(`${BASE_URL}/posts/1`);
    
    // Validar status code
    expect(response.status()).toBe(200);
    
    // Validar estrutura JSON
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('id');
    expect(json).toHaveProperty('title');
    expect(json).toHaveProperty('body');
    expect(json).toHaveProperty('userId');
    
    // Validar tipos de dados
    expect(typeof json.id).toBe('number');
    expect(json.id).toBe(1);
    expect(typeof json.userId).toBe('number');
    expect(json.userId).toBe(1);
    expect(typeof json.title).toBe('string');
    expect(json.title.length).toBeGreaterThan(0);
    expect(typeof json.body).toBe('string');
    expect(json.body.length).toBeGreaterThan(0);
    
    // Validar conteúdo específico
    expect(json.title).toContain('sunt');
    
    console.log(`Post ID: ${json.id}`);
    console.log(`Post Title: ${json.title}`);
  });

  test('POST /posts - Criar Novo Post', async ({ request }) => {
    // Preparar dados do novo post
    const newPost = {
      title: 'Test Post from Playwright',
      body: 'This is a test post created by Playwright automation',
      userId: 1
    };
    
    // Realizar requisição POST
    const response = await request.post(`${BASE_URL}/posts`, {
      data: newPost,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // Validar status code (JSONPlaceholder retorna 201 para POST)
    expect(response.status()).toBe(201);
    
    // Validar estrutura da resposta
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('id');
    expect(json).toHaveProperty('title');
    expect(json).toHaveProperty('body');
    expect(json).toHaveProperty('userId');
    
    // Validar dados retornados
    expect(json.title).toBe('Test Post from Playwright');
    expect(json.body).toBe('This is a test post created by Playwright automation');
    expect(json.userId).toBe(1);
    
    // Validar que ID foi gerado (deve ser maior que 0)
    expect(typeof json.id).toBe('number');
    expect(json.id).toBeGreaterThan(0);
    
    console.log(`Created Post ID: ${json.id}`);
    console.log(`Post Title: ${json.title}`);
  });
});

