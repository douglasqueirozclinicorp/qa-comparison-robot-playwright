#!/usr/bin/env node

/**
 * Script para comparar tamanhos de imagens e containers Docker
 * gerados por Robot Framework e Playwright
 * 
 * Este script analisa as imagens Docker e containers e gera
 * um relatório comparativo mostrando qual framework usa menos recursos.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Cores para output no terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

// Função para executar comandos Docker
function execDocker(command) {
  try {
    return execSync(command, { encoding: 'utf-8' }).trim();
  } catch (error) {
    return null;
  }
}

// Função para converter tamanho para bytes
function parseSize(sizeStr) {
  if (!sizeStr) return 0;
  
  const units = {
    'KB': 1024,
    'MB': 1024 * 1024,
    'GB': 1024 * 1024 * 1024,
    'TB': 1024 * 1024 * 1024 * 1024,
  };
  
  const match = sizeStr.match(/^([\d.]+)\s*(KB|MB|GB|TB)$/i);
  if (match) {
    const value = parseFloat(match[1]);
    const unit = match[2].toUpperCase();
    return value * (units[unit] || 1);
  }
  
  // Tentar parsear como número direto (já em bytes)
  const num = parseFloat(sizeStr.replace(/[^\d.]/g, ''));
  return isNaN(num) ? 0 : num;
}

// Função para formatar bytes
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Função para obter informações da imagem Docker
function getImageInfo(repoName) {
  const format = '{{.Repository}}\t{{.Tag}}\t{{.Size}}\t{{.ID}}';
  const output = execDocker(`docker images ${repoName} --format "${format}"`);
  
  if (!output) return null;
  
  const parts = output.split('\t');
  if (parts.length < 3) return null;
  
  return {
    repository: parts[0],
    tag: parts[1],
    size: parts[2],
    sizeBytes: parseSize(parts[2]),
    id: parts[3] || '',
  };
}

// Função para obter informações do container
function getContainerInfo(containerName) {
  const format = '{{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Size}}';
  const output = execDocker(`docker ps -a --filter "name=${containerName}" --format "${format}"`);
  
  if (!output) return null;
  
  const parts = output.split('\t');
  if (parts.length < 4) return null;
  
  // Extrair tamanho virtual do status ou size
  const sizeStr = parts[3] || '';
  const virtualMatch = sizeStr.match(/virtual\s+([\d.]+(?:KB|MB|GB))/i);
  const virtualSize = virtualMatch ? virtualMatch[1] : null;
  
  return {
    name: parts[0],
    image: parts[1],
    status: parts[2],
    size: parts[3],
    sizeBytes: parseSize(parts[3].split(' ')[0]),
    virtualSize: virtualSize,
    virtualSizeBytes: virtualSize ? parseSize(virtualSize) : null,
  };
}

// Função principal
function compareContainers() {
  console.log(`${colors.cyan}${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}  Comparação de Imagens e Containers Docker${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}  Robot Framework vs Playwright${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  // Obter informações das imagens
  console.log(`${colors.blue}Analisando imagens Docker...${colors.reset}`);
  const robotImage = getImageInfo('qa-comparison-robot-playwright-robot-tests');
  const playwrightImage = getImageInfo('qa-comparison-robot-playwright-playwright-tests');
  
  // Obter informações dos containers
  console.log(`${colors.blue}Analisando containers Docker...${colors.reset}`);
  const robotContainer = getContainerInfo('robot-framework-tests');
  const playwrightContainer = getContainerInfo('playwright-tests');
  
  // Exibir resultados das imagens
  console.log(`\n${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bright}📦 IMAGENS DOCKER${colors.reset}`);
  console.log(`${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  if (!robotImage || !playwrightImage) {
    console.log(`${colors.yellow}⚠️  Imagens não encontradas. Execute 'docker-compose build' primeiro.${colors.reset}`);
    return;
  }
  
  console.log(`${colors.yellow}${colors.bright}Robot Framework:${colors.reset}`);
  console.log(`  Imagem: ${robotImage.repository}:${robotImage.tag}`);
  console.log(`  Tamanho: ${robotImage.size}`);
  console.log(`  ID: ${robotImage.id.substring(0, 12)}`);
  
  console.log(`\n${colors.green}${colors.bright}Playwright:${colors.reset}`);
  console.log(`  Imagem: ${playwrightImage.repository}:${playwrightImage.tag}`);
  console.log(`  Tamanho: ${playwrightImage.size}`);
  console.log(`  ID: ${playwrightImage.id.substring(0, 12)}`);
  
  // Comparação de imagens
  const imageDiff = playwrightImage.sizeBytes - robotImage.sizeBytes;
  const imageDiffPercent = ((imageDiff / robotImage.sizeBytes) * 100).toFixed(2);
  
  console.log(`\n${colors.bright}Comparação de Imagens:${colors.reset}`);
  if (imageDiff > 0) {
    console.log(`${colors.yellow}✓ Robot Framework usa ${formatBytes(Math.abs(imageDiff))} (${Math.abs(imageDiffPercent)}%) menos espaço${colors.reset}`);
    console.log(`  Robot Framework: ${robotImage.size}`);
    console.log(`  Playwright: ${playwrightImage.size}`);
  } else if (imageDiff < 0) {
    console.log(`${colors.green}✓ Playwright usa ${formatBytes(Math.abs(imageDiff))} (${Math.abs(imageDiffPercent)}%) menos espaço${colors.reset}`);
    console.log(`  Robot Framework: ${robotImage.size}`);
    console.log(`  Playwright: ${playwrightImage.size}`);
  } else {
    console.log(`${colors.cyan}✓ Ambos os frameworks usam o mesmo espaço${colors.reset}`);
  }
  
  // Exibir resultados dos containers
  console.log(`\n${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bright}📊 CONTAINERS${colors.reset}`);
  console.log(`${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  if (robotContainer) {
    console.log(`${colors.yellow}${colors.bright}Robot Framework Container:${colors.reset}`);
    console.log(`  Nome: ${robotContainer.name}`);
    console.log(`  Status: ${robotContainer.status}`);
    console.log(`  Tamanho: ${robotContainer.size}`);
    if (robotContainer.virtualSize) {
      console.log(`  Tamanho Virtual: ${robotContainer.virtualSize}`);
    }
  } else {
    console.log(`${colors.yellow}⚠️  Container do Robot Framework não encontrado${colors.reset}`);
  }
  
  if (playwrightContainer) {
    console.log(`\n${colors.green}${colors.bright}Playwright Container:${colors.reset}`);
    console.log(`  Nome: ${playwrightContainer.name}`);
    console.log(`  Status: ${playwrightContainer.status}`);
    console.log(`  Tamanho: ${playwrightContainer.size}`);
    if (playwrightContainer.virtualSize) {
      console.log(`  Tamanho Virtual: ${playwrightContainer.virtualSize}`);
    }
  } else {
    console.log(`${colors.yellow}⚠️  Container do Playwright não encontrado${colors.reset}`);
  }
  
  // Análise e recomendações
  console.log(`\n${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bright}💡 ANÁLISE${colors.reset}`);
  console.log(`${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  console.log(`• Robot Framework usa ${formatBytes(robotImage.sizeBytes)} de espaço em disco`);
  console.log(`• Playwright usa ${formatBytes(playwrightImage.sizeBytes)} de espaço em disco`);
  console.log(`• A imagem base do Playwright inclui navegadores pré-instalados`);
  console.log(`• Robot Framework usa Chromium do sistema, reduzindo o tamanho`);
  console.log(`• Ambos os containers têm tamanho similar quando parados`);
  
  console.log(`\n${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bright}🎯 RECOMENDAÇÕES${colors.reset}`);
  console.log(`${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  if (imageDiff > 0) {
    console.log(`${colors.yellow}Para ambientes com restrições de espaço:${colors.reset}`);
    console.log(`  → Robot Framework é mais eficiente em termos de tamanho`);
    console.log(`\n${colors.green}Para performance e isolamento:${colors.reset}`);
    console.log(`  → Playwright oferece navegadores isolados e otimizados`);
  }
  
  // Gerar relatório JSON
  const report = {
    timestamp: new Date().toISOString(),
    images: {
      robot: robotImage ? {
        repository: robotImage.repository,
        tag: robotImage.tag,
        size: robotImage.size,
        sizeBytes: robotImage.sizeBytes,
        id: robotImage.id,
      } : null,
      playwright: playwrightImage ? {
        repository: playwrightImage.repository,
        tag: playwrightImage.tag,
        size: playwrightImage.size,
        sizeBytes: playwrightImage.sizeBytes,
        id: playwrightImage.id,
      } : null,
      comparison: robotImage && playwrightImage ? {
        sizeDifference: imageDiff,
        sizeDifferenceFormatted: formatBytes(Math.abs(imageDiff)),
        sizeDifferencePercent: parseFloat(imageDiffPercent),
        winner: imageDiff > 0 ? 'robot' : imageDiff < 0 ? 'playwright' : 'tie',
      } : null,
    },
    containers: {
      robot: robotContainer ? {
        name: robotContainer.name,
        image: robotContainer.image,
        status: robotContainer.status,
        size: robotContainer.size,
        sizeBytes: robotContainer.sizeBytes,
        virtualSize: robotContainer.virtualSize,
        virtualSizeBytes: robotContainer.virtualSizeBytes,
      } : null,
      playwright: playwrightContainer ? {
        name: playwrightContainer.name,
        image: playwrightContainer.image,
        status: playwrightContainer.status,
        size: playwrightContainer.size,
        sizeBytes: playwrightContainer.sizeBytes,
        virtualSize: playwrightContainer.virtualSize,
        virtualSizeBytes: playwrightContainer.virtualSizeBytes,
      } : null,
    },
  };
  
  // Salvar relatório JSON
  const reportPath = path.join(__dirname, '../container-comparison-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\n${colors.cyan}📄 Relatório JSON salvo em: ${reportPath}${colors.reset}\n`);
}

// Executar
try {
  compareContainers();
} catch (error) {
  console.error(`${colors.red}Erro ao comparar containers: ${error.message}${colors.reset}`);
  process.exit(1);
}

