import { cpSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
mkdirSync(output, { recursive: true });
cpSync(resolve(here, 'game'), resolve(output, 'game'), { recursive: true });
cpSync(resolve(here, 'screenshots'), resolve(output, 'screenshots'), { recursive: true });
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  const refusals = inspectInputs(output, caps);
  if (refusals.length) console.error(refusals.map(reason => `- ${reason}`).join('\n'));
  console.error(`- Dossier generation stopped: ${error.message}`);
  process.exitCode = 1;
}

function inspectInputs(root: string, limits: DossierCaps): string[] {
  const issues: string[] = [], gameRoot = join(root, 'game');
  let entries = 0, bytes = 0;
  try {
    const walk = (dir: string, rel: string) => {
      for (const item of readdirSync(dir, { withFileTypes: true })) {
        const path = rel ? `${rel}/${item.name}` : item.name;
        const full = join(dir, item.name), stat = lstatSync(full);
        entries++;
        if (Buffer.byteLength(path) > (limits.game_path_max_bytes ?? Infinity)) issues.push(`game/${path} exceeds the path-length cap`);
        if (stat.isSymbolicLink()) issues.push(`game/${path} is a symbolic link`);
        else if (stat.isDirectory()) walk(full, path);
        else if (stat.isFile()) bytes += stat.size;
        else issues.push(`game/${path} is not a regular file or directory`);
      }
    };
    walk(gameRoot, '');
  } catch (cause) { issues.push(`game tree cannot be inspected: ${String(cause)}`); }
  if (entries > (limits.game_max_files ?? Infinity)) issues.push(`game/ has ${entries} entries; cap is ${limits.game_max_files}`);
  if (bytes > (limits.game_max_bytes ?? Infinity)) issues.push(`game/ has ${bytes} bytes; cap is ${limits.game_max_bytes}`);
  try {
    const stat = lstatSync(join(gameRoot, 'index.html'));
    if (!stat.isFile()) issues.push('game/index.html is not a regular file');
    else if (stat.size > 1048576) issues.push(`game/index.html has ${stat.size} bytes; cap is 1048576`);
  } catch { issues.push('game/index.html is missing'); }
  try {
    const shots = readdirSync(join(root, 'screenshots'), { withFileTypes: true })
      .filter(item => item.isFile() && !item.name.startsWith('.')).map(item => item.name).sort();
    if (shots.length < 3 || shots.length > 4) issues.push(`screenshots/ has ${shots.length} images; expected 3 or 4`);
    for (const name of shots) {
      const file = join(root, 'screenshots', name), data = readFileSync(file);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) issues.push(`screenshots/${name} has an invalid filename`);
      if (data.length > (limits.screenshots?.max_bytes ?? Infinity)) issues.push(`screenshots/${name} has ${data.length} bytes; cap is ${limits.screenshots?.max_bytes}`);
      const png = data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
      const jpeg = data.length >= 3 && data[0] === 255 && data[1] === 216 && data[2] === 255;
      if (!png && !jpeg) issues.push(`screenshots/${name} is neither a PNG nor JPEG`);
    }
  } catch (cause) { issues.push(`screenshots/ cannot be inspected: ${String(cause)}`); }
  return issues;
}
