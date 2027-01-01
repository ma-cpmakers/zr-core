// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È KanbanColumn di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { omit } from './interni/omit';
import { Icon } from './Icon';
import { Button } from './Button';
import { useId } from './AppShell';
import { kanbanTexts } from './interni/kanbanTexts';
import { textOf } from './interni/textOf';
import { besideCard, colCards, inCol, roveCards, roveTo } from './interni/inCol';
import { useScrollRegion } from './interni/useScrollRegion';
import { useEffect } from './interni/useEffect';
import { InlineEdit } from './InlineEdit';
import { useLabels } from './useLabels';
import { Menu } from './Menu';
import '../../css/zeiras/KanbanBoard.css';

  function KanbanColumn(p) {
    var count = p.count != null ? p.count : React.Children.toArray(p.children).length;
    var nVis = typeof count === 'number' ? count : parseInt(count, 10) || 0; /* il numero che si vede, mai «1+»: total si confronta con un numero (revisione del lotto 0704, R12) */
    var all = p.total != null ? p.total : count, filt = p.total != null && p.total !== nVis; /* con un filtro della lavagna: count le schede che si vedono, total tutte (richiesta 651, regole 10 e 11) */
    var lim = p.limit, over = lim && all > lim, full = !over && lim && p.blocks && all == lim, stop = lim && p.blocks && all >= lim; /* il limite conta sempre tutte le schede */ /* con blocks, piena al limite: «Al limite», e «Aggiungi scheda» spento (richiesta 227) */
    var T = kanbanTexts(p.texts), CL = useLabels();
    var rest = omit(p, ['title', 'count', 'countBeside', 'limit', 'children', 'empty', 'onAdd', 'isOver', 'composer', 'className', 'texts', 'blocks', 'kind', 'threshold', 'rules', 'actions', 'refused', 'handle', 'action', 'editing', 'onEditingChange', 'onRename', 'menuRef', 'transitions', 'cards', 'headingLevel', 'meta', 'readOnly', 'nameMaxLength', 'fixed', 'onOpen', 'headingHref', 'openLabel', 'total']);
    var body = useRef(null), cur = useRef(null), hint = useId('zr-keys'), fullId = useId('zr-full');
    useScrollRegion(body, textOf(T.content || CL.content || '', '{name}', String(p.title == null ? '' : p.title))); /* 642 */
    var ms = useState(false), menu = ms[0], mb = useRef(null);
    var acts = p.actions && p.actions.length ? p.actions : null;
    var watch = p.kind === 'ready' && p.threshold > 0, below = watch && typeof all === 'number' && all < p.threshold; /* «Pronte» sotto la soglia (richiesta 228); la soglia conta tutte le schede, non solo quelle che il filtro lascia vedere (regola 11, revisione del lotto 0704, R6) */
    function menuRef(el) { mb.current = el; if (typeof p.menuRef === 'function') p.menuRef(el); }
    useEffect(function () { /* le schede che arrivano, se ne vanno o cambiano posto restano fuori dal Tab, tranne quella corrente */
      var el = body.current; if (!el) return;
      function fix() { cur.current = roveCards(el, cur.current, hint); }
      fix(); var mo = new MutationObserver(fix); mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-hidden'] }); /* anche una scheda che il filtro del modulo nasconde o rimostra */
      return function () { mo.disconnect(); };
    }, []);
    function onFocus(e) { var c = e.target.closest && e.target.closest('.zr-card'), o = cur.current, b = body.current; if (!c || c === o || !inCol(b, c)) return;
      if (o && inCol(b, o, true)) { roveTo(o, false); roveTo(c, true); cur.current = c; } else cur.current = roveCards(b, c, hint); } /* il fuoco su un'altra scheda della lista cambia solo le due schede: le altre, e il suggerimento dei tasti di una scheda appena arrivata, le mette a posto fix, che ogni cambio della lista richiama (richiesta 665) */
    function onKeyDown(e) { /* dopo l'onKeyDown della scheda: un tasto che il modulo ha già usato non si muove */
      var c = e.target, k = e.key; if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !c.classList || !c.classList.contains('zr-card')) return;
      var cs = colCards(body.current), i = cs.indexOf(c); if (i < 0) return;
      var to = k === 'ArrowDown' ? cs[i + 1] : k === 'ArrowUp' ? cs[i - 1] : k === 'Home' ? cs[0] : k === 'End' ? cs[cs.length - 1] : k === 'ArrowLeft' || k === 'ArrowRight' ? besideCard(body.current, i, k === 'ArrowRight' ? 1 : -1) : undefined;
      if (to === undefined && !/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(k)) return;
      e.preventDefault(); /* la pagina non scorre, nemmeno in fondo alla lista */
      if (to) to.focus();
    }
    var name = textOf(T.listActions, '{title}', p.title);
    /* il titolo che apre la lista: un link con headingHref, un pulsante con onOpen; il nome da openLabel col titolo dentro, e si prova su tutta la testa (richiesta 652) */
    var opens = !!(p.headingHref || p.onOpen), opener = useRef(null);
    function open(e) { if (p.headingHref && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button)) return; /* il link in un'altra scheda non apre anche qui */ if (opener.current && e.currentTarget === opener.current) opener.current.focus({ preventScroll: true }); if (p.onOpen) p.onOpen(e); } /* il fuoco sul titolo anche dove il clic non lo dà: il pannello che si chiude ce lo riporta */
    function headClick(e) { /* un comando dentro la testa fa il suo; il testo selezionato col trascinamento non apre; coi modificatori su un link non si apre qui */
      var t = e.target, m = t.closest && t.closest('a,button,input,textarea,select,label,summary,[tabindex],[contenteditable]:not([contenteditable=false]),[role=button],[role=link],[role=menuitem],[role=checkbox],[role=switch],[role=tab]'), s = window.getSelection && window.getSelection();
      if (!opener.current || opener.current.contains(t) || (m && e.currentTarget.contains(m)) || (s && !s.isCollapsed) || (p.headingHref && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey))) return; opener.current.click(); }
    var title = opens ? h(p.headingHref ? 'a' : 'button', { ref: opener, className: 'zr-col-open', href: p.headingHref || undefined, type: p.headingHref ? undefined : 'button', 'aria-label': p.openLabel ? textOf(p.openLabel, '{title}', String(p.title)) : undefined, onClick: open,
      onKeyDown: p.headingHref ? function (e) { if (e.key === ' ' && !e.repeat) { e.preventDefault(); e.currentTarget.click(); } } : undefined }, h('span', { className: 'zr-col-open-text' }, p.title), h(Icon, { name: 'chevron', size: 16 })) : p.title; /* Spazio anche sul link */
    /* il contatore con un limite: «3/5» si vede, il lettore di schermo sente «3 schede su un limite di 5» (richiesta 227) */
    var fText = filt ? textOf(textOf(T.countFiltered, '{n}', String(nVis)), '{total}', String(all)) : ''; /* «1 di 5» (651) */
    var counter = filt ? lim ? [h('span', { key: 'c', className: cx('zr-count', 'is-filtered', (over || full) && 'is-over'), 'aria-hidden': true, title: textOf(p.blocks ? T.wipBlocks : T.wipLimit, '{n}', lim) }, fText),
      h('span', { key: 's', className: 'zr-visually-hidden' }, fText + ', ' + textOf(textOf(all == 1 ? T.countOfOne : T.countOf, '{n}', String(all)), '{limit}', String(lim)))] /* col limite il lettore di schermo sente anche lui, su tutte le schede (revisione del lotto 0704, R11) */
      : h('span', { className: cx('zr-count', 'is-filtered', (over || full) && 'is-over') }, fText)
      : lim ? [h('span', { key: 'c', className: cx('zr-count', (over || full) && 'is-over'), 'aria-hidden': true, title: textOf(p.blocks ? T.wipBlocks : T.wipLimit, '{n}', lim) }, count + '/' + lim),
      h('span', { key: 's', className: 'zr-visually-hidden' }, textOf(textOf(count == 1 ? T.countOfOne : T.countOf, '{n}', String(count)), '{limit}', String(lim)))]
      : p.meta && !p.countBeside ? null : h('span', { className: 'zr-count' }, count); /* con meta e senza limite il numero lo porta la riga sotto il titolo (richiesta 436), con countBeside resta accanto al nome (637) */
    return h('section', Object.assign({}, rest, { className: cx('zr-col', p.isOver && !p.refused && 'is-over', p.refused && 'is-refused', p.className), 'aria-label': p.title, 'data-kind': p.kind || undefined }),
      h('header', { className: cx('zr-col-head', opens && 'is-open'), onClick: opens ? headClick : undefined },
        p.readOnly ? null : p.handle || null,
        h('div', { className: cx('zr-col-name', (over || full) && 'is-limit') }, p.editing && p.onRename && !p.readOnly ? h(InlineEdit, { label: T.listName, value: p.title, editing: true, onEditingChange: p.onEditingChange, onSave: p.onRename, cancelOnEmpty: true, maxLength: p.nameMaxLength > 0 ? p.nameMaxLength : 60, autoFocus: true }) /* la lunghezza dal modulo; il campo svuotato annulla e torna il nome di prima (richiesta 468) */ : h(p.headingLevel === 2 ? 'h2' : p.headingLevel === 4 ? 'h4' : 'h3', { className: 'zr-col-title' }, title), /* il livello del titolo lo dice la pagina: h3 se non lo dice, l'aspetto sta sulla classe (richiesta 348) */
        over || full ? h('div', { className: 'zr-col-limit' }, counter, h('span', { className: 'zr-col-warn' }, over ? T.overLimit : T.full)) : counter), /* oltre il limite numero e avviso stanno sotto il nome (richiesta 596) */
        p.readOnly ? null : acts ? h('button', { ref: menuRef, type: 'button', className: 'zr-btn zr-btn-ghost zr-btn-sm zr-btn-icon zr-col-menu', 'aria-label': name, 'aria-haspopup': 'menu', 'aria-expanded': menu, onClick: function () { ms[1](!menu); } }, h(Icon, { name: 'more', size: 16 }))
          : h(Button, { variant: 'ghost', size: 'sm', icon: 'more', 'aria-label': name })),
      p.meta ? h('div', { className: cx('zr-col-meta', opens && 'is-open'), onClick: opens ? headClick : undefined }, p.meta) : null, /* una riga sotto il titolo, nella testa della colonna: le somme della DealPipeline con sums="head" (richiesta 436) */
      p.rules && p.rules.length ? h('ul', { className: 'zr-col-rules', 'aria-label': T.rules }, p.rules.map(function (r, i) { return h('li', { key: i }, r.icon ? h(Icon, { name: r.icon, size: 14 }) : null, h('span', null, r.label)); })) : null, /* le regole accese della lista, sotto l'intestazione (richiesta 226) */
      watch ? h('p', { className: below ? 'zr-col-threshold' : 'zr-visually-hidden', role: 'status' }, below ? textOf(textOf(T.belowThreshold, '{n}', String(all)), '{threshold}', String(p.threshold)) : '') : null, /* la zona viva resta montata: cambia solo il testo */
      p.action ? h(Button, { variant: 'secondary', size: 'sm', icon: p.action.icon, className: 'zr-col-action', onClick: p.action.onClick }, p.action.label) : null,
      p.refused ? h('div', { className: 'zr-col-refused' }, h(Icon, { name: 'alert', size: 16 }), h('span', null, T.refused)) : null, /* durante il trascinamento: qui la scheda non entra (richieste 225-227) */
      h('div', { ref: body, className: 'zr-col-body', onFocus: onFocus, onKeyDown: onKeyDown }, p.children, (filt || p.empty) && !React.Children.toArray(p.children).length ? h('p', { className: 'zr-list-empty' }, filt ? T.noResults : p.empty) : null), /* la lista senza schede dice cosa ci andrà, solo se il modulo lo scrive (richiesta 616) */
      h('span', { id: hint, hidden: true }, T.cardKeys), /* letto solo come descrizione delle schede */
      p.readOnly ? null : p.composer || h('button', { type: 'button', className: 'zr-col-add', onClick: stop ? undefined : p.onAdd, 'aria-disabled': stop || undefined, 'aria-describedby': stop ? fullId : undefined }, h(Icon, { name: 'plus', size: 16 }), h('span', null, T.addCard)),
      stop && !p.readOnly ? h('span', { id: fullId, hidden: true }, textOf(textOf(lim == 1 ? T.atLimitOne : T.atLimit, '{list}', p.title), '{n}', String(lim))) : null, /* la lista piena che blocca non prende schede nuove, e dice perché */
      menu && acts && !p.readOnly ? h(Menu, { anchor: mb.current, align: 'end', label: name, items: acts, onClose: function () { ms[1](false); } }) : null);
  }

export { KanbanColumn };
