/* ---- record ---- */
const leggi=()=>{try{return+localStorage.getItem('pinacodisco-record')||0}catch(e){return 0}};
const scrivi=n=>{try{localStorage.setItem('pinacodisco-record',n)}catch(e){}};
let record=leggi(),prima=0,occupato=false,blocco=0,ultimo=null,giocate=0,finto=false;
// le prime due carte insegnano la mossa: si accetta solo quella giusta
const imparato=()=>{try{return localStorage.getItem('pinacodisco-ritmo')==='1'}catch(e){return false}};
let lezioni=3; // tre carte a ogni apertura: chi prende in mano il telefono di un altro impara comunque
const ritratto=(i,posa=0,c='')=>'<div class="ritratto '+c+'" data-g="'+i+'" style="background-image:url(g'+(i+1)+'.png);background-position:'+posa*POSE.passo+'% 0"></div>';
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
  if(ultimo==='baccano')return finto?'Era fuori tempo':'Stava fermo';
  if(ultimo==='serio')return'Giusto!';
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
  if(ultimo==='tardi')return c.vuole?'Tempo scaduto: voleva ballare':'Tempo scaduto: doveva restare';
  if(c.vuole)return'Era a tempo: voleva ballare';
  if(!m)return'Stava fermo';
  return m.vel<1?'Era più lento delle luci':m.vel>1?'Era più veloce delle luci':'Saltava a luci spente';
}
function targhetta(){
  let t='',detto=true;
  if(lezioni===3)t='Atterra con le luci: va a destra';
  else if(lezioni===2)t='Sta fermo: va a sinistra';
  else if(lezioni===1)t='Atterra a luci spente: a sinistra';
  else if(!ultimo||ripasso)t=SALE[room].indizio;
  else if(riacceso)t='La sala si riaccende!';
  else{t=Q[cartaK].n;detto=false}
  riacceso=false;TARGA.className=detto?'detto':'';TARGA.firstChild.textContent=t;
}
// la festa di stasera si vede subito; a serata chiusa e' gia' dentro S.festa
const festaOra=()=>S.festa+(S.sale.length>room?0:resa().f);
let partenza=null;
function render(){
  const f=festaOra(),d=$('dice');
  $('cNotte').innerHTML='festa'+(moltiplica()>1&&!S.fine?'<b class="per">×'+moltiplica()+'</b>':'')+'<br>sala '+(room+1)+' di '+SALE.length;
  $('cFesta').textContent=f;$('cFesta').classList.toggle('lunga',f>999);$('cFesta').setAttribute('aria-label',f+' festa');
  $('cFesta').classList.remove('su');if(f>prima){void $('cFesta').offsetWidth;$('cFesta').classList.add('su')}prima=f;
  d.textContent=frase();d.className=S.fine==='vinta'||(!S.fine&&ultimo==='serio')?'bene':S.fine==='chiusa'||(!S.fine&&(ultimo==='baccano'||ultimo==='tardi'))?'male':'';
  $('guai').innerHTML='<b>Noia</b>'+Array.from({length:BACCANI},(_,i)=>'<i'+(i<guai()?' class="on"':'')+'></i>').join('');
  $('guai').setAttribute('aria-label','Noia: '+guai()+' su '+BACCANI);$('guai').classList.toggle('allarme',rischio().puo);
  Sala.mostra(S.fine!=='chiusa',partenza);
  const T=$('titolo');T.hidden=!S.fine;
  if(S.fine){T.innerHTML=S.fine==='vinta'?'<span>La sala balla!</span>':S.fine==='chiusa'?'Che noia!<small>'+nomeG()+' spegne la musica</small>':'Quadri finiti';T.style.top=(S.fine==='chiusa'?Sala.geo.H*.3:Sala.geo.H>520?82:62)+'px'}
  const a=$('apri'),c=$('chiudi');
  if(S.fine){a.innerHTML='<span>Avanti</span>'+(S.fine==='chiusa'?'':'<em>+'+resa().f+' festa</em>');c.hidden=true}
  else{a.innerHTML='<span>Balla'+FRECCIA('m14 2 10 10-10 10M23 12H1')+'</span>';c.hidden=false;c.innerHTML='<span>'+FRECCIA('M12 2 2 12l10 10M3 12h22')+'Resta</span>'}
  Musica.livello(S.fine==='chiusa'?0:S.fine==='vinta'?4:S.pista.length);Musica.drop(S.fine==='vinta');
}
const FRECCIA=d=>'<svg aria-hidden="true" viewBox="0 0 26 24"><path d="'+d+'"/></svg>';

/* ---- la carta da trascinare ---- */
// la pista luminosa: sei lastre in prospettiva, larghe in basso
const LASTRE=Array.from({length:6},(_,i)=>{const a=i/6,b=(i+1)/6,s=x=>(16+228*x).toFixed(1),g=x=>(260*x).toFixed(1);return['M'+s(a)+' 2H'+s(b)+'L'+g(b)+' 28H'+g(a)+'Z']});
const PED=document.createElement('div');PED.id='battito';PED.hidden=true;PED.innerHTML='<svg viewBox="0 0 260 30" preserveAspectRatio="none">'+['','su '].map(q=>LASTRE.map(([d],i)=>'<path class="'+q+'l'+(i&1)+'" d="'+d+'"/>').join('')).join('')+'</svg><b></b><b></b>';$('scena').appendChild(PED);
const FUMO=document.createElement('div');FUMO.id='sbuffo';FUMO.hidden=true;$('scena').appendChild(FUMO);
// una battuta alla volta, senza ripetersi finche' non sono finite
const sacchi=SBUFFI.map(()=>[]);
function sbuffa(){const s=sacchi[room];if(!s.length)s.push(...mischia(SBUFFI[room].slice()));FUMO.textContent=s.pop();FUMO.style.left=Sala.geo.g+8+'px';FUMO.hidden=false}
const TARGA=document.createElement('div');TARGA.id='targhetta';TARGA.hidden=true;TARGA.innerHTML='<span></span>';$('scena').appendChild(TARGA);
const C=document.createElement('div');C.id='carta';C.hidden=true;C.innerHTML='<div class="corpo-carta"><img alt="" draggable="false"><b class="si">Balla!</b><b class="no">Resta</b></div>';$('scena').appendChild(C);
const CORPO=C.firstChild,IMG=CORPO.querySelector('img');
const fermo=matchMedia('(prefers-reduced-motion:reduce)');
// oltre questa distanza la mossa vale: il timbro si riempie proprio li'
const SOGLIA=()=>Math.min(80,Sala.geo.W*.2),timbro=d=>d<=0?0:d<SOGLIA()?d/SOGLIA()*.55:1;
let cartaK=null,carta=null,trascina=null,nata=0;
// dx = di quanto e' spostata dal suo posto; anim = millisecondi per arrivarci (0 = subito)
function posa(dx,anim,giu){
  const g=Sala.geo.carta,m=fermo.matches?0:anim||0;
  C.style.transition=m?'transform '+m+'ms ease-out,opacity '+m+'ms':'none';
  C.style.width=g.w+'px';C.style.height=Sala.alt(g.w)+'px';
  C.style.transform='translate('+(g.x+dx)+'px,'+(g.y+Math.abs(dx)*.08+(giu||0))+'px) rotate('+Math.max(-18,Math.min(18,dx/14))+'deg)';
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
  const prima=battiti,b=conta(t);$('titolo').style.visibility=C.hidden?'':'hidden';if(C.hidden){TARGA.hidden=PED.hidden=true;return}
  // la cornice si consuma: e' il tempo per decidere. Si ferma con l'aiuto o una schermata aperta, e nelle due carte di lezione
  if(lezioni||!$('velo').hidden||!$('foglio').hidden)nata+=b-prima;
  const resta=Math.max(0,1-(b-nata)/SALE[room].tempo);
  if(!C.className.match(/male|bene|disco/)){const via=((lezioni?0:1-resta)*100).toFixed(1)+'%';CORPO.style.background='conic-gradient(#fff0d2 0 '+via+','+(resta<.35&&!lezioni?'#e0203c':'#2a0f26')+' '+via+' 100%)'}else CORPO.style.background='';
  if(!resta&&!occupato&&!S.fine){trascina=null;decidi(null,0)}
  const p=passo(carta&&carta.moto,b),g=Sala.geo.carta;
  CORPO.style.transform='translateY('+(-p.su*g.w*.126).toFixed(1)+'px) rotate('+(p.su*p.lato*7).toFixed(2)+'deg)';
TARGA.hidden=occupato&&!errore;TARGA.style.top=(g.y+Sala.alt(g.w)+34)+'px';
  // la pedana: si accende a ogni colpo. Chi e' a tempo atterra proprio allora
  const colpo=Math.pow(1-(b-Math.floor(b)),2.5);PED.hidden=false;
  const lp=Math.min(Sala.geo.W-24,g.w*1.3);PED.style.cssText='width:'+lp+'px;transform:translate('+(Sala.geo.W-lp)/2+'px,'+(g.y+Sala.alt(g.w)-6)+'px);--c:'+colpo.toFixed(2);PED.dataset.p=Math.floor(b)&1;
}
requestAnimationFrame(danza);
function nuovaCarta(){
  occupato=false;FUMO.hidden=true;
  if(S.fine||!S.coda.length){C.hidden=true;cartaK=carta=null;return}
  carta=S.coda[S.coda.length-1];cartaK=carta.k;nata=battiti;C.className='';IMG.src='o-'+cartaK+'.png';targhetta();
  C.setAttribute('aria-label',Q[cartaK].n);
  C.hidden=false;C.style.opacity=0;posa(0,0,50);void C.offsetWidth;C.style.opacity=1;posa(0,170);
}
function decidi(destra,dx){
  if(fretta)return fretta();
  if(occupato||S.fine||!carta||!$('velo').hidden||!$('foglio').hidden)return;
  Musica.avvia();
  if(lezioni&&destra!==carta.vuole){posa(0,150);C.classList.remove('dondola');void C.offsetWidth;C.classList.add('dondola');return}
  occupato=true;
  const g=Sala.geo.carta,k=cartaK,W=Sala.geo.W,via=()=>{posa(-W,260);C.style.opacity=0};
  dx=dx||(destra===null?0:destra?70:-70);finto=!carta.vuole&&!!carta.moto;const presto=battiti-nata<=PRESTO&&lezioni!==1; // la terza lezione non conta per la serie
  visti.push(k);ultimo=scegli(destra,presto);giocate++;annoia(ultimo);
  if(lezioni&&!--lezioni){try{localStorage.setItem('pinacodisco-ritmo','1')}catch(e){}}
  let poi=300;
  if(ultimo==='balla'){
    // la carta diventa il quadro in pista: riparte da dove l'hai lasciata
    partenza={x:g.x+dx,y:g.y+Math.abs(dx)*.08,w:g.w};C.hidden=true;Musica.fx('evolvi');poi=1150;
  }else if(ultimo==='baccano'||ultimo==='tardi'){
    C.classList.add('male');Sala.reagisci('baccano');if(!S.fine)sbuffa();Musica.fx('noia');navigator.vibrate&&navigator.vibrate(60);poi=0;
  }else if(ultimo==='serio'){
    C.classList.add('bene');via();Musica.fx('carta','blue');poi=300;
  }else{
    // voleva ballare: se ne va gia' vestito da festa
    IMG.src='d-'+k+'.png';C.classList.add('disco');Musica.fx('tempo');poi=0;
  }
  // dopo uno sbaglio il quadro torna sulla pedana e rifa' il suo movimento, piu' ampio, con la spiegazione. Un tocco salta l'attesa
  if(!poi){
    errore=motivo(carta);TARGA.className='detto';TARGA.firstChild.textContent=errore;posa(0,200);
    if(carta.moto)carta={...carta,moto:{...carta.moto,amp:Math.max(.8,carta.moto.amp)}};
    const resta=S.fine?700:Math.max(FUMO.hidden?0:2400,carta.moto?4*60000/BPM[room]+250:1400); // il tempo di leggere la battuta
    const vai=()=>{clearTimeout(orologio);fretta=null;errore='';via();setTimeout(nuovaCarta,300)},orologio=setTimeout(vai,resta);
    setTimeout(()=>{if(errore&&!S.fine)fretta=vai},450);
  }
  carta=ultimo==='balla'?null:carta;
  render();partenza=null;
  if(S.fine){blocco=Date.now()+900;if(S.fine==='vinta')setTimeout(()=>Musica.fx('apri'),500);else if(S.fine==='chiusa'){Musica.fx('perso');navigator.vibrate&&navigator.vibrate([60,40,60])}}
  if(poi)setTimeout(nuovaCarta,poi);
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
const didascalia=k=>'<p class="autore"><b>'+Q[k].n+'</b><br>'+STORIE[k][0]+', '+STORIE[k][1]+'</p>';
function scheda(k){
  foglio('<h3>'+Q[k].n+'</h3><div class="doppia"><figure><img src="o-'+k+'.png" alt=""><figcaption>Di giorno</figcaption></figure><figure><img src="d-'+k+'.png" alt=""><figcaption>Di notte</figcaption></figure></div><p class="storia">'+STORIE[k][2]+'</p><button class="tasto" id="fOk">Chiudi</button>');
  $('fOk').onclick=chiudiFoglio;
}
function aiuto(){
  const inCorso=S.sale.length||giocate;
  foglio('<h3>Come si gioca</h3><div class="passi">'+
    '<div><span class="segno balla">'+FRECCIA('m14 2 10 10-10 10M23 12H1')+'</span><p>Il quadro atterra quando si accendono le luci sotto di lui? A destra.</p></div>'+
    '<div><span class="segno resta">'+FRECCIA('M12 2 2 12l10 10M3 12h22')+'</span><p>Sta fermo o atterra a luci spente? A sinistra.</p></div>'+
    '<div><span class="segno cornice"></span><p>Decidi prima che la cornice si consumi. Se sbagli la sala perde colore, alla terza noia chiude. Tre risposte giuste di fila lo riportano.</p></div>'+
    '<div><span class="segno fasce"></span><p>Riempi la pista: festa doppia. Risposte veloci di fila valgono di più.</p></div></div>'+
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
function velo(html,classe){const v=$('velo');clearInterval(giro);v.className='velo '+classe;v.style.background='';v.hidden=false;v.innerHTML=html;return v}
// i guardasala di una schermata ballano a tempo
function balla(quali){if(fermo.matches)return;let n=0;giro=setInterval(()=>{n++;$('velo').querySelectorAll(quali).forEach((e,i)=>{e.style.backgroundPosition=POSE.ballo[(n+i)&1]*POSE.passo+'% 0'})},60000/BPM[room])}
function entraSala(i){clearInterval(giro);visti=[];room=i;serata();if(!i&&lezioni){lezioni=3;lezione()}Sala.azzera();ultimo=null;FUMO.hidden=true;clearTimeout(attesa);giuste=0;riacceso=ripasso=false;umore(0);blocco=0;$('velo').hidden=true;render();Sala.muovi();nuovaCarta()}
// Lo sapevi che? Una storia su un quadro che hai fatto ballare; se non ha ballato nessuno, su uno che hai incontrato
const sentite=(()=>{try{return JSON.parse(localStorage.getItem('pinacodisco-storie'))||[]}catch(e){return[]}})();
let visti=[];
function racconta(poi){
  const ballato=S.pista.map(c=>c.k),scelta=ballato.length?ballato:visti;if(!scelta.length)return poi();
  // prima le storie mai sentite, poi quelle sentite da piu' tempo
  const k=mischia(scelta.slice()).sort((a,b)=>sentite.lastIndexOf(a)-sentite.lastIndexOf(b))[0];
  if(sentite.includes(k))sentite.splice(sentite.indexOf(k),1);sentite.push(k);try{localStorage.setItem('pinacodisco-storie',JSON.stringify(sentite))}catch(e){}
  const v=velo(parete(Array(5).fill(Sala.MURI[room][1]),300,room)+'<h1>Lo sapevi che?</h1><button class="opera gira" aria-label="Guarda la versione '+(ballato.length?'originale':'Disco')+'"><img src="o-'+k+'.png" alt="'+Q[k].n+'"><img class="disco" src="d-'+k+'.png" alt=""></button>'+
    '<div class="racconto"><p>'+STORIE[k][2]+'</p>'+didascalia(k)+'</div><button class="tasto" id="via">Avanti</button>','sapevi');
  v.style.background=Sala.MURI[room][0];
  // l'originale resta in vista; un tocco mostra la versione Disco
  v.querySelector('.gira').onclick=()=>v.classList.toggle('di-notte');
  $('via').onclick=poi;
}
// fra una sala e l'altra: quanto e' entrato, e chi aspetta nella prossima
function dopoSerata(r){
  C.hidden=true;render();racconta(()=>avanti(r));
}
function avanti(r){
  if(room>=SALE.length-1)return finale();
  const p=room+1,m=Sala.MURI[p];
  velo(parete(Array(SALE[p].posti).fill(m[1]),420,p)+
    '<div class="esito"><b>'+(r?'+'+r.f:'0')+'</b><span>'+(r?(r.piena?'La sala '+(room+1)+' balla!':'Sala '+(room+1)+', pista a metà'):'Sala '+(room+1)+' chiusa')+'<br>'+S.festa+' festa in tutto</span></div>'+
    '<div class="chi">'+ritratto(p)+'<div><h1>'+SALE[p].nome+'</h1><p>Sala '+(p+1)+' di '+SALE.length+', '+SALE[p].posti+' posti</p></div></div>'+
    '<div class="riga"><p>'+SALE[p].indizio+'</p></div><button class="tasto" id="via">Entra</button>','prossima').style.background=m[0];
  $('via').onclick=()=>entraSala(p);
}
function finale(){
  const nuovoRecord=S.festa>record,n=S.pieni.filter(Boolean).length;if(nuovoRecord){record=S.festa;scrivi(record)}
  velo(parete(FESTA.map((c,i)=>S.pieni[i]?c:'#43203e'),540)+
    '<h1>'+(n===SALE.length?'Tutto il museo balla!':n===1?'Una sala balla':n?n+' sale ballano':'Il museo resta in silenzio')+'</h1>'+
    '<div class="totale"><b>'+S.festa+'</b><span>festa'+(nuovoRecord?'<br><i>Nuovo record!</i>':'<br>record '+record)+'</span></div>'+
    '<div class="coro">'+SALE.map((R,i)=>'<div>'+ritratto(i,S.pieni[i]?POSE.ballo[i&1]:POSE.fermo,S.pieni[i]?'balla':'')+'<span class="'+(S.pieni[i]?'si':'')+'">'+(S.sale[i]==null?'chiusa':'+'+S.sale[i])+'</span></div>').join('')+'</div>'+
    '<button class="tasto" id="via">Rigioca</button>','fine');
  balla('.balla');$('via').onclick=partita;
}
function partita(){room=0;S=nuovo();prima=0;giocate=0;entraSala(0)}
// di giorno museo, di notte club: la copertina passa dall'uno all'altro
function copertina(){
  velo(parete(FESTA,400)+'<h1>Pinaco<br>disco</h1><div class="opera"><img src="o-gioconda.png" alt="La Gioconda"><img class="disco" src="d-gioconda.png" alt=""></div>'+
    '<div class="coro">'+SALE.map((R,i)=>ritratto(i)).join('')+'</div><div class="riga"><p class="giorno">Di giorno museo</p><p class="notte-si">Di notte club</p>'+(record?'<p>record '+record+'</p>':'')+'</div><button class="tasto" id="via">Gioca</button>','copertina');
  const v=$('velo');let n=0;
  const passa=()=>{n++;const notte=(n/8|0)%2===0;v.classList.toggle('di-notte',notte);v.querySelector('.disco').src=(n%2?'e':'d')+'-gioconda.png';v.querySelectorAll('.ritratto').forEach((e,i)=>{e.style.backgroundPosition=(notte?POSE.ballo[(n+i)&1]:POSE.fermo)*POSE.passo+'% 0'})};
  if(fermo.matches)v.classList.add('di-notte');else giro=setInterval(passa,500);n=8;
  $('via').onclick=()=>{clearInterval(giro);Musica.avvia();$('velo').hidden=true;Sala.muovi();nuovaCarta()};
}
room=0;S=nuovo();serata();if(lezioni)lezione();render();copertina();
