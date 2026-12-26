// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È StepNav di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { h } from './interni/h';
import { cx } from './interni/cx';
import { Icon } from './Icon';
import { tpl } from './interni/tpl';
import { useCompLabels } from './interni/useCompLabels';
import { STEPNAV_LABELS } from './STEPNAV_LABELS';
import '../../css/zeiras/StepNav.css';

  var STEPNAV_TEXTS = { it: STEPNAV_LABELS,
    en: { label: 'Steps', stepOf: 'Step {n} of {total}', allDone: 'All the steps are done', done: ' (done)', current: ' (current step)', next: ' (to do)' },
    es: { label: 'Pasos', stepOf: 'Paso {n} de {total}', allDone: 'Todos los pasos están hechos', done: ' (hecho)', current: ' (el paso actual)', next: ' (después)' } };
  function StepNav(p) {
    var L = useCompLabels(STEPNAV_TEXTS, p.labels, 'StepNav'), steps = p.steps || [], cur = typeof p.current === 'number' && p.current >= 0 && p.current < steps.length ? p.current : -1;
    var st = steps.map(function (s, k) { return k === cur ? 'current' : (s.done != null ? s.done : cur >= 0 ? k < cur : false) ? 'done' : 'next'; });
    var all = steps.length > 0 && st.every(function (x) { return x === 'done'; });
    return h('nav', { className: cx('zr-stepnav', p.className), 'aria-label': p.label || L.label },
      h('p', { className: 'zr-stepnav-sum', 'aria-hidden': true }, all ? h('b', null, L.allDone)
        : cur >= 0 ? [h('b', { key: 'n' }, tpl(L.stepOf, { n: cur + 1, total: steps.length })), ' · ' + (steps[cur].short || steps[cur].title)] : null),
      h('ol', { className: 'zr-stepnav-list' }, steps.map(function (s, k) {
        var x = st[k], inner = [
          h('span', { key: 'n', className: 'zr-stepnav-n', 'aria-hidden': true }, x === 'done' ? h(Icon, { name: 'check', size: 14 }) : k + 1),
          h('span', { key: 't', className: 'zr-stepnav-t' }, h('b', null, s.title), s.text ? h('small', null, s.text) : null),
          h('span', { key: 's', className: 'zr-visually-hidden' }, L[x])];
        return h('li', { key: s.id != null ? s.id : k, className: 'zr-stepnav-item is-' + x },
          s.href ? h('a', { className: 'zr-stepnav-link', href: s.href, 'aria-current': x === 'current' ? 'step' : undefined,
            onClick: p.onNavigate ? function (e) { p.onNavigate(k, e); } : undefined }, inner)
            : h('span', { className: 'zr-stepnav-link', 'aria-current': x === 'current' ? 'step' : undefined }, inner));
      })));
  }

export { StepNav };
