// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SetupCard di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { Button } from './Button';
import { tpl } from './interni/tpl';
import { useId } from './AppShell';
import { useEffect } from './interni/useEffect';
import { useCompLabels } from './interni/useCompLabels';
import { Progress } from './Progress';
import { SETUP_TEXTS } from './interni/SETUP_TEXTS';

  function SetupCard(p) {
    var L = useCompLabels(SETUP_TEXTS, p.labels), id = useId('stcard'), steps = p.steps || [], miss = [], box = useRef(null);
    /* richiesta 673: con autoFocus al montaggio il fuoco va al pulsante (la carta che torna al posto della SetupFlow chiusa o saltata).
       Il pulsante si cerca nella sezione: con React 18 il Button non riceve il ref */
    useEffect(function () { var b = p.autoFocus && box.current && box.current.querySelector(':scope > .zr-btn'); if (b) b.focus(); }, []);
    steps.forEach(function (s, k) { if (!s.done) miss.push(k); });
    if (!miss.length) return null; /* tutto compilato: la carta sparisce */
    var done = steps.length - miss.length, s0 = steps[miss[0]], more = miss.length - 1, lvl = p.headingLevel >= 2 && p.headingLevel <= 4 ? p.headingLevel : 3;
    var next = L.cardNext.split('{step}');
    return h('section', { ref: box, className: cx('zr-setupcard', p.className), 'aria-labelledby': id },
      h('span', { className: 'zr-setupcard-icon', 'aria-hidden': true }, h(Icon, { name: 'target', size: 20 })),
      h('div', { className: 'zr-setupcard-text' },
        h('h' + lvl, { id: id }, p.title || L.cardTitle, ' · ', h('span', { className: 'zr-setupcard-n' }, tpl(L.cardCount, { done: done, total: steps.length }))),
        h('p', null, next[0], h('b', null, s0.short || s0.title), next[1] || '', more ? ' ' + (more === 1 ? L.cardThenOne : tpl(L.cardThenMany, { n: more })) : ''),
        h(Progress, { value: done, max: steps.length, tone: 'pine', 'aria-label': tpl(L.progress, { done: done, total: steps.length }) })),
      /* richiesta 632: con href il pulsante è un link vero alla pagina del passo (si apre anche in un'altra scheda); onOpen, se c'è, riceve anche l'evento */
      p.href ? h('a', { className: 'zr-btn zr-btn-primary zr-btn-md', href: typeof p.href === 'function' ? p.href(miss[0]) : p.href,
        onClick: p.onOpen ? function (e) { p.onOpen(miss[0], e); } : undefined }, h('span', null, done ? L.resume : L.start))
        : h(Button, { onClick: function () { if (p.onOpen) p.onOpen(miss[0]); } }, done ? L.resume : L.start));
  }

export { SetupCard };
