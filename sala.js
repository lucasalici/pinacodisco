const $=id=>document.getElementById(id);
/* ---- la sala: stanza, luci, guardasala e quadri in pista ----
   Le regole stanno in logica.js, i testi e i tasti in ui.js. Qui c'e' solo quello che si vede nella sala.
   ui.js chiama Sala.mostra(balla,vesti,luci,da) a ogni render: la sala confronta la pista con i quadri che ha gia'
   e decide chi entra, chi si trasforma e chi se ne va. Chi entra parte da dove il giocatore ha lasciato la carta (da),
   diventa Disco li' davanti e poi va al suo posto. In basso resta libero lo spazio per la carta da trascinare (geo.carta).
   Ogni quadro ha un copione, cioe' una fila di passi (vai davanti, resta, muta, torna al posto). Se il
   giocatore apre di nuovo la porta, i copioni in corso accelerano: non si aspetta mai. */
const Sala=(()=>{
  const sc=$('scena'),P=$('pista'),GU=$('guardie'),g=$('cv').getContext('2d');
  const calmo=matchMedia('(prefers-reduced-motion:reduce)'),basso=matchMedia('(max-height:700px)');
  const pronta=i=>i.complete&&i.naturalWidth>0,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
  const img=s=>{const i=new Image();i.onload=()=>muovi();i.src=s;return i};
  const STANZE=[1,2,3,4,5].map(n=>({luci:['giorno','tramonto','festa'].map(k=>img('s'+n+'-'+k+'.png')),g:img('s'+n+'-guardia.png')}));
  // originale e Disco di ogni quadro, caricati subito: nessuno deve entrare in pista vuoto
  const ARTI={};for(const k of[...new Set([...INIZIO,...Object.keys(Q)])])ARTI[k]=[img('o-'+k+'.png'),img('d-'+k+'.png')];
  // pose del guardasala per chi entra (colonne del foglio): si scosta, oppure richiama chi fa baccano
  const REAZIONI=[{entra:[3],baccano:[2]},{entra:[4],baccano:[1,0]},{entra:[6],baccano:[1,2]},{entra:[10],baccano:[6,7]},{entra:[10],baccano:[6,7]}];
  const COLORI=['#f59cc0','#6fd3c8','#ffd23f','#ffffff'],BATTITI=[104,112,118,124,132];

  /* ---- dove stanno i quadri ---- */
  // di solito i primi due stanno in fondo, ai lati del guardasala; se la sala e' bassa conviene meno file e piu' larghe
  const RIGHE={3:[[2,1]],4:[[2,2]],5:[[2,3]],6:[[2,4],[3,3]],7:[[3,4],[2,2,3]],8:[[2,3,3],[4,4]],9:[[2,3,4],[4,5]],10:[[2,4,4],[5,5]]};
  const BORDO=3,FRA=12,LATO=9;
  let geo={W:1,H:1,posti:[],s:1};
  const alt=w=>(w-2*BORDO)*4/3+2*BORDO+geo.ET,scala=(R,i)=>1-.09*(R.length-1-i);
  function disponi(){
    const W=sc.clientWidth,H=sc.clientHeight,n=Math.max(S.posti,S.pista.length),coro=S.fine==='vinta'&&room===4;
    const s=Math.max(W/256,H/260),sotto=14,fumetto=coro?(basso.matches?66:84):basso.matches?50:62;
    geo={W,H,s,ox:(W-256*s)/2,oy:(H-260*s)*.78,ET:basso.matches?18:22,posti:[],coro};
    // la carta da trascinare sta davanti, in basso; finche' la serata e' aperta la pista le lascia il posto
    const cw=Math.round(Math.min(W*.42,(H*.44-geo.ET-6)*.75+6)),ch=alt(cw);geo.carta={x:(W-cw)/2,y:H-10-ch,w:cw};
    const riserva=S.fine?0:ch+10;
    const largo=R=>{
      const alto=coro?H*.42:R.length>2&&basso.matches?66:fumetto;
      let w=(H-sotto-riserva-alto-R.length*(geo.ET-2)-FRA*(R.length-1))/(4/3*R.reduce((a,_,i)=>a+scala(R,i),0));
      R.forEach((c,i)=>{const via=!coro&&i===0&&c===2?76:0;w=Math.min(w,(W-2*LATO-(c-1)*8-via)/(c*scala(R,i)))});
      return Math.min(w,128)};
    const scelte=coro?[n<=5?[n]:[n>>1,n-(n>>1)]]:RIGHE[n]||[[2,n-2]],R=scelte.reduce((a,b)=>largo(b)>largo(a)*1.04?b:a),w=largo(R);
    let y=H-sotto-riserva;const righe=[];
    for(let i=R.length-1;i>=0;i--){const q=Math.floor(w*scala(R,i));y-=alt(q);righe[i]={y,w:q,c:R[i]};y-=FRA}
    // se avanza spazio la prima fila sale, senza lasciare il pavimento: cosi' il guardasala si vede anche con un quadro davanti
    const fondo=righe[0],aiLati=!coro&&fondo.c===2;
    if(aiLati)fondo.y-=Math.max(0,Math.min(fondo.y-fumetto,fondo.y+alt(fondo.w)-(geo.oy+148*s)));
    const piedi=coro?fondo.y+8:fondo.y+alt(fondo.w)*(aiLati?1:.5)-2,hG=lim(piedi-fumetto+(coro?0:6),50,96*s);
    righe.forEach((r,i)=>{
      const vuoto=aiLati&&i===0?Math.min(W-2*LATO-2*r.w,Math.max(76,hG*.72)):8,tot=r.c*r.w+(r.c-1)*vuoto;
      if(!i)geo.varco=aiLati?vuoto:W;
      for(let j=0;j<r.c;j++)geo.posti.push({x:(W-tot)/2+j*(r.w+vuoto),y:r.y,w:r.w,z:5+i})});
    geo.guardia={x:W/2,y:piedi,h:hG};
  }
  const porta=()=>({x:geo.ox+128*geo.s-17,y:geo.oy+100*geo.s,w:34});
  // primo piano: ogni quadro e' largo piu' di un terzo dello schermo
  function davanti(j,n){
    const{W,H}=geo,riga=(i,c,w,y)=>{const m=7,passo=c>1?(W-2*m-w)/(c-1):0;return{x:c>1?m+i*passo:(W-w)/2,y,w}};
    if(n===1){const w=W*.47;return riga(0,1,w,H-16-alt(w))}
    if(n===2){const w=W*.43;return riga(j,2,w,H-20-alt(w))}
    if(n===3){const w=W*(j===1?.39:.355);return riga(j,3,w,H-(j===1?12:34)-alt(w))}
    const w=W*.355,su=Math.ceil(n/2),h=alt(w),y1=H-10-h,y0=Math.max(basso.matches?46:60,y1-h-4);
    return j<su?riga(j,su,su<3?W*.36:w,y0):riga(j-su,n-su,w,y1);
  }

  /* ---- i quadri ---- */
  let viste=new Map(),uscenti=[],piastre=[],acceso=false,lume=0,festaDa=0,buio=null,palla=0,lampo=null,bagliore=0,reaz=null,attesa=false,ombra=0,allarme=false;
  const ora=()=>performance.now();
  function crea(c,da){
    const e=document.createElement('button'),k=document.createElement('canvas'),t=document.createElement('div');
    k.width=150;k.height=200;t.className='et';e.append(k,t);
    const x=k.getContext('2d');x.imageSmoothingEnabled=false;
    return{c,e,t,x,p:0,meta:0,vel:1,copione:[],r:da||porta(),l:new Float32Array(300),stato:'',vista:false,seme:Math.random()*999|0,davanti:false};
  }
  const recita=(v,passi)=>{v.vel=1;v.copione=passi};
  const alPosto=v=>()=>geo.posti[S.pista.indexOf(v.c)]||v.r;
  function mostra(balla,vesti,luci=balla,da){
    disponi();allarme=rischio().puo;
    const t=ora(),nuove=[];
    for(const c of S.pista)if(!viste.has(c)){const v=crea(c,da);viste.set(c,v);nuove.push(v)}
    for(const[c,v]of viste)if(!S.pista.includes(c)){viste.delete(c);uscenti.push(v);v.e.disabled=true;recita(v,[{d:300,r:porta,poi:()=>{v.e.remove();uscenti=uscenti.filter(u=>u!==v)}}])}
    const lista=S.pista.map(c=>viste.get(c)),parte=luci&&!acceso;
    // chi deve ancora diventare Disco: con la musica appena partita tutta la pista, dopo solo chi entra
    let gruppo=balla?lista.filter(v=>!v.meta):nuove.slice();
    const mossi=new Set(gruppo);
    gruppo.forEach((v,j)=>{
      v.davanti=true;
      // chi ha voglia di ballare torna al centro, diventa Disco sotto gli occhi di tutti e va al suo posto
      if(balla){v.meta=1;recita(v,[{d:150,r:()=>geo.carta},{d:460,a:1},{d:240},{d:220,r:alPosto(v)}])}
      else recita(v,[{d:70+j*170},{d:320,r:()=>geo.carta},{d:S.fine==='chiusa'?900:480},{d:220,r:alPosto(v)}]);
    });
    if(!balla)lista.forEach((v,i)=>{if(v.meta){v.meta=0;mossi.add(v);recita(v,[{d:240+i*50},{d:420,a:0},{d:200,r:alPosto(v)}])}});
    if(mossi.size)for(const v of lista)if(!mossi.has(v)&&v.copione.length)v.vel=3;
    if(parte){festaDa=t+420;if(!calmo.matches)buio={da:t+40,su:t+420}}
    if(!luci)buio=null;
    acceso=luci;
    if(nuove.length){
      const u=nuove.map(v=>Q[v.c.k]),tipo=u.some(q=>q.g)?'baccano':'entra';
      reaz={tipo,da:t};bagliore=1;
      if(!lampo||t-lampo.da>450)lampo={da:t+120,col:u.some(q=>q.stella)?'#ffd23f':tipo==='baccano'?'#ff5a4a':u.some(q=>q.calma)?'#6fd3c8':disco(nuove[0].c)?'#f59cc0':'#ffe9b0'};
    }
    lista.forEach((v,i)=>{v.e.className='posto pieno';vesti(v.e,v.t,v.c,i);if(P.children[i]!==v.e)P.insertBefore(v.e,P.children[i]||null)});
    // le piastre della pista: segnano i posti e si accendono con la musica
    while(piastre.length<geo.posti.length){const d=document.createElement('div');d.className='piastra';P.appendChild(d);piastre.push(d)}
    while(piastre.length>geo.posti.length)piastre.pop().remove();
    posaPiastre();muovi();
  }
  const incassa=()=>typeof incasso!=='undefined'&&incasso;
  function posaPiastre(){piastre.forEach((d,i)=>{const p=geo.posti[i],h=Math.round(p.w*.26);d.className='piastra'+(i<S.pista.length?' presa':'');d.style.cssText='width:'+(p.w+12)+'px;height:'+h+'px;transform:translate('+(p.x-6)+'px,'+(p.y+alt(p.w)-h+8)+'px);z-index:'+(p.z-1)})}
  function azzera(){viste.clear();uscenti=[];piastre=[];P.innerHTML='';acceso=false;lume=0;palla=0;festaDa=0;buio=lampo=reaz=null;bagliore=ombra=0;attesa=false}
  // prima di un ingresso rischioso: la sala si abbassa, la porta trema di luce e il guardasala sta in guardia
  function suspense(si){attesa=si;muovi()}
  // il guardasala salta su quando un quadro fa baccano senza entrare in pista
  function reagisci(tipo){const t=ora();reaz={tipo,da:t};lampo={da:t,col:tipo==='baccano'?'#ff5a4a':'#6fd3c8'};muovi()}

  // le tessere: il quadro gira a pezzetti, come una palla a specchi, dall'alto in basso
  const TURNO=Array.from({length:300},(_,i)=>{const x=i%15,y=i/15|0;return(y/19*.62+Math.abs(x-7)/7*.14+((i*7919)%101)/101*.24)*.62}),DURA=.38;
  function dipingi(v,t){
    const[o,d]=ARTI[v.c.k],x=v.x,p=v.p;
    if(p<=0||!pronta(d)){if(v.stato!=='o'&&pronta(o)){x.drawImage(o,0,0,150,200);v.stato='o'}return}
    if(p>=1){const q=calmo.matches?0:t/90|0;if(v.stato!==q){x.drawImage(d,0,0,150,200);riflessi(v,q);v.stato=q}return}
    if(calmo.matches){x.drawImage(o,0,0,150,200);x.globalAlpha=p;x.drawImage(d,0,0,150,200);x.globalAlpha=1;v.stato='t';return}
    if(v.stato!=='t'){v.l.fill(-1);v.stato='t'}
    for(let i=0;i<300;i++){
      const l=lim((p-TURNO[i])/DURA,0,1);if(l===v.l[i])continue;v.l[i]=l;
      const X=i%15*10,Y=(i/15|0)*10,w=Math.round(Math.abs(1-2*l)*10);
      if(w<10){x.fillStyle=COLORI[(i*31+v.seme)%4];x.fillRect(X,Y,10,10)}
      if(w)x.drawImage(l<.5?o:d,X,Y,10,10,X+(10-w>>1),Y,w,10);
    }
  }
  // luci della sala sui quadri Disco; piu' forti sui tre che in piccolo somigliano all'originale
  const SCURI={meninas:1,ermellino:1,viandante:1};
  function riflessi(v,q){
    const x=v.x,forte=SCURI[v.c.k],a=Math.sin(q/14+v.seme)*22;
    x.globalCompositeOperation='screen';
    [[0,'#ff4fa3'],[150,'#23d5e8']].forEach(([X,c],i)=>{const s=i?-1:1;x.globalAlpha=forte?.27:.1;x.fillStyle=c;x.beginPath();x.moveTo(X,0);x.lineTo(X+s*26,0);x.lineTo(X+s*(128+a),200);x.lineTo(X+s*(56+a),200);x.fill()});
    if(!calmo.matches)for(let j=0;j<8;j++){const X=(j*47+v.seme*13+q*(1+j%2)*2)%180-15,Y=(j*83+v.seme*7+q*(j%3+1))%230-15;x.globalAlpha=.55;x.fillStyle=COLORI[j%4];x.fillRect(X-X%5,Y-Y%5,j%3?5:10,j%3?5:10)}
    x.globalAlpha=1;x.globalCompositeOperation='source-over';
  }
  const molla=u=>1+2*(u-1)**3+(u-1)**2,mix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,w:a.w+(b.w-a.w)*k});
  function avanza(v,dt){
    let r=dt*v.vel;
    while(v.copione.length){
      const s=v.copione[0];
      if(s.q==null){s.q=0;s.da=v.r;s.p0=v.p;s.att=0}
      // se l'immagine non e' ancora arrivata si aspetta, ma non piu' di un secondo e mezzo
      const serve=s.a===1?ARTI[v.c.k][1]:s.r&&!v.stato?ARTI[v.c.k][0]:null;
      if(serve&&!pronta(serve)&&(s.att+=dt)<1500)return;
      if(s.r)v.vista=true;
      const uso=Math.min(r,Math.max(0,s.d-s.q));s.q+=uso;r-=uso;const u=s.d>0?Math.min(1,s.q/s.d):1;
      if(s.r)v.r=mix(s.da,s.r(),calmo.matches?1:molla(u));
      if(s.a!=null)v.p=s.p0+(s.a-s.p0)*u;
      if(s.q<s.d)return;
      v.copione.shift();if(s.poi)s.poi();if(!v.copione.length){v.vel=1;v.davanti=false}
    }
    const a=alPosto(v)();if(!a)return;const k=calmo.matches?1:1-Math.exp(-dt/60);
    v.r=Math.abs(a.x-v.r.x)+Math.abs(a.y-v.r.y)+Math.abs(a.w-v.r.w)<1?{x:a.x,y:a.y,w:a.w}:mix(v.r,a,k);
  }

  /* ---- tempo della musica ---- */
  let fase=0,conta=0;
  function tempo(t){const b=Musica.battito(),f=b==null?t/(60000/BATTITI[room])%1:b;if(f<fase-.5)conta++;fase=f}

  /* ---- la stanza, sulla tela piccola ---- */
  const PALLE=Array.from({length:6},(_,f)=>{const c=document.createElement('canvas');c.width=c.height=23;const x=c.getContext('2d');for(let j=-11;j<=11;j++)for(let i=-11;i<=11;i++){if(i*i+j*j>126)continue;const a=Math.asin(lim(i/Math.sqrt(127-j*j),-1,1)),u=Math.floor(a*4+f/2),r=Math.floor((j+11)/4),h=(u*7+r*13+90)%9;x.fillStyle=h===0?'#fff':h===1?'#f59cc0':h===2?'#6fd3c8':h===3?'#ffd23f':i+j<-4?'#c6d2e0':i+j<7?'#8492a8':'#4c566e';x.fillRect(i+11,j+11,1,1)}return c});
  function stanza(t){
    const A=STANZE[room],q=t/110|0;g.imageSmoothingEnabled=false;
    [1,Math.min(1,lume),Math.max(0,lume-1)].forEach((a,i)=>{if(a&&pronta(A.luci[i])){g.globalAlpha=a;g.drawImage(A.luci[i],0,0)}});
    g.globalAlpha=1;
    if(bagliore>0){const r=g.createRadialGradient(128,120,4,128,120,62);r.addColorStop(0,'rgba(255,240,190,'+.95*bagliore+')');r.addColorStop(.4,'rgba(255,214,120,'+.5*bagliore+')');r.addColorStop(1,'rgba(255,200,90,0)');g.globalCompositeOperation='lighter';g.fillStyle=r;g.fillRect(60,50,136,140);g.globalAlpha=.22*bagliore;g.fillStyle='#ffe9a0';g.beginPath();g.moveTo(114,140);g.lineTo(142,140);g.lineTo(188,260);g.lineTo(68,260);g.fill();g.globalCompositeOperation='source-over';g.globalAlpha=1}
    const b=nero(t);if(b){g.fillStyle='rgba(6,4,22,'+b+')';g.fillRect(0,0,256,260)}
    if(palla>0){
      const y=-16+palla*(geo.coro?60:74),cx=geo.coro?[58,198]:[92,164];
      g.globalCompositeOperation='lighter';
      // un fascio di luce in piu' per ogni quadro in pista
      const n=calmo.matches?2:lim(S.pista.length-1,2,8);
      for(let i=0;i<n;i++){const X=cx[i%2],a=Math.sin(t/1500*(1+i%3*.23)+i*1.7)*70,dx=(i%2?1:-1)*(i*19%90-20)+a*(calmo.matches?0:1);g.globalAlpha=palla*(.13+.05*(1-fase));g.fillStyle=COLORI[i%3];g.beginPath();g.moveTo(X-2,y);g.lineTo(X+2,y);g.lineTo(X+dx+24,262);g.lineTo(X+dx-24,262);g.fill()}
      for(let i=0;i<34;i++){const v=i%2?1:-1,X=((i*61+v*q*(1+i%3)*.6)%270+270)%270-7,Y=(i*97)%250;g.globalAlpha=palla*(.25+.2*((i+q>>2)%2));g.fillStyle=COLORI[i%4];g.fillRect(X|0,Y,i%3?2:4,i%3?2:3)}
      g.globalCompositeOperation='source-over';g.globalAlpha=1;
      cx.forEach((X,i)=>{g.fillStyle='#1a1030';g.fillRect(X,0,1,Math.max(0,y-10));g.drawImage(PALLE[calmo.matches?0:(q+i*3)%6],X-11,Math.round(y-11))});
    }
    const l=tinta(t);if(l){g.globalAlpha=l*.34;g.fillStyle=lampo.col;g.fillRect(0,0,256,260);g.globalAlpha=1}
  }
  const nero=t=>Math.max(ombra*.5,!buio||t<buio.da?0:t<buio.su?Math.min(.62,(t-buio.da)/260*.62):Math.max(0,.62*(1-(t-buio.su)/520)));
  const tinta=t=>!lampo||calmo.matches||t<lampo.da?0:Math.max(0,1-(t-lampo.da)/420);

  /* ---- il guardasala ---- */
  let tele=[];
  function guardie(t){
    const v=S.fine==='vinta',P0=SALE[room].pose,chi=geo.coro?[0,1,4,2,3]:[room],G=geo.guardia,due=t/160&1;
    while(tele.length<chi.length){const c=document.createElement('canvas');c.width=80;c.height=96;GU.appendChild(c);tele.push(c)}
    while(tele.length>chi.length)tele.pop().remove();
    const da=reaz?t-reaz.da:1e9,viva=da<950&&!S.fine;
    chi.forEach((r,i)=>{
      const F=STANZE[r].g,p=SALE[r].pose,x=tele[i].getContext('2d'),R=REAZIONI[r];
      const col=v?p.ballo[(conta+i)&1]:S.fine==='chiusa'?p.chiude:viva&&da<800?R[reaz.tipo][reaz.tipo==='baccano'?due%R.baccano.length:0]:attesa||allarme?p.avviso:S.pista.length?p.fermo:p.via;
      x.clearRect(0,0,80,96);x.imageSmoothingEnabled=false;
      [1,Math.min(1,lume),Math.max(0,lume-1)].forEach((a,j)=>{if(a&&pronta(F)){x.globalAlpha=a;x.drawImage(F,col*80,j*96,80,96,0,0,80,96)}});
      x.globalCompositeOperation='source-atop';const b=nero(t),l=tinta(t);
      if(b){x.globalAlpha=b*.8;x.fillStyle='#060416';x.fillRect(0,0,80,96)}if(l){x.globalAlpha=l*.2;x.fillStyle=lampo.col;x.fillRect(0,0,80,96)}
      x.globalAlpha=1;x.globalCompositeOperation='source-over';
      const h=G.h,w=h*80/96;let X=G.x+(chi.length>1?(i-2)*(geo.W-w)/4:0)-w/2,Y=G.y-h;
      if(!calmo.matches){
        // si scosta per far passare chi entra; se e' uno rumoroso, salta
        if(viva){const s=lim(da/130,0,1)*lim((950-da)/190,0,1);X-=s*(S.pista.length>1?Math.min(w*.42,Math.max(w*.1,geo.varco/2-w*.27)):w*.42);if(reaz.tipo==='baccano')Y-=Math.abs(Math.sin(Math.min(da,520)/520*Math.PI*2))*h*.07}
        // con la musica tiene il tempo anche lui, prima di cedere e ballare
        if(v)Y-=Math.round((1-Math.abs(fase*2-1))*h*.05);else if(acceso&&!viva)Y-=conta&1?0:Math.round((1-fase)*3);
      }
      tele[i].style.cssText='z-index:'+(r===room?2:1)+';width:'+w+'px;height:'+h+'px;transform:translate('+Math.round(X)+'px,'+Math.round(Y)+'px)';
    });
  }

  /* ---- un fotogramma ---- */
  let raf=0,prima=0,disegnato=0;
  function muovi(){if(!raf&&typeof S!=='undefined'&&S)raf=requestAnimationFrame(fotogramma)}
  function fotogramma(t){
    raf=0;t=ora();const dt=Math.min(60,t-prima);
    const attive=[...viste.values(),...uscenti].some(v=>v.copione.length);
    if(!attive&&dt<30){raf=requestAnimationFrame(fotogramma);return}   // a pista ferma bastano 30 fotogrammi
    prima=t;if(!geo.posti.length)disponi();
    if(!$('velo').hidden&&!incassa())return;                            // coperta da un'altra schermata: si ferma
    tempo(t);
    const accesa=acceso&&t>=festaDa,meta=S.fine==='chiusa'?0:accesa?2:[0,.55,1][Math.min(2,S.pista.length)];
    lume+=lim(meta-lume,-dt/420,dt/(accesa?560:420));
    const giu=acceso&&t>=festaDa-420?1:0;palla+=lim(giu-palla,-dt/300,dt/480);if(calmo.matches)palla=giu;
    ombra+=lim((attesa?1:0)-ombra,-dt/180,dt/260);
    bagliore=attesa?(calmo.matches?.4:Math.max(.18,ombra*(.42+.3*Math.sin(t/46)*Math.sin(t/131)))):Math.max(0,bagliore-dt/760);
    let fermi=true;
    const forza=S.fine==='vinta'?1.5:1;
    [...viste.values(),...uscenti].forEach(v=>{
      const x0=v.r.x,y0=v.r.y;avanza(v,dt);dipingi(v,t);
      const i=S.pista.indexOf(v.c),r=v.r,inCorsa=v.copione.length>0,posto=geo.posti[i];
      let dy=0,giro=0;
      if(v.p>=1&&!calmo.matches){const f=(fase+(i&1)*.5)%1,A=inCorsa&&v.davanti?9:4;dy=-Math.round(Math.sin(f*Math.PI)*A*forza);giro=((conta+i)&1?1:-1)*(inCorsa?1.6:1.1)*forza}
      v.e.style.cssText='width:'+r.w.toFixed(1)+'px;height:'+alt(r.w).toFixed(1)+'px;transform:translate('+r.x.toFixed(1)+'px,'+(r.y+dy).toFixed(1)+'px) rotate('+giro+'deg)'+(v.vista?'':';visibility:hidden')+';z-index:'+(inCorsa?(v.davanti?22+(r.w>geo.W*.38?1:0):16):posto?posto.z:3);
      v.e.classList.toggle('viaggio',inCorsa);
      if(inCorsa||x0!==v.r.x||y0!==v.r.y)fermi=false;
    });
    P.classList.toggle('accesa',accesa);P.classList.toggle('levare',!!(conta&1));
    stanza(t);guardie(t);
    if(!fermi||acceso||S.fine==='vinta'||Math.abs(meta-lume)>.001||palla>0||bagliore>0||attesa||ombra>0||tinta(t)||(reaz&&t-reaz.da<1000))raf=requestAnimationFrame(fotogramma);
  }
  new ResizeObserver(()=>{if(typeof S!=='undefined'&&S){disponi();if(piastre.length===geo.posti.length)posaPiastre();muovi()}}).observe(sc);
  // a chi manca ancora la versione Disco (per l'ultimo ballo)
  const daAccendere=()=>S.pista.some(c=>{const v=viste.get(c);return!v||v.p<1});
  return{mostra,azzera,muovi,suspense,reagisci,alt:w=>alt(w),daAccendere,get viste(){return[...viste.values()].map(v=>({k:v.c.k,p:v.p,w:v.r.w-2*BORDO,x:v.r.x,y:v.r.y,davanti:v.davanti,fermo:!v.copione.length}))},get geo(){return geo},get luce(){return{lume,palla}}};
})();
