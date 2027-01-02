// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È StatGrid di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { useRef } from './interni/useRef';
import { cx } from './interni/cx';
import { statGridContext, statMin } from './interni/statGridCtx';
import '../../css/zeiras/StatCard.css';

  /* Fila di numeri (richiesta 534, GrigliaMetriche del mockup unico): un elenco di definizioni col nome `label`, colonne uguali che vanno a capo, tre dentro una SectionCard; `framed` (697) tiene il riquadro delle tessere */
  function StatGrid(p) {
    var ref = useRef(null); React.useLayoutEffect(function () { if (ref.current) statMin(ref.current); }); /* una tessera tolta non tiene larghe le colonne */
    return h(statGridContext().Provider, { value: true }, h('dl', { ref: ref, className: cx('zr-stat-grid', p.framed && 'is-framed', p.className), 'aria-label': p.label }, p.children));
  }

export { StatGrid };
