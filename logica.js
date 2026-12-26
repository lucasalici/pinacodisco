/* ---- Pinacodisco, le regole ----
   Un quadro alla volta si presenta alla porta. A destra se ha voglia di ballare, a sinistra se no.
   Si capisce da come si muove: chi ha voglia va a tempo di musica. Chi sta fermo, o va fuori tempo, non ne ha.
   Di sala in sala l'indizio e' piu' difficile: movimento piccolo, finti che vanno fuori tempo, salti ogni tanto.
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
// tempo = battiti per decidere: se scadono e' noia.
// moto: amp = quanto si muove chi ha voglia; raro = fa un salto ogni tanti battiti (quota = quanti di loro);
//       finti = quanti fra quelli senza voglia si muovono lo stesso, fuori tempo o in controtempo
const SALE=[
 {nome:'Il Signor Silenzio',posti:3,scorta:3,seri:3,tempo:8,moto:{amp:.8,raro:1,quota:0,finti:.34},indizio:'Atterra con le luci? Balla'},
 {nome:'La Signora Non-Toccare',posti:4,scorta:3,seri:3,tempo:7,moto:{amp:.4,raro:1,quota:0,finti:.5},indizio:'Salti piccoli: guarda solo le luci'},
 {nome:'Il Cordone Rosso',posti:5,scorta:2,seri:4,tempo:6,moto:{amp:.55,raro:1,quota:0,finti:.75},indizio:'Molti fingono: fidati delle luci'},
 {nome:'Niente Flash',posti:6,scorta:2,seri:5,tempo:8,moto:{amp:.7,raro:3,quota:1,finti:.8},indizio:'Salta ogni tre luci: aspettalo'},
 {nome:'Il Direttore',posti:7,scorta:1,seri:5,tempo:6,moto:{amp:.42,raro:2,quota:.5,finti:1},indizio:'Nessuno sta fermo: segui le luci'}];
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
function nuovo(){return{festa:0,sale:[],pieni:[],posti:SALE[room].posti,coda:[],pista:[],baccani:0,stasera:0,fila:0,fine:null}}
// il movimento di un quadro: null = sta fermo. vel = battiti suoi per ogni battito di musica, sfasa = ritardo in battiti
function movimento(vuole,finto){
  const m=SALE[room].moto,seme=Math.random()*60|0;
  if(vuole)return{amp:m.amp,vel:1,sfasa:0,ogni:Math.random()<m.quota?m.raro:1,seme};
  if(!finto)return null;
  const tipo=m.raro>1&&Math.random()<.5?{vel:1,sfasa:.5,ogni:m.raro}:{vel:Math.random()<.5?.75:1.3,sfasa:Math.random(),ogni:1};
  return{amp:m.amp,...tipo,seme};
}
function serata(){
  const R=SALE[room],k=mischia(TUTTI.slice()),si=R.posti+R.scorta,finti=Math.round(R.seri*R.moto.finti);
  S.posti=R.posti;S.pista=[];S.baccani=0;S.stasera=0;S.fila=0;S.fine=null;
  S.coda=mischia(k.slice(0,si+R.seri).map((k,i)=>{const vuole=i<si;return{k,vuole,moto:movimento(vuole,i-si<finti)}}));
}
// la prima volta: in cima alla fila un quadro che vuole ballare, poi uno fermo, poi uno in piu' che si muove fuori tempo
function lezione(){
  const a=S.coda.findIndex(c=>c.vuole),uno=S.coda.splice(a,1)[0],b=S.coda.findIndex(c=>!c.vuole&&!c.moto),due=S.coda.splice(b,1)[0];
  uno.moto={amp:1.2,vel:1,sfasa:0,ogni:1,seme:0};const tre={k:TUTTI.find(k=>k!==uno.k&&k!==due.k&&!S.coda.some(c=>c.k===k)),vuole:false,moto:{amp:1,vel:1.3,sfasa:0,ogni:1,seme:0}};S.coda.push(tre,due,uno);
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
    if(destra){S.pista.push({k:c.k,v});esito='balla'}else esito='serio';
  }else{S.fila=0;if(destra){S.baccani++;esito='baccano'}else esito='perso'}
  S.fine=S.baccani>=BACCANI?'chiusa':piena()?'vinta':S.coda.length?null:'finita';
  return esito;
}
// si chiude la serata: quello che c'e' va da parte. A sala chiusa non si incassa niente.
function chiudiSerata(){const r=S.fine==='chiusa'?null:resa();S.sale[room]=r?r.f:null;S.pieni[room]=!!(r&&r.piena);if(r)S.festa+=r.f;return r}
// ancora un baccano e la sala chiude?
const rischio=()=>({puo:!S.fine&&S.baccani>=BACCANI-1});
