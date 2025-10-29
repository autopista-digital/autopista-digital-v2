#!/usr/bin/env node
/**
 * Script de migración automática de modelo
 * Sustituye "googleai/gemini-1.5-flash" hardcodeado por getModel() desde src/lib/model-helper
 * y crea backups .bak antes de modificar archivos.
 */

const fs = require("fs");
const path = require("path");

const rootDir = process.cwd();
const targetExtensions = [".js", ".ts", ".jsx", ".tsx"];
const ignoreDirs = ["node_modules", ".git", "dist", "build"];
// Ajustado para apuntar a la ruta correcta y usar import de ES Module si es necesario en el futuro.
const helperImport = `import { getModel } from '@/lib/model-helper';`;
const modelString = 'googleai/gemini-1.5-flash';

let modifiedFiles = 0;
let backedUpFiles = 0;

/**
 * Verifica si un directorio debe ignorarse
 */
function shouldIgnore(dir) {
  return ignoreDirs.some(ignored => dir.includes(path.sep + ignored));
}

/**
 * Recorre el proyecto en busca de archivos válidos
 */
function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(file => {
    const filepath = path.join(dir, file);
    if (!fs.existsSync(filepath)) return;
    const stat = fs.statSync(filepath);

    if (stat.isDirectory()) {
      if (!shouldIgnore(filepath)) {
        walkDir(filepath, callback);
      }
    } else if (targetExtensions.includes(path.extname(file))) {
      callback(filepath);
    }
  });
}

/**
 * Procesa un archivo: backup + reemplazo de modelo
 */
function processFile(filepath) {
  let content = fs.readFileSync(filepath, "utf8");

  // Solo actuar si contiene el modelo hardcodeado
  if (!content.includes(`'${modelString}'`) && !content.includes(`"${modelString}"`)) {
    return;
  }

  // Crear backup
  const backupPath = filepath + ".bak";
  fs.writeFileSync(backupPath, content, "utf8");
  backedUpFiles++;

  // Reemplazar el modelo por getModel()
  const modelRegex = new RegExp(`["']${modelString}["']`, 'g');
  let updated = content.replace(modelRegex, "getModel()");

  // Agregar import si no existe
  if (updated.includes("getModel()")) {
    if (!/['"]@\/lib\/model-helper['"]/.test(updated) && !updated.includes("getModel")) {
       // Verificamos si ya hay otros imports de TS para agregarlo correctamente
       const lastImportIndex = updated.lastIndexOf('import ');
       if (lastImportIndex !== -1) {
           const endOfImports = updated.indexOf('\n', lastImportIndex) + 1;
           updated = updated.slice(0, endOfImports) + helperImport + '\n' + updated.slice(endOfImports);
       } else {
           updated = helperImport + "\n" + updated;
       }
    }
  }

  // Guardar cambios
  fs.writeFileSync(filepath, updated, "utf8");
  modifiedFiles++;
}

// 🔹 Ejecutar
console.log(`🔎 Iniciando migración de modelo '${modelString}'...`);
walkDir(path.join(rootDir, 'src'), processFile); // Iniciamos desde 'src'
console.log("✅ Migración completada");
console.log(`📂 Archivos modificados: ${modifiedFiles}`);
console.log(`💾 Backups creados: ${backedUpFiles}`);