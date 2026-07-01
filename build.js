import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const execAsync = promisify(exec);

const srcDir = path.join(__dirname, 'src/js');
const publicDir = path.join(__dirname, 'public/js');

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function obfuscateFile(srcFile, destFile) {
  const command = `npx javascript-obfuscator ${srcFile} --output ${destFile} --compact true --self-defending true --debug-protection true --disable-console-output false --string-array true --string-array-encoding rc4`;
  await execAsync(command);
  console.log(`Obfuscated: ${srcFile} → ${destFile}`);
}

async function build() {
  await ensureDir(publicDir);
  const files = await fs.readdir(srcDir);
  for (const file of files) {
    if (file.endsWith('.js')) {
      const srcFile = path.join(srcDir, file);
      const destFile = path.join(publicDir, file);
      await obfuscateFile(srcFile, destFile);
    }
  }
  console.log('Build completed.');
}

build().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});