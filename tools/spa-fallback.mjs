// GitHub Pages serves 404.html for unknown paths, which is how deep links (/author/title) reach the app.
import { copyFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
