/* ---- record ---- */
const leggi=()=>{try{return+localStorage.getItem('pinacodisco-record')||0}catch(e){return 0}};
const scrivi=n=>{try{localStorage.setItem('pinacodisco-record',n)}catch(e){}};
let record=leggi(),prima=0,occupato=false,blocco=0,ultimo=null,giocate=0,preso='';
// le prime due carte insegnano la mossa: si accetta solo quella giusta
const imparato=()=>{try{return localStorage.getItem('pinacodisco-ritmo')==='1'}catch(e){return false}};
let lezioni=3; // tre carte a ogni apertura: chi prende in mano il telefono di un altro impara comunque
const ritratto=(i,posa=0,c='')=>'<div class="ritratto '+c+'" data-g="'+i+'" style="background-image:var(--g'+(i+1)+');background-position:'+posa*POSE.passo+'% 0"></div>';
// la parete a fasce delle schermate piene: colori dall'esterno verso l'interno
// la forma e' quella della sala (FORME in sala.js); senza sala, gli archi
const parete=(col,alto=372,forma=0)=>{const n=col.length,p=318/n;return'<svg class="parete" aria-hidden="true" viewBox="0 0 390 700" preserveAspectRatio="xMidYMax slice">'+col.map((c,i)=>{const F=Sala.FORME[forma](i,{W:390,H:700,g:72,passo:p,n,C:alto,c:{x:195,y:300}});return'<path '+(F.riempi?'fill="'+c+'"':'fill="none" stroke="'+c+'" stroke-width="'+F.s+'"')+' d="'+F.d+(forma?'':'H900')+'"/>'}).join('')+'</svg>'};
const FESTA=['#d62a43','#ffb21c','#16877c','#ff7aa8','#2f5fb8'];

/* ---- tavolo ---- */
const nomeG=()=>SALE[room].nome;
// la riga sotto la sala: com'e' andata l'ultima mossa, o quanti ne mancano
function frase(){
  const m=S.posti-S.pista.length,mancano=m===1?'Ne manca uno':'Ne mancano '+m;
  if(S.fine==='chiusa')return'Sala chiusa';
  if(S.fine==='vinta')return'Pista piena';
  if(S.fine==='finita')return mancano;
  if((ultimo==='tardi'||ultimo==='baccano')&&rischio().puo)return'Un’altra e si chiude';
  if(noia&&giuste&&giuste<RIACCENDE)return(giuste===RIACCENDE-1?'Un’altra':'Ancora '+(RIACCENDE-giuste))+' e torna il colore';
  if(!ultimo||ultimo==='balla')return mancano;
  if(ultimo==='tardi')return'Troppo lento!';
  if(ultimo==='baccano')return{fermo:'Stava fermo',tempo:'Era fuori tempo',nota:'Stonava!',occhi:'Sbirciava!',ombra:'Ombra ferma!',nome:'Nome falso!'}[preso];
  if(ultimo==='serio')return'Smascherato!';
  return'Peccato, ballava!';
}
// il cartellino sotto il quadro: il nome, oppure l'unica cosa da sapere adesso
let errore='',fretta=null;
// la noia in sala: sale a ogni errore, si spengono colori e strumenti. RIACCENDE risposte giuste di fila riportano tutto com'era.
// E' solo umore: punti, errori e fine della sala stanno in logica.js
const RIACCENDE=3;let noia=0,giuste=0,riacceso=false,ripasso=false,attesa=0;
function umore(n){noia=n;Sala.noia(n);Musica.spegni(n)}
function annoia(esito){
  clearTimeout(attesa);
  if(esito==='balla'||esito==='serio'){
    ripasso=false;giuste++;
    if(S.fine==='vinta')umore(0);
    else if(noia&&giuste>=RIACCENDE)attesa=setTimeout(()=>{umore(0);riacceso=true;Musica.fx('riaccende')},esito==='balla'?980:120);
  }else{giuste=0;ripasso=true;if(esito!=='perso')umore(S.baccani)}
}
// che cosa faceva davvero il quadro, detto dopo uno sbaglio
function motivo(c){
  const m=c.moto;
  if(ultimo==='tardi')return c.vuole?'Tempo scaduto: voleva ballare':'Tempo scaduto: era un guastafeste';
  if(c.vuole)return room?'Tutto in regola: voleva ballare':'Era a tempo: voleva ballare';
  return{fermo:'Stava fermo',tempo:m&&m.vel<1?'Era più lento delle luci':'Era più veloce delle luci',nota:'Stonava: note grigie e storte',occhi:'Sbirciava il guardasala',ombra:'La sua ombra non ballava',nome:'Cartellino falso! È '+Q[c.k].n}[c.trucco];
}
function targhetta(){
  let t='',detto=true;
  if(!arrivata)t='Arriva un quadro…';
  else if(lezioni===3)t='Atterra con le luci: va a destra';
  else if(lezioni===2)t='Sta fermo: guastafeste, a sinistra';
  else if(lezioni===1)t='Atterra a luci spente: finge! A sinistra';
  else if(room<4&&(!ultimo||ripasso||carta.prova))t=SALE[room].indizio;
  else if(room<4&&riacceso)t='La sala si riaccende!';
  else{t=carta.nome||Q[cartaK].n;detto=false} // dal Direttore il nome si vede sempre: li' conta
  riacceso=false;TARGA.className=detto?'detto':'';TARGA.firstChild.textContent=t;
}
// la festa di stasera si vede subito; a serata chiusa e' gia' dentro S.festa
const festaOra=()=>S.festa+(S.sale.length>room?0:resa().f);
let partenza=null;
function render(){
  const f=festaOra(),d=$('dice');
  // le cinque sale: accese quelle che ballano, bordata quella in cui sei
  $('cNotte').innerHTML=percorso();$('cNotte').setAttribute('aria-label','Sala '+(room+1)+' di '+SALE.length);
  const M=$('molti'),x=moltiplica(),prima_=M.textContent;M.hidden=x<2||!!S.fine;M.textContent='×'+x;if(!M.hidden&&prima_!==M.textContent){M.classList.remove('nuovo');void M.offsetWidth;M.classList.add('nuovo')}
  $('cFesta').textContent=f;$('cFesta').classList.toggle('lunga',f>999);$('cFesta').setAttribute('aria-label',f+' festa');
  $('cFesta').classList.remove('su');if(f>prima){void $('cFesta').offsetWidth;$('cFesta').classList.add('su')}prima=f;
  d.textContent=frase();d.className=S.fine==='vinta'||(!S.fine&&ultimo==='serio')?'bene':S.fine==='chiusa'||(!S.fine&&(ultimo==='baccano'||ultimo==='tardi'))?'male':'';
  $('guai').setAttribute('aria-label','Noia: '+guai()+' su '+BACCANI);$('guai').dataset.n=guai();$('guai').classList.toggle('allarme',rischio().puo);
  Sala.mostra(S.fine!=='chiusa',partenza);
  const T=$('titolo');T.hidden=!S.fine;
  if(S.fine){T.innerHTML=S.fine==='vinta'?'<span>La sala balla!</span>':S.fine==='chiusa'?'Che noia!<small>'+nomeG()+' spegne la musica</small>':'Quadri finiti';T.style.top=(S.fine==='chiusa'?Sala.geo.H*.3:Sala.geo.H>520?88:71)+'px'}
  const a=$('apri'),c=$('chiudi');
  $('stato').parentNode.classList.toggle('finito',!!S.fine);a.className=S.fine?'tasto':'vinile balla';
  if(S.fine){a.innerHTML='<span>Avanti</span>'+(S.fine==='chiusa'?'':'<em>+'+resa().f+' festa</em>');c.hidden=true}
  else{a.innerHTML='<span>Balla'+FRECCIA('m14 2 10 10-10 10M23 12H1')+'</span>';c.hidden=false;c.innerHTML='<span>Finge'+FRECCIA('M12 2 2 12l10 10M3 12h22')+'</span>'}
  // ogni quadro in pista accende almeno uno strumento; nelle sale lunghe gli strati si distribuiscono
  Musica.livello(S.fine==='chiusa'?0:S.fine==='vinta'?4:Math.min(3,Math.ceil(S.pista.length/S.posti*3.99)));Musica.drop(S.fine==='vinta');
}
const percorso=()=>SALE.map((_,i)=>'<i class="'+(S.sale.length>i?(S.pieni[i]?'si':'no'):i===room?'qui':'')+'" style="--k:'+FESTA[i]+'"></i>').join('');
// lo strumento al centro della plancia: la lancetta balla a tempo e a ogni errore si sposta verso la noia
const ZONE=['#ff7aa8','#ffb21c','#b98ac6','#8b7f8c'],arco=(a,b,r)=>{const p=g=>(60+r*Math.sin(g*Math.PI/180)).toFixed(1)+' '+(64-r*Math.cos(g*Math.PI/180)).toFixed(1);return'M'+p(a)+'A'+r+' '+r+' 0 0 1 '+p(b)};
$('guai').innerHTML='<svg viewBox="0 0 120 74" aria-hidden="true"><path class="quadrante" d="M4 71V62a56 56 0 0 1 112 0v9z"/>'+ZONE.map((c,i)=>'<path class="zona z'+i+'" d="'+arco(-72+i*36+1.5,-72+(i+1)*36-1.5,45)+'" stroke="'+c+'"/>').join('')+'<text x="88" y="66">Noia</text><g class="ago"><path d="M60 64V15"/></g><circle cx="60" cy="64" r="7"/></svg>';
const AGO=$('guai').querySelector('.ago');let ago=-54;
const FRECCIA=d=>'<svg aria-hidden="true" viewBox="0 0 26 24"><path d="'+d+'"/></svg>';

/* ---- la carta da trascinare ---- */
// la pista luminosa: sei lastre in prospettiva, larghe in basso
const LASTRE=Array.from({length:6},(_,i)=>{const a=i/6,b=(i+1)/6,s=x=>(16+228*x).toFixed(1),g=x=>(260*x).toFixed(1);return['M'+s(a)+' 2H'+s(b)+'L'+g(b)+' 28H'+g(a)+'Z']});
const APP=$('app');
const PED=document.createElement('div');PED.id='battito';PED.hidden=true;PED.innerHTML='<svg viewBox="0 0 260 30" preserveAspectRatio="none">'+['','su '].map(q=>LASTRE.map(([d],i)=>'<path class="'+q+'l'+(i&1)+'" d="'+d+'"/>').join('')).join('')+'</svg><b></b><b></b>';$('scena').appendChild(PED);
const FUMO=document.createElement('div');FUMO.id='sbuffo';FUMO.hidden=true;$('scena').appendChild(FUMO);
// una battuta alla volta, senza ripetersi finche' non sono finite
const sacchi=SBUFFI.map(()=>[]);
function sbuffa(){const s=sacchi[room];if(!s.length)s.push(...mischia(SBUFFI[room].slice()));FUMO.textContent=s.pop();FUMO.style.left=Sala.geo.g+8+'px';FUMO.hidden=false}
const TARGA=document.createElement('div');TARGA.id='targhetta';TARGA.hidden=true;TARGA.innerHTML='<span></span>';$('scena').appendChild(TARGA);
const C=document.createElement('div');C.id='carta';C.hidden=true;C.innerHTML='<div class="ombra" hidden></div><div class="corpo-carta"><svg class="occhi" viewBox="0 0 44 26" aria-hidden="true"><g><circle cx="12" cy="13" r="10"/><circle cx="31" cy="13" r="10"/><circle class="pu" cx="8" cy="16" r="4.5"/><circle class="pu" cx="27" cy="16" r="4.5"/></g></svg><img alt="" draggable="false"><b class="si">Balla!</b><b class="no">Guastafeste!</b></div>';$('scena').appendChild(C);
const OMBRA=C.firstChild,CORPO=C.lastChild,IMG=CORPO.querySelector('img'),OCCHI=CORPO.querySelector('.occhi');
const fermo=matchMedia('(prefers-reduced-motion:reduce)');
// oltre questa distanza la mossa vale: il timbro si riempie proprio li'
const SOGLIA=()=>Math.min(80,Sala.geo.W*.2),timbro=d=>d<=0?0:d<SOGLIA()?d/SOGLIA()*.55:1;
// la lezione e la carta di prova non hanno fretta
const calma=()=>lezioni||(carta&&carta.prova);
let arrivata=true; // l'immagine della carta c'e': prima il tempo non corre e non si decide
let ultimoPasso=0,cartaK=null,carta=null,trascina=null,nata=0;
// dx = di quanto e' spostata dal suo posto; anim = millisecondi per arrivarci (0 = subito)
function posa(dx,anim,giu){
  const g=Sala.geo.carta,m=fermo.matches?0:anim||0;
  C.style.transition=m?'transform '+m+'ms ease-out,opacity '+m+'ms':'none';
  C.style.width=g.w+'px';C.style.height=Sala.alt(g.w)+'px';
  C.style.transform='translate('+(g.x+dx)+'px,'+(g.y+Math.abs(dx)*.08+(giu||0))+'px) rotate('+Math.max(-18,Math.min(18,dx/14))+'deg)';
  $('apri').style.setProperty('--t',S.fine?0:timbro(dx));$('chiudi').style.setProperty('--t',timbro(-dx));
  C.querySelector('.si').style.opacity=timbro(dx);C.querySelector('.no').style.opacity=timbro(-dx);
}
/* il tempo, in battiti: segue la musica quando suona, altrimenti va da solo (si gioca anche a volume spento) */
const BPM=Musica.BPM;
let battiti=0,scorso=performance.now();
function conta(t){
  battiti+=Math.min(100,Math.max(0,t-scorso))*BPM[room]/60000;scorso=t;
  const f=Musica.on?Musica.battito():null;
  if(f!=null){let d=f-battiti%1;d-=Math.round(d);battiti+=d*.12}
  return battiti;
}
// quanto e' alzato il quadro (0-1) e da che parte pende
function passo(m,b){
  if(!m)return{su:0,lato:0};
  const x=b*m.vel+m.sfasa,n=Math.floor(x),va=m.ogni<=1||(n+m.seme)%m.ogni===0;
  return va?{su:Math.sin((x-n)*Math.PI)*m.amp,lato:n&1?1:-1}:{su:0,lato:0};
}
function danza(t){
  requestAnimationFrame(danza);
  const prima=battiti,b=conta(t);
  if(!fermo.matches){
    const n=Math.floor(b)&1;if(APP.dataset.b!=n)APP.dataset.b=n;
    const f=b-Math.floor(b),su=S.fine==='chiusa'?0:Math.pow(1-f,2);
    ago+=(-54+guai()*36+(su*[26,17,9,0][guai()]-6)-ago)*.35;
  }else ago=-54+guai()*36;
  AGO.setAttribute('transform','rotate('+ago.toFixed(1)+' 60 64)');
  $('titolo').style.visibility=C.hidden?'':'hidden';if(C.hidden){TARGA.hidden=PED.hidden=true;return}
  // la cornice si consuma: e' il tempo per decidere. Si ferma con l'aiuto o una schermata aperta, e nelle due carte di lezione
  if(calma()||!arrivata||!$('velo').hidden||!$('foglio').hidden)nata+=b-prima;
  const resta=Math.max(0,1-(b-nata)/SALE[room].tempo);
  if(!C.className.match(/male|bene|disco/)){const via=((calma()?0:1-resta)*100).toFixed(1)+'%';CORPO.style.background='conic-gradient(#fff0d2 0 '+via+','+(resta<.35&&!calma()?'#e0203c':'#2a0f26')+' '+via+' 100%)'}else CORPO.style.background='';
  if(!resta&&!occupato&&!S.fine){trascina=null;decidi(null,0)}
  const p=passo(carta&&carta.moto,b),g=Sala.geo.carta;
  CORPO.style.transform='translateY('+(-p.su*g.w*.126).toFixed(1)+'px) rotate('+(p.su*p.lato*7).toFixed(2)+'deg)';
TARGA.hidden=occupato&&!errore;TARGA.style.top=(g.y+Sala.alt(g.w)+34)+'px';
  // gli altri indizi: ombra, sbirciata, note
  const tr=carta&&carta.trucco;OMBRA.hidden=room<3;
  if(room>2){const o=tr==='ombra'?0:p.su;OMBRA.style.transform='translate('+g.w*.075+'px,'+(g.w*.05-o*g.w*.126).toFixed(1)+'px) rotate('+(o*p.lato*7).toFixed(2)+'deg)'}
  const giroOcchi=b%3;OCCHI.classList.toggle('su',tr==='occhi'&&giroOcchi>.9&&giroOcchi<2.1);
  if(carta&&carta.moto){
    const m=carta.moto,x=b*m.vel+m.sfasa,n=Math.floor(x);
    if(n!==ultimoPasso){if(room&&(!occupato||errore)&&(m.ogni<=1||(n-1+m.seme)%m.ogni===0)&&n===ultimoPasso+1)nota(tr!=='nota');ultimoPasso=n}
  }
  // la pedana: si accende a ogni colpo. Chi e' a tempo atterra proprio allora
  const colpo=Math.pow(1-(b-Math.floor(b)),2.5);PED.hidden=false;
  const lp=Math.min(Sala.geo.W-24,g.w*1.3);PED.style.cssText='width:'+lp+'px;transform:translate('+(Sala.geo.W-lp)/2+'px,'+(g.y+Sala.alt(g.w)-6)+'px);--c:'+colpo.toFixed(2);PED.dataset.p=Math.floor(b)&1;
}
requestAnimationFrame(danza);
// ogni atterraggio e' una nota: tonda e colorata se il quadro e' intonato, grigia, storta e in caduta se stona
const disegnoNota=bene=>{const d=bene?'<path d="M12 31V6l17-3v24"/><ellipse cx="8" cy="31" rx="6" ry="5"/><ellipse cx="25" cy="27" rx="6" ry="5"/>':'<path d="M13 32 10 19l8-3-6-12"/><ellipse cx="9" cy="33" rx="6.5" ry="5"/>';return'<g class="bordo">'+d+'</g>'+d};
let latoNota=0;
function nota(bene){
  if(!$('velo').hidden||!$('foglio').hidden)return;Musica.fx('canta',bene);
  const g=Sala.geo.carta,e=document.createElement('div');latoNota^=1;e.className='nota'+(bene?' n'+latoNota:' stona');e.innerHTML='<svg viewBox="0 0 34 40" aria-hidden="true">'+disegnoNota(bene)+'</svg>';$('scena').appendChild(e);
  const x=g.x+(latoNota?g.w*.93:g.w*.02)-23,y=g.y+g.w*.2,v=latoNota?1:-1;
  const passi=bene?[{transform:'translate('+x+'px,'+y+'px) scale(.3)',opacity:0},{transform:'translate('+(x+v*8)+'px,'+(y-16)+'px) rotate('+v*8+'deg)',opacity:1,offset:.25},{transform:'translate('+(x+v*15)+'px,'+(y-44)+'px) rotate('+v*-6+'deg)',opacity:1,offset:.75},{transform:'translate('+(x+v*18)+'px,'+(y-62)+'px) rotate('+v*-8+'deg)',opacity:0}]
    :[{transform:'translate('+x+'px,'+y+'px) scale(.3)',opacity:0},{transform:'translate('+(x+v*12)+'px,'+(y-6)+'px) rotate('+v*28+'deg) scale(1.15)',opacity:1,offset:.25},{transform:'translate('+(x+v*18)+'px,'+(y+44)+'px) rotate('+v*78+'deg)',opacity:1,offset:.75},{transform:'translate('+(x+v*20)+'px,'+(y+70)+'px) rotate('+v*95+'deg)',opacity:0}];
  e.animate(fermo.matches?[{transform:passi[1].transform,opacity:1},{transform:passi[1].transform,opacity:0}]:passi,{duration:bene?900:1000,easing:'ease-out'}).onfinish=()=>e.remove();
}
// se l'immagine non e' ancora arrivata, il posto alla porta lo prende un quadro gia' pronto: cambia chi si presenta, non quello che fa
const eccola=k=>Foto.pronta('o-'+k+'.webp');
function scambia(c){
  if(eccola(c.k))return true;
  const x=S.coda.find(x=>x!==c&&x.vuole===c.vuole&&eccola(x.k)&&Q[x.k].n!==c.nome&&Q[c.k].n!==x.nome);
  if(x)[c.k,x.k]=[x.k,c.k];return!!x;
}
function mostraCarta(){cartaK=carta.k;Foto.metti(IMG,'o-'+cartaK+'.webp');C.setAttribute('aria-label',carta.nome||Q[cartaK].n);C.classList.toggle('arriva',!arrivata);nata=battiti;targhetta()}
function nuovaCarta(){
  occupato=false;FUMO.hidden=true;
  if(S.fine||!S.coda.length){C.hidden=true;cartaK=carta=null;return}
  carta=S.coda[S.coda.length-1];C.className='';arrivata=scambia(carta);
  if(room===4&&(carta.prova||ripasso)){FUMO.textContent=SALE[4].indizio;FUMO.style.left=Sala.geo.g+8+'px';FUMO.hidden=false}
  mostraCarta();if(!arrivata){const mia=carta,c=()=>{if(carta===mia&&!arrivata&&scambia(mia)){arrivata=true;mostraCarta()}};S.coda.forEach(x=>Foto.quando('o-'+x.k+'.webp',c));setTimeout(()=>{if(carta===mia&&!arrivata)TARGA.firstChild.textContent='La rete è lenta, un attimo…'},6000)}
  ultimoPasso=carta.moto?Math.floor(battiti*carta.moto.vel+carta.moto.sfasa):0;
  C.hidden=false;C.style.opacity=0;posa(0,0,50);void C.offsetWidth;C.style.opacity=1;posa(0,170);
}
// i punti appena presi volano verso l'insegna
function vola(v,destra){
  if(!v||fermo.matches)return;const g=Sala.geo.carta,e=document.createElement('b');e.className='punti'+(destra?' balla':'');e.textContent='+'+v;$('scena').appendChild(e);
  const x=g.x+g.w/2,y=g.y+Sala.alt(g.w)*.45,t=(X,Y,k,o)=>({transform:'translate('+X+'px,'+Y+'px) translate(-50%,-50%) scale('+k+')',opacity:o});
  e.animate([t(x,y+30,.3,0),t(x,y,1.25,1),t(x,y-14,1,1),t(70,36,.45,.9)],{duration:950,easing:'cubic-bezier(.3,0,.3,1)',delay:destra?420:60,fill:'both'}).onfinish=()=>e.remove();
}
// una scritta grande che resta un attimo sopra tutto
function scritta(t,su){
  const e=document.createElement('b');e.className='punti scritta';e.textContent=t;$('scena').appendChild(e);const y=su?Sala.geo.H*.5:Sala.geo.carta.y+Sala.alt(Sala.geo.carta.w)*.86,T=k=>'translateY('+y+'px) rotate(-4deg) scale('+k+')';
  e.animate([{transform:T(.3),opacity:0},{transform:T(1.12),opacity:1,offset:.14},{transform:T(1),opacity:1,offset:.22},{transform:T(1),opacity:1,offset:.82},{transform:T(.9),opacity:0}],{duration:1500,fill:'both'}).onfinish=()=>e.remove();
}
// coriandoli tondi e a strisce, nei colori dell'opera
function coriandoli(n,col,x,y,forza,ritardo){
  if(fermo.matches)return;
  for(let i=0;i<n;i++){const e=document.createElement('i'),a=Math.random()*Math.PI*2,f=forza*(.45+Math.random()*.7),X=x+Math.cos(a)*f,Y=y+Math.sin(a)*f*.9-forza*.35;e.className='coriandolo'+(i%3?'':' tondo');e.style.background=col[i%col.length];$('scena').appendChild(e);
    e.animate([{transform:'translate('+x+'px,'+y+'px) scale(.2)',opacity:1},{transform:'translate('+X+'px,'+Y+'px) rotate('+(Math.random()*500-250)+'deg)',opacity:1,offset:.38,easing:'ease-in'},{transform:'translate('+(X+Math.random()*50-25)+'px,'+(Y+forza*1.25)+'px) rotate('+(Math.random()*1200-600)+'deg)',opacity:0}],{duration:1300+Math.random()*700,delay:ritardo||0,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}).onfinish=()=>e.remove()}
}
function decidi(destra,dx){
  if(fretta)return fretta();
  if(occupato||S.fine||!carta||!$('velo').hidden||!$('foglio').hidden)return;
  Musica.avvia();if(!arrivata)return posa(0,150);
  if(lezioni&&destra!==carta.vuole){posa(0,150);C.classList.remove('dondola');void C.offsetWidth;C.classList.add('dondola');return}
  occupato=true;const mia=manche,prossima=()=>{if(mia===manche)nuovaCarta()}; // se intanto si e' cambiata sala, la carta vecchia non torna
  const g=Sala.geo.carta,k=cartaK,W=Sala.geo.W,via=()=>{posa(-W,260);C.style.opacity=0};
  dx=dx||(destra===null?0:destra?70:-70);preso=carta.trucco;const presto=battiti-nata<=PRESTO&&lezioni!==1&&!carta.prova; // la terza lezione non conta per la serie
  const avevo=S.stasera;visti.push(k);ultimo=scegli(destra,presto);vola(S.stasera-avevo,destra);
  if(ultimo==='balla'){
    const c=Album.segna(k);gia.add(k);if(MISURE[k])Foto.chiedi('v-'+k+'.webp',8); // il quadro intero, per la storia di fine sala
    if(c){(S.nuove=S.nuove||[]).push(k);setTimeout(()=>scritta({nuova:'Carta nuova!',oro:'Cornice d’oro!',specchi:'Cornice di specchi!'}[c]),760)}
  }
  const sf=Sfide.controlla();if(sf){(S.vinte=S.vinte||[]).push(sf.t);setTimeout(()=>{scritta('Sfida vinta! +'+PREMIO,true);Musica.fx('riaccende')},ultimo==='balla'?1500:500)}
  if(ultimo==='balla')coriandoli(16,COLORI[k],W/2,g.y+Sala.alt(g.w)/2,g.w*.95,560);
  if(S.fine==='vinta')coriandoli(54,FESTA.concat('#fff0d2'),W/2,Sala.geo.H*.42,W*.62,1500);
  giocate++;annoia(ultimo);
  if(lezioni&&!--lezioni){try{localStorage.setItem('pinacodisco-ritmo','1')}catch(e){}}
  let poi=300;
  if(ultimo==='balla'){
    // la carta diventa il quadro in pista: riparte da dove l'hai lasciata
    partenza={x:g.x+dx,y:g.y+Math.abs(dx)*.08,w:g.w};C.hidden=true;Musica.fx('evolvi');poi=1150;
  }else if(ultimo==='baccano'||ultimo==='tardi'){
    C.classList.add('male');Sala.reagisci('baccano');if(!S.fine)sbuffa();Musica.fx('noia');navigator.vibrate&&navigator.vibrate(60);poi=0;
  }else if(ultimo==='serio'){
    C.classList.add('bene');via();Musica.fx('scarta');poi=300;
  }else{
    // voleva ballare: se ne va gia' vestito da festa
    Foto.metti(IMG,'d-'+k+'.webp','o-'+k+'.webp');C.classList.add('disco');Musica.fx('tempo');poi=0;
  }
  // dopo uno sbaglio il quadro torna sulla pedana e rifa' il suo movimento, piu' ampio, con la spiegazione. Un tocco salta l'attesa
  if(!poi){
    errore=motivo(carta);TARGA.className='detto';TARGA.firstChild.textContent=errore;posa(0,200);
    if(carta.moto)carta={...carta,moto:{...carta.moto,amp:Math.max(.8,carta.moto.amp)}};
    const resta=S.fine?700:Math.max(FUMO.hidden?0:2400,carta.moto?4*60000/BPM[room]+250:1400); // il tempo di leggere la battuta
    const vai=()=>{clearTimeout(orologio);if(mia!==manche)return;fretta=null;errore='';via();setTimeout(prossima,300)},orologio=setTimeout(vai,resta);
    setTimeout(()=>{if(mia===manche&&errore&&!S.fine)fretta=vai},450);
  }
  carta=ultimo==='balla'?null:carta;
  render();partenza=null;
  if(S.fine){blocco=Date.now()+900;if(S.fine==='vinta'){if(!Musica.nastro)setTimeout(()=>Musica.fx('apri'),500)}else if(S.fine==='chiusa'){Musica.fx('perso');navigator.vibrate&&navigator.vibrate([60,40,60])}}
  if(poi)setTimeout(prossima,poi);
}
C.onpointerdown=e=>{if(fretta)return fretta();if(occupato||S.fine)return;trascina={x:e.clientX,t:Date.now(),dx:0};try{C.setPointerCapture(e.pointerId)}catch(_){}};
C.onpointermove=e=>{if(!trascina)return;trascina.dx=e.clientX-trascina.x;posa(trascina.dx)};
C.onpointerup=C.onpointercancel=e=>{
  if(!trascina)return;const{dx,t}=trascina;trascina=null;
  const lontano=Math.abs(dx)>=SOGLIA(),svelto=Math.abs(dx)>28&&Date.now()-t<220;
  if(e.type==='pointerup'&&(lontano||svelto))return decidi(dx>0,dx);
  posa(0,150);
  // un tocco senza trascinare: la carta dondola per far capire che si sposta
  if(Math.abs(dx)<6&&!fermo.matches){C.classList.remove('dondola');void C.offsetWidth;C.classList.add('dondola')}
};
addEventListener('keydown',e=>{if(e.key==='ArrowRight')decidi(true);else if(e.key==='ArrowLeft')decidi(false)});
new ResizeObserver(()=>{if(!C.hidden&&!trascina&&!occupato)posa(0)}).observe($('scena'));

/* ---- il foglio dal basso ---- */
function foglio(html){const f=$('foglio');f.hidden=false;f.firstElementChild.innerHTML=html;f.firstElementChild.scrollTop=0;return f}
const chiudiFoglio=()=>{$('foglio').hidden=true};
$('foglio').onclick=e=>{if(e.target===$('foglio'))chiudiFoglio()};
addEventListener('keydown',e=>{if(e.key==='Escape')chiudiFoglio()});
// toccare un quadro in pista apre la sua carta, senza perdere la partita
function scheda(k){if(!$('velo').hidden)return;storia(k,'Torna in sala',()=>{$('velo').hidden=true;Sala.muovi()},true)}
function aiuto(){
  const inCorso=S.sale.length||giocate;
  foglio('<h3>Come si gioca</h3><div class="passi">'+
    '<div><span class="segno balla">'+FRECCIA('m14 2 10 10-10 10M23 12H1')+'</span><p>Il quadro atterra quando si accendono le luci sotto di lui? A destra.</p></div>'+
    '<div><span class="segno resta">'+FRECCIA('M12 2 2 12l10 10M3 12h22')+'</span><p>Sta fermo, va fuori tempo o si tradisce? È un guastafeste: a sinistra. Ogni sala ha un indizio in più.</p></div>'+
    '<div><span class="segno cornice"></span><p>Decidi prima che la cornice si consumi. Se sbagli la sala perde colore, alla terza noia chiude.</p></div>'+
    '<div><span class="segno fasce"></span><p>Riempi la pista: festa doppia. Risposte veloci di fila valgono di più.</p></div></div><p class="nota-sfida"><b>Sfida</b> '+Sfide.ora.t+'</p>'+
    '<div class="fila">'+(inCorso?'<button class="tasto due" id="fDaCapo">Ricomincia</button>':'')+'<button class="tasto" id="fOk">Ho capito</button></div>');
  $('fOk').onclick=chiudiFoglio;if(inCorso)$('fDaCapo').onclick=()=>{chiudiFoglio();partita()};
}

/* ---- tasti ---- */
$('apri').onclick=()=>{
  if(Date.now()<blocco)return;Musica.avvia();
  if(S.fine)return dopoSerata(chiudiSerata());
  decidi(true);
};
$('chiudi').onclick=()=>decidi(false);
const suonoIco=()=>{$('audio').innerHTML='<svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28"><path d="M3 10h5l7-6v20l-7-6H3z" fill="currentColor"/><path d="'+(Musica.on?'M19 9a7 7 0 0 1 0 10M22.5 5.5a12 12 0 0 1 0 17':'m19 10 7 8m0-8-7 8')+'" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>';$('audio').setAttribute('aria-label',Musica.on?'Spegni la musica':'Accendi la musica')};
$('audio').onclick=()=>{Musica.avvia();Musica.volume(!Musica.on);suonoIco()};
$('mappa').textContent='?';$('mappa').setAttribute('aria-label','Come si gioca');suonoIco();
$('mappa').onclick=aiuto;

/* ---- schermate ---- */
let giro=0; // l'orologio della schermata aperta
function velo(html,classe){const v=$('velo');clearInterval(giro);v.className='velo '+classe;v.style.background='';v.hidden=false;v.innerHTML=html;Foto.vesti(v);return v}
// i guardasala di una schermata ballano a tempo
function balla(quali){if(fermo.matches)return;let n=0;giro=setInterval(()=>{n++;$('velo').querySelectorAll(quali).forEach((e,i)=>{e.style.backgroundPosition=POSE.ballo[(n+i)&1]*POSE.passo+'% 0'})},60000/BPM[room])}
let manche=0; // cambia a ogni ingresso in sala
function entraSala(i){clearInterval(giro);manche++;Foto.declassa();fretta=null;errore='';trascina=null;visti=[];room=i;Musica.daCapo();serata(invitati());if(!i&&lezioni){lezioni=3;lezione()}Sala.azzera();ultimo=null;FUMO.hidden=true;clearTimeout(attesa);giuste=0;riacceso=ripasso=false;umore(0);blocco=0;$('velo').hidden=true;render();Sala.muovi();nuovaCarta()}
// Lo sapevi che? Una storia su un quadro che hai fatto ballare; se non ha ballato nessuno, su uno che hai incontrato
const sentite=(()=>{try{return JSON.parse(localStorage.getItem('pinacodisco-storie'))||[]}catch(e){return[]}})();
let visti=[];
function racconta(poi){
  const nuove=(S.nuove||[]).filter(k=>S.pista.some(c=>c.k===k)),ballato=nuove.length?nuove:S.pista.map(c=>c.k),scelta=ballato.length?ballato:visti;if(!scelta.length)return poi();
  // prima le storie mai sentite, poi quelle sentite da piu' tempo
  const k=mischia(scelta.slice()).sort((a,b)=>sentite.lastIndexOf(a)-sentite.lastIndexOf(b))[0];
  if(sentite.includes(k))sentite.splice(sentite.indexOf(k),1);sentite.push(k);try{localStorage.setItem('pinacodisco-storie',JSON.stringify(sentite))}catch(e){}
  storia(k,'Avanti',poi,false,nuove.includes(k)?'Carta nuova<br>'+Album.quante+' di '+TUTTI.length:'');S.nuove=[];
}
/* la carta di un'opera: il quadro intero appeso davanti ai suoi colori, il cartellino, la storia.
   "Di notte" gira il quadro sulla versione Disco e fa scorrere le fasce a tempo */
const BOLLO='<svg class="bollo" viewBox="-60 -60 120 120" aria-hidden="true"><path d="'+Array.from({length:14},(_,i)=>{const p=(a,r)=>(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1),q=Math.PI*2/14;return(i?'':'M'+p(-q/2,49))+'A12 12 0 0 1 '+p((i+.5)*q,49)}).join('')+'Z"/><text y="-9">Lo sapevi</text><text y="21" class="che">che?</text></svg>';
function solchi(col){const n=8;return'<svg class="solchi" aria-hidden="true" viewBox="0 0 390 560" preserveAspectRatio="xMidYMax slice">'+Array.from({length:n},(_,i)=>'<circle cx="195" cy="560" r="'+(n-i)*76+'" fill="'+col[(n-i)%col.length]+'"/>').join('')+'</svg>'}
function storia(k,tasto,poi,notte,novita){
  const[chi,dove,testo]=STORIE[k],[su,giu]=testo.split('|'),col=COLORI[k],m=MISURE[k]||[3,4];
  const v=velo('<div class="palco">'+solchi(col)+'<div class="appeso"><img alt="'+Q[k].n+'"></div>'+BOLLO+(novita?'<p class="novita">'+novita+'</p>':'')+'</div>'+
    '<div class="fascette" aria-hidden="true">'+col.map(c=>'<i style="background:'+c+'"></i>').join('')+'</div>'+
    '<div class="racconto"><h1 class="'+(Q[k].n.length>20?'lungo':'')+'">'+Q[k].n+'</h1><p class="autore"><b>'+chi+'</b><br>'+dove+'</p><p class="gancio">'+su+'</p><p>'+giu+'</p></div>'+
    '<div class="piede coppia"><button class="tasto gira"></button><button class="tasto" id="via">'+tasto+'</button></div>','sapevi');
  const A=v.querySelector('.appeso'),I=A.firstChild,G=v.querySelector('.gira'),cerchi=[...v.querySelectorAll('circle')];let disco=!!notte,n=0;
  // il quadro sta intero nello spazio che ha: largo se e' largo, alto se e' alto
  const misura=()=>{const p=A.parentNode,[w,h]=disco?[3,4]:m,L=p.clientWidth-(disco?96:52),H=p.clientHeight-(w>h?p.clientHeight>330?112:92:p.clientHeight>330?62:44),z=Math.min(L/w,H/h);A.style.width=w*z+'px';A.style.height=h*z+'px'};
  const veste=()=>{Foto.metti(I,(disco?'d-':MISURE[k]?'v-':'o-')+k+'.webp','o-'+k+'.webp');v.classList.toggle('di-notte',disco);G.textContent=disco?'Di giorno':'Di notte';misura()};
  const colora=()=>cerchi.forEach((c,i)=>c.setAttribute('fill',col[(cerchi.length-i+n)%col.length]));
  veste();Foto.chiedi('d-'+k+'.webp',1);Foto.chiedi('e-'+k+'.webp',2);
  G.onclick=A.onclick=()=>{if(fermo.matches){disco=!disco;return veste()}if(A.classList.contains('volta'))return;A.classList.add('volta');Musica.fx('carta','red');setTimeout(()=>{disco=!disco;veste();A.classList.remove('volta')},170)};
  if(!fermo.matches)giro=setInterval(()=>{if(!disco)return;n++;colora();const q=(n&1?'e-':'d-')+k+'.webp';if(!A.classList.contains('volta')&&Foto.pronta(q))Foto.metti(I,q)},60000/BPM[room]);
  const mio=new ResizeObserver(misura);mio.observe(A.parentNode);
  $('via').onclick=()=>{clearInterval(giro);mio.disconnect();poi()};
}
// fra una sala e l'altra: quanto e' entrato, e chi aspetta nella prossima
function dopoSerata(r){
  const sf=Sfide.controlla();if(sf)(S.vinte=S.vinte||[]).push(sf.t);
  C.hidden=true;render();Musica.prepara(room+1);racconta(()=>avanti(r));
}
// la sfida appena vinta, da dire una volta sola
function vinta(){const v=S.vinte;S.vinte=null;return v?'<br><i>Sfida vinta! +'+v.length*PREMIO+'</i>':''}
// l'indizio della sala, fatto vedere: a sinistra chi balla, a destra chi finge. Il battito e' quello della musica
function dimostra(p){
  const t=SALE[p].nuovo,q=(k,bene)=>'<figure class="mini '+(bene?'':'t-'+t)+(p===3?' conombra':'')+'"><div class="sta"><i class="om"></i><div class="cor"><img data-foto="o-'+k+'.webp" alt="">'+(t==='occhi'&&!bene?'<svg class="occhi" viewBox="0 0 44 26"><g><circle cx="12" cy="13" r="10"/><circle cx="31" cy="13" r="10"/><circle class="pu" cx="8" cy="16" r="4.5"/><circle class="pu" cx="27" cy="16" r="4.5"/></g></svg>':'')+'</div>'+(t==='nota'?'<svg class="suono" viewBox="0 0 34 40">'+disegnoNota(bene)+'</svg>':'')+'</div>'+(t==='nome'?'<small>'+(bene?Q[k].n:'I girasoli')+'</small>':'')+'<figcaption>'+(bene?'Balla':'Finge')+'</figcaption></figure>';
  return'<div class="prova" style="--bt:'+60/BPM[p]+'s">'+q('cigno',true)+q('gioconda',false)+'</div>';
}
function avanti(r){
  if(room>=SALE.length-1)return finale();
  const p=room+1,m=Sala.MURI[p];
  velo(parete(Array(SALE[p].posti).fill(m[1]),420,p)+
    '<div class="testa"><div class="insegna grande"><b>'+(r?'+'+r.f:'0')+'</b><span>festa</span></div><p>'+(r?(r.piena?'La sala '+(room+1)+' balla!':'Sala '+(room+1)+', pista a metà'):'Sala '+(room+1)+' chiusa')+'<br>'+S.festa+' in tutto'+vinta()+'</p></div>'+
    '<div class="chi"><b class="numero">'+(p+1)+'</b>'+ritratto(p)+'<div class="cartello"><h1>'+SALE[p].nome+'</h1><p>'+SALE[p].posti+' posti in pista<br>Come nel '+SALE[p].anno+'</p></div></div>'+
    '<div class="piede">'+dimostra(p)+'<p><b>Nuovo indizio</b><br>'+SALE[p].indizio+'</p><button class="tasto" id="via">Entra</button></div>','prossima').style.background=m[0];
  $('via').onclick=()=>entraSala(p);
}
const tastoAlbum=()=>'<button class="tasto gira" id="vAlbum">Album<em>'+Album.quante+' di '+TUTTI.length+'</em></button>';
function finale(){
  const n=S.pieni.filter(Boolean).length;
  if(S.scarto==null){S.scarto=record-S.festa;if(S.scarto<0){record=S.festa;scrivi(record)}} // tornando dall'album non si rifa' il conto
  velo(parete(FESTA.map((c,i)=>S.pieni[i]?c:'#43203e'),540)+
    '<h1 class="strisce">'+(n===SALE.length?'Tutto il museo balla!':n===1?'Una sala balla':n?n+' sale ballano':'Il museo resta in silenzio')+'</h1>'+
    '<div class="testa"><div class="insegna enorme"><b>'+S.festa+'</b><span>festa</span></div><p>'+(S.scarto<0?'<i>Nuovo record!</i>':S.scarto?'Ti mancavano '+S.scarto+' al record':'Pari al record!')+vinta()+'</p><button class="manda" id="manda"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 7.5 12 2.5l5 5M5 12v9h14v-9"/></svg><span>Condividi</span></button></div>'+
    '<div class="coro">'+SALE.map((R,i)=>'<div>'+ritratto(i,S.pieni[i]?POSE.ballo[i&1]:POSE.fermo,S.pieni[i]?'balla':'')+'<span class="'+(S.pieni[i]?'si':'')+'">'+(S.sale[i]==null?'chiusa':'+'+S.sale[i])+'</span></div>').join('')+'</div>'+
    '<div class="piede"><p><b>Prossima sfida</b><br>'+Sfide.ora.t+'</p><div class="coppia">'+tastoAlbum()+'<button class="tasto" id="via">Rigioca</button></div></div>','fine');
  $('vAlbum').onclick=()=>album(finale);$('manda').onclick=()=>condividi($('manda').lastChild);preparaCartolina();
  balla('.balla');$('via').onclick=partita;
}
function partita(){gia.clear();room=0;S=nuovo();prima=0;giocate=0;entraSala(0)}
// di giorno museo, di notte club: la copertina passa dall'uno all'altro
function copertina(){
  const gia_=Album.quante>0; // chi ha gia' giocato trova la sfida e l'album
  velo(parete(FESTA,400)+'<h1 class="strisce">Pinaco<br>disco</h1><div class="opera"><img data-foto="o-gioconda.webp" alt="La Gioconda"><img class="disco" data-foto="d-gioconda.webp" alt=""></div>'+
    '<div class="coro">'+SALE.map((R,i)=>ritratto(i)).join('')+'</div><div class="piede"><p class="riga"><span class="giorno">Di giorno museo</span><span class="notte-si">Di notte club</span>'+(record?'<span>record '+record+'</span>':'')+'</p>'+(gia_?'<p><b>Sfida</b> '+Sfide.ora.t+'</p>':'')+'<div class="coppia">'+(gia_?tastoAlbum():'')+'<button class="tasto" id="via">Gioca</button></div></div>','copertina');
  const v=$('velo');let n=0;if(gia_)$('vAlbum').onclick=()=>album(copertina);
  const passa=()=>{n++;const notte=(n/8|0)%2===0;v.classList.toggle('di-notte',notte);const q=(n%2?'e':'d')+'-gioconda.webp';if(Foto.pronta(q))Foto.metti(v.querySelector('.disco'),q);v.querySelectorAll('.ritratto').forEach((e,i)=>{e.style.backgroundPosition=(notte?POSE.ballo[(n+i)&1]:POSE.fermo)*POSE.passo+'% 0'})};
  if(fermo.matches)v.classList.add('di-notte');else giro=setInterval(passa,500);n=8;
  $('via').onclick=()=>{clearInterval(giro);Musica.avvia();$('velo').hidden=true;Sala.muovi();nuovaCarta()};
}
room=0;S=nuovo();serata(invitati());if(lezioni)lezione();render();copertina();
Foto.chiedi('e-gioconda.webp',4);
// a immagini urgenti arrivate scende la musica della prima sala; poi, con calma, tutto il resto
{const resto=()=>Foto.sfondo([...TUTTI.map(k=>'o-'+k+'.webp'),'sagome.webp',...TUTTI.flatMap(k=>['d-'+k+'.webp','e-'+k+'.webp'])]);Musica.prepara(0).then(resto,resto)}
