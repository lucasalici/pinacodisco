[![Quattro momenti del gioco: un quadro che sbircia il guardasala, la sala che balla, la storia di un'opera e l'album delle carte](anteprima.png)](https://lucasalici.github.io/pinacodisco/)

# Pinacodisco

### Di giorno museo, di notte club

C'è una pinacoteca ribelle che vuole diventare una discoteca e far festa. Servono le giuste opere d'arte e un pizzico di strategia.

**[Gioca a Pinacodisco](https://lucasalici.github.io/pinacodisco/)**

## Come si gioca

Un quadro alla volta si presenta sulla pista. Se balla davvero trascinalo a destra, se finge a sinistra. Chi balla atterra quando si accendono le luci sotto di lui. Chi finge è un guastafeste e prima o poi si tradisce.

Ogni sala aggiunge un indizio:

1. **Il Signor Silenzio:** chi finge sta fermo o va fuori tempo.
2. **La Signora Non-Toccare:** chi finge stona, con note grigie e storte.
3. **Il Cordone Rosso:** chi finge sbircia il guardasala.
4. **Niente Flash:** chi finge ha l'ombra ferma.
5. **Il Direttore:** chi finge ha il cartellino con il nome di un altro quadro.

Hai pochi battiti per decidere: il tempo è la cornice che si consuma. Se sbagli arriva la noia. La sala perde colore, la musica perde uno strumento e il guardasala guarda l'orologio. Alla terza noia la sala chiude. Se riempi la pista la sala balla e la festa della serata raddoppia.

Ogni quadro che fai ballare entra nell'album delle 25 carte Disco. C'è anche una sfida alla volta da vincere. Album, record e sfide restano nel telefono di chi gioca. Alla fine puoi condividere il risultato con un'immagine.

## Lo sapevi che?

Fra una sala e l'altra il gioco racconta la storia di un'opera che hai fatto ballare. È pensato per chi ha dai dieci anni in su e per gli adulti che vogliono scoprire qualcosa.

## I quadri

Sono 25, dalla Gioconda all'Urlo, con due versioni: l'originale e quella Disco. Le versioni Disco sono fotomontaggi in due fotogrammi, realizzati con il codice a partire dagli originali.

## Com'è fatto

È un gioco web in pixel art, pensato per lo smartphone in verticale. Ci sono manifest e icone per metterlo nella schermata iniziale del telefono. HTML, CSS e JavaScript, senza librerie e senza niente da compilare. La musica è fatta di cinque brani originali. Ogni sala suona come un anno di discoteca: 1974, 1977, 1979, 1982 e 1984. Ogni brano è diviso in sei tracce, che si accendono man mano che la pista si riempie. Gli effetti sono generati dal codice con la Web Audio API.

Per provarlo senza connessione basta scaricare la cartella e aprire `index.html`. In questo caso il browser può non caricare le tracce: allora suona una versione più semplice, generata dal codice.

- `logica.js`: le regole, i quadri e le sale
- `sala.js`: le pareti, il guardasala e la trasformazione dei quadri
- `ui.js`: i testi, i tasti, la pista luminosa, gli indizi e le schermate
- `album.js`: l'album delle carte e le sfide
- `condividi.js`: l'immagine con il risultato, da mandare a chi vuoi
- `storie.js`: le storie di "Lo sapevi che?"
- `musica.js`: la musica e gli effetti
- da `s1-` a `s5-`, `colpo-*.mp3`: le tracce dei brani
- `o-*.webp`: i quadri come si vedono in pista
- `v-*.webp`: i quadri interi, per le storie
- `d-*.webp` ed `e-*.webp`: i due fotogrammi delle versioni Disco
- `sagome.webp`: le carte che mancano all'album
- da `g1` a `g5`: i cinque guardasala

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
