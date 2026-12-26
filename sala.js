const $=id=>document.getElementById(id);
/* ---- le immagini ----
   Passano tutte da qui, perche' sul telefono la rete va e viene. Quattro alla volta, prima le piu' urgenti (numero basso);
   se una non arriva si riprova finche' arriva. Nessuno la mostra o la disegna prima che sia pronta.
   window.V (in index.html, solo sul sito) e' la versione: cosi' il telefono non mescola file vecchi e nuovi. */
const Foto=(()=>{
  const V=window.V||'',T={},CANALI=4,NIENTE='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';let corso=0,calme=[];
  const voce=n=>T[n]||(T[n]={n,i:new Image(),stato:'fila',pri:99,giri:0,poi:[],prova:0});
  function carica(f){
    f.stato='corso';corso++;const mia=++f.prova;
    const esito=ok=>{
      if(mia!==f.prova||f.stato!=='corso')return;clearTimeout(f.ora);corso--;
      if(ok){f.stato='ok';f.poi.splice(0).forEach(g=>g())}
      else{f.giri++;f.stato='pausa';f.ora=setTimeout(()=>{f.stato='fila';avanti()},Math.min(6000,250*2**f.giri))}
      avanti();
    };
    f.i.onload=()=>esito(f.i.naturalWidth>0);f.i.onerror=()=>esito(false);f.ora=setTimeout(()=>esito(false),25000);
    // una volta su due si cambia indirizzo, nel caso il telefono si sia tenuto una copia rotta
    f.i.src=f.n+V+(f.giri%2?(V?'&':'?')+'r='+f.giri:'');
  }
  function avanti(){
    for(;;){
      let m=null;for(const n in T){const f=T[n];if(f.stato==='fila'&&(!m||f.pri<m.pri))m=f}
      if(!m||corso>=(m.pri<50?CANALI:2))break;carica(m);
    }
    calme=calme.filter(c=>{if(Object.values(T).some(f=>f.stato!=='ok'&&f.pri<c.pri))return true;c.si()});
  }
  let sveglia=0;const presto=()=>{if(!sveglia)sveglia=setTimeout(()=>{sveglia=0;avanti()},0)}; // prima si raccolgono tutte le richieste, poi si parte dalla piu' urgente
  const riprova=()=>{for(const n in T){const f=T[n];if(f.stato==='pausa'){clearTimeout(f.ora);f.stato='fila'}}presto()};
  addEventListener('online',riprova);document.addEventListener('visibilitychange',()=>{if(!document.hidden)riprova()});
  const pronta=n=>!!T[n]&&T[n].stato==='ok';
  const chiedi=(n,pri=5)=>{const f=voce(n);if(f.stato!=='ok'){f.pri=pri;presto()}return f.i};
  const quando=(n,g)=>{if(pronta(n))g();else{voce(n).poi.push(g);presto()}};
  // mette un'immagine in un <img> quando c'e'; intanto fa vedere la riserva, se e' gia' arrivata
  function metti(e,n,riserva){
    e.foto=n;const su=q=>()=>{if(e.foto!==n||(q!==n&&pronta(n)))return;e.src=T[q].i.src;e.classList.remove('attende')};
    e.onerror=()=>setTimeout(()=>{if(e.foto===n&&pronta(n))e.src=T[n].i.src},1200);
    if(!pronta(n)){chiedi(n,0);if(!riserva||!pronta(riserva)){e.src=NIENTE;e.classList.add('attende')}if(riserva){if(!pronta(riserva))chiedi(riserva,-1);quando(riserva,su(riserva))}}
    quando(n,su(n));
  }
  return{chiedi,pronta,quando,metti,
    vesti(v){v.querySelectorAll('img[data-foto]').forEach(e=>metti(e,e.dataset.foto))},
    // quello che servira' piu' avanti, con calma
    sfondo(l){if(navigator.connection&&navigator.connection.saveData)return;l.forEach((n,i)=>{if(!T[n])chiedi(n,50+i/10)})},
    declassa(){for(const n in T){const f=T[n];if(f.stato!=='ok'&&f.pri<50)f.pri+=40}},
    // si risolve quando le immagini urgenti sono arrivate, o comunque dopo un po'
    calme:(pri,ms)=>new Promise(si=>{calme.push({pri,si});setTimeout(si,ms);presto()})};
})();
// i fogli dei guardasala e le sagome sono sfondi CSS: l'indirizzo arriva quando l'immagine c'e'
for(let i=1;i<6;i++){Foto.chiedi('g'+i+'.png',-2);Foto.quando('g'+i+'.png',()=>document.documentElement.style.setProperty('--g'+i,'url("'+Foto.chiedi('g'+i+'.png').src+'")'))}
Foto.quando('sagome.webp',()=>document.documentElement.style.setProperty('--sagome','url("'+Foto.chiedi('sagome.webp').src+'")'));

/* ---- la sala: una parete dipinta a fasce, una fascia per ogni posto in pista ----
   Le regole stanno in logica.js, i testi e i tasti in ui.js. Qui c'e' solo quello che si vede nella sala.
   A sinistra il muro del museo con il guardasala, a destra le fasce che escono verso la pista.
   Un quadro che balla diventa Disco in grande, va al suo posto e accende la fascia con il suo colore.
   Mentre si decide si muove solo il quadro da giudicare: chi e' in pista balla dopo ogni ingresso e a sala piena.
   Il tempo della musica lo batte la pedana sotto il quadro (ui.js).
   ui.js chiama Sala.mostra(balla,da) a ogni render; da = dove il giocatore ha lasciato la carta. */
const Sala=(()=>{
  const sc=$('scena'),P=$('pista'),GU=$('guardie'),MU=$('muro');
  const calmo=matchMedia('(prefers-reduced-motion:reduce)');
  const pronta=i=>i.complete&&i.naturalWidth>0,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
  // o- originale; d- ed e- i due fotogrammi Disco, che si alternano a ogni colpo quando si balla
  // 300x400 ciascuno. Si caricano sala per sala, nell'ordine in cui i quadri arrivano alla porta
  const ARTI={},arte=k=>ARTI[k]||(ARTI[k]=['o-','d-','e-'].map(p=>Foto.chiedi(p+k+'.webp')));
  // il quadro numero j della fila: prima gli originali di chi sta per arrivare, poi le versioni Disco
  const prenota=(k,j)=>[0,2.5,6].forEach((q,i)=>Foto.chiedi('ode'[i]+'-'+k+'.webp',j+q));
  const COLORI=['#f59cc0','#6fd3c8','#ffd23f','#ffffff'],NOTTE='#2a0f26';
  // un muro per sala: tinta, fascia spenta
  const MURI=[['#45b5a4','#359586'],['#ebb034','#cf8f17'],['#b98ac6','#9d6cab'],['#6f97dd','#567cc2'],['#ec6f5f','#cd5345']];
  // il colore di ogni quadro, e uno di riserva se si confonde con il muro o con la fascia accanto
  const TINTE={orecchino:['#3f7fc4','#f0cd74'],lattaia:['#f2b90f','#2b5fae'],bacio:['#f0b429','#a84a18'],ninfee:['#1f8a5b','#f29bbd'],gioconda:['#85611c','#f0a13c'],vertumno:['#d9542b','#3c8a37'],girasoli:['#f7cf2e','#6a4bb0'],meninas:['#74419a','#e2d0ae'],ermellino:['#a32747','#3b5aa6'],viandante:['#5358a8','#c4dbec'],notte:['#1f4f9f','#f5c93b'],onda:['#16578f','#f6ebd0'],goulue:['#d62a43','#f5a81c'],cigno:['#2d6f94','#f5e8d0'],urlo:['#f0642c','#5a3fa0'],ronda:['#7a2f1d','#e8bd59'],adamo:['#b81a36','#8cc3e6'],autoritratto:['#c4571f','#2c5b6e'],pioggia:['#46618c','#dcd3bd'],jatte:['#7c8f2d','#f3dd7e'],sorelle:['#d8362f','#27408c'],attore:['#a14a3c','#f3d9b0'],danza:['#4f8f6d','#f4c3d4'],manuel:['#c22a1e','#efe3c8'],ippo:['#0f9ab0','#8fe3ea']};
  const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lontano=(a,b)=>Math.hypot(...rgb(a).map((v,i)=>v-rgb(b)[i]));
  // la noia toglie il colore alla parete e alle fasce, senza cambiarne la luminosita': le scritte restano leggibili
  let spento=0,pende=0;
  function grigio(c){if(!spento)return c;const v=rgb(c),l=v[0]*.3+v[1]*.59+v[2]*.11,k=[0,.5,.8,.94][spento];return'rgb('+v.map((x,i)=>Math.round(x+(l+[4,0,-3][i]-x)*k))+')'}
  function noia(n){if(n<spento)balloFino=ora()+1700;spento=n;sc.dataset.noia=n;colora()}
  function tinte(){
    const[m,s]=MURI[room];let prima=null;
    return S.pista.map(c=>{const d=t=>Math.min(lontano(t,m),lontano(t,s),prima?lontano(t,prima):999),[a,b]=TINTE[c.k];return prima=d(a)>=85||d(a)>=d(b)?a:b});
  }

  /* ---- le forme delle fasce, una per sala: archi, onde, gradini, raggi, disco ----
     i = quale fascia; m = {W,H,g,passo,n,C (dove finiscono le colonne),c (centro del quadro)}. riempi = forma piena invece di tratto */
  const FORME=[
    (i,{W,H,g,passo,n,C})=>{const f=i===n-1?4:0,x=g+passo*i+(passo+f-4)/2,r=Math.max(1,W-x);return{d:'M'+x+' '+H+'V'+C+'A'+r+' '+r+' 0 0 1 '+W+' '+(C-r)+'h2',s:passo-4+f}},
    (i,{W,H,g,passo})=>{const x=g+passo*(i+.5),a=passo*.42,l=W*.42;let d='M'+x+' '+(H+4),y=H+4,v=1;while(y>-l){d+='C'+(x+a*v*1.3)+' '+(y-l*.36)+' '+(x+a*v*1.3)+' '+(y-l*.64)+' '+x+' '+(y-l);y-=l;v=-v}return{d,s:passo*.86}},
    (i,{W,H,g,passo,C})=>{const x0=passo*(i+.5),x=g+x0,y=C+W*.12+x0*.414,k=W*.17;let d='M'+x+' '+H+'V'+y,X=x,Y=y;for(let j=0;j<4;j++){X+=k;Y-=k;d+='L'+X+' '+Y;Y-=k*.9;d+='V'+Y}return{d,s:passo-4}},
    (i,{W,H,g,passo})=>{const fx=g+(W-g)*.5,fy=H+W*.32,p=x=>{const q=(fy+60)/(fy-H);return[fx+(x-fx)*q,-60]},a=g+passo*i+2,b=g+passo*(i+1)-2,[A,Y]=p(a),[B]=p(b);return{d:'M'+a+' '+H+'L'+A+' '+Y+'H'+B+'L'+b+' '+H+'Z',riempi:true}},
    (i,{W,H,n,c})=>{const r0=W*.29,p=(Math.hypot(W/2,H*.52)-r0)/n,r=r0+p*(i+.5);return{d:'M'+c.x+' '+(c.y+r)+'A'+r+' '+r+' 0 1 1 '+c.x+' '+(c.y-r)+'A'+r+' '+r+' 0 1 1 '+c.x+' '+(c.y+r),s:p-4}}];
  /* ---- misure ---- */
  const FILO=.055; // spessore della cornice rispetto alla larghezza
  const alt=w=>(w-2*w*FILO)*4/3+2*w*FILO;
  let geo={W:1,H:1,posti:[],carta:{x:0,y:0,w:10}},firma='';
  function disponi(){
    const W=sc.clientWidth,H=sc.clientHeight,n=Math.max(S.posti,S.pista.length),g=Math.round(W*.235),passo=(W-g)/n;
    const folla=n>4,w=Math.floor(folla?Math.min(passo*1.5,W*.19,H*.15):Math.min(passo-4,H*.16)),su=folla?Math.round(alt(w)*.4):0,cima=H-alt(w)-su;
    const alto=H>520?88:66,cw=Math.floor(Math.min(W*.65,(cima-alto-78)/alt(1)));
    geo={W,H,g,passo,n,cima,carta:{x:(W-cw)/2,y:alto+Math.max(0,(cima-alto-78-alt(cw))*.45),w:cw},posti:[]};
    for(let i=0;i<n;i++)geo.posti.push({x:lim(g+passo*(i+.5)-w/2,0,W-w-(folla?3:0)),y:H-alt(w)-(i%2?su:0),w,z:i%2?4:6});
    geo.vuoti=geo.posti;
    // fine serata: i quadri Disco si prendono tutta la parete
    geo.coro=S.fine==='vinta'&&room===4;
    if((S.fine==='vinta'||S.fine==='finita')&&S.pista.length){
      const q=S.pista.length,x0=geo.coro?14:g+4,y0=alto+58,L=W-x0-(geo.coro?14:18),A=H-y0-(geo.coro?Math.min(150,H*.26):8);let m={w:0};
      for(let c=1;c<=q;c++){const r=Math.ceil(q/c),v=Math.min((L-(c-1)*8)/c,(A-(r-1)*8)/r/alt(1),W*.5);if(v>m.w)m={w:v,c,r}}
      const h=alt(m.w),tot=m.r*h+(m.r-1)*8;
      geo.posti=S.pista.map((_,i)=>{const r=i/m.c|0,in_=Math.min(m.c,q-r*m.c),j=i%m.c;return{x:x0+(L-in_*m.w-(in_-1)*8)/2+j*(m.w+8),y:y0+(A-tot)/2+r*(h+8),w:m.w,z:6}});
    }
    muro();
  }
  /* ---- le fasce ---- */
  let fasce=[],fregio=null;
  function muro(){
    const{W,H,g,passo,n,cima}=geo,f=[W,H,n,room].join();
    if(f!==firma){
      firma=f;MU.setAttribute('viewBox','0 0 '+W+' '+H);MU.innerHTML='';fasce=[];
      const C=Math.min(60+W-g,cima+20),NS='http://www.w3.org/2000/svg';
      for(let i=0;i<n;i++){
        const F=FORME[room](i,{W,H,g,passo,n,C,c:{x:W/2,y:geo.carta.y+alt(geo.carta.w)/2}});
        fasce.push(['spenta','accesa'].map(k=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',F.d);p.setAttribute('class',k+(F.riempi?' piena':''));if(F.riempi)p.style.transformOrigin='0 '+H+'px';else p.setAttribute('stroke-width',F.s);if(k==='accesa')p.setAttribute('pathLength',1);MU.appendChild(p);return p}));
      }
      // il fregio: dove le fasce salgono fino in cima, una striscia di muro libera per i numeri
      if(room){fregio=document.createElementNS(NS,'rect');fregio.setAttribute('width',W);fregio.setAttribute('height',H>520?68:58);MU.appendChild(fregio)}else fregio=null;
    }
  }
  // il muro e l'inchiostro mescolati: il colore dei posti vuoti
  const tra=(a,b,k)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
  function colora(){
    {const m=MURI[room][1];sc.style.setProperty('--posto',grigio(tra(m,NOTTE,.2)));sc.style.setProperty('--tocca',grigio(tra(MURI[room][0],'#fff0d2',.55)));sc.style.setProperty('--dietro',grigio(tra(m,NOTTE,.34)))}
    const t=tinte(),M=MURI[room],notte=S.fine==='vinta';
    sc.style.backgroundColor=notte?NOTTE:grigio(M[0]);document.body.classList.toggle('notte',notte);if(fregio)fregio.style.fill=notte?NOTTE:grigio(M[0]);
    fasce.forEach(([a,b],i)=>{a.style.color=notte?'#43203e':grigio(M[1]);const si=i<t.length&&S.fine!=='chiusa';if(si)b.style.color=grigio(t[i]);
      // la fascia si dipinge quando il quadro arriva al suo posto
      b.style.transitionDelay=si&&!b.classList.contains('su')?'.85s':'0s';b.classList.toggle('su',si)});
  }

  /* ---- i quadri in pista ---- */
  let viste=new Map(),uscenti=[],vuoti=[],reaz=null,balloFino=0;
  const ora=()=>performance.now();
  function crea(c,da){
    const e=document.createElement('button'),k=document.createElement('canvas');k.width=300;k.height=400;e.append(k);
    e.setAttribute('aria-label',Q[c.k].n);e.className='posto l'+Album.livello(c.k);e.onclick=()=>scheda(c.k);
    const x=k.getContext('2d');x.imageSmoothingEnabled=false;x.scale(2,2);
    return{c,e,x,p:0,meta:0,vel:1,copione:[],r:da||geo.carta,l:new Float32Array(300),stato:'',seme:Math.random()*999|0,davanti:false};
  }
  const recita=(v,passi)=>{v.vel=1;v.copione=passi};
  const alPosto=v=>()=>geo.posti[S.pista.indexOf(v.c)]||v.r;
  function mostra(balla,da){
    disponi();const t=ora();S.coda.forEach((c,i)=>prenota(c.k,S.coda.length-1-i));
    for(const[c,v]of viste)if(!S.pista.includes(c)){viste.delete(c);uscenti.push(v);v.e.disabled=true;recita(v,[{d:200,poi:()=>{v.e.remove();uscenti=uscenti.filter(u=>u!==v)}}])}
    for(const c of S.pista)if(!viste.has(c)){
      const v=crea(c,da);viste.set(c,v);P.appendChild(v.e);for(const u of viste.values())if(u!==v)u.vel=3;
      // torna al centro, diventa Disco in grande, si fa guardare e poi va al suo posto
      v.davanti=true;v.meta=1;recita(v,[{d:130,r:()=>geo.carta},{d:420,a:1},{d:430},{d:260,r:alPosto(v)}]);
      balloFino=t+2300;
    }
    if(!balla)[...viste.values()].forEach((v,i)=>{if(v.meta){v.meta=0;recita(v,[{d:240+i*60},{d:420,a:0}])}});
    while(vuoti.length<geo.n){const d=document.createElement('div');d.className='vuoto';P.appendChild(d);vuoti.push(d)}
    while(vuoti.length>geo.n)vuoti.pop().remove();
    vuoti.forEach((d,i)=>{const p=geo.vuoti[i];d.style.cssText='width:'+p.w+'px;height:'+alt(p.w)+'px;transform:translate('+p.x+'px,'+p.y+'px);z-index:'+(p.z-1);d.classList.toggle('dietro',p.z<6)});
    colora();
  }
  function azzera(){viste.clear();uscenti=[];vuoti=[];P.innerHTML='';reaz=null;balloFino=0;firma='';spento=pende=0;sc.dataset.noia=0}
  function reagisci(tipo){reaz={tipo,da:ora()}}

  // le tessere: il quadro gira a pezzetti, come una palla a specchi, dall'alto in basso
  const TURNO=Array.from({length:300},(_,i)=>{const x=i%15,y=i/15|0;return(y/19*.62+Math.abs(x-7)/7*.14+((i*7919)%101)/101*.24)*.62}),DURA=.38;
  function dipingi(v,t,balla){
    const[o,d]=arte(v.c.k),x=v.x,p=v.p;
    if(p<=0||!pronta(d)){if(v.stato!=='o'&&pronta(o)){x.drawImage(o,0,0,150,200);v.stato='o'}return}
    // i riflessi girano solo quando si balla
    if(p>=1){const q=calmo.matches||!balla?0:t/90|0;if(v.stato!==q){const e=arte(v.c.k)[2];x.drawImage(q&&e&&pronta(e)&&Math.floor(battiti)%2?e:d,0,0,150,200);v.stato=q}return}
    if(!pronta(o)){x.drawImage(d,0,0,150,200);v.stato='d';return}
    if(calmo.matches){x.drawImage(o,0,0,150,200);x.globalAlpha=p;x.drawImage(d,0,0,150,200);x.globalAlpha=1;v.stato='t';return}
    if(v.stato!=='t'){v.l.fill(-1);v.stato='t'}
    for(let i=0;i<300;i++){
      const l=lim((p-TURNO[i])/DURA,0,1);if(l===v.l[i])continue;v.l[i]=l;
      const X=i%15*10,Y=(i/15|0)*10,w=Math.round(Math.abs(1-2*l)*10);
      if(w<10){x.fillStyle=COLORI[(i*31+v.seme)%4];x.fillRect(X,Y,10,10)}
      if(w)x.drawImage(l<.5?o:d,X*2,Y*2,20,20,X+(10-w>>1),Y,w,10);
    }
  }
  const molla=u=>1+2*(u-1)**3+(u-1)**2,mix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,w:a.w+(b.w-a.w)*k});
  function avanza(v,dt){
    let r=dt*v.vel;
    while(v.copione.length){
      const s=v.copione[0];
      if(s.q==null){s.q=0;s.da=v.r;s.p0=v.p;s.att=0}
      // se l'immagine non e' ancora arrivata si aspetta, ma non piu' di un secondo e mezzo
      if(s.a===1&&!pronta(arte(v.c.k)[1])&&(s.att+=dt)<1500)return;
      const uso=Math.min(r,Math.max(0,s.d-s.q));s.q+=uso;r-=uso;const u=s.d>0?Math.min(1,s.q/s.d):1;
      if(s.r)v.r=mix(s.da,s.r(),calmo.matches?1:molla(u));
      if(s.a!=null)v.p=s.p0+(s.a-s.p0)*u;
      if(s.q<s.d)return;
      v.copione.shift();if(s.poi)s.poi();if(!v.copione.length){v.vel=1;v.davanti=false}
    }
    const a=alPosto(v)(),k=calmo.matches?1:1-Math.exp(-dt/90);
    v.r=Math.abs(a.x-v.r.x)+Math.abs(a.y-v.r.y)+Math.abs(a.w-v.r.w)<1?{x:a.x,y:a.y,w:a.w}:mix(v.r,a,k);
  }

  /* ---- il guardasala ---- */
  let figure=[];
  function guardie(t,b){
    const v=S.fine==='vinta',chi=geo.coro?[0,1,4,2,3]:[room],n=Math.floor(b),f=b-n;
    while(figure.length<chi.length){const d=document.createElement('div');GU.appendChild(d);figure.push(d)}
    while(figure.length>chi.length)figure.pop().remove();
    const da=reaz?t-reaz.da:1e9,w=geo.coro?Math.min(geo.W/5,geo.H*.19):geo.g+8,h=w*72/56,stufo=da<2600&&!S.fine;
    chi.forEach((r,i)=>{
      const p=POSE,col=v?p.ballo[(n+i)&1]:S.fine==='chiusa'?p.chiude:stufo?p.noia[n&1]:rischio().puo?p.avviso:p.fermo;
      const X=geo.coro?(i+.5)*geo.W/5-w/2:-3;let Y=geo.H-h;
      if(!calmo.matches){if(v)Y-=Math.round(Math.sin(f*Math.PI)*h*.05)}
      figure[i].style.cssText='width:'+w+'px;height:'+h+'px;background-image:var(--g'+(r+1)+');background-size:700% 100%;background-position:'+col*p.passo+'% 0;transform:translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px)';
    });
  }

  /* ---- un fotogramma ---- */
  let raf=0,prima=0;
  function muovi(){if(!raf)raf=requestAnimationFrame(fotogramma)}
  function fotogramma(){
    raf=0;const t=ora(),dt=Math.min(60,t-prima);prima=t;
    if(!$('velo').hidden)return;
    if(!geo.posti.length)disponi();
    const muroSpento=grigio(MURI[room][1]);pende+=(spento-pende)*(calmo.matches?1:1-Math.exp(-dt/220));
    const b=battiti,n=Math.floor(b),f=b-n,vinta=S.fine==='vinta',balla=!calmo.matches&&(vinta||t<balloFino);
    [...viste.values(),...uscenti].forEach(v=>{
      avanza(v,dt);dipingi(v,t,balla);
      const i=S.pista.indexOf(v.c),r=v.r,corsa=v.copione.length>0;// chi si annoia balla svogliato e resta appeso storto
      const brio=[1,.4,.2,0][spento];let dy=0,giro=v.davanti?0:(v.seme&1?1:-1)*(3+v.seme%3)*Math.min(2.4,pende);
      if(balla&&v.p>=1){const s=Math.sin(f*Math.PI);dy=-s*r.w*.09*brio;giro+=((n+i)&1?1:-1)*s*4*brio}
      v.e.style.cssText='width:'+r.w.toFixed(1)+'px;height:'+alt(r.w).toFixed(1)+'px;padding:'+Math.max(3,r.w*FILO).toFixed(1)+'px;transform:translate('+r.x.toFixed(1)+'px,'+(r.y+dy).toFixed(1)+'px) rotate('+giro.toFixed(2)+'deg);z-index:'+(v.davanti?30:corsa?16:(geo.posti[i]||{z:3}).z);
    });
    // a sala piena le fasce battono, a turno
      fasce.forEach(([a,c],i)=>{
      const tocca=!S.fine&&i===S.pista.length;
      if(!vinta)a.style.color=muroSpento;
      c.style.opacity=vinta&&!calmo.matches&&(n+i)%2?.6:1;
      if(vuoti[i]){vuoti[i].hidden=!!S.fine||i<S.pista.length&&![...viste.values()].some(v=>v.davanti&&S.pista.indexOf(v.c)===i);vuoti[i].classList.toggle('tocca',tocca)}
    });
    guardie(t,b);muovi();
  }
  new ResizeObserver(()=>{if(typeof S!=='undefined'&&S){mostra(S.fine!=='chiusa');muovi()}}).observe(sc);
  return{FORME,mostra,azzera,muovi,reagisci,noia,alt,MURI,get geo(){return geo},get viste(){return[...viste.values()].map(v=>({k:v.c.k,p:v.p,...v.r,fermo:!v.copione.length}))}};
})();
