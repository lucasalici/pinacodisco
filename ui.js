/* ---- icone in pixel 9x9 ---- */
const PAL={k:'#24101a',w:'#fff3d6',y:'#ffd23f',o:'#c9953f',r:'#ff5a4a',c:'#6fd3c8',p:'#f59cc0'};
const DIS={
 luna:['...www...','..ww.....','.ww......','.ww......','.ww......','.ww......','..ww...w.','...wwww..','.........'],
 festa:['....ppppp','....ppppp','....p...p','....p...p','....p...p','.pppp.ppp','pppp.pppp','pppp.ppp.','.pp......'],
 big:['.........','ccccccccc','cccccc.cc','.cccc.cc.','.cccccccc','.cccc.cc.','cccccc.cc','ccccccccc','.........'],
 stella:['....y....','...yyy...','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.yy...yy.'],
 guaio:['....w....','...www...','...wkw...','..wwkww..','..wwkww..','.wwwkwww.','.wwwwwww.','wwwwkwwww','wwwwwwwww'],
 porta:['.kkkkkkk.','.kwwwwwk.','.kwwwwwk.','.kwwwwwk.','.kwwwkwk.','.kwwwwwk.','.kwwwwwk.','.kwwwwwk.','kkkkkkkkk'],
 incassa:['...kkk...','...kkk...','...kkk...','.kkkkkkk.','..kkkkk..','...kkk...','k...k...k','k.......k','kkkkkkkkk'],
 sale:['.........','wwww.wwww','wwww.wwww','wwww.wwww','.........','wwww.wwww','wwww.wwww','wwww.wwww','.........'],
 suono:['.....w...','...www.w.','.wwwww..w','.wwwww.w.','.wwwww.w.','.wwwww.w.','.wwwww..w','...www.w.','.....w...'],
 muto:['.....w...','...www...','.wwwww...','.wwwwwr.r','.wwwww.r.','.wwwwwr.r','.wwwww...','...www...','.....w...'],
 destra:['.........','....k....','....kk...','kkkkkkk..','kkkkkkkk.','kkkkkkk..','....kk...','....k....','.........'],
 sinistra:['.........','....k....','...kk....','..kkkkkkk','.kkkkkkkk','..kkkkkkk','...kk....','....k....','.........']};
const ICO={};for(const n in DIS){const c=document.createElement('canvas');c.width=c.height=9;const x=c.getContext('2d');DIS[n].forEach((r,j)=>[...r].forEach((ch,i)=>{if(PAL[ch]){x.fillStyle=PAL[ch];x.fillRect(i,j,1,1)}}));ICO[n]=c.toDataURL()}
// versioni scure, per i fondi chiari
for(const n of['festa','big','stella','guaio']){const c=document.createElement('canvas');c.width=c.height=9;const x=c.getContext('2d');DIS[n].forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'){if(n==='guaio'&&ch==='k')return;x.fillStyle=PAL.k;x.fillRect(i,j,1,1)}}));ICO[n+'K']=c.toDataURL()}
const I=n=>'<img class="i" src="'+ICO[n]+'" alt="">';


/* ---- record ---- */
const leggi=()=>{try{return+localStorage.getItem('pinacodisco-record')||0}catch(e){return 0}};
const scrivi=n=>{try{localStorage.setItem('pinacodisco-record',n)}catch(e){}};
let record=leggi(),prima=0,incasso=false,occupato=false,blocco=0,ultimo=null,giocate=0,finto=false;
// le prime due carte insegnano la mossa: si accetta solo quella giusta
const imparato=()=>{try{return localStorage.getItem('pinacodisco-ritmo')==='1'}catch(e){return false}};
let lezioni=2; // due carte a ogni apertura: chi prende in mano il telefono di un altro impara comunque
// ritratto del guardasala ritagliato dal foglio delle pose
const COLONNE=[6,7,9,13,13];
const ritratto=(i,posa)=>'<div class="ritratto" style="background-image:url(s'+(i+1)+'-guardia.png);background-size:'+COLONNE[i]*100+'% 300%;background-position:'+((posa==null?SALE[i].pose.fermo:posa)/(COLONNE[i]-1)*100)+'% 0"></div>';

/* ---- tavolo ---- */
const nomeG=()=>SALE[room].nome;
// le luci della festa si accendono quando la pista comincia a riempirsi
const luci=()=>S.fine!=='chiusa'&&(S.fine==='vinta'||S.pista.length>=Math.min(3,S.posti-1));
// il fumetto: una frase sola, quella che serve adesso
function frase(){
  const mancano=S.posti-S.pista.length,mancanti=mancano===1?'Ne manca uno.':'Ne mancano '+mancano+'.';
  if(S.fine==='chiusa')return'Troppo baccano: '+nomeG()+' chiude! Stasera niente festa.';
  if(S.fine==='vinta')return'La sala balla! Festa doppia.';
  if(S.fine==='finita')return'I quadri sono finiti. Stasera +'+resa().f+' festa.';
  if(lezioni===2)return'Questo quadro si muove a tempo: ha voglia di ballare. Trascinalo a destra!';
  if(lezioni===1)return'Questo sta fermo: non ha voglia. Trascinalo a sinistra.';
  if(!ultimo)return SALE[room].indizio+' Ne servono '+S.posti+'.';
  if(ultimo==='balla')return'Sì, balla! '+mancanti;
  const occhio=S.baccani===BACCANI-1?' Al prossimo '+nomeG()+' chiude.':'';
  if(ultimo==='tardi')return'Troppo lento: baccano!'+occhio;
  if(ultimo==='baccano')return(finto?'Andava fuori tempo':'Stava fermo')+': baccano!'+occhio;
  if(ultimo==='serio')return'Giusto: resta al museo.';
  return'Peccato: andava a tempo!';
}
let partenza=null;
function render(){
  const n=S.coda.length;
  $('cNotte').innerHTML=I('luna')+(room+1)+'<small>/'+SALE.length+'</small>';
  $('cFesta').innerHTML=I('festa')+S.festa;$('cBig').innerHTML=I('stella')+record;
  $('cFesta').classList.remove('su');if(S.festa>prima){void $('cFesta').offsetWidth;$('cFesta').classList.add('su')}prima=S.festa;
  const d=$('dice');d.textContent=frase();d.className=S.fine==='vinta'||(!S.fine&&(ultimo==='balla'||ultimo==='serio'))?'bene':S.fine==='chiusa'||ultimo==='baccano'||ultimo==='tardi'?'male':'';
  $('guai').innerHTML='<b>Baccano</b>'+Array.from({length:BACCANI},(_,i)=>'<span class="lume'+(i<guai()?' on':'')+'">'+I('guaio')+'</span>').join('');$('guai').classList.toggle('allarme',rischio().puo);
  $('posti').innerHTML=(moltiplica()>1?'<span class="on">×'+moltiplica()+'</span>':'')+'<b>Porta</b><span>'+n+'</span><b>Pista</b><span'+(S.fine==='vinta'?' class="on"':'')+'>'+S.pista.length+'/'+S.posti+'</span>';
  // i quadri stanno nella sala (sala.js): qui si scrive solo la loro etichetta
  Sala.mostra(S.fine!=='chiusa',(e,t,c,i)=>{
    const h='<span>+'+vale(c,i)+I('festaK')+'</span>';if(t.innerHTML!==h)t.innerHTML=h;
    e.setAttribute('aria-label',Q[c.k].n);e.onclick=()=>scheda(c.k)},luci(),partenza);
  const a=$('apri'),c=$('chiudi');
  if(S.fine){a.innerHTML='<span>Avanti</span>'+(S.fine==='chiusa'?'':'<em>+'+resa().f+' festa</em>');c.hidden=true}
  else{a.innerHTML='<span>Balla'+I('destra')+'</span>';c.hidden=false;c.innerHTML='<span>'+I('sinistra')+'Resta</span>'}
  Musica.livello(S.fine==='chiusa'?0:S.fine==='vinta'?4:S.pista.length);Musica.drop(S.fine==='vinta');
}

/* ---- la carta da trascinare ---- */
const PED=document.createElement('div');PED.id='battito';PED.hidden=true;$('scena').appendChild(PED);
const C=document.createElement('div');C.id='carta';C.hidden=true;C.innerHTML='<div class="corpo-carta"><img alt="" draggable="false"><b class="si">BALLA!</b><b class="no">RESTA</b><span></span><i></i></div>';$('scena').appendChild(C);
const CORPO=C.firstChild,IMG=CORPO.querySelector('img'),NOME=CORPO.querySelector('span'),MICCIA=CORPO.querySelector('i');
const fermo=matchMedia('(prefers-reduced-motion:reduce)');
let cartaK=null,carta=null,trascina=null,nata=0;
// dx = di quanto e' spostata dal suo posto; anim = millisecondi per arrivarci (0 = subito)
function posa(dx,anim,giu){
  const g=Sala.geo.carta,m=fermo.matches?0:anim||0;
  C.style.transition=m?'transform '+m+'ms ease-out,opacity '+m+'ms':'none';
  C.style.width=g.w+'px';C.style.height=Sala.alt(g.w)+'px';
  C.style.transform='translate('+(g.x+dx)+'px,'+(g.y+Math.abs(dx)*.08+(giu||0))+'px) rotate('+Math.max(-18,Math.min(18,dx/14))+'deg)';
  C.querySelector('.si').style.opacity=Math.max(0,Math.min(1,dx/60));C.querySelector('.no').style.opacity=Math.max(0,Math.min(1,-dx/60));
}
/* il tempo, in battiti: segue la musica quando suona, altrimenti va da solo (si gioca anche a volume spento) */
const BPM=[104,112,118,124,132];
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
  const prima=battiti,b=conta(t);if(C.hidden){PED.hidden=true;return}
  // la miccia: il tempo per decidere. Si ferma con l'aiuto o una schermata aperta, e nelle due carte di lezione
  if(lezioni||!$('velo').hidden||!$('foglio').hidden)nata+=b-prima;
  const resta=Math.max(0,1-(b-nata)/SALE[room].tempo);
  MICCIA.hidden=!!lezioni;MICCIA.style.transform='scaleX('+resta.toFixed(3)+')';MICCIA.className=resta<.35?'poco':'';
  if(!resta&&!occupato&&!S.fine){trascina=null;decidi(null,0)}
  const p=passo(carta&&carta.moto,b),g=Sala.geo.carta,alto=Sala.alt(g.w),colpo=Math.pow(1-b%1,3);
  CORPO.style.transform='translateY('+(-p.su*24).toFixed(1)+'px) rotate('+(p.su*p.lato*7).toFixed(2)+'deg)';
  PED.hidden=false;PED.style.cssText='width:'+g.w*1.5+'px;height:'+g.w*.3+'px;transform:translate('+(g.x-g.w*.25)+'px,'+(g.y+alto-g.w*.2)+'px) scale('+(1+colpo*.12).toFixed(3)+');opacity:'+(.25+colpo*.75).toFixed(2);
}
requestAnimationFrame(danza);
function nuovaCarta(){
  occupato=false;
  if(S.fine||!S.coda.length){C.hidden=true;cartaK=carta=null;return}
  carta=S.coda[S.coda.length-1];cartaK=carta.k;nata=battiti;C.className='';IMG.src='o-'+cartaK+'.png';NOME.textContent=Q[cartaK].n;
  C.setAttribute('aria-label',Q[cartaK].n);
  C.hidden=false;C.style.opacity=0;posa(0,0,50);void C.offsetWidth;C.style.opacity=1;posa(0,170);
}
function decidi(destra,dx){
  if(occupato||S.fine||!carta||!$('velo').hidden||!$('foglio').hidden)return;
  Musica.avvia();
  if(lezioni&&destra!==carta.vuole){posa(0,150);C.classList.remove('dondola');void C.offsetWidth;C.classList.add('dondola');return}
  occupato=true;
  const g=Sala.geo.carta,k=cartaK,W=Sala.geo.W,via=()=>{posa(-W,260);C.style.opacity=0};
  dx=dx||(destra===null?0:destra?70:-70);finto=!carta.vuole&&!!carta.moto;const presto=battiti-nata<=PRESTO;
  ultimo=scegli(destra,presto);giocate++;
  if(lezioni&&!--lezioni){try{localStorage.setItem('pinacodisco-ritmo','1')}catch(e){}}
  let poi=300;
  if(ultimo==='balla'){
    // la carta diventa il quadro in pista: riparte da dove l'hai lasciata
    partenza={x:g.x+dx,y:g.y+Math.abs(dx)*.08,w:g.w};C.hidden=true;Musica.fx('evolvi');poi=900;
  }else if(ultimo==='baccano'||ultimo==='tardi'){
    posa(Math.sign(dx)*46,90);C.classList.add('male');Sala.reagisci('baccano');Musica.fx('shh');navigator.vibrate&&navigator.vibrate(60);setTimeout(via,520);poi=820;
  }else if(ultimo==='serio'){
    C.classList.add('bene');via();Musica.fx('carta','blue');poi=300;
  }else{
    // voleva ballare: se ne va gia' vestito da festa
    IMG.src='d-'+k+'.png';C.classList.add('disco');posa(-50,110);Musica.fx('tempo');setTimeout(via,480);poi=800;
  }
  carta=ultimo==='balla'?null:carta;
  render();partenza=null;
  if(S.fine){blocco=Date.now()+900;if(S.fine==='vinta')setTimeout(()=>Musica.fx('apri'),500);else if(S.fine==='chiusa'){Musica.fx('perso');navigator.vibrate&&navigator.vibrate([60,40,60])}}
  setTimeout(nuovaCarta,poi);
}
C.onpointerdown=e=>{if(occupato||S.fine)return;trascina={x:e.clientX,t:Date.now(),dx:0};try{C.setPointerCapture(e.pointerId)}catch(_){}};
C.onpointermove=e=>{if(!trascina)return;trascina.dx=e.clientX-trascina.x;posa(trascina.dx)};
C.onpointerup=C.onpointercancel=e=>{
  if(!trascina)return;const{dx,t}=trascina;trascina=null;
  const lontano=Math.abs(dx)>Math.min(80,Sala.geo.W*.2),svelto=Math.abs(dx)>28&&Date.now()-t<220;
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
function scheda(k){
  foglio('<div class="doppia"><figure><img src="o-'+k+'.png" alt=""><figcaption>Di giorno</figcaption></figure><figure><img src="d-'+k+'.png" alt=""><figcaption>Di notte</figcaption></figure></div><h3>'+Q[k].n+'</h3><p>Balla in pista.</p><button class="tasto scuro" id="fOk">Chiudi</button>');
  $('fOk').onclick=chiudiFoglio;
}
function aiuto(){
  const inCorso=S.sale.length||giocate;
  foglio('<h3>Come si gioca</h3><div class="passi"><div>'+I('destra').replace('class="i"','class="i" style="background:#ffd23f"')+'Il quadro si muove a tempo? Ha voglia di ballare: trascinalo a destra.</div><div>'+I('sinistra').replace('class="i"','class="i" style="background:#6fd3c8"')+'Sta fermo o va fuori tempo? A sinistra.</div><div>'+I('guaio')+'Decidi prima che finisca la miccia. Al terzo baccano la sala chiude.</div><div>'+I('stella')+'Riempi la pista: festa doppia. Risposte veloci di fila valgono di più.</div></div>'+
    '<div class="fila">'+(inCorso?'<button class="tasto scuro" id="fDaCapo">Ricomincia</button>':'')+'<button class="tasto" id="fOk">Ho capito</button></div>');
  $('fOk').onclick=chiudiFoglio;if(inCorso)$('fDaCapo').onclick=()=>{chiudiFoglio();partita()};
}

/* ---- tasti ---- */
$('apri').onclick=()=>{
  if(Date.now()<blocco)return;Musica.avvia();
  if(S.fine)return dopoSerata(chiudiSerata());
  decidi(true);
};
$('chiudi').onclick=()=>decidi(false);
const suonoIco=()=>{$('audio').innerHTML=I(Musica.on?'suono':'muto');$('audio').setAttribute('aria-label',Musica.on?'Spegni la musica':'Accendi la musica')};
$('audio').onclick=()=>{Musica.avvia();Musica.volume(!Musica.on);suonoIco()};
$('mappa').innerHTML=I('sale');$('mappa').setAttribute('aria-label','Come si gioca');suonoIco();
$('mappa').onclick=aiuto;
$('cNotte').setAttribute('aria-label','Sala');$('cBig').setAttribute('aria-label','Record');
// la riga sotto la sala: baccano a sinistra, porta e pista a destra
$('stelle').id='posti';$('strada').hidden=true;$('mazzo').hidden=true;

/* ---- schermate ---- */
function velo(html){const v=$('velo');v.hidden=false;v.innerHTML=html;return v}
function entraSala(i){room=i;serata();if(!i&&lezioni){lezioni=2;lezione()}Sala.azzera();incasso=false;ultimo=null;blocco=0;$('velo').hidden=true;render();Sala.muovi();nuovaCarta()}
// fra una sala e l'altra: quanto e' entrato, e chi aspetta nella prossima
function dopoSerata(r){
  C.hidden=true;render();
  if(room>=SALE.length-1)return finale();
  const prossima=room+1;
  velo('<div class="corpo"><div class="centro"><p>Sala '+(room+1)+' di '+SALE.length+'</p><h1>'+(r?'+'+r.f+' festa':'Sala chiusa')+'</h1><p>'+(r?(r.piena?'La sala balla: festa doppia! ':'')+'Da parte: '+S.festa+'.':'Niente festa stasera. Da parte: '+S.festa+'.')+'</p>'+ritratto(prossima)+'<p>Ora tocca a '+SALE[prossima].nome+'.<br>'+SALE[prossima].indizio+'</p></div></div>'+
    '<div class="piede"><button class="tasto" id="via">Sala '+(prossima+1)+'</button></div>');
  $('via').onclick=()=>entraSala(prossima);
}
function finale(){
  const nuovoRecord=S.festa>record,ballano=S.pieni.filter(Boolean).length;if(nuovoRecord){record=S.festa;scrivi(record)}
  velo('<div class="corpo"><div class="centro">'+ritratto(4,SALE[4].pose.ballo[0])+'<p>'+(ballano===SALE.length?'Tutto il museo balla!':ballano+(ballano===1?' sala':' sale')+' su '+SALE.length+(ballano===1?' balla':' ballano'))+'</p><h1>'+S.festa+' festa</h1><div class="conti">'+SALE.map((R,i)=>'<span class="'+(S.sale[i]==null?'no':S.pieni[i]?'si':'')+'"><b>'+(i+1)+'</b>'+(S.sale[i]==null?'chiusa':'+'+S.sale[i])+'</span>').join('')+'</div><p>'+(nuovoRecord?'Nuovo record!':'Record: '+record+'.')+'</p></div></div>'+
    '<div class="piede"><button class="tasto" id="via">Rigioca</button></div>');
  $('via').onclick=partita;
}
function partita(){room=0;S=nuovo();prima=0;giocate=0;entraSala(0)}

function copertina(){
  velo('<div class="corpo"><div class="centro">'+ritratto(0)+'<h1>Pinacodisco</h1><p>Di giorno museo, di notte club.</p>'+(record?'<p>Record: '+record+' festa.</p>':'')+'</div></div><div class="piede"><button class="tasto" id="via">Gioca</button></div>');
  $('via').onclick=()=>{Musica.avvia();$('velo').hidden=true;Sala.muovi();nuovaCarta()};
}
room=0;S=nuovo();serata();if(lezioni)lezione();render();copertina();
