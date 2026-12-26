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
 occhio:['.........','..kkkkk..','.kwwwwwk.','kwwkkkwwk','kwwkkkwwk','.kwwwwwk.','..kkkkk..','.........','.........']};
const ICO={};for(const n in DIS){const c=document.createElement('canvas');c.width=c.height=9;const x=c.getContext('2d');DIS[n].forEach((r,j)=>[...r].forEach((ch,i)=>{if(PAL[ch]){x.fillStyle=PAL[ch];x.fillRect(i,j,1,1)}}));ICO[n]=c.toDataURL()}
// versioni scure, per i fondi chiari
for(const n of['festa','big','stella','guaio']){const c=document.createElement('canvas');c.width=c.height=9;const x=c.getContext('2d');DIS[n].forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'){if(n==='guaio'&&ch==='k')return;x.fillStyle=PAL.k;x.fillRect(i,j,1,1)}}));ICO[n+'K']=c.toDataURL()}
const I=n=>'<img class="i" src="'+ICO[n]+'" alt="">';

/* ---- sale vinte ---- */
let aperte=0;
const leggi=()=>{try{return Math.min(5,+localStorage.getItem('pinacodisco-porta')||0)}catch(e){return 0}};
const scrivi=n=>{try{localStorage.setItem('pinacodisco-porta',n)}catch(e){}};
aperte=leggi();
// ritratto del guardasala ritagliato dal foglio delle pose
const COLONNE=[6,7,9,13,13];
const ritratto=i=>'<div class="ritratto" style="background-image:url(s'+(i+1)+'-guardia.png);background-size:'+COLONNE[i]*100+'% 300%;background-position:'+(SALE[i].pose.fermo/(COLONNE[i]-1)*100)+'% 0"></div>';

/* ---- tavolo ---- */
const nomeG=()=>SALE[room].nome;
// chi e' arrivato insieme a Il bacio, scritto per esteso
const conBacio=()=>portati.length?'Il bacio ha portato '+portati.map(k=>Q[k].n).join(' e '):'';
function frase(){
  const con=conBacio(),r=rischio();
  if(S.fine==='chiusa'&&S.perche!=='piena'&&con)return con+': troppo baccano, la sala chiude!'+(S.perso?' Perdi '+S.perso+' festa.':'');
  if(S.fine==='chiusa')return S.perche==='piena'?'Il bacio ha portato un quadro di troppo: chiuso!'+(S.perso?' Perdi '+S.perso+' festa.':''):'Troppo baccano: '+nomeG()+' chiude!'+(S.perso?' Perdi '+S.perso+' festa.':'');
  if(S.fine==='vinta')return(S.via===2?SALE[room].strada.nome+': ce l\'hai fatta.':'Tre capolavori in pista.')+' La sala è tua!';
  if(S.scelta)return'Chi deve uscire? Tocca un quadro.';
  if(S.occhio){const q=Q[S.coda[S.coda.length-1]];return'Alla porta c\'è: '+q.n+(q.g?' (fa baccano)':q.stella?' (capolavoro)':'')+'.'+(r.p===1?' Se entra, la sala chiude.':'')}
  if(sospeso)return'Chi c\'è alla porta?';
  if(bancaVicina())return'Se incassi ora arrivi a '+(S.festa+resa().f)+' festa da parte: la sala balla!';
  // perche' la fila si e' fermata anche se la sala non puo' chiudere
  const motivo=S.pista.length>=S.posti?'Pista piena: incassa la serata.':fila||!puoCalare()?'':quiete()?'Serata tranquilla: se incassi ora, +'+QUIETE+' festa.':'Se entra un altro quadro puoi perdere festa.';
  if(!r.puo&&(con||nuovaCoppia||parteOra))return((con?con+'.':nuovaCoppia?(motivo?'Coppia Disco!':'Coppia Disco: '+Q[nuovaCoppia].n+' vale il doppio!'):'Parte la musica!')+' '+motivo).trim();
  if(S.pista.length>=S.posti)return motivo;
  if(r.puo){
    // perche' si rischia: un altro baccano, Il bacio che entra in due, o tutti e due
    const liberi=S.posti-S.pista.length,bacio=liberi<2&&allaPorta().some(k=>Q[k].porta),rumore=guai()===2&&allaPorta().some(k=>Q[k].g);
    if(con)return con+': '+(rumore?'ancora un baccano e la sala chiude.':'ora resta un posto solo.');
    if(rumore&&bacio)return'Se arriva un baccano, o Il bacio in due per un posto solo, la sala chiude.';
    if(rumore)return nomeG()+' ti guarda: ancora un baccano e chiude.';
    return bacio?'Resta un posto solo: Il bacio entra in due. Se arriva, la sala chiude.':'Il bacio può portare un altro Bacio: se non ci stanno tutti, la sala chiude.';
  }
  if(guai()===2&&S.coda.length)return'Due baccani, ma alla porta nessuno ne fa più.';
  if(!S.coda.length)return'Sono entrati tutti: incassa la serata.';
  if(!S.pista.length)return'Apri la porta e guarda chi arriva.';
  if(quiete())return'Serata tranquilla: se incassi ora, +'+QUIETE+' festa.';
  return motivo;
}
let nuovaCoppia=null,prima={f:0,b:0},parteOra=false,incasso=false,portati=[],fila=0,sospeso=0;
// la pinacoteca diventa discoteca: dal terzo quadro tutta la pista passa in Disco
const FESTA=3;
const inFesta=()=>S.fine!=='chiusa'&&(incasso||S.fine==='vinta'||S.pista.length>=FESTA);
const attivo=c=>!c.usato&&!S.fine&&(Q[c.k].fuori||(Q[c.k].sbircia&&S.coda.length&&!S.occhio));
// il rischio in parole: "2 su 7 chiudono la sala". Se dipende da chi arriva con Il bacio, e' una probabilita': "1 volta su 3 chiude"
function quota(p,n){
  if(p==null)return'può chiudere la sala';
  if(p>.999)return'chiude di sicuro';
  const k=p*n;if(Math.abs(k-Math.round(k))<1e-6)return Math.round(k)+' su '+n+(k<1.5?' chiude':' chiudono')+' la sala';
  let a=1,b=Math.round(1/p);if(b<=10)for(b=2;b<10&&Math.abs(Math.round(p*b)/b-p)>.02;b++);
  a=Math.max(1,Math.round(p*b));return a+(a>1?' volte su ':' volta su ')+b+' chiude';
}
function render(){
  const R=SALE[room],r=resa(),n=S.coda.length,risk=rischio(),ng=S.coda.filter(k=>Q[k].g).length;
  $('cNotte').innerHTML=I('luna')+S.notte+'<small>/'+R.notti+'</small>';
  $('cFesta').innerHTML=I('festa')+S.festa;$('cBig').innerHTML=I('big')+S.big;
  for(const[id,k,v]of[['cFesta','f',S.festa],['cBig','b',S.big]]){$(id).classList.remove('su');if(v>prima[k]){void $(id).offsetWidth;$(id).classList.add('su')}prima[k]=v}
  const d=$('dice');d.textContent=frase();d.className=S.fine==='vinta'||(nuovaCoppia&&!S.fine&&!risk.puo)?'bene':S.fine==='chiusa'||risk.puo?'male':'';
  const azione=(t,f)=>{const b=document.createElement('button');b.className='mini';b.textContent=t;b.onclick=f;d.appendChild(b)};
  if(S.occhio&&!S.fine)azione('Lascialo alla porta',()=>{lascia();render()});
  if(S.scelta)azione('Annulla',()=>{S.scelta=null;render()});
  const lumi=(n,v,ico)=>Array.from({length:n},(_,i)=>'<span class="lume'+(i<v?' on':'')+'">'+I(ico)+'</span>').join('');
  $('guai').innerHTML='<b>Baccano</b>'+lumi(3,guai(),'guaio');$('guai').classList.toggle('allarme',risk.puo);
  $('stelle').innerHTML='<b>Stelle</b>'+lumi(STELLE,stelle(),'stella');
  $('strada').innerHTML='<b>Oppure</b>'+passi().map(([n,ha,serve])=>'<span'+(ha>=serve?' class="on"':'')+'>'+n+' '+ha+'/'+serve+'</span>').join('');
  // i quadri stanno nella sala (sala.js): qui si scrive solo la loro etichetta
  Sala.mostra(inFesta(),(e,t,c,i)=>{const q=Q[c.k];e.className+=(q.g?' guaio':q.stella?' stella':'')+(disco(c)?' disco':'')+(S.scelta?' bersaglio':attivo(c)?' usa':'');
    const v=q.stella?I('stellaK'):q.b?(vale(c,i)?vale(c,i)+I('festaK')+biglietti(c):'+'+biglietti(c))+I('bigK'):'+'+vale(c,i)+I('festaK');
    const h='<span'+(q.b&&vale(c,i)?' class="due"':'')+'>'+v+(q.calma?'<b class="calma">calma</b>':'')+'</span>'+(disco(c)?'<b class="per2">×2</b>':'')+(R.strada.novita&&novita(c.k)?'<b class="novita">novità</b>':'');
    if(t.innerHTML!==h)t.innerHTML=h;
    e.setAttribute('aria-label',q.n);
    e.onclick=()=>{const i=S.pista.indexOf(c);if(i<0)return;if(S.scelta){nuovaCoppia=null;portati=[];S.scelta.usato=true;fuori(i);dopo()}else scheda(c.k,c)}});
  $('mazzo').innerHTML='Alla porta: '+n+(n===1?' quadro':' quadri')+(R.cieco?' · baccano ?':' · '+ng+(ng===1?' fa':' fanno')+' baccano').replace('0 fanno baccano','nessun baccano');
  const a=$('apri'),c=$('chiudi');
  if(S.fine){a.innerHTML='<span>Avanti</span>';a.disabled=false;c.hidden=true}
  else{const pieno=S.pista.length>=S.posti;a.disabled=pieno||!n;
    a.innerHTML='<span>'+I('porta')+(sospeso?'Si apre…':fila?'Entrano…':'Apri la porta')+'</span><em>'+(pieno?'pista piena':!n?'non c\'è nessuno':fila||sospeso?'tocca: più veloce':risk.puo?quota(risk.p,n):puoCalare()?'puoi perdere festa':'nessun rischio')+'</em>';
    c.hidden=false;c.disabled=!S.pista.length;
    c.innerHTML='<span>'+I('incassa')+'Incassa</span><em>+'+r.f+' festa'+(r.q?' (tranquilla)':r.b?' · +'+r.b+' bigl.':'')+'</em>'}
  a.classList.toggle('rischio',!S.fine&&risk.puo);
  if(incasso){a.disabled=true;c.disabled=true}
  Musica.livello(S.fine==='chiusa'?0:S.pista.length);Musica.drop(S.fine==='vinta'||stelle()===2);
}

/* ---- il foglio dal basso ---- */
function foglio(html){if(fermaFila())render();const f=$('foglio');f.hidden=false;f.firstElementChild.innerHTML=html;f.firstElementChild.scrollTop=0;return f}
const chiudiFoglio=()=>{$('foglio').hidden=true};
$('foglio').onclick=e=>{if(e.target===$('foglio'))chiudiFoglio()};
addEventListener('keydown',e=>{if(e.key==='Escape')chiudiFoglio()});
function scheda(k,c){
  const q=Q[k],usa=c&&attivo(c);
  const f=foglio('<div class="doppia"><figure><img src="o-'+k+'.png" alt=""><figcaption>Di giorno</figcaption></figure><figure><img src="d-'+k+'.png" alt=""><figcaption>Di notte</figcaption></figure></div><h3>'+q.n+'</h3><p>'+q.e+'.</p>'+(c&&disco(c)?'<p>Coppia Disco: stasera raccoglie di più.</p>':'')+
    (usa?'<button class="tasto due" id="fUsa">'+(q.fuori?'Fai uscire un quadro':'<span>'+I('occhio')+'Guarda alla porta</span>')+'</button>':c&&c.usato?'<p>Già usato stasera.</p>':'')+
    '<button class="tasto scuro" id="fOk">Chiudi</button>');
  $('fOk').onclick=chiudiFoglio;
  if(usa)$('fUsa').onclick=()=>{chiudiFoglio();if(q.fuori)S.scelta=c;else{c.usato=true;S.occhio=true}render()};
}
function contenuto(){
  const n={};S.coda.forEach(k=>n[k]=(n[k]||0)+1);
  const m=S.coda.length;
  foglio('<h3>Ancora alla porta</h3>'+(m&&SALE[room].cieco?'<p>'+(m===1?'Resta 1 quadro':'Restano '+m+' quadri')+'. Qui non sai quali.</p>':m?'<div class="conto">'+Object.keys(n).map(k=>'<figure class="'+(Q[k].g?'g':'')+'"><img src="o-'+k+'.png" alt="'+Q[k].n+'"><figcaption>×'+n[k]+'</figcaption></figure>').join('')+'</div><p>Entrano in ordine casuale. Il bordo rosso fa baccano.</p>':'<p>Sono entrati tutti.</p>')+'<button class="tasto scuro" id="fOk">Chiudi</button>');
  $('fOk').onclick=chiudiFoglio;
}
function aiuto(){
  foglio('<h3>Come si gioca</h3><div class="passi"><div>'+I('porta').replace('class="i"','class="i" style="background:#ffd23f"')+'Apri la porta: i quadri entrano uno dopo l\'altro. La fila si ferma da sola quando rischi qualcosa.</div><div>'+I('festa')+'Incassa quando vuoi. La festa compra quadri. Se la sala chiude ne perdi metà.</div><div>'+I('big')+'I biglietti comprano posti. In bottega, un solo acquisto a notte.</div><div>'+I('guaio')+'Al terzo baccano, o se Il bacio non trova posto per due, la sala chiude. Il tasto diventa rosso e ti dice quanto rischi.</div><div>'+I('stella')+'Vinci con 3 capolavori in pista. Ogni sala ha anche una seconda strada: la leggi sotto le stelle.</div><div>'+I('luna')+'Tre quadri o più senza baccano: serata tranquilla, +3 festa.</div><div>'+I('suono').replace('class="i"','class="i" style="background:#a3369b"')+'Dal terzo quadro parte la musica e la pista passa in Disco. Due quadri uguali valgono il doppio.</div></div><button class="tasto" id="fOk">Ho capito</button>');
  $('fOk').onclick=chiudiFoglio;
}

/* ---- mosse ---- */
function dopo(){
  if(S.fine==='vinta'){Musica.fx('apri');aperte=Math.max(aperte,room+1);scrivi(aperte)}
  else if(S.fine==='chiusa'){Musica.fx('perso');navigator.vibrate&&navigator.vibrate([60,40,60])}
  else if(rischio().puo){Musica.fx('shh');navigator.vibrate&&navigator.vibrate(40)}
  render();
}
let ultimo=0,blocco=0;
/* la fila: un tocco apre la porta e i quadri entrano uno dopo l'altro, finche' l'ingresso dopo non mette a rischio
   qualcosa (siFerma, in logica.js). Un altro tocco sul tasto fa entrare subito il prossimo; toccare la sala, un quadro o Incassa ferma tutto. */
const PASSO={entra:800,parte:2200,balla:1480,insieme:170},ATTESA=780;
function fermaFila(){
  if(!fila&&!sospeso)return false;
  clearTimeout(fila);clearTimeout(sospeso);if(sospeso){Sala.suspense(false);Musica.piano(false)}fila=sospeso=0;return true;
}
function ingresso(inFila){
  const era=rischio().puo,n=S.pista.length,gia=new Set(S.pista.filter(disco).map(c=>c.k));apri();const arrivati=S.pista.slice(n).map(c=>c.k);if(!arrivati.length)return;
  portati=Q[arrivati[0]].porta?arrivati.slice(1):[];
  const nasce=S.pista.find(c=>disco(c)&&!gia.has(c.k));nuovaCoppia=nasce&&!S.fine?nasce.k:null;parteOra=!S.fine&&n<FESTA&&S.pista.length>=FESTA;if(nuovaCoppia||parteOra)setTimeout(()=>Musica.fx('evolvi'),120);
  const ora=rischio().puo;
  if(!S.fine&&!(ora&&!era))Musica.fx('carta',Q[S.pista[S.pista.length-1].k].g?'red':'blue');
  if(!siFerma())fila=setTimeout(()=>{fila=0;ingresso(true)},(parteOra?PASSO.parte:S.pista.length>=FESTA?PASSO.balla:PASSO.entra)+portati.length*PASSO.insieme);
  // chi sta toccando in fretta non deve aprire per sbaglio una porta rischiosa, ne' saltare il finale
  blocco=S.fine?Date.now()+700:inFila&&ora?Date.now()+600:0;
  dopo();
}
$('apri').onclick=()=>{
  const ora=Date.now();if(ora-ultimo<250||ora<blocco)return;ultimo=ora;   // niente doppi tocchi per sbaglio
  if(S.fine==='chiusa')return panchina();if(S.fine==='vinta')return finale(true);
  if(incasso)return;
  if(fermaFila())return ingresso(true);
  // c'e' un rischio e non si sa chi arriva: il gioco rallenta
  const r=rischio();
  if(r.puo&&r.p!==1){nuovaCoppia=null;parteOra=false;sospeso=setTimeout(()=>{fermaFila();ingresso()},ATTESA);Sala.suspense(true);Musica.piano(true);return render()}
  ingresso();
};
$('scena').onclick=()=>{if(fermaFila())render()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&fermaFila())render()});
$('chiudi').onclick=()=>{if(incasso||Date.now()-ultimo<350)return;fermaFila();portati=[];nuovaCoppia=null;parteOra=false;
  // ultimo ballo: la pista si accende anche se era ancora mezza vuota, poi si va in bottega
  const gia=!Sala.daAccendere();incasso=true;render();Musica.fx(gia?'scudo':'evolvi');
  setTimeout(()=>{incasso=false;const r=chiudiSerata();if(S.fine==='vinta')return dopo();if(S.notte>=SALE[room].notti)return finale(false);negozio(r)},gia?600:1300)};
$('mazzo').onclick=contenuto;
$('strada').onclick=()=>{const s=SALE[room].strada;foglio('<h3>'+s.nome+'</h3><p>'+s.testo+'</p><p>'+s.nota+'</p><p>Vinci così, oppure con '+STELLE+' capolavori in pista.</p><button class="tasto scuro" id="fOk">Chiudi</button>');$('fOk').onclick=chiudiFoglio};
const suonoIco=()=>{$('audio').innerHTML=I(Musica.on?'suono':'muto');$('audio').setAttribute('aria-label',Musica.on?'Spegni la musica':'Accendi la musica')};
$('audio').onclick=()=>{Musica.avvia();Musica.volume(!Musica.on);suonoIco()};
$('mappa').innerHTML=I('sale');suonoIco();
$('mappa').onclick=()=>{
  if(S.notte===1&&!S.pista.length)return mappa();
  foglio('<h3>Lasci la sala?</h3><p>La partita in corso va persa.</p><div class="fila"><button class="tasto scuro" id="fNo">Resta</button><button class="tasto" id="fSi">Esci</button></div>');
  $('fNo').onclick=chiudiFoglio;$('fSi').onclick=()=>{chiudiFoglio();mappa()};
};

/* ---- schermate ---- */
function velo(html){fermaFila();const v=$('velo');v.hidden=false;v.innerHTML=html;return v}
function domani(){S.notte++;serata();portati=[];Sala.azzera();parteOra=false;$('velo').hidden=true;render()}
const prezzo=(costo,ha,ico,az)=>'<button class="tasto" data-az="'+az+'"'+(ha>=costo?'':' disabled')+' aria-label="Compra per '+costo+'"><span>'+I(ico)+costo+'</span></button>';
function negozio(r){
  const st=SALE[room].strada,quanti=n=>n?' ×'+n:'',fin=k=>copie(k)>=COPIE;
  const compraK=k=>fin(k)?'<button class="tasto" disabled>Ne hai '+COPIE+'</button>':prezzo(Q[k].costo,S.speso?-1:S.festa,'festaK',k);
  const figura=k=>'<button class="fig" data-q="'+k+'" aria-label="Guarda '+Q[k].n+'"><img src="d-'+k+'.png" alt="">'+(st.novita&&novita(k)&&!copie(k)?'<b class="novita">novità</b>':'')+'</button>';
  const B=S.offerta,vecchio=$('velo').querySelector('.corpo'),y=r&&r.resta&&vecchio?vecchio.scrollTop:0;
  const v=velo('<div class="testa bassa"><div class="insegna"><h1>Bottega</h1><div class="chip" aria-label="Festa">'+I('festa')+S.festa+'</div><div class="chip" aria-label="Biglietti">'+I('big')+S.big+'</div></div>'+
    '<p>'+(r?'+'+r.f+' festa'+(r.b?', +'+r.b+(r.b>1?' biglietti':' biglietto'):''):'Niente incasso')+'. '+(S.speso?'Per stanotte basta così.':'Scegli una cosa sola.')+'</p></div>'+
    '<div class="corpo bottega"><p class="scelta strada">Vinci con <b>'+STELLE+' capolavori</b>, oppure: <b>'+st.testo[0].toLowerCase()+st.testo.slice(1)+'</b>'+(st.banca?' Ora ne hai '+S.festa+'.':'')+'</p><div class="fissi">'+
    B.filter(k=>Q[k].stella).map(k=>'<div class="merce oro"><div>'+figura(k)+compraK(k)+'</div><strong>'+Q[k].n+quanti(copie(k))+'</strong><small>'+(Q[k].g?'fa baccano':'non fa baccano')+'</small></div>').join('')+
    '<div class="merce"><div><div class="fig quanti">'+S.posti+'</div>'+(S.posti<MAXPOSTI?prezzo(costoPosto(),S.speso?-1:S.big,'bigK','posto'):'')+'</div><strong>'+(S.posti<MAXPOSTI?'Un posto in più':'Posti al completo')+'</strong><small>ora sono '+S.posti+'</small></div></div>'+
    '<h2>In vetrina stanotte</h2>'+B.filter(k=>!Q[k].stella).map(k=>'<div class="merce lunga">'+figura(k)+'<div><strong>'+Q[k].n+quanti(copie(k))+'</strong><small>'+Q[k].e+'</small></div>'+compraK(k)+'</div>').join('')+'</div>'+
    '<div class="piede"><button class="tasto due" data-az="via"><span>'+I('luna')+'Notte '+(S.notte+1)+' di '+SALE[room].notti+'</span></button></div>');
  v.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>scheda(b.dataset.q));
  v.querySelector('.corpo').scrollTop=y;
  v.querySelectorAll('[data-az]').forEach(b=>b.onclick=()=>{const a=b.dataset.az;if(a==='via')return domani();a==='posto'?allarga():compra(a);Musica.fx('tempo');render();negozio({...(r||{f:0,b:0}),resta:true})});
}
function panchina(){
  const tipi=[...new Set(S.pista.map(c=>c.k))];
  const v=velo('<div class="testa"><h1>Sala chiusa</h1><p>Un quadro va in deposito: domani non viene. Quale?</p></div><div class="corpo"><div class="griglia">'+tipi.map(k=>'<div class="merce"><img class="q" src="o-'+k+'.png" alt=""><strong>'+Q[k].n+'</strong><small>'+Q[k].e+'</small><button class="tasto" data-k="'+k+'">In deposito</button></div>').join('')+'</div></div>');
  v.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S.panchina=b.dataset.k;if(S.notte>=SALE[room].notti)return finale(false);negozio(null)});
}
function finale(vinta){
  const ultima=room===4;
  velo('<div class="corpo"><div class="centro">'+ritratto(room)+'<h1>'+(vinta?(ultima?'Il museo balla!':'La sala balla!'):'La festa è finita')+'</h1><p>'+(vinta?(S.via===2?SALE[room].strada.nome+', alla notte '+S.notte+'.':'Tre capolavori alla notte '+S.notte+'.'):SALE[room].notti+' notti, ma nessuna delle due strade è arrivata in fondo.')+'</p></div></div>'+
    '<div class="piede">'+(vinta&&ultima?'':'<button class="tasto scuro" id="sale">Le sale</button>')+'<button class="tasto" id="poi">'+(vinta?(ultima?'Le sale':'Prossima sala'):'Riprova')+'</button></div>');
  $('poi').onclick=()=>vinta?(ultima?mappa():entraSala(room+1)):entraSala(room);if($('sale'))$('sale').onclick=mappa;
}
function entraSala(i){
  fermaFila();portati=[];room=i;S=nuovo();serata();Sala.azzera();parteOra=false;incasso=false;nuovaCoppia=null;prima={f:0,b:0};render();
  const R=SALE[i];
  velo('<div class="corpo"><div class="centro"><p>Sala '+(i+1)+' di 5</p>'+ritratto(i)+'<h1>'+R.nome+'</h1><p>'+R.regola+'</p><p>Hai '+R.notti+' notti e due strade per vincere.</p><div class="strade"><div>'+I('stella')+STELLE+' capolavori in pista</div><em>oppure</em><div>'+I('festa')+R.strada.testo+'</div></div></div></div><div class="piede"><button class="tasto scuro" id="indietro">Indietro</button><button class="tasto" id="via">Entra</button></div>');
  $('via').onclick=()=>{Musica.avvia();$('velo').hidden=true;Sala.muovi()};$('indietro').onclick=mappa;
}
function mappa(){
  const v=velo('<div class="testa"><h1>Pinacodisco</h1><p>Di giorno museo, di notte club.</p></div><div class="corpo">'+SALE.map((R,i)=>{const ok=i<=aperte,vinta=i<aperte;
    return'<button class="sala'+(vinta?' vinta':ok?'':' chiusa')+'" data-s="'+i+'"'+(ok?'':' disabled')+'>'+ritratto(i)+'<div><strong>'+(i+1)+'. '+R.nome+'</strong><small>'+(ok?R.regola:'Vinci la sala prima')+'</small></div>'+(vinta?I('stella'):ok?I('porta').replace('class="i"','class="i" style="background:#ffd23f"'):'')+'</button>'}).join('')+
    '</div><div class="piede"><button class="tasto scuro" id="come">Come si gioca</button></div>');
  v.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>entraSala(+b.dataset.s));$('come').onclick=aiuto;
}
room=0;S=nuovo();serata();render();mappa();
