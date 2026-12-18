// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È EmptyState di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { useLabels } from './useLabels';
import '../../css/zeiras/EmptyState.css';

  var emptyStepsUid = 0;
  function EmptyState(p) {
    var idRef = useRef(null), steps = p.steps && p.steps.length ? p.steps : null, C = useLabels();
    if (steps && !idRef.current) { emptyStepsUid += 1; idRef.current = 'zr-empty-steps-' + emptyStepsUid; }
    var empty = h('div', { className: cx('zr-empty', p.compact && 'is-compact') },
      h('span', { className: cx('zr-iconbox', 'zr-label-' + (p.tone || 'pine')) }, h(Icon, { name: p.icon || 'folder', size: 22 })),
      h(p.headingLevel === 1 ? 'h1' : p.headingLevel === 2 ? 'h2' : p.headingLevel === 4 ? 'h4' : 'h3', { className: 'zr-empty-title' }, p.title), /* il livello del titolo lo dice la pagina: h3 se non lo dice (richiesta 16); h1 quando l'EmptyState è tutta la pagina, una pagina d'errore, con lo stesso aspetto (richiesta 236) */
      p.text ? h('p', null, p.text) : null,
      p.action || null);
    if (!steps) return empty;
    /* i primi passi sotto lo stato vuoto (richiesta 536, «Per cominciare» del mockup unico): il titolo dalle etichette comuni, un livello sotto quello dello stato vuoto e mai h1;
       una riga per passo, testo a sinistra e pulsante secondario piccolo a destra, righe divise da una linea */
    var lv = Math.min(6, (p.headingLevel || 3) + 1);
    return h('div', { className: 'zr-empty-wrap' }, empty,
      h('div', { className: 'zr-empty-steps' },
        h('h' + lv, { id: idRef.current, className: 'zr-empty-steps-title' }, p.stepsTitle || C.start),
        h('ul', { className: 'zr-empty-steps-list', role: 'list' }, steps.map(function (s, i) {
          var a = s.action || {};
          return h('li', { key: s.id || i, className: 'zr-empty-step' }, h('span', { className: 'zr-empty-step-text' }, s.text),
            a.label ? a.href
              ? h('a', { className: 'zr-btn zr-btn-secondary zr-btn-sm', href: a.href, onClick: a.onClick }, h('span', null, a.label))
              : h(Button, { variant: 'secondary', size: 'sm', onClick: a.onClick }, a.label) : null);
        }))));
  }

export { EmptyState };
