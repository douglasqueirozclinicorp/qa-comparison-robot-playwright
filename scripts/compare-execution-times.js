#!/usr/bin/env node

/**
 * Script para comparar tempos de execução dos testes
 * entre Robot Framework e Playwright
 * 
 * Este script analisa os relatórios de execução e compara
 * os tempos de execução de ambos os frameworks.
 */

const fs = require('fs');
const path = require('path');
const { parseString } = require('xml2js');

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

// Caminhos dos arquivos de resultados
const ROBOT_OUTPUT_XML = path.join(__dirname, '../robot-tests/results/output.xml');
const PLAYWRIGHT_RESULTS_JSON = path.join(__dirname, '../playwright-tests/test-results/results.json');

// Função para formatar tempo em milissegundos para formato legível
function formatTime(ms) {
  if (ms < 1000) {
    return `${ms.toFixed(0)}ms`;
  } else if (ms < 60000) {
    return `${(ms / 1000).toFixed(2)}s`;
  } else {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(2);
    return `${minutes}m ${seconds}s`;
  }
}

// Função para converter tempo do Robot Framework (formato: YYYYMMDD HH:MM:SS.mmm)
function parseRobotTime(startTime, endTime) {
  if (!startTime || !endTime) return 0;
  
  // Formato: "20251112 14:56:33.725"
  const start = new Date(
    startTime.substring(0, 4) + '-' +
    startTime.substring(4, 6) + '-' +
    startTime.substring(6, 8) + 'T' +
    startTime.substring(9)
  );
  
  const end = new Date(
    endTime.substring(0, 4) + '-' +
    endTime.substring(4, 6) + '-' +
    endTime.substring(6, 8) + 'T' +
    endTime.substring(9)
  );
  
  return end.getTime() - start.getTime();
}

// Função para analisar resultados do Robot Framework
function analyzeRobotFramework() {
  if (!fs.existsSync(ROBOT_OUTPUT_XML)) {
    return null;
  }

  return new Promise((resolve, reject) => {
    const xml = fs.readFileSync(ROBOT_OUTPUT_XML, 'utf-8');
    
    parseString(xml, (err, result) => {
      if (err) {
        reject(err);
        return;
      }

      try {
        const suite = result.robot.suite[0];
        const startTime = suite.$.starttime;
        const endTime = suite.$.endtime;
        const totalTime = parseRobotTime(startTime, endTime);
        
        const tests = [];
        let totalTestTime = 0;

        // Função recursiva para encontrar todos os testes
        function extractTests(suiteElement) {
          if (suiteElement.test) {
            suiteElement.test.forEach(test => {
              const testName = test.$.name;
              const testStatus = test.status && test.status[0] ? test.status[0].$.status : 'UNKNOWN';
              const testStartTime = test.status && test.status[0] ? test.status[0].$.starttime : null;
              const testEndTime = test.status && test.status[0] ? test.status[0].$.endtime : null;
              const testTime = parseRobotTime(testStartTime, testEndTime);
              
              tests.push({
                name: testName,
                time: testTime,
                timeFormatted: formatTime(testTime),
                status: testStatus,
              });
              
              totalTestTime += testTime;
            });
          }
          
          // Processar sub-suites recursivamente
          if (suiteElement.suite) {
            suiteElement.suite.forEach(subSuite => {
              extractTests(subSuite);
            });
          }
        }
        
        extractTests(suite);

        // Se o tempo total não foi calculado corretamente, usar a soma dos tempos dos testes
        const finalTotalTime = totalTime > 0 ? totalTime : totalTestTime;
        
        resolve({
          totalTime: finalTotalTime,
          totalTimeFormatted: formatTime(finalTotalTime),
          startTime: startTime,
          endTime: endTime,
          tests: tests,
          testCount: tests.length,
          averageTestTime: tests.length > 0 ? totalTestTime / tests.length : 0,
          averageTestTimeFormatted: tests.length > 0 ? formatTime(totalTestTime / tests.length) : '0ms',
          passed: tests.filter(t => t.status === 'PASS').length,
          failed: tests.filter(t => t.status === 'FAIL').length,
        });
      } catch (error) {
        reject(error);
      }
    });
  });
}

// Função para analisar resultados do Playwright
function analyzePlaywright() {
  if (!fs.existsSync(PLAYWRIGHT_RESULTS_JSON)) {
    return null;
  }

  try {
    const data = JSON.parse(fs.readFileSync(PLAYWRIGHT_RESULTS_JSON, 'utf-8'));
    
    const tests = [];
    let totalTime = 0;
    let startTime = null;
    let endTime = null;

    // Função recursiva para processar suites
    function processSuites(suites) {
      suites.forEach(suite => {
        if (suite.specs) {
          suite.specs.forEach(spec => {
            if (spec.tests) {
              spec.tests.forEach(test => {
                if (test.results) {
                  test.results.forEach(result => {
                    const testName = `${spec.title} › ${test.title}`;
                    const testTime = result.duration || 0;
                    const status = result.status || 'UNKNOWN';
                    
                    const resultStartTime = new Date(result.startTime).getTime();
                    const resultEndTime = resultStartTime + testTime;
                    
                    if (!startTime || resultStartTime < startTime) {
                      startTime = resultStartTime;
                    }
                    if (!endTime || resultEndTime > endTime) {
                      endTime = resultEndTime;
                    }
                    
                    tests.push({
                      name: testName,
                      time: testTime,
                      timeFormatted: formatTime(testTime),
                      status: status,
                    });
                    
                    totalTime += testTime;
                  });
                }
              });
            }
          });
        }
        
        // Processar sub-suites recursivamente
        if (suite.suites) {
          processSuites(suite.suites);
        }
      });
    }
    
    processSuites(data.suites || []);

    const actualTotalTime = endTime && startTime ? endTime - startTime : totalTime;

    return {
      totalTime: actualTotalTime,
      totalTimeFormatted: formatTime(actualTotalTime),
      startTime: startTime,
      endTime: endTime,
      tests: tests,
      testCount: tests.length,
      averageTestTime: tests.length > 0 ? totalTime / tests.length : 0,
      averageTestTimeFormatted: tests.length > 0 ? formatTime(totalTime / tests.length) : '0ms',
      passed: tests.filter(t => t.status === 'passed').length,
      failed: tests.filter(t => t.status === 'failed').length,
    };
  } catch (error) {
    console.error(`Erro ao analisar resultados do Playwright: ${error.message}`);
    return null;
  }
}

// Função principal
async function compareExecutionTimes() {
  console.log(`${colors.cyan}${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}  Comparação de Tempos de Execução${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}  Robot Framework vs Playwright${colors.reset}`);
  console.log(`${colors.cyan}${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  // Analisar resultados
  console.log(`${colors.blue}Analisando resultados do Robot Framework...${colors.reset}`);
  const robotResults = await analyzeRobotFramework();
  
  console.log(`${colors.blue}Analisando resultados do Playwright...${colors.reset}`);
  const playwrightResults = analyzePlaywright();
  
  // Exibir resultados
  console.log(`\n${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bright}RESULTADOS${colors.reset}`);
  console.log(`${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  if (!robotResults) {
    console.log(`${colors.yellow}⚠️  Resultados do Robot Framework não encontrados.${colors.reset}`);
    console.log(`  Execute os testes primeiro: docker-compose up --build\n`);
  } else {
    console.log(`${colors.yellow}${colors.bright}Robot Framework:${colors.reset}`);
    console.log(`  Total de testes: ${robotResults.testCount}`);
    console.log(`  Passou: ${robotResults.passed}`);
    console.log(`  Falhou: ${robotResults.failed}`);
    console.log(`  Tempo total: ${robotResults.totalTimeFormatted}`);
    console.log(`  Tempo médio por teste: ${robotResults.averageTestTimeFormatted}`);
    if (robotResults.tests.length > 0) {
      console.log(`  Testes individuais:`);
      robotResults.tests.forEach(test => {
        const statusIcon = test.status === 'PASS' ? '✓' : '✗';
        const statusColor = test.status === 'PASS' ? colors.green : colors.red;
        console.log(`    ${statusColor}${statusIcon}${colors.reset} ${test.name}: ${test.timeFormatted}`);
      });
    }
  }
  
  if (!playwrightResults) {
    console.log(`\n${colors.yellow}⚠️  Resultados do Playwright não encontrados.${colors.reset}`);
    console.log(`  Execute os testes primeiro: docker-compose up --build\n`);
  } else {
    console.log(`\n${colors.green}${colors.bright}Playwright:${colors.reset}`);
    console.log(`  Total de testes: ${playwrightResults.testCount}`);
    console.log(`  Passou: ${playwrightResults.passed}`);
    console.log(`  Falhou: ${playwrightResults.failed}`);
    console.log(`  Tempo total: ${playwrightResults.totalTimeFormatted}`);
    console.log(`  Tempo médio por teste: ${playwrightResults.averageTestTimeFormatted}`);
    if (playwrightResults.tests.length > 0) {
      console.log(`  Testes individuais:`);
      playwrightResults.tests.forEach(test => {
        const statusIcon = test.status === 'passed' ? '✓' : '✗';
        const statusColor = test.status === 'passed' ? colors.green : colors.red;
        console.log(`    ${statusColor}${statusIcon}${colors.reset} ${test.name}: ${test.timeFormatted}`);
      });
    }
  }
  
  // Comparação
  if (robotResults && playwrightResults) {
    console.log(`\n${colors.bright}═══════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.bright}COMPARAÇÃO${colors.reset}`);
    console.log(`${colors.bright}═══════════════════════════════════════════════════════${colors.reset}\n`);
    
    const timeDifference = robotResults.totalTime - playwrightResults.totalTime;
    const timeDifferencePercent = ((timeDifference / robotResults.totalTime) * 100).toFixed(2);
    
    console.log(`${colors.bright}Tempo Total de Execução:${colors.reset}`);
    if (timeDifference > 0) {
      console.log(`${colors.green}✓ Playwright é ${formatTime(Math.abs(timeDifference))} (${Math.abs(timeDifferencePercent)}%) mais rápido${colors.reset}`);
      console.log(`  Robot Framework: ${robotResults.totalTimeFormatted}`);
      console.log(`  Playwright: ${playwrightResults.totalTimeFormatted}`);
    } else if (timeDifference < 0) {
      console.log(`${colors.yellow}✓ Robot Framework é ${formatTime(Math.abs(timeDifference))} (${Math.abs(timeDifferencePercent)}%) mais rápido${colors.reset}`);
      console.log(`  Robot Framework: ${robotResults.totalTimeFormatted}`);
      console.log(`  Playwright: ${playwrightResults.totalTimeFormatted}`);
    } else {
      console.log(`${colors.cyan}✓ Ambos os frameworks têm o mesmo tempo de execução${colors.reset}`);
    }
    
    const avgDifference = robotResults.averageTestTime - playwrightResults.averageTestTime;
    const avgDifferencePercent = ((avgDifference / robotResults.averageTestTime) * 100).toFixed(2);
    
    console.log(`\n${colors.bright}Tempo Médio por Teste:${colors.reset}`);
    if (avgDifference > 0) {
      console.log(`${colors.green}✓ Playwright: ${playwrightResults.averageTestTimeFormatted} (${Math.abs(avgDifferencePercent)}% mais rápido)${colors.reset}`);
      console.log(`  Robot Framework: ${robotResults.averageTestTimeFormatted}`);
    } else if (avgDifference < 0) {
      console.log(`${colors.yellow}✓ Robot Framework: ${robotResults.averageTestTimeFormatted} (${Math.abs(avgDifferencePercent)}% mais rápido)${colors.reset}`);
      console.log(`  Playwright: ${playwrightResults.averageTestTimeFormatted}`);
    } else {
      console.log(`${colors.cyan}✓ Ambos: ${robotResults.averageTestTimeFormatted}${colors.reset}`);
    }
    
    // Gerar relatório JSON
    const report = {
      timestamp: new Date().toISOString(),
      robot: robotResults,
      playwright: playwrightResults,
      comparison: {
        timeDifference: timeDifference,
        timeDifferenceFormatted: formatTime(Math.abs(timeDifference)),
        timeDifferencePercent: parseFloat(timeDifferencePercent),
        averageTimeDifference: avgDifference,
        averageTimeDifferenceFormatted: formatTime(Math.abs(avgDifference)),
        averageTimeDifferencePercent: parseFloat(avgDifferencePercent),
        winner: timeDifference > 0 ? 'playwright' : timeDifference < 0 ? 'robot' : 'tie',
      },
    };
    
    // Salvar relatório JSON
    const reportPath = path.join(__dirname, '../execution-time-comparison-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n${colors.cyan}📄 Relatório JSON salvo em: ${reportPath}${colors.reset}\n`);
  } else {
    console.log(`\n${colors.yellow}⚠️  Não foi possível comparar. Execute os testes primeiro.${colors.reset}\n`);
  }
}

// Executar
compareExecutionTimes().catch(error => {
  console.error(`${colors.red}Erro ao comparar tempos de execução: ${error.message}${colors.reset}`);
  process.exit(1);
});

