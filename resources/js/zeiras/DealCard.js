// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È DealCard di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useState } from './interni/useState';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { omit } from './interni/omit';
import { Icon } from './Icon';
import { Label } from './Label';
import { Avatar } from './interni/Avatar';
import { KANBAN_TEXTS } from './KANBAN_TEXTS';
import { headingTag } from './interni/headingTag';
import { DEAL_CARD_TEXTS, dealMoney } from './interni/MONEY';
import { CARD_COLOR_TEXTS, cardColorOf } from './interni/CARD_COLOR_TEXTS';
import { useCompLabels } from './interni/useCompLabels';
import { breakMoney } from './interni/breakMoney';
import { Menu } from './Menu';
import '../../css/zeiras/KanbanBoard.css';

  function DealCard(p) {
    var rest = omit(p, ['title', 'company', 'companyIcon', 'amount', 'amountText', 'amountMissingLabel', 'formatAmount', 'currency', 'owner', 'probability', 'age', 'ageLabel', 'ageTitle', 'dragging', 'className', 'actions', 'actionsLabel', 'busy', 'color', 'colorNames', 'headingLevel', 'stale', 'staleLabel', 'date', 'dateLabel', 'noDateLabel', 'sortNote']);
    var cIcon = p.companyIcon === undefined ? 'building' : p.companyIcon;
    var ms = useState(false), menu = ms[0], btn = useRef(null), kb = useRef(false);
    var acts = p.actions && p.actions.length && !p.busy ? p.actions : null, name = p.actionsLabel || KANBAN_TEXTS.cardActions;
    /* il colore della carta (richiesta 297): lo sfondo di tutta la carta, e il suo nome per il lettore di schermo */
    var cc = cardColorOf(p.color), ccn = useCompLabels(CARD_COLOR_TEXTS, p.colorNames);
    /* l'opportunità senza importo (amount assente, o amountText «—»): si vede «—» e il lettore di schermo sente «valore non indicato», nella lingua dell'app (richiesta 259) */
    var amt = p.amountText != null ? p.amountText : p.amount == null || !isFinite(p.amount) ? '—' : dealMoney(p); /* anche NaN (un parseFloat di niente): non «NaN €» (revisione del lotto 0534, N6) */
    if (/^\s*[—–-]?\s*$/.test(amt)) amt = '—'; /* anche «», « — », «–» e «-»: un importo vuoto o un trattino non restano muti (revisione del lotto 0534, R6) */
    var dct = useCompLabels(DEAL_CARD_TEXTS, Object.assign({}, p.amountMissingLabel ? { noAmount: p.amountMissingLabel } : null, p.staleLabel ? { stale: p.staleLabel } : null)), noAmt = dct.noAmount;
    /* la data della trattativa, «Chiusura: 20 gen» o «Senza data», e il dato per cui la lavagna è ordinata (richiesta 651, regola 6): il testo lo scrive il modulo */
    var dt = p.date != null && p.date !== '' ? p.date : p.dateLabel ? p.noDateLabel || dct.noDate : null, dtx = dt != null ? (p.dateLabel && (p.date != null && p.date !== '') ? p.dateLabel + ': ' + dt : dt) : null;
    var sn = p.sortNote != null && p.sortNote !== false && p.sortNote !== '' ? (typeof p.sortNote === 'object' && !React.isValidElement(p.sortNote) ? p.sortNote : { text: p.sortNote }) : null;
    /* il «⋯» delle azioni, come in KanbanCard (richiesta 157): fuori dal Tab, dalla scheda con «.», Maiusc+F10 o il tasto Menu; al tocco su 44 px (richiesta 1) */
    if (acts) rest.onKeyDown = function (e) {
      if (e.target === e.currentTarget && (e.key === '.' || e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) { e.preventDefault(); kb.current = true; ms[1](true); return; }
      if (p.onKeyDown) p.onKeyDown(e);
    };
    /* busy: lo spostamento aspetta il modulo; la scheda si vede occupata e non si trascina */
    if (p.busy) rest = Object.assign(rest, { 'aria-busy': true, draggable: false });
    var card = h('article', Object.assign({ tabIndex: 0, 'aria-keyshortcuts': acts ? '. Shift+F10' : undefined }, rest, { className: cx('zr-card zr-deal', cc && 'has-color is-card-' + cc, p.dragging && 'is-dragging', acts && 'has-actions', acts && !p.owner && 'is-ownerless', p.busy && 'is-busy', p.stale && 'is-stale', p.className) }),
      acts ? h('button', { ref: btn, type: 'button', tabIndex: -1, draggable: false, className: 'zr-card-actions', 'aria-label': name, 'aria-haspopup': 'menu', 'aria-expanded': menu,
        onMouseDown: function (e) { e.stopPropagation(); }, onClick: function (e) { e.stopPropagation(); kb.current = false; ms[1](!menu); } }, h(Icon, { name: 'more', size: 16 })) : null,
      h('div', { className: 'zr-deal-top' }, p.company ? h('span', { className: 'zr-deal-company' }, cIcon ? h(Icon, { name: cIcon, size: 14 }) : null, p.company) : h('span', null),
        p.busy ? h('span', { className: 'zr-btn-spin zr-deal-spin', 'aria-hidden': true }) : p.owner ? h(Avatar, { name: p.owner, size: 'sm' }) : null),
      h(headingTag(p.headingLevel, 4), { className: 'zr-card-title' }, p.title), /* richiesta 470 */
      cc ? h('span', { className: 'zr-visually-hidden' }, ccn.color + ': ' + ccn[cc]) : null,
      p.stale ? h(Label, { tone: 'coral', className: 'zr-deal-stale' }, dct.stale) : null, /* la trattativa ferma: un'etichetta che si vede sotto il titolo, non il solo filo --coral della DealPipeline, e il lettore di schermo la sente una volta (richieste 511 e 517) */
      sn || dtx != null ? h('div', { className: 'zr-card-meta zr-deal-when' }, sn ? h('span', { className: 'zr-meta zr-card-sort' }, h(Icon, { name: sn.icon || 'sort', size: 14 }), sn.text) : null,
        dtx != null ? h('span', { className: cx('zr-meta zr-deal-date', dt === (p.noDateLabel || dct.noDate) && p.date == null && 'is-empty') }, h(Icon, { name: 'calendar', size: 14 }), dtx) : null) : null,
      h('div', { className: 'zr-deal-foot' },
        h('strong', { className: 'zr-deal-amount' }, amt === '—' ? [h('span', { key: 'v', 'aria-hidden': true }, '—'), h('span', { key: 'n', className: 'zr-visually-hidden' }, noAmt)] : breakMoney(amt)), /* l'importo già scritto dal modulo, nella sua valuta e lingua (richiesta 68) */
        h('span', { className: 'zr-card-meta' }, p.probability != null ? h('span', { className: 'zr-meta' }, h(Icon, { name: 'target', size: 14 }), p.probability + '%') : null,
          p.age ? h('span', { className: cx('zr-meta', p.age > 14 && 'is-overdue'), title: p.ageTitle || 'Giorni in questa fase' }, h(Icon, { name: 'clock', size: 14 }), p.age + ' ' + (p.ageLabel || 'gg')) : null)));
    return acts ? h(React.Fragment, null, card, menu ? h(Menu, { anchor: btn.current, align: 'end', label: name, items: acts, onClose: function () { ms[1](false); var a = kb.current && btn.current && btn.current.parentNode, b = btn.current; if (a) queueMicrotask(function () { var x = document.activeElement; if (document.contains(a) && (!x || x === document.body || x === b)) a.focus(); }); } }) : null) : card;
  }

export { DealCard };
