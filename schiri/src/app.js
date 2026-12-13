/* ================= Schiri-Einsätze: App ================= */
const KEY='schiri.v1', APP='schiri-einsatzbogen';
const FUNKTIONEN=[['1. Schiri','1.SR','1. Schiedsrichter'],['2. Schiri','2.SR','2. Schiedsrichter'],['Protokoll','Prot','Protokollführer'],['Linienrichter','Lin','Linienrichter'],['Zeitnehmer','Zeit','Zeitnehmer']];
const KL_KURZ={Herren:'H',Damen:'D',Junioren:'Jun',Jugend:'Jgd',Schüler:'Sch'};
const PFELDER=[['name','Name','Vor- und Nachname'],['strasse','Straße','Straße und Hausnummer'],['ort','Ort','PLZ und Ort'],['telefon','Telefon','Telefon','tel'],
  ['klasse','Schiedsrichterklasse','z. B. A, B oder C'],['verein','Verein','z. B. KSV Rothe Mühle Essen'],['verband','Verband','z. B. NRW'],['ausweis','Ausweis Nr.','Nummer des Schiri-Ausweises'],['jahr','Einsatzjahr','z. B. '+new Date().getFullYear(),'numeric']];

/* ---- Zustand ---- */
let S, V, W=null, memOnly=false;
function blank(){ return {app:APP,v:1,setup:false,profil:{jahr:String(new Date().getFullYear())},einsaetze:[]}; }
function load(){ try{ const s=JSON.parse(localStorage.getItem(KEY)); if(s&&s.app===APP) return norm(s); }catch(e){} return blank(); }
function save(){ S.saved=new Date().toISOString(); try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){ if(!memOnly){ memOnly=true; toast('Speichern im Browser nicht möglich. Sichere deine Liste unter Einstellungen als Datei.'); } } }
function norm(s){
  const o=blank(); o.setup=!!s.setup; o.profil=Object.assign({},s.profil||{});
  o.einsaetze=(Array.isArray(s.einsaetze)?s.einsaetze:[]).filter(e=>e&&typeof e==='object').map(e=>({id:e.id||uid(),datum:str(e.datum),spiel:str(e.spiel),turnier:str(e.turnier),funktion:str(e.funktion),klasse:str(e.klasse),bemerkung:str(e.bemerkung)}));
  return o;
}
const str=v=>v==null?'':String(v).trim();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dash=v=>str(v)?esc(v):'–';
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const WT=['So','Mo','Di','Mi','Do','Fr','Sa'];
function fdate(d,wt){ const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||''); if(!m) return d||'–'; const s=m[3]+'.'+m[2]+'.'+m[1]; return wt?WT[new Date(+m[1],m[2]-1,+m[3]).getDay()]+', '+s:s; }
function sorted(){ return S.einsaetze.slice().sort((a,b)=>(a.datum||'9').localeCompare(b.datum||'9')||((parseInt(a.spiel)||1e9)-(parseInt(b.spiel)||1e9))||a.spiel.localeCompare(b.spiel)); }
const fk=f=>(FUNKTIONEN.find(x=>x[0]===f)||[f,f])[1];

/* ---- Symbole ---- */
const I={
  plus:'<path d="M12 5v14M5 12h14"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>', gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  back:'<path d="M15 5l-7 7 7 7"/>', pdf:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', up:'<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', file:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'
};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const crestSvg=()=>`<svg viewBox="0 0 ${CREST.w} ${CREST.h}" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${CREST.crest}"/></svg>`;

/* ---- Hinweis ---- */
let tT; function toast(m){ let t=document.querySelector('.toast'); if(!t){ t=document.createElement('div'); t.className='toast'; t.setAttribute('role','status'); document.body.appendChild(t); } t.textContent=m; clearTimeout(tT); tT=setTimeout(()=>t.remove(),3200); }

/* ---- Grundgerüst ---- */
function bar(title,sub,back){
  return `<header class="top"><div class="top-in">${back?`<button class="icon-btn" data-act="${back}" aria-label="Zurück">${ic('back')}</button>`:`<div class="crest">${crestSvg()}</div>`}
  <div class="top-t"><b class="h">${esc(title)}</b><small>${esc(sub)}</small></div>
  ${V.view==='home'?`<button class="icon-btn" data-act="go:settings" aria-label="Einstellungen">${ic('gear')}</button>`:''}</div></header><div class="stripe"></div>`;
}
function render(){
  const v=V.view, app=document.getElementById('app');
  const html=v==='setup'?vSetup():v==='wiz'?vWiz():v==='more'?vMore():v==='saved'?vSaved():v==='manage'?vManage():v==='settings'?vSettings():v==='preview'?vPreview():vHome();
  app.innerHTML=html; window.scrollTo(0,0);
  const f=app.querySelector('[autofocus]'); if(f&&!('ontouchstart' in window)) f.focus();
}

/* ---- Kontaktdaten ---- */
function vSetup(){
  const P=S.profil, first=!S.setup;
  return bar(first?'Willkommen':'Kontaktdaten','Kopf des Einsatzbogens',first?'':'go:settings')+`<main>
  ${first?`<div class="card"><b>Einmal deine Kontaktdaten eintragen.</b><p class="muted small" style="margin:6px 0 0">Sie stehen oben auf dem Einsatzbogen. Jedes Feld darf leer bleiben, dann bleibt es im PDF frei. Du kannst alles später unter Einstellungen ändern.</p></div>`:''}
  <form id="pf" class="card" autocomplete="on">
    ${PFELDER.map(([k,l,ph,mode],i)=>`<label class="f"><span>${l}</span><input class="in" name="${k}" value="${esc(P[k]||'')}" placeholder="– ${esc(ph)}"${mode?` inputmode="${mode}"`:''}${k==='telefon'?' type="tel"':''}${i===0&&first?' autofocus':''}></label>`).join('')}
    <button class="btn block" type="submit">${ic('check')} Speichern</button>
  </form></main>`;
}
function saveProfil(form){
  const fd=new FormData(form); PFELDER.forEach(([k])=>S.profil[k]=str(fd.get(k)));
  const first=!S.setup; S.setup=true; save(); toast('Kontaktdaten gespeichert'); go(first?'home':'settings');
}

/* ---- Start ---- */
function vHome(){
  const P=S.profil, L=sorted();
  return bar('Schiri-Einsätze',(P.name?P.name+' · ':'')+'Einsatzjahr '+(P.jahr||'–'))+`<main>
  <div class="tiles">
    <button class="tile" data-act="add">${ic('plus')}<div class="h">Einsatz hinzufügen<small>Schritt für Schritt</small></div></button>
    <button class="tile alt" data-act="go:manage">${ic('edit')}<div class="h">Bearbeiten / löschen<small>${L.length} ${L.length===1?'Einsatz':'Einsätze'} in der Liste</small></div></button>
  </div>
  <div class="btn-row"><button class="btn" data-act="pdf" ${L.length?'':'disabled'}>${ic('pdf')} PDF herunterladen</button><button class="btn ghost" data-act="go:preview">${ic('eye')} Vorschau</button></div>
  <h2 class="sec h">Meine Einsätze <span class="n">${L.length}</span></h2>
  ${L.length?entList(L,false):`<div class="empty">Noch keine Einsätze eingetragen.<br>Tippe auf <b>Einsatz hinzufügen</b>.</div>`}
  <h2 class="sec h">Kontaktdaten</h2>${profCard()}
  <p class="foot">Die Daten bleiben nur auf diesem Gerät. Sichere sie ab und zu unter Einstellungen als Datei.</p></main>`;
}
function profCard(){
  const P=S.profil, f=(k,l,w)=>`<div${w?' class="wide"':''}><span>${l}</span><b>${dash(P[k])}</b></div>`;
  return `<div class="card"><div class="prof">${f('name','Name',1)}${f('strasse','Straße')}${f('ort','Ort')}${f('telefon','Telefon')}${f('klasse','Schiri-Klasse')}${f('verein','Verein')}${f('verband','Verband')}${f('ausweis','Ausweis Nr.')}${f('jahr','Einsatzjahr')}</div>
  <button class="btn plain" data-act="go:setup" style="margin-top:6px;padding-left:0">${ic('user')} Kontaktdaten ändern</button></div>`;
}
function entList(L,manage){
  let last=null, out='<div class="list">';
  L.forEach((e,i)=>{
    if(e.turnier!==last){ out+=`<div class="grp">${dash(e.turnier)}</div>`; last=e.turnier; }
    const meta=`${fdate(e.datum,true)} · Spiel ${dash(e.spiel)}`;
    const tags=`<span class="pill">${esc(fk(e.funktion)||'–')}</span>${e.klasse?`<span class="pill">${esc(e.klasse)}</span>`:''}`;
    if(!manage) out+=`<button class="ent" data-act="edit:${e.id}"><span class="no">${i+1}</span><span class="bd"><b>${meta}</b><span>${tags}${e.bemerkung?' · '+esc(e.bemerkung):''}</span></span></button>`;
    else out+=`<div><div class="ent"><span class="no">${i+1}</span><span class="bd"><b>${meta}</b><span>${tags}</span></span><span class="acts"><button class="mini" data-act="edit:${e.id}" aria-label="Bearbeiten">${ic('edit')}</button><button class="mini del" data-act="askdel:${e.id}" aria-label="Löschen">${ic('trash')}</button></span></div>
      ${V.del===e.id?`<div class="confirm"><p>Einsatz Nr. ${i+1} (${esc(e.turnier||'–')}, Spiel ${dash(e.spiel)}) wirklich löschen?</p><div class="btn-row"><button class="btn danger" data-act="del:${e.id}">${ic('trash')} Löschen</button><button class="btn ghost" data-act="nodel">Abbrechen</button></div></div>`:''}</div>`;
  });
  return out+'</div>';
}

/* ---- Bearbeiten / löschen ---- */
function vManage(){
  const L=sorted();
  return bar('Bearbeiten / löschen',L.length+' '+(L.length===1?'Einsatz':'Einsätze'),'go:home')+`<main>
  ${L.length?entList(L,true):`<div class="empty">Keine Einsätze vorhanden.</div>`}
  <button class="btn block" data-act="add" style="margin-top:16px">${ic('plus')} Einsatz hinzufügen</button></main>`;
}

/* ---- Assistent ---- */
const STEPS=['turnier','datum','spiel','funktion','klasse','sum'];
function startWiz(e,edit){ W={i:edit?5:0,e:Object.assign({turnier:'',datum:'',spiel:'',funktion:'',klasse:'',bemerkung:''},e||{}),edit:!!edit,back:edit}; go('wiz'); }
function addNew(){
  const last=S.einsaetze[S.einsaetze.length-1];
  startWiz({funktion:last?last.funktion:'',klasse:last?last.klasse:''});
}
/* ---- Weiteres Spiel im selben Turnier: ein Formular, Turnier bleibt stehen ---- */
let M=null;
const addDaysIso=(d,n)=>{ const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||''); if(!m) return ''; const x=new Date(+m[1],m[2]-1,+m[3]+n); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
function tagBase(turnier,fallback){ const ds=S.einsaetze.filter(x=>x.turnier===turnier&&x.datum).map(x=>x.datum).sort(); return ds[0]||fallback||today(); }
function startMore(e){ M={turnier:e.turnier,datum:e.datum,funktion:e.funktion,klasse:e.klasse,bemerkung:'',spiel:'',base:tagBase(e.turnier,e.datum)}; V.ret='home'; go('more'); }
function vMore(){
  const list=sorted().filter(x=>x.turnier===M.turnier);
  const tage=[0,1,2,3].map(i=>[i,addDaysIso(M.base,i)]);
  const isTag=tage.some(([,d])=>d===M.datum);
  return bar('Weiteres Spiel',M.turnier,'moreback')+`<main><form id="mf" autocomplete="off">
    <label class="f"><span>Turnier</span><input class="in" name="turnier" value="${esc(M.turnier)}" placeholder="Name des Turniers"></label>
    <div class="f"><span class="lbl">Turniertag</span><div class="chips" style="margin:6px 0 0">${tage.map(([i,d])=>`<button type="button" class="chip${d===M.datum?' on':''}" data-act="tag:${d}">Tag ${i+1}<br><small>${fdate(d,true).slice(0,9)}</small></button>`).join('')}</div>
      <input class="in" type="date" name="datum" value="${esc(M.datum)}" style="margin-top:8px"${isTag?'':' autofocus'}></div>
    <label class="f"><span>Spielnummer</span><input class="in big" name="spiel" value="${esc(M.spiel)}" placeholder="z. B. 28" inputmode="numeric" enterkeyhint="done" autofocus></label>
    <div class="f"><span class="lbl">Funktion</span><div class="seg5">${FUNKTIONEN.map(([v])=>`<button type="button" class="chip${M.funktion===v?' on':''}" data-act="mfn:${v}">${v}</button>`).join('')}</div></div>
    <div class="f"><span class="lbl">Spielklasse</span><div class="seg5">${KLASSEN.map(v=>`<button type="button" class="chip${M.klasse===v?' on':''}" data-act="mkl:${v}">${v}</button>`).join('')}</div></div>
    <label class="f"><span>Bemerkung (freiwillig)</span><input class="in" name="bem" value="${esc(M.bemerkung)}" placeholder="–"></label>
    <button class="btn block" type="submit">${ic('check')} Speichern</button>
    <button type="button" class="btn ghost block" data-act="go:home" style="margin-top:10px">Fertig, zur Liste</button></form>
    ${list.length?`<h2 class="sec h">Bei diesem Turnier <span class="n">${list.length}</span></h2><div class="list">${list.map(e=>`<div class="ent"><span class="bd"><b>${fdate(e.datum,true)} · Spiel ${dash(e.spiel)}</b><span><span class="pill">${esc(fk(e.funktion))}</span><span class="pill">${esc(e.klasse)}</span></span></span></div>`).join('')}</div>`:''}</main>`;
}
function readMore(){ const f=document.getElementById('mf'); if(!f) return; M.turnier=str(f.turnier.value); if(f.datum.value) M.datum=f.datum.value; M.spiel=str(f.spiel.value); M.bemerkung=str(f.bem.value); }
function moreSubmit(){
  readMore();
  if(!M.turnier) return toast('Bitte den Namen des Turniers eingeben');
  if(!/^\d{4}-\d\d-\d\d$/.test(M.datum)) return toast('Bitte ein Datum wählen');
  if(!M.spiel) return toast('Bitte die Spielnummer eingeben');
  if(!M.funktion) return toast('Bitte die Funktion wählen');
  if(!M.klasse) return toast('Bitte die Spielklasse wählen');
  const dup=S.einsaetze.some(x=>x.turnier===M.turnier&&x.datum===M.datum&&x.spiel===M.spiel);
  S.einsaetze.push({id:uid(),datum:M.datum,spiel:M.spiel,turnier:M.turnier,funktion:M.funktion,klasse:M.klasse,bemerkung:M.bemerkung}); save();
  toast('Spiel '+M.spiel+' gespeichert'+(dup?' (die Nummer war schon eingetragen)':'')); M.spiel=''; M.bemerkung=''; render();
  const i=document.querySelector('#mf [name=spiel]'); if(i) i.focus();
}
function vWiz(){
  const e=W.e, k=STEPS[W.i], n=W.i+1;
  const head=bar(W.edit?'Einsatz bearbeiten':'Einsatz hinzufügen',W.edit?'Antippen zum Ändern':'Schritt '+Math.min(n,6)+' von 6','wizback')+`<main><div class="steps">${STEPS.map((_,i)=>`<i class="${i<=W.i?'on':''}"></i>`).join('')}</div>`;
  const nav=(lbl='Weiter')=>`<div class="wiz-nav">${W.i>0&&!W.back?`<button type="button" class="btn ghost back" data-act="wizprev" aria-label="Zurück">${ic('back')}</button>`:''}<button class="btn" type="submit">${lbl} ${W.back?ic('check'):''}</button></div>`;
  const tn=[...new Set(sorted().map(x=>x.turnier).filter(Boolean))].reverse().slice(0,8);
  if(k==='turnier') return head+`<form id="wf"><h1 class="q h">Welches Turnier?</h1><p class="qs">Name der Veranstaltung, wie er im Bogen stehen soll.</p>
    <input class="in big" name="v" value="${esc(e.turnier)}" placeholder="z. B. Allbau Frühjahrscup" autocomplete="off" autofocus enterkeyhint="next">
    ${tn.length?`<div class="chips">${tn.map(t=>`<button type="button" class="chip${t===e.turnier?' on':''}" data-act="pick:${esc(t)}">${esc(t)}</button>`).join('')}</div>`:''}${nav()}</form></main>`;
  if(k==='datum'){
    const ds=[...new Set(S.einsaetze.filter(x=>x.turnier===e.turnier&&x.datum).map(x=>x.datum))].sort();
    const val=e.datum||ds[ds.length-1]||today();
    return head+`<form id="wf"><h1 class="q h">Wann?</h1><p class="qs">Datum des Spiels bei ${esc(e.turnier)}.</p>
    <input class="in big" type="date" name="v" value="${esc(val)}" required>
    <div class="chips"><button type="button" class="chip" data-act="pick:${today()}">Heute</button>${ds.map(d=>`<button type="button" class="chip${d===e.datum?' on':''}" data-act="pick:${d}">${fdate(d,true)}</button>`).join('')}</div>${nav()}</form></main>`;
  }
  if(k==='spiel'){
    const same=S.einsaetze.filter(x=>x.turnier===e.turnier&&x.datum===e.datum&&x.spiel&&x.id!==e.id).map(x=>x.spiel);
    return head+`<form id="wf"><h1 class="q h">Spielnummer?</h1><p class="qs">${esc(e.turnier)} · ${fdate(e.datum,true)}</p>
    <input class="in big" name="v" value="${esc(e.spiel)}" placeholder="z. B. 28" inputmode="numeric" autocomplete="off" autofocus enterkeyhint="next">
    ${same.length?`<p class="muted small">Schon eingetragen an diesem Tag: Spiel ${same.map(esc).join(', ')}</p>`:''}${nav()}</form></main>`;
  }
  if(k==='funktion') return head+`<h1 class="q h">Deine Funktion?</h1><p class="qs">Spiel ${dash(e.spiel)} · ${fdate(e.datum)}</p>
    <div class="choices">${FUNKTIONEN.map(([v,kz,l])=>`<button class="choice${e.funktion===v?' on':''}" data-act="fn:${v}"><span class="k">${kz}</span><span>${v}<small>${l}</small></span></button>`).join('')}</div>
    <div class="wiz-nav">${W.back?'':`<button class="btn ghost back" data-act="wizprev" aria-label="Zurück">${ic('back')}</button>`}</div></main>`;
  if(k==='klasse') return head+`<h1 class="q h">Spielklasse?</h1><p class="qs">Wird im Bogen angekreuzt.</p>
    <div class="choices">${KLASSEN.map(v=>`<button class="choice${e.klasse===v?' on':''}" data-act="kl:${v}"><span class="k">${KL_KURZ[v]}</span><span>${v}</span></button>`).join('')}</div>
    <div class="wiz-nav">${W.back?'':`<button class="btn ghost back" data-act="wizprev" aria-label="Zurück">${ic('back')}</button>`}</div></main>`;
  // Übersicht
  const row=(i,l,v)=>`<button type="button" data-act="goto:${i}"><span>${l}</span><b>${v}</b></button>`;
  return head+`<form id="wf"><h1 class="q h">${W.edit?'Einsatz ändern':'Alles richtig?'}</h1><p class="qs">Tippe eine Zeile an, um sie zu ändern.</p>
    <div class="sum">${row(0,'Veranstaltung',dash(e.turnier))}${row(1,'Datum',fdate(e.datum,true))}${row(2,'Spiel Nr.',dash(e.spiel))}${row(3,'Funktion',dash(e.funktion))}${row(4,'Spielklasse',dash(e.klasse))}</div>
    <label class="f" style="margin-top:14px"><span>Bemerkung (freiwillig)</span><input class="in" name="bem" value="${esc(e.bemerkung)}" placeholder="–"></label>
    <div class="wiz-nav">${W.edit?'':`<button type="button" class="btn ghost back" data-act="wizprev" aria-label="Zurück">${ic('back')}</button>`}<button class="btn" type="submit">${ic('check')} Speichern</button></div></form></main>`;
}
function wizSubmit(form){
  const k=STEPS[W.i];
  if(k==='sum'){ W.e.bemerkung=str(form.bem.value); return wizSave(); }
  const v=str(form.v.value);
  if(k==='turnier'&&!v) return toast('Bitte den Namen des Turniers eingeben');
  if(k==='datum'&&!/^\d{4}-\d\d-\d\d$/.test(v)) return toast('Bitte ein Datum wählen');
  if(k==='spiel'&&!v) return toast('Bitte die Spielnummer eingeben');
  W.e[k]=v; wizNext();
}
function wizNext(){ if(W.back){ W.i=5; } else W.i++; render(); }
function wizSave(){
  const e=W.e;
  for(const [i,k,m] of [[0,'turnier','Veranstaltung'],[1,'datum','Datum'],[2,'spiel','Spielnummer'],[3,'funktion','Funktion'],[4,'klasse','Spielklasse']])
    if(!e[k]){ toast(m+' fehlt noch'); W.i=i; W.back=true; return render(); }
  if(W.edit){ const x=S.einsaetze.find(z=>z.id===e.id); if(x) Object.assign(x,e); save(); toast('Änderung gespeichert'); W=null; return go(V.ret||'manage'); }
  e.id=uid(); S.einsaetze.push(Object.assign({},e)); save(); V.lastSaved=e; W=null; go('saved');
}
function vSaved(){
  const e=V.lastSaved||{}, n=sorted().findIndex(x=>x.id===e.id)+1;
  return bar('Gespeichert','Einsatz Nr. '+n,'go:home')+`<main><div class="card done"><div class="ok">${ic('check')}</div>
    <h1 class="q h">Einsatz gespeichert</h1><p class="muted">${esc(e.turnier)} · ${fdate(e.datum,true)} · Spiel ${esc(e.spiel)}<br>${esc(e.funktion)} · ${esc(e.klasse)}</p></div>
    <div class="choices"><button class="choice" data-act="again"><span class="k">${ic('plus')}</span><span>Weiteres Spiel bei ${esc(e.turnier)}<small>Turnier, Funktion und Klasse bleiben vorausgefüllt</small></span></button>
    <button class="choice" data-act="add"><span class="k">${ic('plus')}</span><span>Neues Turnier<small>Einsatz von vorne eintragen</small></span></button>
    <button class="choice" data-act="go:home"><span class="k">${ic('list')}</span><span>Zur Liste</span></button></div></main>`;
}

/* ---- Einstellungen ---- */
function vSettings(){
  return bar('Einstellungen','Daten, Sicherung und PDF','go:home')+`<main>
  <h2 class="sec h">Kontaktdaten</h2>
  <button class="set-item" data-act="go:setup">${ic('user')}<span><b>Kontaktdaten bearbeiten</b><small>${dash(S.profil.name)} · Einsatzjahr ${dash(S.profil.jahr)}</small></span></button>
  <h2 class="sec h">Sichern & wiederherstellen</h2>
  <button class="set-item" data-act="export">${ic('file')}<span><b>Liste als Datei speichern</b><small>Sicherung mit Kontaktdaten und allen ${S.einsaetze.length} Einsätzen (.json)</small></span></button>
  <button class="set-item" data-act="import">${ic('up')}<span><b>Schiedsrichterliste importieren</b><small>Sicherungsdatei (.json) oder ein mit dieser App erstelltes PDF wählen</small></span></button>
  ${V.imp?`<div class="confirm" style="margin:-2px 0 12px"><p><b>${V.imp.einsaetze.length} Einsätze</b> von ${dash(V.imp.profil.name)} gefunden. Deine aktuelle Liste (${S.einsaetze.length} Einsätze) wird dadurch ersetzt.</p><div class="btn-row"><button class="btn" data-act="impok">${ic('check')} Übernehmen</button><button class="btn ghost" data-act="impno">Abbrechen</button></div></div>`:''}
  <input type="file" id="impfile" accept=".json,.pdf,application/json,application/pdf" hidden>
  <h2 class="sec h">Einsatzbogen</h2>
  <button class="set-item" data-act="pdf">${ic('pdf')}<span><b>PDF herunterladen</b><small>Enthält die Liste zusätzlich zum Wiederherstellen</small></span></button>
  ${canShare()?`<button class="set-item" data-act="share">${ic('share')}<span><b>PDF teilen</b><small>Per Mail, Messenger oder in Dateien sichern</small></span></button>`:''}
  <button class="set-item" data-act="go:preview">${ic('eye')}<span><b>Vorschau</b><small>So sieht der Bogen aus</small></span></button>
  <h2 class="sec h">Zurücksetzen</h2>
  <button class="set-item warn" data-act="askwipe">${ic('trash')}<span><b>Alles löschen</b><small>Kontaktdaten und alle Einsätze von diesem Gerät entfernen</small></span></button>
  ${V.wipe?`<div class="confirm"><p>Wirklich alles löschen? Sichere vorher die Liste als Datei.</p><div class="btn-row"><button class="btn danger" data-act="wipe">${ic('trash')} Alles löschen</button><button class="btn ghost" data-act="nowipe">Abbrechen</button></div></div>`:''}
  <p class="foot">Schiri-Einsätze · Einsatzbogen nach DKV-Vorlage · ${esc(BUILD)}</p></main>`;
}

/* ---- Vorschau ---- */
function vPreview(){
  const pages=bogenPages(S.profil,sorted());
  return bar('Vorschau',pages.length+(pages.length===1?' Seite':' Seiten'),'go:home')+`<main>
  <div class="pv">${pages.map(pageSvg).join('')}</div>
  <div class="btn-row" style="margin-top:14px"><button class="btn" data-act="pdf">${ic('pdf')} PDF herunterladen</button>${canShare()?`<button class="btn ghost" data-act="share">${ic('share')} Teilen</button>`:''}</div></main>`;
}

/* ---- Dateien ---- */
const b64=s=>btoa(unescape(encodeURIComponent(s)));
const unb64=s=>decodeURIComponent(escape(atob(s)));
const fileBase=()=>{ const n=str(S.profil.name).replace(/[^\wÄÖÜäöüß-]+/g,'_').replace(/^_+|_+$/g,''); return (n?'_'+n:'')+(S.profil.jahr?'_'+str(S.profil.jahr).replace(/\W/g,''):''); };
function dataJson(){ return JSON.stringify({app:APP,v:1,profil:S.profil,einsaetze:sorted(),saved:new Date().toISOString()}); }
function pdfBlob(){
  const s=buildPdf(S.profil,sorted(),b64(dataJson())), u=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i)&255;
  return new Blob([u],{type:'application/pdf'});
}
function download(blob,name){
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download=name; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
const canShare=()=>{ try{ return !!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]})); }catch(e){ return false; } };
async function sharePdf(){
  const f=new File([pdfBlob()],'Schiedsrichtereinsatzbogen'+fileBase()+'.pdf',{type:'application/pdf'});
  try{ await navigator.share({files:[f],title:'Schiedsrichtereinsatzbogen'}); }catch(e){ if(e&&e.name!=='AbortError') toast('Teilen nicht möglich, bitte PDF herunterladen'); }
}
async function readImport(file){
  try{
    const buf=new Uint8Array(await file.arrayBuffer()); let txt='';
    for(let i=0;i<buf.length;i+=8192) txt+=String.fromCharCode.apply(null,buf.subarray(i,i+8192));
    let data;
    if(txt.startsWith('%PDF')){ const m=/%SCHIRI-DATA ([A-Za-z0-9+/=]+)/.exec(txt); if(!m) throw new Error('Dieses PDF enthält keine Liste aus dieser App.'); data=JSON.parse(unb64(m[1])); }
    else data=JSON.parse(new TextDecoder('utf-8').decode(buf));
    if(!data||data.app!==APP||!Array.isArray(data.einsaetze)) throw new Error('Das ist keine Sicherung dieser App.');
    V.imp=norm(Object.assign({},data,{setup:true})); render();
  }catch(e){ toast(e.message&&!/JSON|Unexpected|atob|URI/i.test(e.message)?e.message:'Datei konnte nicht gelesen werden.'); }
}

/* ---- Navigation & Aktionen ---- */
function go(v){ V.view=v; V.del=null; V.wipe=false; if(v!=='settings') V.imp=null; render(); }
document.addEventListener('submit',ev=>{ ev.preventDefault(); if(ev.target.id==='pf') saveProfil(ev.target); if(ev.target.id==='wf') wizSubmit(ev.target); if(ev.target.id==='mf') moreSubmit(); });
document.addEventListener('change',ev=>{ if(ev.target.id==='impfile'&&ev.target.files[0]) readImport(ev.target.files[0]); });
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-act]'); if(!b||b.disabled) return;
  const a=b.dataset.act, i=a.indexOf(':'), cmd=i<0?a:a.slice(0,i), arg=i<0?'':a.slice(i+1);
  switch(cmd){
    case 'go': return go(arg);
    case 'add': V.ret='home'; return addNew();
    case 'again': return startMore(V.lastSaved);
    case 'tag': readMore(); M.datum=arg; return render();
    case 'mfn': readMore(); M.funktion=arg; return render();
    case 'mkl': readMore(); M.klasse=arg; return render();
    case 'moreback': M=null; return go('home');
    case 'edit': { const e=S.einsaetze.find(x=>x.id===arg); if(e){ V.ret=V.view; startWiz(Object.assign({},e),true); } return; }
    case 'askdel': V.del=arg; return render();
    case 'nodel': V.del=null; return render();
    case 'del': S.einsaetze=S.einsaetze.filter(x=>x.id!==arg); save(); V.del=null; toast('Einsatz gelöscht'); return render();
    case 'pick': { const inp=document.querySelector('#wf [name=v]'); if(inp){ inp.value=arg; W.e[STEPS[W.i]]=arg; wizNext(); } return; }
    case 'fn': W.e.funktion=arg; return wizNext();
    case 'kl': W.e.klasse=arg; return wizNext();
    case 'goto': { const f=document.querySelector('#wf [name=bem]'); if(f) W.e.bemerkung=str(f.value); W.i=+arg; W.back=true; return render(); }
    case 'wizprev': { const f=document.querySelector('#wf [name=v]'); if(f&&f.value) W.e[STEPS[W.i]]=str(f.value); W.i=Math.max(0,W.i-1); return render(); }
    case 'wizback':
      if(W.back&&W.i<5){ W.i=5; return render(); }
      if(!W.edit&&W.i>0){ W.i--; return render(); }
      W=null; return go(V.ret||'home');
    case 'pdf': if(!S.einsaetze.length) toast('Noch keine Einsätze – der Bogen wird leer erstellt'); download(pdfBlob(),'Schiedsrichtereinsatzbogen'+fileBase()+'.pdf'); return;
    case 'share': return sharePdf();
    case 'export': download(new Blob([dataJson()],{type:'application/json'}),'Schiri-Einsaetze'+fileBase()+'.json'); toast('Sicherungsdatei erstellt'); return;
    case 'import': { const f=document.getElementById('impfile'); f.value=''; f.click(); return; }
    case 'impok': S=V.imp; V.imp=null; save(); toast('Liste wiederhergestellt'); return go('home');
    case 'impno': V.imp=null; return render();
    case 'askwipe': V.wipe=true; return render();
    case 'nowipe': V.wipe=false; return render();
    case 'wipe': S=blank(); save(); toast('Alles gelöscht'); return go('setup');
  }
});
S=load(); V={view:S.setup?'home':'setup'};
render();
