// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 4 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { DATATABLE_LABELS } from '../DATATABLE_LABELS';

  var DATATABLE_TEXTS = { it: DATATABLE_LABELS, /* nella lingua dell'app, da LabelsProvider o dalla pagina (richiesta 205) */
    en: { selected: '{n} selected', selectedOne: '{n} selected', deselect: 'Deselect', selectAll: 'Select all', selectRow: 'Select row', selectRowName: 'Select {name}', range: '{from}–{to} of {total}', prev: 'Previous page', next: 'Next page', emptyTitle: 'No results', emptyText: 'Try changing the filters.', sortBy: 'Sort by', sortNone: 'Original order', ascending: '{col}, ascending', descending: '{col}, descending', more: 'Show more', openRow: 'Press Enter to open' },
    es: { selected: '{n} seleccionados', selectedOne: '{n} seleccionado', deselect: 'Deseleccionar', selectAll: 'Seleccionar todos', selectRow: 'Seleccionar fila', selectRowName: 'Seleccionar {name}', range: '{from}–{to} de {total}', prev: 'Página anterior', next: 'Página siguiente', emptyTitle: 'Sin resultados', emptyText: 'Prueba a cambiar los filtros.', sortBy: 'Ordenar por', sortNone: 'Orden inicial', ascending: '{col}, ascendente', descending: '{col}, descendente', more: 'Mostrar más', openRow: 'Pulsa Intro para abrir' } };
  /* i controlli dentro una riga che non la aprono col loro clic, e i menu e i dialoghi che una cella apre accanto a sé (il Menu e il Dialog del design system si disegnano dove li mette chi li usa, quindi dentro la cella; revisione del lotto 0537, R1 e R4) (richiesta 341) */
  var ROW_CONTROLS = 'a[href], area[href], button, input, select, textarea, label, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="option"], [role="combobox"], [role="textbox"], [role="searchbox"], [role="slider"], [role="spinbutton"], [role="treeitem"], dialog, [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], .zr-scrim';
  /* vero quando l'evento nasce da un controllo dentro la riga, o da fuori dalla riga nella pagina (un portale) */
  function fuoriDallaRiga(e) { var t = e.target, tr = e.currentTarget, c = t && t.closest ? t.closest(ROW_CONTROLS) : null; return !t || !tr.contains(t) || !!(c && c !== tr && tr.contains(c)); }

export { DATATABLE_TEXTS, fuoriDallaRiga };
