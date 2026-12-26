[![Tre momenti del gioco: un quadro a tempo con le luci, il guardasala che si annoia e la sala che balla](anteprima.png)](https://lucasalici.github.io/pinacodisco/)

# Pinacodisco

### Di giorno museo, di notte club

C'è una pinacoteca ribelle che vuole diventare una discoteca e far festa. Servono le giuste opere d'arte e un pizzico di strategia.

**[Gioca a Pinacodisco](https://lucasalici.github.io/pinacodisco/)**

## Come si gioca

Un quadro alla volta si presenta sulla pista. Se ha voglia di ballare trascinalo a destra, se no a sinistra. Si capisce da come si muove: chi ha voglia atterra quando si accendono le luci sotto di lui, chi sta fermo o atterra a luci spente resta al museo.

Hai pochi battiti per decidere: il tempo è la cornice che si consuma. Se sbagli arriva la noia. La sala perde colore, la musica perde uno strumento e il guardasala guarda l'orologio. Tre risposte giuste di fila riaccendono tutto, ma alla terza noia la sala chiude. Se riempi la pista la sala balla e la festa della serata raddoppia.

Le sale sono cinque, ognuna con la sua parete e il suo guardasala. Di sala in sala l'indizio si fa più difficile.

## Lo sapevi che?

Fra una sala e l'altra il gioco racconta la storia di un'opera che hai fatto ballare. È pensato per chi ha dai dieci anni in su e per gli adulti che vogliono scoprire qualcosa.

## I quadri

Sono 25, dalla Gioconda all'Urlo, con due versioni: l'originale e quella Disco. Le versioni Disco sono fotomontaggi in due fotogrammi, realizzati con il codice a partire dagli originali.

## Com'è fatto

È un gioco web in pixel art, pensato per lo smartphone in verticale. Ci sono manifest e icone per metterlo nella schermata iniziale del telefono. HTML, CSS e JavaScript, senza librerie e senza niente da compilare. Il suono è generato dal codice con la Web Audio API.

Per provarlo senza connessione basta scaricare la cartella e aprire `index.html`.

- `logica.js`: le regole, i quadri e le sale
- `sala.js`: le pareti, il guardasala e la trasformazione dei quadri
- `ui.js`: i testi, i tasti, la pista luminosa e le schermate
- `storie.js`: le storie di "Lo sapevi che?"
- `musica.js`: la musica e gli effetti
- `o-*.png`: i quadri originali
- `d-*.png` ed `e-*.png`: i due fotogrammi delle versioni Disco
- da `g1` a `g5`: i cinque guardasala

Il gioco è ancora in lavorazione.

## Crediti

La prima versione partiva da *Party House*, uno dei giochi di *UFO 50*: ogni ospite della festa, qui, è un quadro.

I caratteri sono Caprasimo e Jost, con licenza SIL Open Font License (file [caprasimo-OFL.txt](caprasimo-OFL.txt) e [jost-OFL.txt](jost-OFL.txt)).

## La filosofia

Ogni progetto parte da idee mie. Poi le propongo a diverse intelligenze artificiali generative per lo sviluppo delle applicazioni, mettendo a confronto approcci e soluzioni differenti.

Le scelte editoriali e la direzione artistica restano sempre mie. E anche il gusto nel realizzare qualcosa che, da solo, non sarei riuscito a fare.

Le AI mi servono per provare, discutere e costruire.

## Licenza

Tutti i diritti riservati. Il codice si può leggere su GitHub, ma codice, versioni Disco dei quadri, pareti, guardasala e testi non si possono copiare né riutilizzare senza il mio permesso.

I dipinti originali sono di pubblico dominio. I caratteri seguono la loro licenza.

Un progetto di [Luca Salici](https://www.lucasalici.it/).
