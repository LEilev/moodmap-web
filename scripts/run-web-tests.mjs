// Pass actual paths to the native test runner on Windows and POSIX alike.
// Only first-level *.test.* files belong to this suite. Browser specs run separately.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = readdirSync(join(root, 'tests'), { withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name.includes('.test.'))
  .map(entry => join('tests', entry.name))
  .sort();

if (files.length === 0) throw new Error('No test files found in tests/');
console.log('Web test files found:', files.length);
const child = spawnSync(process.execPath, [
  '--experimental-vm-modules', '--import', 'tsx', '--test', ...files,
], { cwd: root, stdio: 'inherit', shell: false });
if (child.error) throw child.error;
process.exitCode = child.status ?? 1;
