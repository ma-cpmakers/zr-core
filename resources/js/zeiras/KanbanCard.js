// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È KanbanCard di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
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
import { AvatarStack } from './AvatarStack';
import { kanbanTexts } from './interni/kanbanTexts';
import { textOf } from './interni/textOf';
import { headingTag } from './interni/headingTag';
import { DUE_ICONS } from './interni/DUE_ICONS';
import { CARD_COLOR_TEXTS, cardColorOf } from './interni/CARD_COLOR_TEXTS';
import { useCompLabels } from './interni/useCompLabels';
import { Menu } from './Menu';
import '../../css/zeiras/KanbanBoard.css';

  function KanbanCard(p) {
    var T = kanbanTexts(p.texts);
    /* il colore che una persona dà alla scheda (richiesta 496): una striscia a sinistra, il fondo resta bianco; il nome del colore per il lettore di schermo, come nella DealCard */
    var cc = cardColorOf(p.color), ccn = useCompLabels(CARD_COLOR_TEXTS, p.colorNames);
    var cl = p.checklist;
    var done = cl && cl.total > 0 && cl.done >= cl.total;
    var ms = useState(false), menu = ms[0], btn = useRef(null), kb = useRef(false);
    var pt = useState(null), point = pt[0], at = useRef(null), keyAt = useRef(0); /* il punto del clic destro, dentro la scheda (richiesta 471) */
    var link = typeof p.href === 'string' && p.href !== ''; /* con href la carta intera è un link: nel link non sta un pulsante, quindi niente «⋯» e il voto solo come numero (richiesta 635) */
    var acts = !link && p.actions && p.actions.length ? p.actions : null;
    var rest = omit(p, ['href', 'detailsBelow', 'compact', 'status', 'owner', 'stale', 'waiting', 'title', 'number', 'labels', 'due', 'overdue', 'dueStatus', 'checklist', 'comments', 'assignees', 'cover', 'dragging', 'className', 'texts', 'actions', 'actionsLabel', 'votes', 'meta', 'headingLevel', 'color', 'colorNames', 'sortNote']);
    var sn = p.sortNote != null && p.sortNote !== false && p.sortNote !== '' ? (typeof p.sortNote === 'object' && !React.isValidElement(p.sortNote) ? p.sortNote : { text: p.sortNote }) : null; /* il dato per cui la lavagna è ordinata, «Creata: 5 gen», «Senza data» (richiesta 651, regola 6) */
    var top = [p.labels && p.labels.length ? h('div', { key: 'l', className: 'zr-card-labels' }, p.labels.map(function (l, i) { return h(Label, { key: i, tone: l.tone }, l.text); })) : null,
      p.meta != null && p.meta !== false ? h('div', { key: 'm', className: 'zr-card-extra' }, p.meta) : null]; /* il contenuto del modulo, coi componenti del design system: sopra il titolo (richiesta 301), sotto con detailsBelow (636) */
    var ds = p.dueStatus && DUE_ICONS[p.dueStatus] ? p.dueStatus : null;
    var own = p.owner ? (typeof p.owner === 'string' ? { name: p.owner } : p.owner) : null, stale = p.stale ? (typeof p.stale === 'string' ? { text: p.stale } : p.stale) : null; /* richiesta 640 */
    /* il voto anonimo della retrospettiva: quanti e «hai votato», il pulsante premuto; senza onToggle solo il numero (richiesta 170) */
    var vt = p.votes, vn = vt ? Math.max(0, vt.count || 0) : 0, vs = vt ? (vn === 1 ? T.oneVote : textOf(T.votes, '{n}', String(vn))) : '';
    var vote = !vt ? null : vt.onToggle && !link ? h('button', { type: 'button', draggable: false, className: 'zr-card-vote', 'aria-pressed': vt.mine ? 'true' : 'false', 'aria-label': T.vote + ': ' + vs, title: vt.mine ? T.unvote : T.vote,
        onKeyDown: function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.stopPropagation(); if (e.repeat) e.preventDefault(); } }, /* Invio e Spazio sono del voto, non della scheda; tenuti premuti non votano a ripetizione. Gli altri tasti passano */
        onClick: function (e) { e.stopPropagation(); vt.onToggle(); } }, h(Icon, { name: vt.mine ? 'check' : 'chevronUp', size: 14 }), h('span', { 'aria-hidden': true }, vn))
      : h('span', { className: cx('zr-meta', vt.mine && 'is-voted'), title: vt.mine ? vs + ', ' + T.voted : vs }, h(Icon, { name: vt.mine ? 'check' : 'chevronUp', size: 14 }), h('span', { 'aria-hidden': true }, vn), h('span', { className: 'zr-visually-hidden' }, vt.mine ? vs + ', ' + T.voted : vs));
    /* il «⋯» delle azioni rapide: fuori dal Tab, si apre anche dalla scheda con «.», Maiusc+F10 o il tasto Menu (richiesta 157) */
    if (acts) rest.onKeyDown = function (e) {
      if (e.target === e.currentTarget && (e.key === '.' || e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) { e.preventDefault(); kb.current = true; keyAt.current = Date.now(); pt[1](null); ms[1](true); return; }
      if (p.onKeyDown) p.onKeyDown(e);
    };
    /* il clic destro apre le stesse azioni del «⋯», nel punto del clic, al posto del menu del browser; un link o un campo dentro la scheda tiene il suo (richiesta 471) */
    if (acts) rest.onContextMenu = function (e) {
      if (p.onContextMenu) p.onContextMenu(e);
      if (e.defaultPrevented) return; /* la presa col dito o il modulo l'hanno già fermato */
      var own = e.target.closest && e.target.closest('a[href], input, textarea, select, [contenteditable="true"]');
      if (own && own !== e.currentTarget && e.currentTarget.contains(own)) return;
      e.preventDefault();
      if (Date.now() - keyAt.current < 600) return; /* il tasto Menu l'ha già aperto */
      kb.current = true;
      if (!e.clientX && !e.clientY) { pt[1](null); ms[1](true); return; } /* dalla tastiera, senza un punto: dal «⋯» */
      var b = e.currentTarget.getBoundingClientRect(); pt[1]({ x: e.clientX - b.left, y: e.clientY - b.top }); ms[1](true);
    };
    /* il menu sta accanto alla scheda, non dentro: un clic su una voce non apre la scheda */
    var card = h(link ? 'a' : 'article', Object.assign(link ? { href: p.href } : { tabIndex: 0, 'aria-keyshortcuts': acts ? '. Shift+F10' : undefined }, rest, { className: cx('zr-card', p.compact && 'is-compact', link && 'is-link', cc && 'has-color is-card-' + cc, p.dragging && 'is-dragging', acts && 'has-actions', p.className) }),
      acts ? h('button', { ref: btn, type: 'button', tabIndex: -1, draggable: false, className: 'zr-card-actions', 'aria-label': p.actionsLabel || T.cardActions, 'aria-haspopup': 'menu', 'aria-expanded': menu,
        onMouseDown: function (e) { e.stopPropagation(); }, onClick: function (e) { e.stopPropagation(); kb.current = false; ms[1](!menu); } }, h(Icon, { name: 'more', size: 16 })) : null,
      p.cover ? h('div', { className: cx('zr-card-cover', 'zr-cover-' + p.cover) }) : null,
      acts ? h('span', { ref: at, className: 'zr-card-point', 'aria-hidden': true, style: point ? { left: point.x + 'px', top: point.y + 'px' } : undefined }) : null,
      p.detailsBelow ? null : top,
      h(headingTag(p.headingLevel, 4), { className: 'zr-card-title' }, p.number != null && p.number !== '' ? h('span', { className: 'zr-card-num' }, '#' + p.number + ' ') : null, p.title), /* il numero della scheda davanti al titolo, in grigio: per cercarla e citarla (richiesta 209) */
      p.status || p.owner ? h('div', { className: 'zr-card-state' }, p.status ? h(Label, { tone: p.status.tone }, p.status.icon ? h(Icon, { name: p.status.icon, size: 14 }) : null, h('span', { className: 'zr-card-state-text', title: p.status.text }, p.status.text)) : null,
        own ? h('span', { className: 'zr-card-owner', title: own.name }, h(Avatar, { name: own.name, initials: own.initials, tone: own.tone, size: 'sm', decorative: true }), h('span', null, own.name)) : null) : null, /* sotto il titolo, su una riga, lo stato e chi ne risponde; il nome lungo si taglia con «…» e si legge intero nel title (richiesta 640) */
      stale && stale.text ? h('span', { className: cx('zr-meta', 'zr-card-stale', stale.long && 'is-long') }, h(Icon, { name: 'clock', size: 14 }), stale.text) : null, /* «fermo da N g», solo se il modulo lo dà (640) */
      p.waiting != null && p.waiting !== false ? h('div', { className: 'zr-card-wait' }, p.waiting) : null, /* l'attesa col motivo, in una chip (640) */
      p.detailsBelow ? top : null, /* con detailsBelow etichette e contenuto del modulo sotto il titolo: titolo, stato, chi (richiesta 636) */
      cc ? h('span', { className: 'zr-visually-hidden' }, ccn.color + ': ' + ccn[cc]) : null,
      (sn || p.due || cl || p.comments || vote || (p.assignees && p.assignees.length)) ? h('div', { className: 'zr-card-meta' },
        sn ? h('span', { className: 'zr-meta zr-card-sort' }, h(Icon, { name: sn.icon || 'sort', size: 14 }), sn.text) : null,
        p.due ? ds ? h('span', { className: cx('zr-meta', 'zr-due', 'is-' + ds) }, h(Icon, { name: DUE_ICONS[ds], size: 14 }), p.due) /* con dueStatus il testo è quello del modulo, la fascia la dice lui (richiesta 469) */
          : h('span', { className: cx('zr-meta', p.overdue && 'is-overdue') }, h(Icon, { name: p.overdue ? 'clock' : 'calendar', size: 14 }), p.overdue ? textOf(T.overdue, '{date}', p.due) : p.due) : null,
        cl ? h('span', { className: cx('zr-meta', done && 'is-done'), title: T.checklist }, h(Icon, { name: 'checklist', size: 14 }), cl.done + '/' + cl.total) : null,
        p.comments ? h('span', { className: 'zr-meta', title: T.comments }, h(Icon, { name: 'message', size: 14 }), p.comments) : null,
        vote,
        p.assignees && p.assignees.length ? h('span', { className: 'zr-card-people' }, h(AvatarStack, { people: p.assignees, max: 3 })) : null) : null);
    return acts ? h(React.Fragment, null, card, menu ? h(Menu, { anchor: point && at.current ? at.current : btn.current, align: point ? 'start' : 'end', label: p.actionsLabel || T.cardActions, items: acts, onClose: function () { ms[1](false); pt[1](null); var a = kb.current && btn.current && btn.current.parentNode, b = btn.current; if (a) queueMicrotask(function () { var x = document.activeElement; if (document.contains(a) && (!x || x === document.body || x === b)) a.focus(); }); } }) : null) : card; /* aperto dalla scheda con la tastiera, il fuoco torna alla scheda (dopo quello che il Menu rende al «⋯»), se la voce scelta non l'ha portato altrove */
  }

export { KanbanCard };
