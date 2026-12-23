// Menús, modo carrera, guardado, controles, sonido y bucle principal.
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),CLAVE='vertice-guardado-1';
const tactil=matchMedia('(pointer:coarse)').matches,fmt=t=>t?`${Math.floor(t/60)}:${(t%60).toFixed(3).padStart(6,'0')}`:'–';
const nuevoG=()=>({v:1,t:0,aj:{cal:tactil?1:2,freno:tactil,tc:true,abs:true,linea:true,autogas:false,vol:.6,sens:1},rec:{},car:null});
let G=nuevoG(),db=null,docu=null;
// ---------- guardado: navegador siempre; nube si la página la ofrece; código para copiar
function sano(o){if(!o||typeof o!=='object'||o.v!==1||typeof o.aj!=='object')return null;const b=nuevoG();const g={...b,...o,aj:{...b.aj,...o.aj},rec:o.rec||{}};const c=g.car;if(c&&!(EQUIPOS[c.e]&&Array.isArray(c.riv)&&c.riv.length===15&&c.pts&&c.mej&&Array.isArray(c.niv)))g.car=null;return g}
try{G=sano(JSON.parse(localStorage.getItem(CLAVE)))||G}catch(e){}
let cola=null,sub=false;
function guardar(){G.t=Date.now();const s=JSON.stringify(G);try{localStorage.setItem(CLAVE,s)}catch(e){}cola=s;subir()}
async function subir(){if(!docu||sub||!cola)return;sub=true;const s=cola;cola=null;try{await docu.set({t:JSON.parse(s).t,s})}catch(e){}sub=false;if(cola)subir()}
(async()=>{try{db=await window.claude?.use?.('db');if(!db)return;const d=db.doc('partidas/principal'),n=await d.get();if(n.exists&&!n.metadata?.fromCache){const x=n.data();if(x.t>G.t){const g=sano(JSON.parse(x.s));if(g){G=g;try{localStorage.setItem(CLAVE,x.s)}catch(e){}if(!ca&&pant==='inicio')inicio()}}}if(!n.metadata?.fromCache){docu=d;if(G.t){cola=JSON.stringify(G);subir()}}}catch(e){}})();

const mundo=new Mundo($('c'));mundo.calidad(G.aj.cal);
let ca=null,pant='',pausa=false,ctx=null,pistas=[];const pista=i=>pistas[i]||(pistas[i]=new Pista(CIRCUITOS[i]));
const menu=$('menu');
function ver(html,solido=true,nom=''){pant=nom;menu.hidden=false;menu.className=solido?'solido':'';menu.innerHTML=`<div class="in">${html}</div>`;menu.scrollTop=0}
const clic=(id,f)=>{const b=$(id);if(b)b.onclick=f};
const mapaSvg=i=>{const p=pista(i);let a=1e9,b=1e9,c=-1e9,d=-1e9,s='';for(let j=0;j<p.N;j+=3){const x=p.x[j],z=p.z[j];a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z);s+=(j?'L':'M')+x.toFixed(0)+' '+z.toFixed(0)}return`<svg class="map" viewBox="${a-20} ${b-20} ${c-a+40} ${d-b+40}" role="img" aria-label="Trazado"><path d="${s}Z"/><circle cx="${p.x[0]}" cy="${p.z[0]}" r="20" fill="#e6ff3a"/></svg>`};
const tabla=(cab,fil)=>`<table><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr>${fil.map(f=>`<tr class="${f.yo?'yo':''}">${f.c.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const punto=e=>`<i class="pt" style="background:${EQUIPOS[e].c}"></i>`;
const op=(id,ls,v)=>`<div class="op" id="${id}">${ls.map(([k,n])=>`<button data-v="${k}" class="${String(k)===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
const eligeOp=(id,f)=>{$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;for(const x of $(id).children)x.classList.toggle('on',x===b);f(b.dataset.v)}};

function inicio(){ca=null;sonido(null);$('hud').hidden=true;mundo.garage(EQUIPOS[G.car?G.car.e:1]);const c=G.car;
 ver(`<h1>Vértice</h1><p>${c?`${esc(c.n)}, ${EQUIPOS[c.e].n}. Temporada ${c.temp}, fecha ${Math.min(c.f+1,8)} de 8.`:'Ocho circuitos, ocho equipos y una butaca que hay que ganarse.'}</p>
 <div class="f"><button class="p" id="a">${c?'Seguir carrera':'Empezar carrera'}</button><button id="b">Carrera rápida</button><button id="d">Contrarreloj</button></div><div class="f"><button id="e">Ajustes</button><button id="g">Guardado</button><button id="h">Controles</button></div>`,false,'inicio');
 clic('a',c?central:crear);clic('b',()=>rapida('carrera'));clic('d',()=>rapida('libre'));clic('e',()=>ajustes(inicio));clic('g',guardado);clic('h',()=>controles(inicio))}

function controles(v){ver(`<h2>Controles</h2><div class="g"><div><h3>Teclado</h3>${tabla(['Acción','Tecla'],[['Acelerar y frenar','W y S, o flechas'],['Doblar','A y D, o flechas'],['Energía extra','Espacio'],['Pedir boxes','B'],['Goma para la parada','G'],['Cámara','C'],['Mirar atrás','V'],['Volver a la pista','R'],['Pausa','Esc']].map(c=>({c})))}</div><div><h3>Joystick</h3>${tabla(['Acción','Botón'],[['Acelerar y frenar','Gatillos'],['Doblar','Palanca izquierda'],['Energía extra','A o cruz'],['Pedir boxes','X o cuadrado'],['Goma para la parada','B o círculo'],['Cámara','Y o triángulo'],['Pausa','Start']].map(c=>({c})))}</div><div><h3>Celular</h3><p>Deslizá el círculo de la izquierda para doblar. Gas, freno, energía y boxes van a la derecha. Cada toque en Boxes cambia la goma pedida y, al final, cancela.</p></div></div><div class="f"><button class="p" id="v">Volver</button></div>`);clic('v',v)}

function ajustes(v){const a=G.aj,sn=[[1,'Sí'],[0,'No']];ver(`<h2>Ajustes</h2><div class="g">
 <div><h3>Gráficos</h3>${op('x1',[[0,'Liviano'],[1,'Medio'],[2,'Alto'],[3,'Ultra']],a.cal)}<p>Alto suma sombras de contacto y más detalle. Ultra pide placa de video dedicada. El cambio completo se ve en la próxima sesión.</p></div><div><h3>Sonido</h3>${op('x2',[[0,'Apagado'],[.3,'Bajo'],[.6,'Medio'],[1,'Fuerte']],a.vol)}</div>
 <div><h3>Freno asistido</h3>${op('x3',sn,+a.freno)}</div><div><h3>Control de tracción</h3>${op('x4',sn,+a.tc)}</div><div><h3>Frenos antibloqueo</h3>${op('x5',sn,+a.abs)}</div><div><h3>Línea de carrera</h3>${op('x6',sn,+a.linea)}</div><div><h3>Acelerador automático</h3>${op('x7',sn,+a.autogas)}</div><div><h3>Sensibilidad del volante</h3>${op('x8',[[.75,'Suave'],[1,'Normal'],[1.3,'Rápida']],a.sens)}</div></div><div class="f"><button class="p" id="v">Listo</button></div>`);
 eligeOp('x1',x=>{a.cal=+x;mundo.calidad(a.cal)});eligeOp('x2',x=>a.vol=+x);for(const [i,k] of[['x3','freno'],['x4','tc'],['x5','abs'],['x6','linea'],['x7','autogas']])eligeOp(i,x=>a[k]=!!+x);eligeOp('x8',x=>a.sens=+x);
 clic('v',()=>{guardar();if(ca){ca.o.ayudaFreno=a.freno;ca.o.tc=a.tc;ca.o.abs=a.abs}v()})}

function guardado(m=''){const cod=btoa(unescape(encodeURIComponent(JSON.stringify(G))));ver(`<h2>Guardado</h2><p>La partida se guarda sola después de cada sesión${docu?' y se comparte entre tu notebook y tu celular':', en este dispositivo'}. Este código sirve de copia de seguridad o para pasarla a otro.</p>
 <div class="g"><label>Tu código<textarea id="cod" rows="5" readonly>${cod}</textarea></label><label>Pegar un código<textarea id="peg" rows="5"></textarea></label></div><p id="ms" role="status">${m}</p>
 <div class="f"><button class="p" id="v">Volver</button><button id="co">Copiar código</button><button id="ca">Cargar código pegado</button><button id="bo">Borrar carrera</button></div>`);
 clic('v',inicio);clic('co',async()=>{try{await navigator.clipboard.writeText(cod);$('ms').textContent='Código copiado.'}catch(e){$('cod').select();$('ms').textContent='Quedó seleccionado: copialo a mano.'}});
 clic('ca',()=>{try{const g=sano(JSON.parse(decodeURIComponent(escape(atob($('peg').value.trim())))));if(!g)throw 0;G=g;mundo.calidad(G.aj.cal);guardar();guardado('Partida cargada.')}catch(e){$('ms').textContent='Ese código no es válido. Tu partida sigue igual.'}});
 let seg=false;clic('bo',()=>{if(!G.car){$('ms').textContent='No hay carrera para borrar.';return}if(!seg){seg=true;$('bo').textContent='Tocá otra vez para borrar';return}G.car=null;guardar();guardado('Carrera borrada.')})}

// ---------- modo carrera
function crear(){let e=7,d=1,vu=5;const dib=()=>{mundo.garage(EQUIPOS[e])};dib();
 ver(`<h2>Tu primera butaca</h2><label>Nombre del piloto<input id="nm" maxlength="18" autocomplete="off" placeholder="Tu nombre"></label><h3>Tres equipos te ofrecen contrato</h3>${op('eq',[5,6,7].map(i=>[i,`${punto(i)}${EQUIPOS[i].n}`]),e)}<h3>Nivel de los rivales</h3>${op('di',DIFICULTAD.map((x,i)=>[i,x.n]),d)}<h3>Vueltas por carrera</h3>${op('vu',[3,5,8,12,20].map(x=>[x,x]),vu)}<div class="f"><button class="p" id="ok">Firmar</button><button id="v">Volver</button></div>`,false);
 eligeOp('eq',x=>{e=+x;dib()});eligeOp('di',x=>d=+x);eligeOp('vu',x=>vu=+x);clic('v',inicio);
 clic('ok',()=>{const riv=PILOTOS.map((p,i)=>i).filter(i=>i!==e*2+1);G.car={n:$('nm').value.trim()||'Piloto',e,d,vu,temp:1,f:0,pd:6,rep:20,mej:{motor:0,aero:0,chasis:0,boxes:0},riv,niv:EQUIPOS.map(q=>q.nivel),pts:{},hist:[],vic:0,pod:0,par:null,clima:null};guardar();central()})}
// alineación: 15 rivales + yo. riv[j] es un índice de PILOTOS; ocupan las butacas libres en orden
function alinear(){const c=G.car,b=[];for(let i=0;i<16;i++)if(i!==c.e*2+1)b.push(i);const l=c.riv.map((r,j)=>({id:'r'+r,n:PILOTOS[r].n,h:PILOTOS[r].h,e:b[j]>>1,nivel:c.niv[b[j]>>1]}));l.push({id:'yo',n:c.n,h:1,e:c.e,nivel:c.niv[c.e],mej:c.mej,yo:true});return l}
const tablaPts=()=>alinear().map(x=>({...x,p:G.car.pts[x.id]||0})).sort((a,b)=>b.p-a.p);
function tablaEq(){const t=EQUIPOS.map((q,i)=>({i,p:0}));for(const x of tablaPts())t[x.e].p+=x.p;return t.sort((a,b)=>b.p-a.p)}
const costo=n=>4+n*3;
function central(){const c=G.car;if(c.f>=8)return finTemp();if(!c.clima){const r=CIRCUITOS[c.f].lluvia,l=Math.random()<r;c.clima={a:l?.6+Math.random()*.4:0,m:null,v:0};if(c.vu>=5&&Math.random()<.25+r*.4){c.clima.m=l?0:.8;c.clima.v=2+Math.floor(Math.random()*(c.vu-3))}guardar()}
 const k=CIRCUITOS[c.f],t=tablaPts(),te=tablaEq(),cl=c.clima;
 ver(`<div class="g" style="align-items:center"><div style="display:grid;gap:14px"><h2>${k.n}</h2><p>${k.l}. ${(pista(c.f).L/1000).toFixed(2).replace('.',',')} km, ${c.vu} vueltas. ${cl.a>.3?'Pista mojada':'Pista seca'}${cl.m!=null?', con pronóstico cambiante':''}. Fecha ${c.f+1} de 8, temporada ${c.temp}.</p><p>${c.par?`Clasificaste ${c.par}.º. Falta correr.`:'Primero se clasifica: tenés dos vueltas para meter la mejor.'}</p>
 <div class="f">${c.par?'<button class="p" id="r">Correr</button>':'<button class="p" id="q">Clasificar</button><button id="s">Largar último sin clasificar</button>'}<button id="l">Practicar</button><button id="v">Salir</button></div></div><div>${mapaSvg(c.f)}</div></div>
 <h3>Desarrollo del auto: ${c.pd} puntos</h3><div class="g">${MEJORAS.map(m=>{const n=c.mej[m.k];return`<div><b>${m.n}</b><br>${m.d}<div class="niv">${[0,1,2,3,4,5,6,7].map(i=>`<i class="${i<n?'s':''}"></i>`).join('')}</div><button data-m="${m.k}" ${n>=8||c.pd<costo(n)?'disabled':''}>${n>=8?'Completo':`Mejorar por ${costo(n)}`}</button></div>`}).join('')}</div>
 <div class="g"><div><h3>Pilotos</h3>${tabla(['','Piloto','Pts'],t.map((x,i)=>({yo:x.yo,c:[i+1,punto(x.e)+esc(x.n),x.p]})))}</div><div><h3>Equipos</h3>${tabla(['','Equipo','Pts'],te.map((x,i)=>({yo:x.i===c.e,c:[i+1,punto(x.i)+EQUIPOS[x.i].n,x.p]})))}<br><p>Reputación ${Math.round(c.rep)} de 100. ${c.vic} victorias y ${c.pod} podios en tu carrera.</p>${c.hist.length?tabla(['Temp.','Equipo','Puesto'],c.hist.map(h=>({c:[h.t,EQUIPOS[h.e].n,h.p+'.º']}))):''}</div></div>`);
 menu.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m,y=menu.scrollTop;c.pd-=costo(c.mej[m]);c.mej[m]++;guardar();central();menu.scrollTop=y});
 clic('v',inicio);clic('l',()=>arrancar({i:c.f,modo:'libre',agua:cl.a,lista:alinear().filter(x=>x.yo),vueltas:99,volver:central}));clic('q',()=>arrancar({i:c.f,modo:'clasi',agua:cl.a,lista:alinear().filter(x=>x.yo),vueltas:2,fin:finClasi}));
 clic('s',()=>{armarParrilla(0);central()});
 clic('r',()=>gomas(cl.a,g=>{const l=alinear(),o=c.par1.map(id=>l.find(x=>x.id===id)).filter(Boolean);o.find(x=>x.yo).goma=g;arrancar({i:c.f,modo:'carrera',agua:cl.a,meta:cl.m,vc:cl.v,lista:o,vueltas:c.vu,ritmo:DIFICULTAD[c.d].p,fin:finCarrera})}))}
function gomas(agua,f){ver(`<h2>Goma de largada</h2><div class="g">${Object.entries(GOMAS).map(([k,g])=>`<button data-g="${k}" style="border-left:10px solid ${g.c};padding:18px"><h3>${g.n}</h3>${{S:'La más rápida. Se gasta pronto.',M:'Equilibrada. Aguanta casi toda la carrera.',H:'Más lenta, dura de punta a punta.',W:'Solo para pista mojada.'}[k]}</button>`).join('')}</div><p>${agua>.3?'La pista está mojada.':'La pista está seca.'}</p>`);menu.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>f(b.dataset.g))}
function armarParrilla(t){const c=G.car,p=pista(c.f),r=DIFICULTAD[c.d].p,l=alinear().map(x=>{if(x.yo)return{id:x.id,n:x.n,e:x.e,yo:1,t:t||9999};const a=auto(x.nivel),k=r*(.94+.06*x.h),g=agarre(c.clima.a>.4?'W':'S',.1,c.clima.a);return{id:x.id,n:x.n,e:x.e,t:p.tiempo(p.perfil({pw:a.pw*(.75+.25*k),dr:a.dr,mu:a.mu*g*k*k,df:a.df*g*k*k}))*(1+Math.random()*.007)}}).sort((a,b)=>a.t-b.t);c.par1=l.map(x=>x.id);c.par=l.findIndex(x=>x.yo)+1;guardar();return l}
function finClasi(k){const m=k.yo.mejor;record(k);const l=armarParrilla(m);ver(`<h2>Largás ${G.car.par}.º</h2>${m?'':'<p>No quedó ninguna vuelta válida: cuidado con los límites de pista.</p>'}${tabla(['','Piloto','Tiempo'],l.map((x,i)=>({yo:x.yo,c:[i+1,punto(x.e)+esc(x.n),x.t>9000?'Sin tiempo':fmt(x.t)]})))}<div class="f"><button class="p" id="v">Continuar</button></div>`);clic('v',central)}
function record(k){const i=k.o.i,m=k.yo.mejor;if(m&&(!G.rec[i]||m<G.rec[i])){G.rec[i]=m;guardar();return true}}
const difs=o=>o.map((x,i)=>i===0?'Ganó':'+'+((x.tf?x.tf:ca.t+Math.max(0,ca.o.vueltas*ca.p.L-ca.avance(x))/60)-o[0].tf).toFixed(1).replace('.',',')+' s');
function finCarrera(k){const c=G.car,o=k.fin,pos=o.indexOf(k.yo)+1;record(k);const d=difs(o);o.forEach((x,i)=>{c.pts[x.id]=(c.pts[x.id]||0)+(PUNTOS[i]||0)});
 const esp=[...alinear()].sort((a,b)=>b.nivel-a.nivel).findIndex(x=>x.yo)+1,dr=(esp-pos)*1.3+(pos<=3?3:0)+(pos===1?3:0),pd=5+Math.max(0,11-pos)+(pos<esp?3:0);c.rep=lim(c.rep+dr,0,100);c.pd+=pd;if(pos===1)c.vic++;if(pos<=3)c.pod++;
 c.niv=c.niv.map((n,i)=>i===c.e?n:Math.min(1.05,n+Math.random()*.012));c.f++;c.par=c.par1=c.clima=null;guardar();
 ver(`<h2>${pos===1?'¡Ganaste!':pos<=3?`Podio: ${pos}.º`:`Terminaste ${pos}.º`}</h2><p>El equipo esperaba un ${esp}.º puesto. Sumaste ${pd} puntos de desarrollo y ${PUNTOS[pos-1]||0} de campeonato. Tu reputación ${dr>=0?'subió':'bajó'} a ${Math.round(c.rep)}.</p>${tabla(['','Piloto','Mejor vuelta','Diferencia'],o.map((x,i)=>({yo:x.yo,c:[i+1,punto(x.e)+esc(x.n),fmt(x.mejor),d[i]]})))}<div class="f"><button class="p" id="v">Continuar</button></div>`);clic('v',()=>{ca=null;central()})}
function finTemp(){const c=G.car,t=tablaPts(),pos=t.findIndex(x=>x.yo)+1,ord=[...EQUIPOS.keys()].sort((a,b)=>c.niv[b]-c.niv[a]);let of=ord.filter((e,i)=>e!==c.e&&c.rep>=[78,68,56,45,34,22,0,0][i]).slice(0,3);
 ver(`<h2>${pos===1?'Sos campeón':`Fin de temporada: ${pos}.º`}</h2><p>Campeón: ${esc(t[0].n)}, con ${t[0].p} puntos. Elegí con quién corrés el año que viene. Si cambiás de equipo, empezás el desarrollo de cero en un auto distinto.</p>${op('eq',[c.e,...of].map(i=>[i,`${punto(i)}${EQUIPOS[i].n}${i===c.e?' (renovar)':''}`]),c.e)}<div class="f"><button class="p" id="ok">Firmar contrato</button></div>${tabla(['','Piloto','Pts'],t.map((x,i)=>({yo:x.yo,c:[i+1,punto(x.e)+esc(x.n),x.p]})))}`);
 let e=c.e;eligeOp('eq',x=>e=+x);clic('ok',()=>{c.hist.push({t:c.temp,e:c.e,p:pos});if(e===c.e)for(const k in c.mej)c.mej[k]=Math.floor(c.mej[k]*.6);else{for(const k in c.mej)c.mej[k]=0;c.e=e;c.pd=Math.floor(c.pd/2)+6}
  c.niv=c.niv.map((n,i)=>lim(mezcla(n,EQUIPOS[i].nivel,.4)+(Math.random()-.5)*.14,.3,1));c.pts={};c.f=0;c.temp++;guardar();central()})}
function rapida(modo){let i=0,d=1,v=5,a=0,e=1;const tit=modo==='libre'?'Contrarreloj':'Carrera rápida';
 ver(`<h2>${tit}</h2><div class="g"><div style="display:grid;gap:12px"><label>Circuito<select id="ci">${CIRCUITOS.map((c,j)=>`<option value="${j}">${c.n} – ${c.l}</option>`).join('')}</select></label><label>Equipo<select id="te">${EQUIPOS.map((c,j)=>`<option value="${j}" ${j===e?'selected':''}>${c.n}</option>`).join('')}</select></label><h3>Clima</h3>${op('cl',[[0,'Seco'],[.9,'Lluvia'],['x','Empieza a llover']].slice(0,modo==='libre'?2:3),0)}${modo==='libre'?'':`<h3>Rivales</h3>${op('di',DIFICULTAD.map((x,j)=>[j,x.n]),d)}<h3>Vueltas</h3>${op('vu',[3,5,8,12,20].map(x=>[x,x]),v)}`}</div><div><div id="mp"></div><p id="rc"></p></div></div><div class="f"><button class="p" id="ok">A pista</button><button id="v">Volver</button></div>`);
 const m=()=>{$('mp').innerHTML=mapaSvg(i);$('rc').textContent=`Tu récord: ${fmt(G.rec[i])}`};m();$('ci').onchange=x=>{i=+x.target.value;m()};$('te').onchange=x=>e=+x.target.value;eligeOp('cl',x=>a=x);if(modo!=='libre'){eligeOp('di',x=>d=+x);eligeOp('vu',x=>v=+x)}clic('v',inicio);
 clic('ok',()=>{const yo={id:'yo',n:G.car?.n||'Vos',h:1,e,nivel:EQUIPOS[e].nivel,yo:true},ll=a==='x',ag=ll?0:+a;if(modo==='libre')return arrancar({i,modo,agua:ag,lista:[yo],vueltas:99,volver:()=>rapida(modo)});
  gomas(ag,g=>{yo.goma=g;const l=PILOTOS.map((p,j)=>({id:'r'+j,n:p.n,h:p.h,e:p.e,nivel:EQUIPOS[p.e].nivel})).filter((_,j)=>j!==e*2+1);l.splice(9,0,yo);arrancar({i,modo,agua:ag,meta:ll?.8:null,vc:ll?Math.max(1,v>>1):0,lista:l,vueltas:v,ritmo:DIFICULTAD[d].p,fin:finRapida})})})}
function finRapida(k){const o=k.fin,r=record(k),d=difs(o),pos=o.indexOf(k.yo)+1;ver(`<h2>${pos===1?'¡Ganaste!':`Terminaste ${pos}.º`}</h2>${r?'<p>Nuevo récord personal en este circuito.</p>':''}${tabla(['','Piloto','Mejor vuelta','Diferencia'],o.map((x,i)=>({yo:x.yo,c:[i+1,punto(x.e)+esc(x.n),fmt(x.mejor),d[i]]})))}<div class="f"><button class="p" id="v">Continuar</button></div>`);clic('v',inicio)}

// ---------- sesión en pista
let acu=0,finT=0,mt=0,mapaBase=null;
function arrancar(o){$('carga').hidden=false;if(tactil){document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})}iniAudio();
 setTimeout(()=>{const a=G.aj,p=pista(o.i),l=o.lista.map(x=>({...x}));const k=new Carrera(p,l,{i:o.i,modo:o.modo,vueltas:o.vueltas,agua:o.agua,metaAgua:o.meta??undefined,vueltaClima:o.meta!=null?o.vc:0,ritmo:o.ritmo||.9,ayudaFreno:a.freno,tc:a.tc,abs:a.abs});
  if(o.modo!=='carrera')k.yo.goma=o.agua>.4?'W':'S';k.ses=o;mundo.cargar(p,k.autos,k.agua,k.yo);mundo.vista=G.aj.vista||0;ca=k;pausa=false;acu=0;finT=0;pideG=0;pant='pista';menu.hidden=true;$('hud').hidden=false;$('tac').hidden=!tactil;document.body.classList.toggle('tactil',tactil);dibMapa(p);$('carga').hidden=true;msj(o.modo==='clasi'?'Dos vueltas para clasificar':o.modo==='libre'?'Pista libre':'')},60)}
function pausar(){if(!ca||finT||pausa)return;pausa=true;sonido(null);const s=ca.ses;ver(`<h2>Pausa</h2><div class="f"><button class="p" id="s">Seguir</button><button id="a">Ajustes</button><button id="c">Controles</button><button id="r">Reiniciar sesión</button><button id="x">Abandonar sesión</button></div>${s.modo==='carrera'&&s.fin===finCarrera?'<p>Si abandonás ahora, la carrera queda pendiente y la podés correr de nuevo.</p>':''}`);const seg=()=>{pausa=false;menu.hidden=true;pant='pista'},vol=()=>{pausa=false;pausar()};
 clic('s',seg);clic('a',()=>ajustes(vol));clic('c',()=>controles(vol));clic('r',()=>{ca=null;arrancar(s)});clic('x',()=>{if(s.modo==='libre')record(ca);const v=s.volver||(s.fin===finRapida?inicio:central);ca=null;$('hud').hidden=true;v()})}
let tm;function msj(t,ms=2200){const m=$('msj');m.textContent=t;m.style.opacity=t?1:0;clearTimeout(tm);tm=setTimeout(()=>m.style.opacity=0,ms)}

// ---------- controles
const te={},ct={vol:0,gas:0,fre:0,ers:false},to={vol:0,gas:0,fre:0,ers:0};let pideG=0;const CG=['S','M','H','W'];let ciclo=1;
function boxes(){const c=ca?.yo;if(!c||c.box||ca.o.modo!=='carrera')return;c.pide=!c.pide;if(c.pide){ciclo=ca.agua>.4?3:1;c.prox=CG[ciclo]}msj(c.pide?`Boxes: goma ${GOMAS[c.prox].n.toLowerCase()}`:'Parada cancelada')}
function goma(){const c=ca?.yo;if(!c)return;if(!c.pide)return boxes();if(c.box)return;ciclo=(ciclo+1)%4;c.prox=CG[ciclo];msj(`Boxes: goma ${GOMAS[c.prox].n.toLowerCase()}`)}
let toques=0;function boxTac(){const c=ca?.yo;if(!c)return;if(!c.pide){toques=0;boxes()}else if(++toques>=4)boxes();else goma()}
function camara(){mundo.vista=(mundo.vista+1)%3;G.aj.vista=mundo.vista}
addEventListener('keydown',e=>{if(!ca||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.code;if(/Arrow|Space/.test(k)&&!pausa)e.preventDefault();if(e.repeat)return;te[k]=1;if(k==='Escape'){if(pausa)$('s')?.click();else pausar()}if(pausa)return;if(k==='KeyB')boxes();if(k==='KeyG')goma();if(k==='KeyC')camara();if(k==='KeyR'&&ca.estado==='pista'&&!ca.yo.box)ca.reponer(ca.yo)});
addEventListener('keyup',e=>te[e.code]=0);addEventListener('blur',()=>{for(const k in te)te[k]=0;pausar()});document.addEventListener('visibilitychange',()=>{if(document.hidden)pausar()});
{const v=$('vol'),pe=v.firstElementChild;let id=null,x0=0;const mv=e=>{if(e.pointerId!==id)return;const R=v.clientWidth*.36;to.vol=lim((e.clientX-x0)/R,-1,1);pe.style.transform=`translateX(${to.vol*R}px)`};v.onpointerdown=e=>{id=e.pointerId;v.setPointerCapture(id);const r=v.getBoundingClientRect();x0=lim(e.clientX,r.left+r.width*.36,r.right-r.width*.36);mv(e)};v.onpointermove=mv;v.onpointerup=v.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;to.vol=0;pe.style.transform=''};
 for(const [b,k] of[['bg','gas'],['bf','fre'],['be','ers']]){const q=$(b);q.onpointerdown=e=>{q.setPointerCapture(e.pointerId);to[k]=1;q.classList.add('ap')};q.onpointerup=q.onpointercancel=()=>{to[k]=0;q.classList.remove('ap')}}
 $('bb').onpointerdown=boxTac;$('bc').onpointerdown=camara;$('bp').onclick=pausar;addEventListener('contextmenu',e=>{if(ca)e.preventDefault()})}
const pb={};
function leer(dt){let v=(te.KeyD||te.ArrowRight?1:0)-(te.KeyA||te.ArrowLeft?1:0),g=te.KeyW||te.ArrowUp?1:0,f=te.KeyS||te.ArrowDown?1:0,e=!!te.Space,dir=false;
 if(to.vol||to.gas||to.fre||to.ers){v=Math.sign(to.vol)*Math.abs(to.vol)**1.35;g=Math.max(g,to.gas);f=Math.max(f,to.fre);e=e||!!to.ers;dir=!!to.vol}
 mundo.atras=!!te.KeyV;
 for(const p of navigator.getGamepads?.()||[]){if(!p||!p.connected)continue;const b=i=>p.buttons[i]?.value||0,x=p.axes[0]||0,z=.08;if(Math.abs(x)>z){v=Math.sign(x)*((Math.abs(x)-z)/(1-z))**1.5;dir=true}g=Math.max(g,b(7));f=Math.max(f,b(6));e=e||b(0)>.5;for(const [i,h] of[[2,boxes],[1,goma],[3,camara],[9,pausar]]){const q=b(i)>.5;if(q&&!pb[i])h();pb[i]=q}break}
 if(G.aj.autogas&&!f&&ca.estado==='pista')g=1;const r=(dir?14:(v&&Math.sign(v)===Math.sign(ct.vol||v)?3.2:6.5))*G.aj.sens*dt;ct.vol+=lim(v-ct.vol,-r,r);ct.gas+=lim(g-ct.gas,-9*dt,6*dt);ct.fre+=lim(f-ct.fre,-12*dt,9*dt);ct.ers=e;return ct}

// ---------- sonido sintetizado
let ac=null,mo;function iniAudio(){try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();if(mo)return;const m=ac.createGain();m.gain.value=0;m.connect(ac.destination);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.5;const ws=ac.createWaveShaper(),cu=new Float32Array(257);for(let i=0;i<257;i++)cu[i]=Math.tanh((i/128-1)*2.6);ws.curve=cu;ws.connect(lp);lp.connect(m);
  const os=[[1,'sawtooth',.4],[.5,'square',.22],[1.5,'sawtooth',.16],[2.01,'triangle',.22]].map(([r,t,g])=>{const o=ac.createOscillator(),k=ac.createGain();o.type=t;k.gain.value=g;o.connect(k);k.connect(ws);o.start();return[o,r]});
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ru=(f,q,ty)=>{const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=0;n.connect(b);b.connect(g);g.connect(m);n.start();return g};mo={m,lp,os,vi:ru(700,.4,'bandpass'),go:ru(1150,5,'bandpass'),gl:ru(120,1,'lowpass')}}catch(e){}}
function bip(f,d=.12){if(!ac||!G.aj.vol)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12*G.aj.vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
const MR=[0,21,32,43,54,64,74,84,97];function marcha(c){const v=Math.abs(c.v);let m=c.mr||1;while(m<8&&v>MR[m]*.985)m++;while(m>1&&v<MR[m-1]*.86)m--;c.mr=m;return[m,lim(v/MR[m],.28,1)]}
function sonido(c){if(!mo)return;const t=ac.currentTime;if(!c){mo.m.gain.setTargetAtTime(0,t,.05);return}const [,r]=marcha(c),q=ca.estado==='luces'?.35+c.gas*.45+Math.random()*.02:r;mo.m.gain.setTargetAtTime(.2*G.aj.vol*(mundo.vista?1.15:1),t,.05);for(const [o,k] of mo.os)o.frequency.setTargetAtTime((70+q*390)*k,t,.018);mo.lp.frequency.setTargetAtTime(500+c.gas*2600+q*1500,t,.04);mo.vi.gain.setTargetAtTime(Math.min(.5,c.v*c.v*.00006),t,.1);mo.go.gain.setTargetAtTime(c.des>.12&&c.v>10&&ca.agua<.5?Math.min(.5,c.des):0,t,.04);mo.gl.gain.setTargetAtTime(Math.abs(c.off)>HW+.1&&!c.box&&c.v>5?1.2:0,t,.03)}

// ---------- tablero
$('rpm').innerHTML='<i></i>'.repeat(14);const RP=[...$('rpm').children],CR=i=>i<5?'#5fe08a':i<10?'#ff4d5e':'#6aa5ff';let hudT=0;
function dibMapa(p){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.N;i++){a=Math.min(a,p.x[i]);c=Math.max(c,p.x[i]);b=Math.min(b,p.z[i]);d=Math.max(d,p.z[i])}const s=236/Math.max(c-a,d-b),ox=130-(a+c)/2*s,oy=130-(b+d)/2*s,f=(x,z)=>[ox+x*s,oy+z*s];const cv=document.createElement('canvas');cv.width=cv.height=260;const g=cv.getContext('2d');g.lineJoin='round';for(const [w,k] of[[11,'#1d0612'],[6,'#fff']]){g.beginPath();for(let i=0;i<p.N;i+=2)g.lineTo(...f(p.x[i],p.z[i]));g.closePath();g.lineWidth=w;g.strokeStyle=k;g.stroke()}mapaBase={cv,f}}
function tablero(){const c=ca.yo,[m,r]=marcha(c),mod=ca.o.modo;$('kmh').textContent=Math.round(Math.abs(c.v)*3.6);$('mar').textContent=c.v<-.3?'R':Math.abs(c.v)<.5?'N':m;const n=Math.round(lim((r-.55)/.43,0,1)*14);RP.forEach((e,i)=>e.style.background=i<n?CR(i):'');
 $('bE').style.transform=`scaleX(${c.ers})`;$('bG').style.transform=`scaleX(${1-c.uso})`;$('bD').style.transform=`scaleX(${1-c.dano})`;$('gom').innerHTML=`<span style="color:${GOMAS[c.goma].c}">${GOMAS[c.goma].n}</span>`;
 if((hudT=(hudT+1)%6))return;const g=$('mapa').getContext('2d');g.clearRect(0,0,260,260);g.drawImage(mapaBase.cv,0,0);for(const a of[...ca.orden].reverse()){g.beginPath();g.arc(...mapaBase.f(a.x,a.z),a.yo?10:6.5,0,7);g.fillStyle=a.yo?'#e6ff3a':EQUIPOS[a.e].c;g.fill();g.lineWidth=2;g.strokeStyle='#1d0612';g.stroke()}
 const vu=lim(c.vueltas+1,1,ca.o.vueltas);
 if(mod==='carrera'){const y=ca.orden.indexOf(c),ch=innerHeight<520,vis=ca.orden.map((a,i)=>[a,i]).filter(([,i])=>ch?Math.abs(i-lim(y,2,13))<=2:true);$('lista').innerHTML=`<div class="r cab"><span>Vuelta ${vu}/${ca.o.vueltas}</span></div>`+vis.map(([a,i])=>{const d=(ca.avance(a)-ca.avance(c))/Math.max(25,c.v);return`<div class="r ${a.yo?'yo':''}"><b>${i+1}</b><i class="pt" style="background:${EQUIPOS[a.e].c};margin:0;width:5px;height:14px"></i><span>${esc(a.n.split(' ').pop().slice(0,11))}</span>${a.box?'Box':a.yo?'':(d>0?'−':'+')+Math.abs(d).toFixed(1)}</div>`}).join('')}
 else $('lista').innerHTML=`<div class="r cab"><span>${mod==='clasi'?(c.vueltas<0?'Lanzamiento':`Vuelta ${vu}/${ca.o.vueltas}`):'Práctica'}</span></div>`;
 $('tiempos').innerHTML=`<big>${c.vueltas<0?'–':fmt(c.tv)}</big><br>Última ${fmt(c.ultima)}<br>Mejor ${fmt(c.mejor)}${c.invalida?'<br><span style="color:#ff8fa8">Vuelta anulada</span>':''}${c.pide?`<br><span style="color:#e6ff3a">Boxes: ${GOMAS[c.prox].n}</span>`:''}`}
const EV={lluvia:'Empieza a llover: pensá en boxes',seca:'La pista se está secando',listo:'¡Salí!',mejor:'Tu mejor vuelta'};let luzA=0;
function eventos(){for(const e of ca.ev){if(e==='golpe'){mundo.sac=1;navigator.vibrate?.(60)}else if(e==='largada'){bip(880,.5);msj('¡Largaron!',1200)}else if(e==='vuelta'&&ca.o.modo==='carrera'&&ca.o.vueltas-ca.yo.vueltas===1)msj('Última vuelta');else if(EV[e])msj(EV[e])}ca.ev=[];if(ca.estado==='luces'&&ca.luz!==luzA&&ca.luz>0)bip(440);luzA=ca.luz}

let ant=0,len=0;
function cuadro(t){requestAnimationFrame(cuadro);const dt=Math.min(.1,(t-ant)/1000||0);ant=t;
 if(!ca||pant!=='pista'&&!pausa&&!finT){if(mundo.modo==='garage'&&!menu.classList.contains('solido'))mundo.pintarGarage(matchMedia('(prefers-reduced-motion:reduce)').matches?0:t/1000);return}
 if(pausa||finT<0)return;const c=VERTICE.piloto?VERTICE.piloto(ca):leer(dt);acu+=dt;let n=0;while(acu>=1/120&&n++<12){ca.paso(1/120,c);acu-=1/120}
 // la resolución se ajusta antes de dibujar: cambiarla después borra el cuadro y se ve un destello
 if(dt>.03&&dt<.099)len++;else len=Math.max(0,len-1);if(len>90&&mundo.dpr>.7){len=0;mundo.dpr=Math.max(.7,mundo.dpr*.88);mundo.tam()}
 eventos();mundo.pintar(ca,dt,G.aj.linea,ca.estado==='luces'?0:Math.min(acu,1/120));tablero();sonido(ca.yo);
 if(ca.fin){if(!finT)msj(ca.o.modo==='carrera'?'Bandera a cuadros':'Fin de la clasificación',3000);finT+=dt;if(finT>(ca.o.modo==='carrera'?4.5:2)){finT=-1;sonido(null);$('hud').hidden=true;ca.ordenar();ca.fin=[...ca.orden];ca.ses.fin(ca);finT=0;pant='fin'}}}
addEventListener('resize',()=>mundo.tam());
window.VERTICE={get ca(){return ca},get G(){return G},mundo,arrancar,ct};
$('carga').hidden=true;inicio();requestAnimationFrame(cuadro);
}
