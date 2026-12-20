import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/app.js'],bundle:true,minify:true,format:'esm',platform:'browser',target:['es2020'],outfile:'dist/app.js'});
await Promise.all(['index.html','styles.css','nativity.svg'].map(f=>copyFile('src/'+f,'dist/'+f)));
console.log('Frontend generado: dist/');
