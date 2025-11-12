#!/usr/bin/env node

/**
 * Script para comparar tamanhos de screenshots gerados por Robot Framework e Playwright
 * 
 * Este script analisa os screenshots gerados por ambos os frameworks e gera
 * um relatório comparativo mostrando qual framework gera imagens menores.
 */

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
};

// Diretórios onde os screenshots são salvos
const ROBOT_SCREENSHOTS_DIR = path.join(__dirname, '../robot-tests/results');
const PLAYWRIGHT_SCREENSHOTS_DIR = path.join(__dirname, '../playwright-tests');

// Função para obter tamanho do arquivo em bytes
function getFileSize(filePath) {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch (error) {
    return null;
  }
}

// Função para formatar bytes em formato legível
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Função para encontrar todos os arquivos de imagem
function findImageFiles(directory, extensions = ['.png', '.jpg', '.jpeg']) {
  const files = [];
  
  if (!fs.existsSync(directory)) {
    return files;
  }
  
  function walkDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (extensions.includes(ext)) {
          files.push(fullPath);
        }
      }
    }
  }
  
  walkDir(directory);
  return files;
}

// Função para analisar screenshots de um framework
function analyzeScreenshots(directory, frameworkName) {
  const imageFiles = findImageFiles(directory);
  const results = {
    framework: frameworkName,
    totalFiles: imageFiles.length,
    totalSize: 0,
    averageSize: 0,
    files: []
  };
  
  imageFiles.forEach(filePath => {
    const size = getFileSize(filePath);
    if (size !== null) {
      results.totalSize += size;
      results.files.push({
        name: path.basename(filePath),
        path: filePath,
        size: size,
        formattedSize: formatBytes(size)
      });
    }
  });
  
  if (results.totalFiles > 0) {
    results.averageSize = results.totalSize / results.totalFiles;
  }
  
  return results;
}

// Função principal
function compareImages() {
  console.log(`${colors.cyan}${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}  Comparação de Tamanhos de Screenshots${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}  Robot Framework vs Playwright${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  // Analisar screenshots do Robot Framework
  console.log(`${colors.blue}Analisando screenshots do Robot Framework...${colors.reset}`);
  const robotResults = analyzeScreenshots(ROBOT_SCREENSHOTS_DIR, 'Robot Framework');
  
  // Analisar screenshots do Playwright
  console.log(`${colors.blue}Analisando screenshots do Playwright...${colors.reset}`);
  const playwrightResults = analyzeScreenshots(PLAYWRIGHT_SCREENSHOTS_DIR, 'Playwright');
  
  // Exibir resultados
  console.log(`\n${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bright}RESULTADOS${colors.reset}`);
  console.log(`${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  // Robot Framework
  console.log(`${colors.yellow}${colors.bright}Robot Framework:${colors.reset}`);
  console.log(`  Total de arquivos: ${robotResults.totalFiles}`);
  console.log(`  Tamanho total: ${formatBytes(robotResults.totalSize)}`);
  console.log(`  Tamanho médio: ${formatBytes(robotResults.averageSize)}`);
  if (robotResults.files.length > 0) {
    console.log(`  Arquivos:`);
    robotResults.files.forEach(file => {
      console.log(`    - ${file.name}: ${file.formattedSize}`);
    });
  }
  
  console.log(`\n${colors.green}${colors.bright}Playwright:${colors.reset}`);
  console.log(`  Total de arquivos: ${playwrightResults.totalFiles}`);
  console.log(`  Tamanho total: ${formatBytes(playwrightResults.totalSize)}`);
  console.log(`  Tamanho médio: ${formatBytes(playwrightResults.averageSize)}`);
  if (playwrightResults.files.length > 0) {
    console.log(`  Arquivos:`);
    playwrightResults.files.forEach(file => {
      console.log(`    - ${file.name}: ${file.formattedSize}`);
    });
  }
  
  // Comparação
  console.log(`\n${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bright}COMPARAÇÃO${colors.reset}`);
  console.log(`${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  if (robotResults.totalFiles === 0 && playwrightResults.totalFiles === 0) {
    console.log(`${colors.yellow}⚠️  Nenhum screenshot encontrado. Execute os testes primeiro.${colors.reset}`);
    return;
  }
  
  if (robotResults.totalFiles === 0) {
    console.log(`${colors.yellow}⚠️  Nenhum screenshot do Robot Framework encontrado.${colors.reset}`);
    console.log(`${colors.green}✓ Playwright gerou ${playwrightResults.totalFiles} screenshot(s)${colors.reset}`);
    return;
  }
  
  if (playwrightResults.totalFiles === 0) {
    console.log(`${colors.yellow}⚠️  Nenhum screenshot do Playwright encontrado.${colors.reset}`);
    console.log(`${colors.yellow}✓ Robot Framework gerou ${robotResults.totalFiles} screenshot(s)${colors.reset}`);
    return;
  }
  
  // Comparar tamanhos
  const sizeDifference = robotResults.totalSize - playwrightResults.totalSize;
  const sizeDifferencePercent = ((sizeDifference / robotResults.totalSize) * 100).toFixed(2);
  
  if (sizeDifference > 0) {
    console.log(`${colors.green}✓ Playwright gera imagens ${formatBytes(Math.abs(sizeDifference))} (${Math.abs(sizeDifferencePercent)}%) menores${colors.reset}`);
    console.log(`  Robot Framework: ${formatBytes(robotResults.totalSize)}`);
    console.log(`  Playwright: ${formatBytes(playwrightResults.totalSize)}`);
  } else if (sizeDifference < 0) {
    console.log(`${colors.yellow}✓ Robot Framework gera imagens ${formatBytes(Math.abs(sizeDifference))} (${Math.abs(sizeDifferencePercent)}%) menores${colors.reset}`);
    console.log(`  Robot Framework: ${formatBytes(robotResults.totalSize)}`);
    console.log(`  Playwright: ${formatBytes(playwrightResults.totalSize)}`);
  } else {
    console.log(`${colors.cyan}✓ Ambos os frameworks geram imagens do mesmo tamanho${colors.reset}`);
  }
  
  // Comparar tamanho médio
  const avgDifference = robotResults.averageSize - playwrightResults.averageSize;
  const avgDifferencePercent = ((avgDifference / robotResults.averageSize) * 100).toFixed(2);
  
  console.log(`\n${colors.bright}Tamanho Médio por Arquivo:${colors.reset}`);
  if (avgDifference > 0) {
    console.log(`${colors.green}✓ Playwright: ${formatBytes(playwrightResults.averageSize)} (${Math.abs(avgDifferencePercent)}% menor)${colors.reset}`);
    console.log(`  Robot Framework: ${formatBytes(robotResults.averageSize)}`);
  } else if (avgDifference < 0) {
    console.log(`${colors.yellow}✓ Robot Framework: ${formatBytes(robotResults.averageSize)} (${Math.abs(avgDifferencePercent)}% menor)${colors.reset}`);
    console.log(`  Playwright: ${formatBytes(playwrightResults.averageSize)}`);
  } else {
    console.log(`${colors.cyan}✓ Ambos: ${formatBytes(robotResults.averageSize)}${colors.reset}`);
  }
  
  // Gerar relatório JSON
  const report = {
    timestamp: new Date().toISOString(),
    robot: {
      totalFiles: robotResults.totalFiles,
      totalSize: robotResults.totalSize,
      totalSizeFormatted: formatBytes(robotResults.totalSize),
      averageSize: robotResults.averageSize,
      averageSizeFormatted: formatBytes(robotResults.averageSize),
      files: robotResults.files.map(f => ({
        name: f.name,
        size: f.size,
        formattedSize: f.formattedSize
      }))
    },
    playwright: {
      totalFiles: playwrightResults.totalFiles,
      totalSize: playwrightResults.totalSize,
      totalSizeFormatted: formatBytes(playwrightResults.totalSize),
      averageSize: playwrightResults.averageSize,
      averageSizeFormatted: formatBytes(playwrightResults.averageSize),
      files: playwrightResults.files.map(f => ({
        name: f.name,
        size: f.size,
        formattedSize: f.formattedSize
      }))
    },
    comparison: {
      sizeDifference: sizeDifference,
      sizeDifferenceFormatted: formatBytes(Math.abs(sizeDifference)),
      sizeDifferencePercent: parseFloat(sizeDifferencePercent),
      averageSizeDifference: avgDifference,
      averageSizeDifferenceFormatted: formatBytes(Math.abs(avgDifference)),
      averageSizeDifferencePercent: parseFloat(avgDifferencePercent),
      winner: sizeDifference > 0 ? 'playwright' : sizeDifference < 0 ? 'robot' : 'tie'
    }
  };
  
  // Salvar relatório JSON
  const reportPath = path.join(__dirname, '../image-comparison-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\n${colors.cyan}📄 Relatório JSON salvo em: ${reportPath}${colors.reset}\n`);
}

// Executar
try {
  compareImages();
} catch (error) {
  console.error(`${colors.red}Erro ao comparar imagens: ${error.message}${colors.reset}`);
  process.exit(1);
}

