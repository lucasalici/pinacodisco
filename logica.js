/* ---- Pinacodisco, le regole ----
   Un quadro alla volta si presenta alla porta. A destra se ha voglia di ballare, a sinistra se no.
   Chi ha voglia atterra con le luci. Chi non ne ha e' un guastafeste e si tradisce in un modo solo, il suo `trucco`:
     fermo   non si muove                      tempo   va fuori tempo
     nota    e' a tempo ma stona (note grigie) occhi   e' a tempo ma sbircia il guardasala
     ombra   e' a tempo ma la sua ombra no     nome    e' a tempo ma ha il cartellino di un altro
   Ogni sala ne aggiunge uno (`nuovo`): la prima carta della sala lo mostra, senza limite di tempo.
   - destra e aveva voglia: diventa Disco ed entra in pista. Ogni quadro in pista vale uno piu' del precedente.
   - destra e non aveva voglia: noia (nel codice si chiama ancora "baccano"). Alla terza noia il guardasala chiude e la festa della serata e' persa.
   - sinistra e non aveva voglia: giusto, +1 festa.
   - sinistra e aveva voglia: peccato, niente festa.
   - nessuna risposta in tempo: la festa si ferma, e' noia.
   Risposte giuste e veloci di fila moltiplicano la festa (x2 dopo tre, x3 dopo sei).
   Se la pista si riempie la sala balla e la festa della serata raddoppia. Se i quadri finiscono prima, si tiene quello che c'e'.
   Una partita sono cinque sale. Conta la festa messa da parte in tutto. */
const Q={
 orecchino:{n:"L'orecchino di perla"},
 lattaia:{n:'La lattaia'},
 bacio:{n:'Il bacio'},
 ninfee:{n:'Ninfee'},
 gioconda:{n:'La Gioconda'},
 vertumno:{n:'Vertumno'},
 girasoli:{n:'I girasoli'},
 meninas:{n:'Las Meninas'},
 ermellino:{n:"La dama con l'ermellino"},
 viandante:{n:'Il viandante'},
 notte:{n:'Notte stellata'},
 onda:{n:'La grande onda'},
 goulue:{n:'La Goulue'},
 cigno:{n:'Il cigno minacciato'},
 urlo:{n:"L'urlo"},
 ronda:{n:'La ronda di notte'},
 adamo:{n:'La creazione di Adamo'},
 autoritratto:{n:'Autoritratto di Van Gogh'},
 pioggia:{n:'Strada di Parigi, pioggia'},
 jatte:{n:'La Grande Jatte'},
 sorelle:{n:'Le due sorelle'},
 attore:{n:'L’attore Oniji'},
 danza:{n:'La lezione di danza'},
 manuel:{n:'Manuel e i gatti'},
 ippo:{n:'L’ippopotamo William'}};
const TUTTI=Object.keys(Q),INIZIO=TUTTI; // sala.js carica le immagini di tutti i quadri
// posti = quadri che servono in pista; scorta = quanti con voglia in piu'; seri = quanti senza voglia.
// anno = in che anno si balla: e' la musica della sala
// tempo = battiti per decidere: se scadono e' noia.
// moto: amp = quanto si muove chi ha voglia; raro = fa un salto ogni tanti battiti (quota = quanti di loro)
// trucchi = quanti guastafeste di ogni tipo (la somma fa seri); nuovo = l'indizio che arriva con la sala
const SALE=[
 {nome:'Il Signor Silenzio',anno:1974,posti:3,scorta:3,seri:3,tempo:8,moto:{amp:.8,raro:1,quota:0},trucchi:{fermo:2,tempo:1},indizio:'Atterra con le luci? Balla'},
 {nome:'La Signora Non-Toccare',anno:1977,posti:4,scorta:3,seri:4,tempo:8,moto:{amp:.6,raro:1,quota:0},trucchi:{fermo:1,tempo:1,nota:2},nuovo:'nota',indizio:'Chi finge stona: note grigie'},
 {nome:'Il Cordone Rosso',anno:1979,posti:5,scorta:2,seri:5,tempo:7,moto:{amp:.6,raro:1,quota:0},trucchi:{tempo:1,nota:1,occhi:3},nuovo:'occhi',indizio:'Chi finge sbircia il guardasala'},
 {nome:'Niente Flash',anno:1982,posti:6,scorta:2,seri:5,tempo:8,moto:{amp:.75,raro:2,quota:.3},trucchi:{nota:1,occhi:1,ombra:3},nuovo:'ombra',indizio:'Chi finge ha l’ombra ferma'},
 {nome:'Il Direttore',anno:1984,posti:7,scorta:1,seri:6,tempo:8,moto:{amp:.55,raro:2,quota:.3},trucchi:{tempo:1,nota:1,occhi:1,ombra:1,nome:2},nuovo:'nome',indizio:'Chi finge ha il nome sbagliato'}];
// i cartellini falsi si scelgono fra i quadri che si raccontano da soli: si vede subito che non c'entrano
const PARLANTI=['girasoli','cigno','onda','orecchino','ippo','lattaia','notte','bacio','ermellino','pioggia','danza','ninfee'];
// i fogli g1-g5.png hanno le stesse sette pose per tutti i guardasala; passo = quanto si sposta lo sfondo da una posa all'altra
const POSE={fermo:0,avviso:1,chiude:2,ballo:[3,4],noia:[5,6],passo:100/6};
// a ogni sbaglio il guardasala si annoia a modo suo e lo dice
const SBUFFI=[
 ['Le quattro e dodici. Erano le quattro e dodici anche prima.','Io guardo l’orologio. L’orologio guarda me.','Manca un’ora alla chiusura. Da tre ore.','Silenzio! Ah no, c’era già.'],
 ['Pulisco gli occhiali. Magari mi sono persa qualcosa.','Ho spolverato anche la polvere.','Non toccate. Tanto non succede niente.','Bella cornice. Il resto è fermo.'],
 ['Trecentododici piastrelle. Una è storta.','Ho perso il conto. Ricomincio: una, due...','Da qui al corridoio sono quaranta passi. Li ho fatti tutti.','Questo cordone è più vivace di voi.'],
 ['Ho visto estintori più allegri.','Niente flash. Niente festa. Niente di niente.','Con gli occhiali scuri non si vede che guardo altrove.','Quasi quasi conto le mie unghie. Dieci.'],
 ['Rileggo il catalogo. Finisce uguale.','Metto a verbale: sala cinque, noia.','Ho inaugurato mostre di chiodi più movimentate.','A pagina ottanta succede qualcosa. Qui no.']];
const BACCANI=3,PIENA=2,PRESTO=4; // PRESTO = entro quanti battiti una risposta conta come veloce
let S,room=0;
const mischia=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// S.festa e' la festa messa da parte; S.sale l'incasso di ogni sala (null = chiusa), S.pieni dice quali sale hanno ballato
function nuovo(){return{festa:0,sale:[],pieni:[],posti:SALE[room].posti,coda:[],pista:[],baccani:0,stasera:0,fila:0,fine:null,smascherati:0,pulite:0,massimo:1}}
// il movimento di un quadro: null = sta fermo. vel = battiti suoi per ogni battito di musica, sfasa = ritardo in battiti
function movimento(trucco){
  const m=SALE[room].moto,seme=Math.random()*60|0;
  if(trucco==='fermo')return null;
  if(trucco!=='tempo')return{amp:m.amp,vel:1,sfasa:0,ogni:Math.random()<m.quota?m.raro:1,seme};
  return{amp:Math.max(.7,m.amp),vel:Math.random()<.5?.75:1.3,sfasa:Math.random(),ogni:1,seme};
}
// chi = quadri da invitare di sicuro fra quelli che hanno voglia (le carte che mancano all'album, l'ospite della sfida)
function serata(chi=[]){
  const R=SALE[room],si=R.posti+R.scorta,inv=chi.filter(k=>Q[k]).slice(0,Math.min(3,si)),k=inv.concat(mischia(TUTTI.filter(k=>!inv.includes(k))));
  S.posti=R.posti;S.pista=[];S.baccani=0;S.stasera=0;S.fila=0;S.fine=null;
  const tr=mischia(Object.entries(R.trucchi).flatMap(([t,n])=>Array(n).fill(t)));
  S.coda=mischia(k.slice(0,si+R.seri).map((k,i)=>{const vuole=i<si,trucco=vuole?null:tr[i-si],c={k,vuole,trucco,moto:movimento(trucco)};if(trucco==='nome')c.nome=Q[mischia(PARLANTI.filter(p=>p!==k))[0]].n;return c}));
  // la carta di prova: il primo ad arrivare mostra l'indizio nuovo
  if(R.nuovo){const i=S.coda.findIndex(c=>c.trucco===R.nuovo),c=S.coda.splice(i,1)[0];c.prova=true;S.coda.push(c)}
}
// la prima volta: in cima alla fila un quadro che vuole ballare, poi uno fermo, poi uno in piu' che si muove fuori tempo
function lezione(){
  const a=S.coda.findIndex(c=>c.vuole),uno=S.coda.splice(a,1)[0],b=S.coda.findIndex(c=>!c.vuole&&!c.moto),due=S.coda.splice(b,1)[0];
  uno.moto={amp:1.2,vel:1,sfasa:0,ogni:1,seme:0};const tre={trucco:'tempo',k:TUTTI.find(k=>k!==uno.k&&k!==due.k&&!S.coda.some(c=>c.k===k)),vuole:false,moto:{amp:1,vel:1.3,sfasa:0,ogni:1,seme:0}};S.coda.push(tre,due,uno);
}
const guai=()=>S.baccani;
const piena=()=>S.pista.length>=S.posti;
const moltiplica=()=>1+Math.min(2,Math.floor(S.fila/3));
const vale=c=>c.v;
const disco=()=>false; // sala.js lo chiede per il colore del lampo
const resa=()=>({f:S.fine==='chiusa'?0:piena()?S.stasera*PIENA:S.stasera,piena:piena()});
// il quadro alla porta va a destra (balla) o a sinistra (resta). Risponde: 'balla', 'baccano', 'serio' o 'perso'.
// destra = null: il tempo e' scaduto ('tardi')
function scegli(destra,presto){
  if(S.fine||!S.coda.length)return null;
  const c=S.coda.pop();let esito;
  if(destra===null){S.fila=0;S.baccani++;esito='tardi'}else if(destra===c.vuole){
    if(presto)S.fila++;
    const v=(destra?room+1+S.pista.length:1)*moltiplica();S.stasera+=v;
    if(destra){S.pista.push({k:c.k,v});esito='balla'}else{esito='serio';S.smascherati++}
  }else{S.fila=0;if(destra){S.baccani++;esito='baccano'}else esito='perso'}
  S.massimo=Math.max(S.massimo,moltiplica());
  S.fine=S.baccani>=BACCANI?'chiusa':piena()?'vinta':S.coda.length?null:'finita';
  return esito;
}
// si chiude la serata: quello che c'e' va da parte. A sala chiusa non si incassa niente.
function chiudiSerata(){const r=S.fine==='chiusa'?null:resa();S.sale[room]=r?r.f:null;S.pieni[room]=!!(r&&r.piena);if(r&&r.piena&&!S.baccani)S.pulite++;if(r)S.festa+=r.f;return r}
// ancora un baccano e la sala chiude?
const rischio=()=>({puo:!S.fine&&S.baccani>=BACCANI-1});
