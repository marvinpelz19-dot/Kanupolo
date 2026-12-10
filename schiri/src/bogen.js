/* ============ Schiedsrichtereinsatzbogen: Layout, PDF und Vorschau ============
   Das Layout ist nach dem DKV-Bogen vermessen (Vorlage 1080 × 1528 px = A4).
   Alle Maße unten sind Pixel der Vorlage; px() / py() rechnen in PDF-Punkte um. */
const A4W=595.28, A4H=841.89, KX=A4W/1080, KY=A4H/1528;
const px=x=>x*KX, py=y=>y*KY;
const NAVY=[0,0,.5], NAVY2=[0,0,.44], INK=[0,0,0], BLUE=[0,.44,.75];
const DKV_RED=[.894,0,.012], DKV_BLUE=[.145,.196,.565], WHITE=[1,1,1];
const ROWS=34, ROW0=498.5, ROWH=(1372.5-498.5)/ROWS;
const COLS=[95.5,157.5,260.5,327.5,533.5,637.5,699.5,760.5,822.5,884.5,946.5,1048.5];
const KLASSEN=['Herren','Damen','Junioren','Jugend','Schüler'];

/* ---- Schriftbreiten (Helvetica, WinAnsi), aus den Standard-Metriken ---- */
const toAnsi=s=>String(s==null?'':s).replace(/[–—]/g,'-').replace(/[„“”]/g,'"').replace(/[‘’‚]/g,"'").replace(/…/g,'...').replace(/€/g,'EUR').replace(/[^\x20-\x7E\xA0-\xFF]/g,'?');
function textW(s,font,size){ const w=HW[font==='R'?'Helvetica':'Helvetica-Bold']; let t=0; for(const ch of toAnsi(s)) t+=w[ch.charCodeAt(0)]||556; return t/1000*size; }
// passt einen Text in eine Breite ein: erst kleiner (bis min), dann kürzen
function fit(s,font,size,maxW,min){
  s=toAnsi(s).trim(); if(!maxW||textW(s,font,size)<=maxW) return {s,size};
  const sz=Math.max(min||6,size*maxW/textW(s,font,size)); if(textW(s,font,sz)<=maxW+.01) return {s,size:sz};
  while(s.length>1&&textW(s+'...',font,sz)>maxW) s=s.slice(0,-1); return {s:s+'...',size:sz};
}

/* ---- Zeichenliste einer Seite (y nach unten, in Punkt) ---- */
function pageOps(profil,list,start){
  const o=[], P=profil||{}, val=k=>String(P[k]||'').trim();
  const T=(x,y,s,size,font='R',color=INK,align='l',maxW,hs)=>{ if(!String(s).trim()) return; const f=fit(s,font,size,maxW,5); o.push({t:'text',x,y,s:f.s,size:f.size,font,color,align,hs}); };
  const L=(x1,y1,x2,y2,w=1.1,dots)=>o.push({t:'line',x1,y1,x2,y2,w,dots});
  // Kopf
  T(px(106),py(100),'DEUTSCHER KANU-VERBAND e.V.',19.94,'BI',NAVY);
  T(px(105),py(131),'Ressort Kanu-Polo',13.84,'B',NAVY2);
  T(px(104),py(155.5),'- Schiedsrichtereinsatzbogen -',10.86,'R',NAVY2);
  o.push({t:'logo',x:px(740),y:py(50),k:KX/5});
  T(px(839),py(224.5),'Einsatzjahr:',10.66);
  L(px(966),py(225.5),px(1026),py(225.5),1.1,true); T(px(996),py(220),val('jahr'),10.66,'R',BLUE,'c',px(80));
  // Kasten mit den Kontaktdaten
  o.push({t:'rect',x:px(95.5),y:py(251.5),w:px(1051.5-95.5),h:py(426.5-251.5),lw:1.1});
  const FS=10.6, FV=11.4, rows=[[291,'Name:','name',203,458,'Schiedsrichterklasse:','klasse',791,855],[334,'Straße:','strasse',203,458,'Verein:','verein',712,966],
    [378,'Ort:','ort',203,455,'Verband:','verband',712,968],[421,'Telefon:','telefon',203,455,'Ausweis Nr.:','ausweis',716,833]];
  for(const [y,la,ka,a0,a1,lb,kb,b0,b1] of rows){
    T(px(104),py(y),la,FS); L(px(a0),py(y),px(a1),py(y),1.1,true); T(px(a0+1),py(y-7),val(ka),FV,'R',BLUE,'l',px(a1-a0+60));
    T(px(579),py(y),lb,FS); L(px(b0),py(y),px(b1),py(y),1.1,true); T(px(b0+1),py(y-7),val(kb),FV,'R',BLUE,'l',px((kb==='klasse'?1045:1045)-b0));
  }
  // Tabelle
  o.push({t:'rect',x:px(COLS[0]),y:py(429.5),w:px(COLS[11]-COLS[0]),h:py(1372.5-429.5),lw:1.1});
  for(let i=0;i<=ROWS;i++) L(px(COLS[0]),py(ROW0+i*ROWH),px(COLS[11]),py(ROW0+i*ROWH));
  for(const i of [1,2,3,4,5,10]) L(px(COLS[i]),py(429.5),px(COLS[i]),py(1372.5));
  for(const i of [6,7,8,9]) L(px(COLS[i]),py(467),px(COLS[i]),py(1372.5));
  const H=7.8, mid=(a,b)=>px((COLS[a]+COLS[b])/2);
  T(mid(0,1),py(454),'Einsatz',H,'R',INK,'c'); T(mid(0,1),py(480),'lfd. Nr.',H,'R',INK,'c');
  T(mid(1,2),py(454),'Datum',H,'R',INK,'c');
  T(mid(2,3),py(454),'Spiel',H,'R',INK,'c'); T(mid(2,3),py(480),'Nr.',H,'R',INK,'c');
  T(mid(3,4),py(454),'Veranstaltung',H,'R',INK,'c'); T(mid(4,5),py(454),'Funktion*',H,'R',INK,'c');
  T(mid(5,10),py(454),'Spielklasse',H,'R',INK,'c'); T(mid(10,11),py(454),'Bemerkung',H,'R',INK,'c');
  KLASSEN.forEach((k,i)=>T(mid(6+i-1,6+i),py(489),k,6.75,'R',INK,'c'));
  const V=11.4, pad=px(4);
  for(let r=0;r<ROWS;r++){
    const y=py(ROW0+r*ROWH+18.6), e=list[r];
    T(mid(0,1),y,String(start+r+1),9.9,'R',INK,'c');
    if(!e) continue;
    T(px(COLS[1])+pad,y,fdatePdf(e.datum),V,'R',BLUE,'l',px(COLS[2]-COLS[1])-2*pad);
    T(px(COLS[2])+pad,y,e.spiel,V,'R',BLUE,'l',px(COLS[3]-COLS[2])-2*pad);
    T(px(COLS[3])+pad,y,e.turnier,V,'R',BLUE,'l',px(COLS[4]-COLS[3])-2*pad);
    T(px(COLS[4])+pad,y,e.funktion,V,'R',BLUE,'l',px(COLS[5]-COLS[4])-2*pad);
    const ki=KLASSEN.indexOf(e.klasse); if(ki>=0) T(mid(5+ki,6+ki),y,'x',V,'R',BLUE,'c');
    T(px(COLS[10])+pad,y,e.bemerkung,V,'R',BLUE,'l',px(COLS[11]-COLS[10])-2*pad);
  }
  // Fuß
  T(px(104),py(1410),'Datum:',9.6); L(px(167),py(1411),px(357),py(1411),.8);
  T(px(425),py(1410),'Unterschrift:',9.6); L(px(527),py(1411),px(789),py(1411),.8);
  T(px(565.5),py(1483),'*Legende: 1.SR / 2.SR / Protokoll. / Linien. / Zeitn.',9.02,'R',INK,'c');
  return o;
}
const fdatePdf=d=>{ const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||''); return m?m[3]+'.'+m[2]+'.'+m[1]:(d||''); };
function bogenPages(profil,einsaetze){
  const n=Math.max(1,Math.ceil(einsaetze.length/ROWS)), out=[];
  for(let p=0;p<n;p++) out.push(pageOps(profil,einsaetze.slice(p*ROWS,p*ROWS+ROWS),p*ROWS));
  return out;
}

/* ---- DKV-Logo als Vektor (Maße in Einheiten des 5-fach vergrößerten Ausschnitts) ---- */
const LOGO={tri:[[60,50],[865,297],[60,545]],white:[240,355],blue:[258,335],c:[235,297],ro:127,ri:109,
  dkv:{x:235,y:354,size:160,w:222},text:{x:58,y:636,size:72,w:807}};

/* ---- PDF-Ausgabe ---- */
const fmt=n=>(Math.round(n*1000)/1000).toString();
const rgb=(c,op)=>c.map(fmt).join(' ')+' '+op;
const pstr=s=>'('+[...toAnsi(s)].map(ch=>{ const c=ch.charCodeAt(0); return ch==='('||ch===')'||ch==='\\'?'\\'+ch:c>126?'\\'+c.toString(8).padStart(3,'0'):ch; }).join('')+')';
const FONTKEY={R:'F1',B:'F2',BI:'F3'};
function pdfText(op){
  const w=textW(op.s,op.font,op.size)*(op.hs||1), x=op.align==='c'?op.x-w/2:op.align==='r'?op.x-w:op.x;
  return `BT /${FONTKEY[op.font]} ${fmt(op.size)} Tf ${rgb(op.color||INK,'rg')} ${op.hs?fmt(op.hs*100)+' Tz ':''}${fmt(x)} ${fmt(A4H-op.y)} Td ${pstr(op.s)} Tj ${op.hs?'100 Tz ':''}ET`;
}
function pdfLogo(op){
  const X=u=>op.x+u*op.k, Y=u=>A4H-(op.y+u*op.k), a=[];
  const tri=LOGO.tri.map(([u,v],i)=>`${fmt(X(u))} ${fmt(Y(v))} ${i?'l':'m'}`).join(' ')+' h';
  const band=([v0,v1])=>`${fmt(X(0))} ${fmt(Y(v1))} ${fmt(X(900)-X(0))} ${fmt(Y(v0)-Y(v1))} re f`;
  a.push(`q ${tri} W n ${rgb(DKV_RED,'rg')} ${tri} f ${rgb(WHITE,'rg')} ${band(LOGO.white)} ${rgb(DKV_BLUE,'rg')} ${band(LOGO.blue)} Q`);
  const circ=r=>{ const cx=X(LOGO.c[0]), cy=Y(LOGO.c[1]), R=r*op.k, m=.5523*R;
    return `${fmt(cx+R)} ${fmt(cy)} m ${fmt(cx+R)} ${fmt(cy+m)} ${fmt(cx+m)} ${fmt(cy+R)} ${fmt(cx)} ${fmt(cy+R)} c ${fmt(cx-m)} ${fmt(cy+R)} ${fmt(cx-R)} ${fmt(cy+m)} ${fmt(cx-R)} ${fmt(cy)} c ${fmt(cx-R)} ${fmt(cy-m)} ${fmt(cx-m)} ${fmt(cy-R)} ${fmt(cx)} ${fmt(cy-R)} c ${fmt(cx+m)} ${fmt(cy-R)} ${fmt(cx+R)} ${fmt(cy-m)} ${fmt(cx+R)} ${fmt(cy)} c h f`; };
  a.push(`${rgb(WHITE,'rg')} ${circ(LOGO.ro)} ${rgb(DKV_RED,'rg')} ${circ(LOGO.ri)}`);
  const d=LOGO.dkv, ds=d.size*op.k, dh=d.w*op.k/textW('DKV','BI',ds);
  a.push(pdfText({s:'DKV',font:'BI',size:ds,color:WHITE,align:'c',x:X(d.x),y:op.y+d.y*op.k,hs:dh}));
  const t=LOGO.text, ts=t.size*op.k, th=t.w*op.k/textW('Deutscher Kanu-Verband','BI',ts);
  let x=X(t.x); for(const [s,c] of [['Deutscher ',DKV_BLUE],['Kanu',DKV_RED],['-Verband',DKV_BLUE]]){ a.push(pdfText({s,font:'BI',size:ts,color:c,x,y:op.y+t.y*op.k,hs:th})); x+=textW(s,'BI',ts)*th; }
  return a.join('\n');
}
function pageStream(ops){
  return ops.map(op=>{
    if(op.t==='text') return pdfText(op);
    if(op.t==='line') return `${fmt(op.w)} w ${op.dots?'1 J [0 3.4] 0 d':'0 J [] 0 d'} 0 0 0 RG ${fmt(op.x1)} ${fmt(A4H-op.y1)} m ${fmt(op.x2)} ${fmt(A4H-op.y2)} l S`;
    if(op.t==='rect') return `${fmt(op.lw)} w 0 J [] 0 d 0 0 0 RG ${fmt(op.x)} ${fmt(A4H-op.y-op.h)} ${fmt(op.w)} ${fmt(op.h)} re S`;
    if(op.t==='logo') return pdfLogo(op);
    return '';
  }).join('\n');
}
// Baut die PDF-Datei; die Liste selbst steckt als Kommentar drin, damit man das PDF auch wieder importieren kann
function buildPdf(profil,einsaetze,dataB64){
  const pages=bogenPages(profil,einsaetze), objs=[];
  const add=s=>(objs.push(s),objs.length);
  const cat=add(''), pagesObj=add('');
  const f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const f3=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique /Encoding /WinAnsiEncoding >>');
  const kids=[];
  for(const ops of pages){ const s=pageStream(ops); const c=add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${A4W} ${A4H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> >> /Contents ${c} 0 R >>`)); }
  objs[cat-1]=`<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objs[pagesObj-1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;
  const info=add(`<< /Title ${pstr('Schiedsrichtereinsatzbogen'+(profil&&profil.name?' '+profil.name:''))} /Producer (Schiri-Einsaetze) >>`);
  let out='%PDF-1.4\n'+(dataB64?'%SCHIRI-DATA '+dataB64+'\n':''); const off=[];
  objs.forEach((s,i)=>{ off.push(out.length); out+=`${i+1} 0 obj\n${s}\nendobj\n`; });
  const xref=out.length;
  out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('');
  out+=`trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return out;
}

/* ---- Vorschau als SVG (gleiche Zeichenliste) ---- */
const hex=c=>'#'+c.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
const xesc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function svgText(op){
  const w=textW(op.s,op.font,op.size)*(op.hs||1), x=op.align==='c'?op.x-w/2:op.align==='r'?op.x-w:op.x;
  return `<text x="0" y="0" transform="translate(${fmt(x)} ${fmt(op.y)})${op.hs?` scale(${fmt(op.hs)} 1)`:''}" font-size="${fmt(op.size)}" font-weight="${op.font==='R'?400:700}" font-style="${op.font==='BI'?'italic':'normal'}" fill="${hex(op.color||INK)}">${xesc(op.s)}</text>`;
}
let svgN=0;
function svgLogo(op){
  const X=u=>op.x+u*op.k, Y=u=>op.y+u*op.k, id='lg'+(++svgN), pts=LOGO.tri.map(([u,v])=>fmt(X(u))+','+fmt(Y(v))).join(' ');
  const band=([v0,v1],c)=>`<rect x="${fmt(X(0))}" y="${fmt(Y(v0))}" width="${fmt(900*op.k)}" height="${fmt((v1-v0)*op.k)}" fill="${hex(c)}"/>`;
  let s=`<clipPath id="${id}"><polygon points="${pts}"/></clipPath><g clip-path="url(#${id})"><polygon points="${pts}" fill="${hex(DKV_RED)}"/>${band(LOGO.white,WHITE)}${band(LOGO.blue,DKV_BLUE)}</g>`;
  s+=`<circle cx="${fmt(X(LOGO.c[0]))}" cy="${fmt(Y(LOGO.c[1]))}" r="${fmt(LOGO.ro*op.k)}" fill="#fff"/><circle cx="${fmt(X(LOGO.c[0]))}" cy="${fmt(Y(LOGO.c[1]))}" r="${fmt(LOGO.ri*op.k)}" fill="${hex(DKV_RED)}"/>`;
  const d=LOGO.dkv, ds=d.size*op.k; s+=svgText({s:'DKV',font:'BI',size:ds,color:WHITE,align:'c',x:X(d.x),y:Y(d.y),hs:d.w*op.k/textW('DKV','BI',ds)});
  const t=LOGO.text, ts=t.size*op.k, th=t.w*op.k/textW('Deutscher Kanu-Verband','BI',ts); let x=X(t.x);
  for(const [str,c] of [['Deutscher ',DKV_BLUE],['Kanu',DKV_RED],['-Verband',DKV_BLUE]]){ s+=svgText({s:str,font:'BI',size:ts,color:c,x,y:Y(t.y),hs:th}); x+=textW(str,'BI',ts)*th; }
  return s;
}
function pageSvg(ops){
  const body=ops.map(op=>{
    if(op.t==='text') return svgText(op);
    if(op.t==='line') return `<line x1="${fmt(op.x1)}" y1="${fmt(op.y1)}" x2="${fmt(op.x2)}" y2="${fmt(op.y2)}" stroke="#000" stroke-width="${fmt(op.w)}"${op.dots?' stroke-linecap="round" stroke-dasharray="0 3.4"':''}/>`;
    if(op.t==='rect') return `<rect x="${fmt(op.x)}" y="${fmt(op.y)}" width="${fmt(op.w)}" height="${fmt(op.h)}" fill="none" stroke="#000" stroke-width="${fmt(op.lw)}"/>`;
    if(op.t==='logo') return svgLogo(op);
    return '';
  }).join('');
  return `<svg class="page" viewBox="0 0 ${A4W} ${A4H}" xmlns="http://www.w3.org/2000/svg" font-family="Helvetica, Arial, 'Liberation Sans', sans-serif"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`;
}
