// Versión publicada del sitio y de la app Android. La app (empaquetada) la consulta al abrir para avisar si hay una más nueva.
import pkg from '../../package.json';
export const GET = () => new Response(JSON.stringify({
  version: pkg.version,
  versionCode: Number(pkg.version.split('.').reduce((a, n, i) => a + Number(n) * [10000, 100, 1][i], 0)) , // 0.16.0 → 1600
  download: 'https://repo.rossmel.com/download/ross-tools.apk',
  fdroid: 'https://repo.rossmel.com/fdroid/repo',
}), { headers: { 'Content-Type': 'application/json' } });
