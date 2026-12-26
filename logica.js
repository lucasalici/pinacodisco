const Q={
 orecchino:{n:"L'orecchino",f:1,costo:3,e:'+1 festa'},
 lattaia:{n:'La lattaia',b:1,costo:3,e:'+1 biglietto'},
 onda:{n:'La grande onda',f:2,g:1,costo:3,e:'+2 festa, ma fa baccano'},
 goulue:{n:'La Goulue',f:3,g:1,costo:5,e:'+3 festa, ma fa baccano'},
 sorpresa:{n:'Sorpresa!',primo:1,g:1,costo:4,e:'+4 festa se entra per primo, se no +2. Fa baccano'},
 bacio:{n:'Il bacio',f:2,porta:1,costo:4,e:'+2 festa. Si porta dietro un altro quadro: se non ci sta, la sala chiude'},
 ninfee:{n:'Ninfee',f:1,calma:1,costo:6,e:'+1 festa e calma un baccano'},
 venere:{n:'La Venere',f:1,fuori:1,costo:5,e:'+1 festa. Una volta a serata fa uscire un quadro'},
 gioconda:{n:'La Gioconda',coro:1,costo:5,e:'+2 festa per ogni quadro che fa baccano in pista'},
 vertumno:{n:'Vertumno',f:1,sbircia:1,costo:4,e:'+1 festa. Una volta a serata mostra chi è alla porta: puoi lasciarlo fuori'},
 urlo:{n:"L'urlo",g:1,costo:4,val:()=>S.pista.length,e:'+1 festa per ogni quadro in pista. Fa baccano'},
 girasoli:{n:'I girasoli',f:1,b:1,costo:6,e:'+1 festa e +1 biglietto'},
 meninas:{n:'Las Meninas',costo:4,val:i=>i===S.posti-1?5:1,e:"+5 festa se occupa l'ultimo posto, se no +1"},
 ronda:{n:'La ronda di notte',costo:5,val:i=>S.pista.length-1-i,e:'+1 festa per ogni quadro entrato dopo di lei'},
 ermellino:{n:"La dama con l'ermellino",costo:4,val:i=>i>0&&Q[S.pista[i-1].k].g?4:1,e:'+4 festa se entra subito dopo un baccano, se no +1'},
 viandante:{n:'Il viandante',costo:4,val:()=>S.pista.length<=3?4:1,e:'+4 festa se in pista siete al massimo in tre, se no +1'},
 notte:{n:'Notte stellata',stella:1,costo:11,e:'Capolavoro: vale una stella'},
 adamo:{n:'Creazione di Adamo',stella:1,g:1,costo:8,e:'Capolavoro: vale una stella, ma fa baccano'}};
// mazzo iniziale vario: una sola coppia, cosi' il Disco e' un colpo raro o una scelta in bottega
const INIZIO=['lattaia','lattaia','orecchino','onda','goulue','sorpresa','bacio','vertumno','gioconda'];
const VETRINA=4; // quadri normali esposti ogni notte, oltre ai due capolavori
// strada: il secondo modo di vincere, diverso in ogni sala. Le voci devono valere tutte insieme, nella stessa serata.
//   banca = festa da parte (vale quando incassi) - quadri = in pista - novita = quadri diversi che non erano nel mazzo iniziale
//   coppie = coppie Disco - diversi = quadri diversi, capolavori esclusi - festa = festa della serata
const SALE=[
 {nome:'Il Signor Silenzio',notti:11,strada:{nome:'Un po\' alla volta',banca:85,testo:'Metti da parte 85 festa.',nota:'Vale appena incassi. Quello che spendi in bottega non conta più, e se la sala chiude ne perdi metà.'},posti:5,extra:0,cieco:false,quieta:true,regola:'Nessuna regola in più.',bottega:['notte','adamo','orecchino','onda','ninfee','venere','gioconda','goulue','vertumno','lattaia','girasoli','viandante','ronda','urlo'],pose:{via:0,fermo:1,avviso:2,chiude:2,ballo:[4,5]}},
 {nome:'La Signora Non-Toccare',notti:10,strada:{nome:'Facce nuove',quadri:8,novita:3,testo:'8 quadri in pista, con 3 novità diverse.',nota:'Le novità sono i quadri che non avevi all\'inizio. Valgono anche i capolavori.'},posti:4,extra:0,cieco:false,quieta:true,regola:'Si parte con 4 posti soltanto.',bottega:['notte','adamo','orecchino','lattaia','ninfee','vertumno','bacio','venere','sorpresa','onda','meninas','viandante','ermellino','girasoli'],pose:{via:2,fermo:2,avviso:3,chiude:0,ballo:[5,6]}},
 {nome:'Il Cordone Rosso',notti:10,strada:{nome:'A due a due',quadri:8,coppie:2,testo:'8 quadri in pista, con 2 coppie Disco.',nota:'Una coppia Disco sono due quadri uguali. Due capolavori uguali non fanno coppia.'},posti:5,extra:1,cieco:false,quieta:true,regola:'Ogni posto in più costa 1 biglietto in più.',bottega:['notte','adamo','orecchino','ninfee','venere','sorpresa','gioconda','goulue','bacio','vertumno','meninas','ermellino','urlo','ronda'],pose:{via:0,fermo:0,avviso:3,chiude:1,ballo:[7,8]}},
 {nome:'Niente Flash',notti:10,strada:{nome:'Foto di gruppo',diversi:8,festa:16,testo:'8 quadri diversi in pista e 16 festa in una serata.',nota:'I capolavori non contano fra gli otto.'},posti:5,extra:0,cieco:true,quieta:true,regola:'Non sai chi fa baccano alla porta.',bottega:['notte','adamo','onda','vertumno','venere','goulue','ninfee','sorpresa','lattaia','orecchino','girasoli','ronda','viandante','urlo'],pose:{via:0,fermo:0,avviso:3,chiude:8,ballo:[11,12]}},
 {nome:'Il Direttore',notti:11,strada:{nome:'La grande serata',festa:24,testo:'24 festa in una sola serata.',nota:'Conta la festa che vedi sul tasto Incassa.'},posti:5,extra:0,cieco:false,quieta:false,regola:'Con lui non c\'è il premio per la serata tranquilla.',bottega:['notte','adamo','orecchino','lattaia','onda','goulue','sorpresa','bacio','ninfee','venere','gioconda','vertumno','urlo','girasoli','meninas','ronda','ermellino','viandante'],pose:{via:0,fermo:0,avviso:3,chiude:6,ballo:[11,12]}}];
const STELLE=3,MAXPOSTI=10,COPIE=2,QUIETE=3,QUIETE_MIN=3;
let S,room=0;
const nuovo=()=>({notte:1,festa:0,big:0,posti:SALE[room].posti,mazzo:INIZIO.slice(),comprati:{},panchina:null,coda:[],pista:[],perso:0,speso:false,offerta:[],fine:null,perche:null,scelta:null,occhio:false,via:0});
const mischia=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function serata(){S.coda=S.mazzo.slice();if(S.panchina)S.coda.splice(S.coda.indexOf(S.panchina),1);mischia(S.coda);S.pista=[];S.fine=S.perche=S.scelta=null;S.occhio=false;S.speso=false;S.perso=0;S.offerta=['notte','adamo',...mischia(SALE[room].bottega.filter(k=>!Q[k].stella)).slice(0,VETRINA)]}
const conta=k=>S.pista.filter(c=>c.k===k).length;
const guai=()=>Math.max(0,S.pista.filter(c=>Q[c.k].g).length-S.pista.filter(c=>Q[c.k].calma).length);
const stelle=()=>S.pista.filter(c=>Q[c.k].stella).length;
// coppia Disco: due (o piu') quadri uguali in pista passano in Disco e raccolgono il doppio
const disco=c=>!Q[c.k].stella&&conta(c.k)>1;
const rumorosi=()=>S.pista.filter(c=>Q[c.k].g).length;
function vale(c,i){const q=Q[c.k];const v=q.val?q.val(i):q.coro?2*rumorosi():q.primo?(i===0?4:2):(q.f||0);return disco(c)?v*2:v}
const biglietti=c=>(Q[c.k].b||0)*(disco(c)?2:1);
// serata tranquilla: almeno tre quadri e nessun baccano, il premio per chi si ferma
const quiete=()=>SALE[room].quieta&&S.pista.length>=QUIETE_MIN&&guai()===0?QUIETE:0;
const resa=()=>({f:S.pista.reduce((t,c,i)=>t+vale(c,i),0)+quiete(),b:S.pista.reduce((t,c)=>t+biglietti(c),0),q:quiete()});
// sala chiusa: se ne va anche meta' della festa messa da parte
function serraSala(perche){S.fine='chiusa';S.perche=perche;S.perso=Math.ceil(S.festa/2);S.festa-=S.perso}
const costoPosto=()=>S.posti-3+SALE[room].extra;
// a che punto e' la seconda strada: [nome, quanto c'e', quanto serve]
const novita=k=>!INIZIO.includes(k);
const tipi=f=>new Set(S.pista.map(c=>c.k).filter(f)).size;
function passi(){
  const s=SALE[room].strada,p=[];
  if(s.banca)p.push(['da parte',S.festa,s.banca]);
  if(s.quadri)p.push(['quadri',S.pista.length,s.quadri]);
  if(s.novita)p.push(['novità',tipi(novita),s.novita]);
  if(s.coppie)p.push(['coppie',tipi(k=>!Q[k].stella&&conta(k)>1),s.coppie]);
  if(s.diversi)p.push(['diversi',tipi(k=>!Q[k].stella),s.diversi]);
  if(s.festa)p.push(['festa',resa().f,s.festa]);
  return p;
}
const stradaFatta=()=>!SALE[room].strada.banca&&passi().every(p=>p[1]>=p[2]);
// incassando adesso si arriva alla festa da parte che serve?
const bancaVicina=()=>{const b=SALE[room].strada.banca;return!!b&&S.pista.length>0&&S.festa+resa().f>=b};
function vinci(via){S.fine='vinta';S.via=via}
function esito(){if(guai()>=3)serraSala('guai');else if(stelle()>=STELLE)vinci(1);else if(stradaFatta())vinci(2)}
function entra(){
  const k=S.coda.pop();S.pista.push({k,usato:false});S.occhio=false;
  if(Q[k].porta&&S.coda.length){ if(S.pista.length>=S.posti){serraSala('piena');return} entra() }
}
function apri(){
  if(S.fine||S.pista.length>=S.posti||!S.coda.length)return;
  S.scelta=null;entra();if(!S.fine)esito();
}
function fuori(i){S.pista.splice(i,1);S.scelta=null;esito()}
function lascia(){S.coda.pop();S.occhio=false}
// nel mazzo non piu' di due copie dello stesso quadro; un solo acquisto a notte (quadro o posto)
const copie=k=>S.mazzo.filter(x=>x===k).length;
function compra(k){const q=Q[k];if(S.speso||S.festa<q.costo||copie(k)>=COPIE)return;S.speso=true;S.festa-=q.costo;S.comprati[k]=(S.comprati[k]||0)+1;S.mazzo.push(k)}
function allarga(){const c=costoPosto();if(S.speso||S.big<c||S.posti>=MAXPOSTI)return;S.speso=true;S.big-=c;S.posti++}
function chiudiSerata(){const r=resa();S.festa+=r.f;S.big+=r.b;S.panchina=null;const b=SALE[room].strada.banca;if(b&&S.festa>=b)vinci(2);return r}
/* ---- il rischio del prossimo ingresso ----
   Qui le regole non cambiano: si guarda soltanto che cosa puo' succedere se si apre la porta adesso. */
// probabilita' che la sala chiuda: n quadri alla porta, p sono Il bacio, g fanno baccano; l posti liberi, u baccano in pista.
// Il bacio porta un secondo quadro: chiude se il posto non c'e', oppure se chi arriva con lui chiude.
const chiude=(n,p,g,l,u)=>n<1?0:((u>=2?g:0)+(p&&n>1?p*(l<2?1:chiude(n-1,p-1,g,l-1,u)):0))/n;
const chiudeDa=(fila,l,u)=>chiude(fila.length,fila.filter(k=>Q[k].porta).length,fila.filter(k=>Q[k].g).length,l,u);
// chi puo' essere alla porta. Nella sala cieca si ragiona su tutto il mazzo, mai su chi resta: cosi' neppure la fila che si ferma
// lo rivela. Fa eccezione Il bacio, che se e' gia' in pista lo vedono tutti.
function allaPorta(){if(!SALE[room].cieco)return S.coda;let b=S.pista.filter(c=>Q[c.k].porta).length;return S.mazzo.filter(k=>!Q[k].porta||b--<=0)}
// puo = il prossimo ingresso puo' chiudere la sala; p = con che probabilita', oppure null dove la regola della sala lo nasconde
function rischio(){
  const n=S.coda.length,l=S.posti-S.pista.length,u=guai(),cieco=SALE[room].cieco;
  if(S.fine||l<1||!n)return{puo:false,p:0};
  if(S.occhio){
    const q=Q[S.coda[n-1]],resto=S.coda.slice(0,-1),p=q.g?+(u>=2):q.porta&&n>1?(l<2?1:chiudeDa(resto,l-1,u)):0;
    return{puo:p>0,p:cieco&&p>0&&p<1?null:p};
  }
  const p=chiudeDa(allaPorta(),l,u);return{puo:p>0,p:cieco&&p>0?null:p};
}
// il prossimo ingresso puo' far scendere la festa che si incasserebbe ora? (serata tranquilla, Il viandante)
function puoCalare(){
  if(S.fine||!S.pista.length||S.pista.length>=S.posti||!S.coda.length)return false;
  const ora=resa().f,prova=fila=>[...new Set(fila)].some(k=>{
    S.pista.push({k,usato:false});
    const resto=fila.slice();resto.splice(resto.indexOf(k),1);
    const r=Q[k].porta&&resto.length?S.pista.length<S.posti&&prova(resto):resa().f<ora;
    S.pista.pop();return r});
  return prova(S.occhio?S.coda.slice(-1):allaPorta());
}
// un tocco fa entrare i quadri uno dopo l'altro; la fila si ferma quando c'e' qualcosa da decidere
const siFerma=()=>!!S.fine||S.occhio||!!S.scelta||S.pista.length>=S.posti||!S.coda.length||rischio().puo||bancaVicina()||puoCalare();
