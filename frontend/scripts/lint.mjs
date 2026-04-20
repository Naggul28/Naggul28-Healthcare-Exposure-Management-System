import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { parse } from '@babel/parser';

const root = process.cwd();
const sourceRoots = ['src'];
const extraFiles = ['vite.config.js', 'tailwind.config.js', 'postcss.config.js'];
const supportedExtensions = new Set(['.js', '.jsx']);

const collectFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath)));
      continue;
    }

    if (supportedExtensions.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
};

const getFilesToCheck = async () => {
  const files = [];

  for (const directory of sourceRoots) {
    files.push(...(await collectFiles(path.join(root, directory))));
  }

  for (const file of extraFiles) {
    files.push(path.join(root, file));
  }

  return files;
};

const main = async () => {
  const files = await getFilesToCheck();
  const failures = [];

  for (const file of files) {
    const source = await readFile(file, 'utf8');

    try {
      parse(source, {
        sourceType: 'unambiguous',
        plugins: ['jsx', 'importMeta'],
      });
    } catch (error) {
      failures.push({
        file: path.relative(root, file),
        message: error.errors?.[0]?.text || error.message,
      });
    }
  }

  if (failures.length > 0) {
    failures.forEach(({ file, message }) => {
      console.error(`${file}: ${message}`);
    });
    process.exit(1);
  }

  console.log(`Checked ${files.length} frontend files with no syntax errors.`);
};

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
