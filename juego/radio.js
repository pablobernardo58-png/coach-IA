// Ingeniero por radio: decide qué avisar, con qué prioridad y cada cuánto. La voz es la del propio equipo, sin internet ni costo.
const Radio={modo:'voz',cola:[],hasta:0,antes:{},hablando:false,voz:null,mostrar:()=>{},
 nueva(ca){this.callar();this.cola=[];this.antes={};this.hasta=0;this.ca=ca;this.pos=null;this.gap={};this.vu=-1},
 callar(){this.hablando=false;try{speechSynthesis.cancel()}catch(e){}this.mostrar('')},
 elegirVoz(){try{const v=speechSynthesis.getVoices().filter(x=>/^es/i.test(x.lang));const f=r=>v.find(x=>r.test(x.lang)&&x.localService);this.voz=f(/AR/i)||f(/MX|US|419/i)||v.find(x=>x.localService)||v[0]||null}catch(e){}return this.voz},
 // clave: evita repetir el mismo aviso antes de `cada` segundos
 decir(clave,texto,pr=1,cada=25){if(this.modo==='no'||!this.ca)return;const t=this.ca.t;if(this.antes[clave]!=null&&t-this.antes[clave]<cada&&t>=this.antes[clave])return;this.antes[clave]=t;this.cola.push({texto,pr,t});this.cola.sort((a,b)=>b.pr-a.pr);this.cola.length=Math.min(this.cola.length,3)},
 cuadro(ahora){if(this.modo==='no'){this.cola=[];return}if(this.hasta&&ahora>this.hasta){this.hasta=0;this.hablando=false;this.mostrar('')}if(this.hasta||!this.cola.length)return;
  const m=this.cola.shift();if(this.ca&&this.ca.t-m.t>9)return;this.mostrar(m.texto);this.hasta=ahora+1.6+m.texto.length*.062;Sonido.bip(1250,.06);
  if(this.modo==='voz'&&Sonido.vol){try{if(this.voz||this.elegirVoz()){const u=new SpeechSynthesisUtterance(m.texto);u.voice=this.voz;u.lang=this.voz.lang;u.rate=1.12;u.pitch=.92;u.volume=Math.min(1,Sonido.vol*1.2);u.onend=u.onerror=()=>this.hablando=false;this.hablando=true;speechSynthesis.speak(u)}}catch(e){this.hablando=false}}},
 suceso(e){const c=this.ca.yo,V=this.ca.o.vueltas,car=this.ca.o.modo==='carrera';
  if(!car){if(e==='mejor')this.decir('mejor','Tu mejor vuelta. Muy bien.',1,5);return}
  if(e==='largada')this.decir('sal','Buena largada. Cuidá las gomas en las primeras curvas.',1);
  else if(e==='vienelluvia')this.decir('ll1','Atento: en una vuelta se larga a llover.',3);
  else if(e==='vieneseco')this.decir('se1','En una vuelta deja de llover y la pista empieza a secarse.',3);
  else if(e==='lluvia')this.decir('ll2','Está lloviendo. Entrá a boxes por gomas de lluvia.',4);
  else if(e==='seca')this.decir('se2','La pista se seca. Preparate para volver a gomas lisas.',4);
  else if(e==='golpe')this.decir('gol',c.dano>.45?'El auto está muy dañado. Entrá a boxes a repararlo.':'Golpe. El auto sigue entero, seguimos.',c.dano>.45?4:2,14);
  else if(e==='penal')this.decir('pen',`Nos dieron penalización. Llevamos ${c.penal} segundos.`,4,4);
  else if(e==='aviso'&&c.avisos===3)this.decir('avi','Último aviso por límites de pista. La próxima es penalización.',4,4);
  else if(e==='listo')this.decir('box','Buen trabajo. Gomas nuevas, a empujar.',3,4);
  else if(e==='vuelta')this.vuelta(c,V)},
 vuelta(c,V){const ca=this.ca,q=V-c.vueltas,o=ca.orden,y=o.indexOf(c),g=a=>Math.abs(ca.avance(a)-ca.avance(c))/Math.max(30,c.v),s=x=>x.toFixed(1).replace('.',','),ap=a=>a.n.split(' ').pop();
  if(q<=0||c.vueltas<1)return;if(q===1)return this.decir('ult',`Última vuelta. Vas ${y+1}.º.`,3,5);
  const l=[`Vas ${y+1}.º, quedan ${q} vueltas.`];if(y>0){const a=o[y-1],d=g(a),an=this.gap[a.id];if(d<12)l.push(`${ap(a)} está a ${s(d)}${an!=null&&an-d>.25?' y lo estás alcanzando':an!=null&&d-an>.25?' y se escapa':''}.`);this.gap={[a.id]:d}}
  this.decir('vta',l.join(' '),1,8)},
 // avisos según lo que va pasando
 mirar(){const ca=this.ca;if(!ca||ca.o.modo!=='carrera'||ca.estado!=='pista'||ca.fin)return;const c=ca.yo,q=ca.o.vueltas-c.vueltas;if(c.box||c.vueltas<0)return;
  if(c.uso>.75&&q>1){const mj=gomaPara(q,ca.o.vueltas),falta=(1-c.uso)*vidaGoma(c.goma,Math.min(20,ca.o.vueltas));if(q>falta+2.5)this.decir('gom',`Las gomas están al límite. Conviene parar y poner ${GOMAS[ca.agua>.4?'W':mj].n.toLowerCase()}.`,3,70);else this.decir('gom2','Las gomas se están terminando. Manejá suave y llegan.',2,70)}
  const o=ca.orden,y=o.indexOf(c);if(this.pos!=null&&ca.t>14&&y<this.pos&&!o[y+1]?.box)this.decir('pos',y===0?'¡Tomaste la punta!':`Bien pasado. Ahora vas ${y+1}.º.`,2,9);this.pos=y;
  const a=o[y+1];if(a&&!a.box&&ca.t>20){const d=(ca.avance(c)-ca.avance(a))/Math.max(30,c.v);if(d<.45&&a.v>c.v-1)this.decir('det',`${a.n.split(' ').pop()} está pegado atrás. Cuidá el lado de adentro.`,2,40)}
  const f=o[y-1];if(f){const d=(ca.avance(f)-ca.avance(c))/Math.max(30,c.v);if(f.err>0&&d<2.5)this.decir('err',`¡${f.n.split(' ').pop()} se pasó de largo! Es ahora.`,4,12);else if(d<.7&&c.ers>.6&&ca.t>25)this.decir('ers','Lo tenés cerca. Usá la energía en la recta.',1,50)}}
};
