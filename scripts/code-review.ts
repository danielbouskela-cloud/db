#!/usr/bin/env npx tsx
/**
 * Code Review Script
 *
 * Runs security, error handling, and type safety checks on the codebase.
 * Outputs findings in a user-friendly format with explanations.
 *
 * Usage: npx tsx scripts/code-review.ts [--lang=en]
 */

import { readdirSync, readFileSync, statSync } from 'fs';
import { join, relative } from 'path';

// ============================================================================
// Configuration
// ============================================================================

const SRC_DIR = 'src';
const EXTENSIONS = ['.ts', '.tsx'];

// Detect language from args or default to pt-BR
const lang = process.argv.includes('--lang=en') ? 'en' : 'pt';

// ============================================================================
// Internationalization (i18n)
// ============================================================================

const messages = {
  // Headers
  securityScan: {
    en: '🔒 Security Scan',
    pt: '🔒 Verificação de Segurança',
  },
  errorHandling: {
    en: '⚠️  Error Handling Audit',
    pt: '⚠️  Auditoria de Tratamento de Erros',
  },
  typeSafety: {
    en: '🔷 Type Safety Check',
    pt: '🔷 Verificação de Segurança de Tipos',
  },

  // Security - Exposed Secrets
  exposedSecretsTitle: {
    en: '   Checking for exposed secrets in browser code...',
    pt: '   Verificando credenciais expostas em código do navegador...',
  },
  exposedSecretsDesc: {
    en: '   Only NEXT_PUBLIC_* variables are safe in client components.',
    pt: '   Apenas variáveis NEXT_PUBLIC_* são seguras em componentes cliente.',
  },
  exposedSecretsFound: {
    en: '   ❌ DANGER: Private credential exposed in browser code!',
    pt: '   ❌ PERIGO: Credencial privada exposta em código do navegador!',
  },
  exposedSecretsOk: {
    en: '   ✓ No exposed secrets found',
    pt: '   ✓ Nenhuma credencial exposta encontrada',
  },

  // Security - Hardcoded Secrets
  hardcodedSecretsTitle: {
    en: '   Checking for hardcoded secrets...',
    pt: '   Verificando credenciais fixas no código...',
  },
  hardcodedSecretsDesc: {
    en: '   API keys, tokens, and passwords should be in environment variables.',
    pt: '   Chaves de API, tokens e senhas devem estar em variáveis de ambiente.',
  },
  hardcodedSecretsFound: {
    en: '   ⚠ Possible hardcoded secret found:',
    pt: '   ⚠ Possível credencial fixa encontrada:',
  },
  hardcodedSecretsOk: {
    en: '   ✓ No hardcoded secrets detected',
    pt: '   ✓ Nenhuma credencial fixa detectada',
  },

  // Security - Dangerous HTML
  dangerousHtmlTitle: {
    en: '   Checking for dangerous HTML injection...',
    pt: '   Verificando injeção de HTML perigosa...',
  },
  dangerousHtmlDesc: {
    en: '   dangerouslySetInnerHTML can cause XSS attacks if not sanitized.',
    pt: '   dangerouslySetInnerHTML pode causar ataques XSS se não sanitizado.',
  },
  dangerousHtmlFound: {
    en: '   ⚠ Dangerous HTML found - verify content is sanitized:',
    pt: '   ⚠ HTML perigoso encontrado - verifique se conteúdo está sanitizado:',
  },
  dangerousHtmlOk: {
    en: '   ✓ No dangerous HTML patterns found',
    pt: '   ✓ Nenhum padrão de HTML perigoso encontrado',
  },

  // Security - Console Statements
  consoleTitle: {
    en: '   Checking for console statements...',
    pt: '   Verificando declarações console...',
  },
  consoleDesc: {
    en: '   Use the project logger instead of console for better tracking.',
    pt: '   Use o logger do projeto ao invés de console para melhor rastreamento.',
  },
  consoleFound: {
    en: '   ⚠ Console statement found (replace with logger):',
    pt: '   ⚠ Console encontrado (substitua pelo logger):',
  },
  consoleOk: {
    en: '   ✓ No console statements found',
    pt: '   ✓ Nenhuma declaração console encontrada',
  },

  // Error Handling - Catch blocks
  catchBlocksTitle: {
    en: '   Checking catch blocks for proper logging...',
    pt: '   Verificando blocos catch com logging adequado...',
  },
  catchBlocksDesc: {
    en: '   All catch blocks should have structured logging with context.',
    pt: '   Todos os blocos catch devem ter logs estruturados com contexto.',
  },
  catchBlocksFound: {
    en: '   📍 Catch block found - verify it has structured logging:',
    pt: '   📍 Bloco catch encontrado - verifique se tem log estruturado:',
  },
  catchBlocksOk: {
    en: '   ✓ No catch blocks to review',
    pt: '   ✓ Nenhum bloco catch para revisar',
  },

  // Error Handling - Unhandled Promises
  unhandledPromisesTitle: {
    en: '   Checking for unhandled promises...',
    pt: '   Verificando promises não tratadas...',
  },
  unhandledPromisesDesc: {
    en: '   .then() should have .catch() or be wrapped in try/catch.',
    pt: '   .then() deve ter .catch() ou estar dentro de try/catch.',
  },
  unhandledPromisesFound: {
    en: '   ⚠ Possible unhandled promise:',
    pt: '   ⚠ Possível promise não tratada:',
  },
  unhandledPromisesOk: {
    en: '   ✓ No unhandled promises detected',
    pt: '   ✓ Nenhuma promise não tratada detectada',
  },

  // Error Handling - Async Functions
  asyncFunctionsTitle: {
    en: '   Checking async functions for error handling...',
    pt: '   Verificando funções async com tratamento de erro...',
  },
  asyncFunctionsDesc: {
    en: '   Async functions with risky operations should have try/catch.',
    pt: '   Funções async com operações arriscadas devem ter try/catch.',
  },
  asyncFunctionsFound: {
    en: '   📍 Async function found - verify it handles errors:',
    pt: '   📍 Função async encontrada - verifique se trata erros:',
  },
  asyncFunctionsOk: {
    en: '   ✓ No async functions to review',
    pt: '   ✓ Nenhuma função async para revisar',
  },

  // Type Safety - Any types
  anyTypesTitle: {
    en: '   Checking for "any" type violations...',
    pt: '   Verificando violações do tipo "any"...',
  },
  anyTypesDesc: {
    en: '   Using "any" defeats TypeScript\'s type safety. Use proper types.',
    pt: '   Usar "any" anula a segurança de tipos. Use tipos específicos.',
  },
  anyTypesFound: {
    en: '   ❌ Type violation found (replace with proper type):',
    pt: '   ❌ Violação de tipo encontrada (substitua por tipo específico):',
  },
  anyTypesOk: {
    en: '   ✓ No "any" type violations found',
    pt: '   ✓ Nenhuma violação de tipo "any" encontrada',
  },

  // Summary
  summaryTitle: {
    en: '\n📊 Summary',
    pt: '\n📊 Resumo',
  },
  issuesFound: {
    en: 'issues requiring attention',
    pt: 'problemas precisando de atenção',
  },
  warningsFound: {
    en: 'warnings to review',
    pt: 'avisos para revisar',
  },
  allGood: {
    en: '✅ All checks passed!',
    pt: '✅ Todas as verificações passaram!',
  },
};

function t(key: keyof typeof messages): string {
  return messages[key][lang];
}

// ============================================================================
// File Utilities
// ============================================================================

function getAllFiles(dir: string, files: string[] = []): string[] {
  try {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const fullPath = join(dir, entry);
      try {
        const stat = statSync(fullPath);
        if (stat.isDirectory()) {
          // Skip node_modules, .next, etc.
          if (!entry.startsWith('.') && entry !== 'node_modules') {
            getAllFiles(fullPath, files);
          }
        } else if (EXTENSIONS.some((ext) => entry.endsWith(ext))) {
          files.push(fullPath);
        }
      } catch {
        // Skip files we can't access
      }
    }
  } catch {
    // Skip directories we can't access
  }
  return files;
}

interface Finding {
  file: string;
  line: number;
  content: string;
  type: 'error' | 'warning' | 'info';
}

function searchInFiles(
  files: string[],
  pattern: RegExp,
  type: 'error' | 'warning' | 'info' = 'warning'
): Finding[] {
  const findings: Finding[] = [];

  for (const file of files) {
    try {
      const content = readFileSync(file, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((lineContent, index) => {
        if (pattern.test(lineContent)) {
          findings.push({
            file: relative(process.cwd(), file),
            line: index + 1,
            content: lineContent.trim().substring(0, 80),
            type,
          });
        }
      });
    } catch {
      // Skip files we can't read
    }
  }

  return findings;
}

function isClientComponent(filePath: string): boolean {
  try {
    const content = readFileSync(filePath, 'utf-8');
    return content.includes("'use client'") || content.includes('"use client"');
  } catch {
    return false;
  }
}

function printFindings(findings: Finding[], messageKey: keyof typeof messages): void {
  if (findings.length > 0) {
    console.log(t(messageKey));
    findings.forEach((f) => {
      const icon = f.type === 'error' ? '❌' : f.type === 'warning' ? '⚠' : '📍';
      console.log(`      ${icon} ${f.file}:${f.line}`);
      console.log(`         ${f.content}`);
    });
  }
}

// ============================================================================
// Checks
// ============================================================================

let totalErrors = 0;
let totalWarnings = 0;

function runSecurityScan(files: string[]): void {
  console.log('\n' + '═'.repeat(60));
  console.log(t('securityScan'));
  console.log('═'.repeat(60));

  // 3b. Exposed secrets in client code
  console.log('\n' + t('exposedSecretsTitle'));
  console.log(t('exposedSecretsDesc'));

  const clientFiles = files.filter(isClientComponent);
  const exposedSecrets = searchInFiles(
    clientFiles,
    /process\.env\.(?!NEXT_PUBLIC_)\w+/,
    'error'
  );

  if (exposedSecrets.length > 0) {
    console.log(t('exposedSecretsFound'));
    printFindings(exposedSecrets, 'exposedSecretsFound');
    totalErrors += exposedSecrets.length;
  } else {
    console.log(t('exposedSecretsOk'));
  }

  // 3c. Hardcoded secrets
  console.log('\n' + t('hardcodedSecretsTitle'));
  console.log(t('hardcodedSecretsDesc'));

  const secretPatterns = /sk_live_|sk_test_|ghp_|gho_|eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+/;
  const hardcodedSecrets = searchInFiles(files, secretPatterns, 'error');

  const passwordPattern = /password\s*[=:]\s*['"][^'"]+['"]/i;
  const hardcodedPasswords = searchInFiles(files, passwordPattern, 'error');

  const allHardcoded = [...hardcodedSecrets, ...hardcodedPasswords];

  if (allHardcoded.length > 0) {
    printFindings(allHardcoded, 'hardcodedSecretsFound');
    totalErrors += allHardcoded.length;
  } else {
    console.log(t('hardcodedSecretsOk'));
  }

  // 3d. Dangerous HTML
  console.log('\n' + t('dangerousHtmlTitle'));
  console.log(t('dangerousHtmlDesc'));

  const dangerousHtml = searchInFiles(files, /dangerouslySetInnerHTML/, 'warning');

  if (dangerousHtml.length > 0) {
    printFindings(dangerousHtml, 'dangerousHtmlFound');
    totalWarnings += dangerousHtml.length;
  } else {
    console.log(t('dangerousHtmlOk'));
  }

  // 3e. Console statements
  console.log('\n' + t('consoleTitle'));
  console.log(t('consoleDesc'));

  const consoleStatements = searchInFiles(
    files,
    /console\.(log|debug|info|warn|error)\s*\(/,
    'warning'
  );

  if (consoleStatements.length > 0) {
    printFindings(consoleStatements, 'consoleFound');
    totalWarnings += consoleStatements.length;
  } else {
    console.log(t('consoleOk'));
  }
}

function runErrorHandlingAudit(files: string[]): void {
  console.log('\n' + '═'.repeat(60));
  console.log(t('errorHandling'));
  console.log('═'.repeat(60));

  // 4a. Catch blocks
  console.log('\n' + t('catchBlocksTitle'));
  console.log(t('catchBlocksDesc'));

  const catchBlocks = searchInFiles(files, /\bcatch\s*\(/, 'info');

  if (catchBlocks.length > 0) {
    printFindings(catchBlocks, 'catchBlocksFound');
  } else {
    console.log(t('catchBlocksOk'));
  }

  // 4b. Unhandled promises
  console.log('\n' + t('unhandledPromisesTitle'));
  console.log(t('unhandledPromisesDesc'));

  // Find .then( that might not have .catch
  const thenCalls: Finding[] = [];
  for (const file of files) {
    try {
      const content = readFileSync(file, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Simple heuristic: .then( without .catch on same or next few lines
        if (/\.then\s*\(/.test(line) && !/\.catch\s*\(/.test(line)) {
          // Check next 3 lines for .catch
          const nextLines = lines.slice(index, index + 4).join('\n');
          if (!/\.catch\s*\(/.test(nextLines)) {
            thenCalls.push({
              file: relative(process.cwd(), file),
              line: index + 1,
              content: line.trim().substring(0, 80),
              type: 'warning',
            });
          }
        }
      });
    } catch {
      // Skip
    }
  }

  if (thenCalls.length > 0) {
    printFindings(thenCalls, 'unhandledPromisesFound');
    totalWarnings += thenCalls.length;
  } else {
    console.log(t('unhandledPromisesOk'));
  }

  // 4c. Async functions
  console.log('\n' + t('asyncFunctionsTitle'));
  console.log(t('asyncFunctionsDesc'));

  const asyncFunctions = searchInFiles(files, /async\s+(function|\([^)]*\)\s*=>|\w+\s*=)/, 'info');

  if (asyncFunctions.length > 0) {
    // Only show first 10 to avoid noise
    const limited = asyncFunctions.slice(0, 10);
    printFindings(limited, 'asyncFunctionsFound');
    if (asyncFunctions.length > 10) {
      console.log(`      ... and ${asyncFunctions.length - 10} more`);
    }
  } else {
    console.log(t('asyncFunctionsOk'));
  }
}

function runTypeSafetyCheck(files: string[]): void {
  console.log('\n' + '═'.repeat(60));
  console.log(t('typeSafety'));
  console.log('═'.repeat(60));

  console.log('\n' + t('anyTypesTitle'));
  console.log(t('anyTypesDesc'));

  // Exclude test files
  const nonTestFiles = files.filter(
    (f) => !f.includes('.spec.') && !f.includes('.test.') && !f.includes('/tests/')
  );

  const anyTypes = searchInFiles(nonTestFiles, /:\s*any\b|as\s+any\b/, 'error');

  if (anyTypes.length > 0) {
    printFindings(anyTypes, 'anyTypesFound');
    totalErrors += anyTypes.length;
  } else {
    console.log(t('anyTypesOk'));
  }
}

function printSummary(): void {
  console.log('\n' + '═'.repeat(60));
  console.log(t('summaryTitle'));
  console.log('═'.repeat(60));

  if (totalErrors > 0) {
    console.log(`\n   ❌ ${totalErrors} ${t('issuesFound')}`);
  }
  if (totalWarnings > 0) {
    console.log(`   ⚠  ${totalWarnings} ${t('warningsFound')}`);
  }
  if (totalErrors === 0 && totalWarnings === 0) {
    console.log(`\n   ${t('allGood')}`);
  }

  console.log('');
}

// ============================================================================
// Main
// ============================================================================

function main(): void {
  console.log('\n🔍 Code Review Script');
  console.log(`   Language: ${lang === 'pt' ? 'Português' : 'English'}`);
  console.log(`   Directory: ${SRC_DIR}/`);

  const files = getAllFiles(SRC_DIR);
  console.log(`   Files to analyze: ${files.length}`);

  runSecurityScan(files);
  runErrorHandlingAudit(files);
  runTypeSafetyCheck(files);
  printSummary();

  // Exit with error code if critical issues found
  if (totalErrors > 0) {
    process.exit(1);
  }
}

main();

