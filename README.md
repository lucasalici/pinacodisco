[![Quattro momenti del gioco: i tre piani, i quadri che ballano, il trenino e il finale in discoteca](anteprima.png)](https://lucasalici.github.io/pinacodisco/)

# Pinacodisco

### Di giorno museo, di notte club

C'è una pinacoteca ribelle che vuole diventare una discoteca e far festa. Servono le giuste opere d'arte e un pizzico di strategia.

**[Gioca a Pinacodisco](https://lucasalici.github.io/pinacodisco/)**

## Come si gioca

All'apertura scegli fra due giochi.

### Il trenino

Guidi la Gioconda trascinando il dito. Ogni quadro che tocchi diventa Disco e si attacca al trenino. La partita finisce se sbatti contro la coda o contro un guardasala. Il record resta nel telefono.

### I piani

Nove sale su tre piani e poi il Direttore, tutto con un dito. Ogni piano ha tre giochi: Disco, Trenino e lista.

- **Un, due, tre, Disco!** Tieni premuto per far ballare i quadri e molla quando il guardasala si gira.
- **Trenino.** Unisci col dito tre o più quadri uguali.
- **Sei in lista?** Decidi chi entra, riconosci un quadro da un particolare, ritrova le coppie di giorno e di notte.

| Piano | Sale |
|---|---|
| 1. Al tramonto | Disco, Trenino, lista |
| 2. Di sera | Disco a lati, Trenino con le caselle, particolare |
| 3. A notte fonda | Disco con otto sguardi, ospiti d’onore, coppie |

Ogni sala pesca fra i quadri che hai incontrato meno. Prima di entrare, un disegno animato mostra il gesto da fare. Ogni sala superata vale da uno a tre dischi, secondo le mosse avanzate, i richiami o gli errori.

**Il Direttore** ha una prova sola: lui spegne, tu riaccendi. Dodici quadri ballano sulla stessa parete, lui passa con la torcia e chi finisce nella luce torna di giorno. Tocchi i quadri spenti per riaccenderli, mai quello nella luce: al terzo richiamo la sala chiude, e chiude anche dopo dodici giri. Vinci quando ballano tutti e dodici insieme, e la pinacoteca diventa una discoteca.

Se perdi in una sala, la riprovi; se perdi di nuovo, ricominci dalla prima sala del piano. Dal Direttore rifai solo la sua prova.

Ogni quadro che fai ballare finisce nell’album: toccandolo si legge la sua storia. Ci sono dodici sfide da vincere una alla volta e un tasto per condividere la sala a cui sei arrivato. Album, sfide e progressi restano nel telefono.

Si gioca bene anche senza audio, in metro o in treno.

## Lo sapevi che?

Dopo ogni piano il gioco racconta la storia di due opere. Dall’album e dal finale basta toccare un quadro per leggere la sua. È pensato per chi ha dai dieci anni in su e per gli adulti che vogliono scoprire qualcosa.

## I quadri

Sono 25, dalla Gioconda all’Urlo, con due versioni: l’originale e quella Disco. Le versioni Disco sono fotomontaggi in due fotogrammi, realizzati con il codice a partire dagli originali.

## Com’è fatto

È un gioco web pensato per lo smartphone in verticale. Ci sono manifest e icone per metterlo nella schermata iniziale del telefono. HTML, CSS e JavaScript, senza librerie e senza niente da compilare. La musica è fatta di quattro brani originali, divisi in sei tracce che si accendono man mano che la festa cresce. Balli, guardasala e carte seguono il tempo del brano, anche a musica spenta. Gli effetti sono generati dal codice con la Web Audio API.

- `index.html`: il gioco, con regole, testi e schermate
- `storie.js`: le storie di "Lo sapevi che?"
- `musica.js`: la musica e gli effetti
- `s1-`, `s2-`, `s4-`, `s5-`, `colpo-*.mp3`: le tracce dei brani
- `o-*.webp`: i quadri come si vedono in pista
- `v-*.webp`: i quadri interi, per le storie
- `d-*.webp` ed `e-*.webp`: i due fotogrammi delle versioni Disco
- da `g1` a `g3`: i guardasala dei piani; `g5`: il Direttore
- `sagome.webp`: le carte che mancano all’album

Il gioco è ancora in lavorazione.

## Crediti

La prima versione partiva da *Party House*, uno dei giochi di *UFO 50*: ogni ospite della festa, qui, è un quadro.

Le immagini dei quadri vengono dalle raccolte aperte di Metropolitan Museum, Art Institute of Chicago, Rijksmuseum e Princeton University Art Museum, e da Wikimedia Commons.

Gli strumenti della musica vengono dal soundfont [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS) di S. Christian Collins.

I caratteri sono Caprasimo e Jost, con licenza SIL Open Font License (file [caprasimo-OFL.txt](caprasimo-OFL.txt) e [jost-OFL.txt](jost-OFL.txt)).

## La filosofia

Ogni progetto parte da idee mie. Poi le propongo a diverse intelligenze artificiali generative per lo sviluppo delle applicazioni, mettendo a confronto approcci e soluzioni differenti.

Le scelte editoriali e la direzione artistica restano sempre mie. E anche il gusto nel realizzare qualcosa che, da solo, non sarei riuscito a fare.

Le AI mi servono per provare, discutere e costruire.

## Licenza

Tutti i diritti riservati. Il codice si può leggere su GitHub, ma codice, versioni Disco dei quadri, pareti, guardasala, musica e testi non si possono copiare né riutilizzare senza il mio permesso.

I dipinti originali sono di pubblico dominio. I caratteri seguono la loro licenza.

Un progetto di [Luca Salici](https://www.lucasalici.it/).
