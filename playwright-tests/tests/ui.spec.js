const { test, expect } = require('@playwright/test');

/**
 * Boas práticas para seletores (ordem de preferência):
 * 1. data-testid (ou atributo similar específico para testes)
 * 2. id
 * 3. name
 * 4. outro atributo HTML específico
 * 5. CSS selector
 * 6. XPath (última opção - usar apenas quando necessário)
 */

test.describe('Testes de Interface Web - JSONPlaceholder', () => {
  
  test('Verificar Título e Elementos da Página', async ({ page }) => {
    // Navegar para a página principal
    await page.goto('https://jsonplaceholder.typicode.com/');
    
    // Verificar título da página
    await expect(page).toHaveTitle('JSONPlaceholder - Free Fake REST API');
    
    // Verificar elementos principais
    // Usando seletor CSS específico: h1 que contém um link (mais específico que apenas 'h1')
    // Evita violação de modo estrito quando há múltiplos elementos h1 na página
    await expect(page.locator('h1:has(a)')).toContainText('JSONPlaceholder');
    // Verificar o segundo h1 com classe específica
    await expect(page.locator('h1.mt-two.text-lg')).toContainText('Free fake and reliable API');
    
    // Verificar seção de recursos
    await expect(page.locator('h2:has-text("Resources")')).toBeVisible();
    
    // Verificar links principais na tabela de recursos
    // Usando seletor mais específico: links dentro da tabela (evita duplicatas na seção Routes)
    // Ordem de preferência: data-testid > id > name > atributo HTML > CSS > XPath
    const resourcesTable = page.locator('xpath=/html/body/div[2]/main/table[1]');
    await expect(resourcesTable.locator('a[href="/posts"]').first()).toBeVisible();
    await expect(resourcesTable.locator('a[href="/comments"]').first()).toBeVisible();
    await expect(resourcesTable.locator('a[href="/albums"]').first()).toBeVisible();
    await expect(resourcesTable.locator('a[href="/photos"]').first()).toBeVisible();
    await expect(resourcesTable.locator('a[href="/todos"]').first()).toBeVisible();
    await expect(resourcesTable.locator('a[href="/users"]').first()).toBeVisible();
    
    // Capturar screenshot
    await page.screenshot({ path: 'playwright-ui-test1.png', fullPage: true });
  });

  test('Navegar e Verificar Seção de Recursos', async ({ page }) => {
    // Navegar para a página principal
    await page.goto('https://jsonplaceholder.typicode.com/');
    
    // Verificar seção de recursos está visível
    const resourcesSection = page.locator('h2:has-text("Resources")');
    await expect(resourcesSection).toBeVisible();
    
    // Verificar tabela de recursos
    // Nota: XPath usado como última opção pois não há atributos específicos disponíveis
    // Ordem de preferência: data-testid > id > name > atributo HTML > CSS > XPath
    await expect(page.locator('xpath=/html/body/div[2]/main/table[1]')).toBeVisible();
    
    // Verificar recursos listados na tabela
    await expect(page.locator('body')).toContainText('/posts');
    await expect(page.locator('body')).toContainText('100 posts');
    await expect(page.locator('body')).toContainText('/comments');
    await expect(page.locator('body')).toContainText('500 comments');
    await expect(page.locator('body')).toContainText('/albums');
    await expect(page.locator('body')).toContainText('100 albums');
    await expect(page.locator('body')).toContainText('/photos');
    await expect(page.locator('body')).toContainText('5000 photos');
    await expect(page.locator('body')).toContainText('/todos');
    await expect(page.locator('body')).toContainText('200 todos');
    await expect(page.locator('body')).toContainText('/users');
    await expect(page.locator('body')).toContainText('10 users');
    
    // Verificar seção de rotas HTTP
    const routesSection = page.locator('h2:has-text("Routes")');
    await routesSection.scrollIntoViewIfNeeded();
    await expect(routesSection).toBeVisible();
    
    // Verificar métodos HTTP mencionados
    await expect(page.locator('body')).toContainText('GET');
    await expect(page.locator('body')).toContainText('POST');
    await expect(page.locator('body')).toContainText('PUT');
    await expect(page.locator('body')).toContainText('PATCH');
    await expect(page.locator('body')).toContainText('DELETE');
    
    // Capturar screenshot
    await page.screenshot({ path: 'playwright-ui-test2.png', fullPage: true });
  });
});

