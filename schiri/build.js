// Baut schiri/index.html als eine einzige Datei (alles eingebettet).
const fs=require('fs'), path=require('path');
const R=p=>fs.readFileSync(path.join(__dirname,p));
const crest=JSON.parse(R('../pololog/src/assets/crest.json'));
const font=R('../pololog/src/assets/barlow-condensed-latin-700-normal.woff2').toString('base64');
const d=new Date(), p2=n=>String(n).padStart(2,'0');
const build=`${p2(d.getDate())}.${p2(d.getMonth()+1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
const icon=encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${crest.w} ${crest.h}"><path fill="#d71f26" fill-rule="evenodd" d="${crest.crest}"/></svg>`);
const js=[
  `const HW=${JSON.stringify(JSON.parse(R('src/helvetica-widths.json')))};`,
  `const CREST=${JSON.stringify({w:crest.w,h:crest.h,crest:crest.crest})};`,
  `const BUILD=${JSON.stringify('Version vom '+build)};`,
  R('src/bogen.js').toString(), R('src/app.js').toString()
].join('\n').replace(/<\/script/gi,'<\\/script');
const out=R('src/template.html').toString()
  .replace('/*CSS*/',()=>R('src/styles.css').toString().replace('/*FONT*/',font))
  .replace('/*JS*/',()=>js).replace('/*BUILD*/',build).replace('/*ICON*/',icon);
fs.writeFileSync(path.join(__dirname,'index.html'),out);
console.log('index.html',(out.length/1024).toFixed(0)+' KB','·',build);
