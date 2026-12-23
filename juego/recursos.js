// Fotos y grabaciones de uso libre (CC0). Cada una viaja en un archivo .js para que el juego también ande sin internet ni servidor.
// especies por tema; la primera es la única que usa Liviano
const ARBOLES={costa:['costa'],bosque:['abeto','copa','pino'],noche:['copa'],desierto:['seco','aloe'],montana:['abeto','pino'],ocaso:['copa','abeto']};
const RECURSOS={},Rec={pend:{},tx:{},
 traer(k){return this.pend[k]||(this.pend[k]=new Promise(ok=>{if(RECURSOS[k])return ok(RECURSOS[k]);const s=document.createElement('script'),fin=()=>ok(RECURSOS[k]||null);s.src='rec/'+k+'.js';s.onload=fin;s.onerror=()=>{delete this.pend[k];fin()};document.head.appendChild(s)}))},
 imagen(u){return new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u})},
 async textura(k,m,color,rep=true){const c=k+m;if(this.tx[c])return this.tx[c];const r=await this.traer(k),i=r&&r[m]?await this.imagen(r[m]):null;if(!i)return null;const t=new THREE.Texture(i);if(color)t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}else{t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}t.needsUpdate=true;return this.tx[c]=t},
 // lo que necesita un tema: siempre el cielo; suelos y asfalto desde calidad Media
 async tema(n,q){const o={},T=TEMAS[n],ls=[],p=(k,f)=>ls.push(f.then(x=>o[k]=x));
  if(!T.noche){p('cielo',this.textura('cielo-'+n,'img',true,false));p('sol',this.traer('cielo-'+n).then(r=>r&&r.sol))}
  if(q>0){const s=T.arb==='cactus'?'arena':'pasto';if(!T.ciudad){p('suelo',this.textura(s,'img',true));p('grava',this.textura('grava','img',true));if(T.cerros>50)p('roca',this.textura('roca','img',true));if(q>1)p('sueloN',this.textura(s,'nor'))}p('asf',this.textura('asfalto','img',true));p('asfN',this.textura('asfalto','nor'))}
  const ar=ARBOLES[n].slice(0,q?9:1);o.arb={};for(const a of ar)ls.push(Promise.all([this.traer('arbol-'+a),this.textura('arbol-'+a,'img',true),this.textura('arbol-'+a,'nor')]).then(([r,t,nn])=>{if(r&&t&&nn)o.arb[a]={t,n:nn,w:r.ancho,h:r.alto}}));
  // si la conexión es lenta se arranca igual, con las texturas dibujadas
  await Promise.race([Promise.all(ls),new Promise(r=>setTimeout(r,15000))]);return{...o}}};
