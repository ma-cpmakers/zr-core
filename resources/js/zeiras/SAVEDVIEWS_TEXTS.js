// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SAVEDVIEWS_TEXTS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---------- SavedViewsMenu: «Viste salvate» degli elenchi (richiesta 420) ---------- */
  /* controllato: le viste ({ id, name, own, shared, owner, editable }), la vista attiva e le funzioni le dà la pagina; il menu chiede e non salva niente da sé.
     Nel Menu: «Le mie viste», «Condivise» (quelle che altri hanno condiviso, col nome di chi l'ha fatta), un filo e le azioni: «Salva vista con questi filtri…»,
     e sulla vista attiva che la pagina dice modificabile (editable) «Rinomina…», «Condividi nel workspace» o «Non condividere più» (solo sulle mie), «Elimina…».
     Salva e Rinomina in un dialogo piccolo col campo Nome; Elimina in una conferma col fuoco su Annulla (richiesta 407) */
  var SAVEDVIEWS_TEXTS = {
    it: { button: 'Viste salvate', mine: 'Le mie viste', shared: 'Condivise', none: 'Nessuna vista salvata', sharedMark: 'condivisa', ownShared: '{view}, condivisa', byOwner: '{view}, di {owner}',
      save: 'Salva vista con questi filtri…', rename: 'Rinomina…', share: 'Condividi nel workspace', unshare: 'Non condividere più', remove: 'Elimina…',
      saveTitle: 'Salva vista', renameTitle: 'Rinomina vista', name: 'Nome', submit: 'Salva', cancel: 'Annulla', empty: 'Scrivi un nome.', taken: 'C’è già una vista con questo nome.',
      failed: 'Non è stato possibile salvare. Riprova.', removeTitle: 'Eliminare la vista «{view}»?', removeText: 'Si elimina solo la vista: i dati dell’elenco restano.', removeConfirm: 'Elimina', removeFailed: 'Non è stato possibile eliminare. Riprova.' },
    en: { button: 'Saved views', mine: 'My views', shared: 'Shared', none: 'No saved views', sharedMark: 'shared', ownShared: '{view}, shared', byOwner: '{view}, by {owner}',
      save: 'Save view with these filters…', rename: 'Rename…', share: 'Share with workspace', unshare: 'Stop sharing', remove: 'Delete…',
      saveTitle: 'Save view', renameTitle: 'Rename view', name: 'Name', submit: 'Save', cancel: 'Cancel', empty: 'Enter a name.', taken: 'A view with this name already exists.',
      failed: 'Couldn’t save. Try again.', removeTitle: 'Delete the view “{view}”?', removeText: 'Only the view is deleted: the list data stays.', removeConfirm: 'Delete', removeFailed: 'Couldn’t delete. Try again.' },
    es: { button: 'Vistas guardadas', mine: 'Mis vistas', shared: 'Compartidas', none: 'No hay vistas guardadas', sharedMark: 'compartida', ownShared: '{view}, compartida', byOwner: '{view}, de {owner}',
      save: 'Guardar vista con estos filtros…', rename: 'Cambiar nombre…', share: 'Compartir en el workspace', unshare: 'Dejar de compartir', remove: 'Eliminar…',
      saveTitle: 'Guardar vista', renameTitle: 'Cambiar nombre de la vista', name: 'Nombre', submit: 'Guardar', cancel: 'Cancelar', empty: 'Escribe un nombre.', taken: 'Ya hay una vista con este nombre.',
      failed: 'No se ha podido guardar. Inténtalo de nuevo.', removeTitle: '¿Eliminar la vista «{view}»?', removeText: 'Solo se elimina la vista: los datos de la lista se quedan.', removeConfirm: 'Eliminar', removeFailed: 'No se ha podido eliminar. Inténtalo de nuevo.' } };

export { SAVEDVIEWS_TEXTS };
