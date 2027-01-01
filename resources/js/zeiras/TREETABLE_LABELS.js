// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È TREETABLE_LABELS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---------- TreeTable: la tabella ad albero — rientri per livello, rami che si aprono, celle che si scrivono, righe che si spostano (richiesta 390) ---------- */
  /* controllata dalla pagina: righe piatte con `id` e `parentId` (l'ordine dell'elenco è l'ordine fra sorelle), rami aperti (`expanded`), scritture (`onEdit`) e spostamenti (`onMove`)
     le decide e le salva la pagina; il componente tiene solo lo stato dell'interfaccia (dove sta il fuoco, quale cella si scrive, un trascinamento in corso).
     role="treegrid": una fermata sola del Tab (la riga, o la cella, dove il fuoco è stato per ultimo), frecce per muoversi, aprire e chiudere; Invio o F2 scrive la cella; Alt+Maiusc+frecce o il pulsante «Sposta» spostano la riga */
  var TREETABLE_LABELS = { expand: 'Apri il ramo {name}', collapse: 'Chiudi il ramo {name}', handle: 'Sposta {name}', up: 'Sposta su', down: 'Sposta giù', indent: 'Rientra', outdent: 'Porta fuori',
    moved: '{name}: livello {level}, posizione {n} di {total}', cantMove: 'Non si può spostare qui.', isFirst: 'È già la prima.', isLast: 'È già l\'ultima.', noPrev: 'Non c\'è una riga sopra a cui rientrare.', isTop: 'È già al primo livello.', tooDeep: 'Qui non si va oltre il livello {max}.', inClosed: ' Sta nel ramo chiuso {name}.',
    moveCol: 'Sposta', moveOff: 'Togli l\'ordine e i filtri per spostare la riga.', empty: 'Nessuna riga.', hint: 'Frecce su e giù per muoversi fra le righe, destra e sinistra per aprire e chiudere i rami, Invio per scrivere nella cella.', hintMove: ' Alt+Maiusc+frecce sposta la riga.' };

export { TREETABLE_LABELS };
