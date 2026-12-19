// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È LabelsProvider di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { COMMON_LABELS } from './COMMON_LABELS';
import { labelsContext } from './interni/labelsCtx';
import { labelsLang, pageLabels } from './interni/labelsLang';

  function senzaVuoti(o, da) { if (da) Object.keys(da).forEach(function (k) { if (da[k] != null) o[k] = da[k]; }); return o; } /* un testo null o undefined manca: resta quello di sotto (revisione del lotto 0552, R1) */
  function LabelsProvider(p) {
    var up = React.useContext(labelsContext()), l = p.labels || {};
    var base = p.lang ? COMMON_LABELS[labelsLang(p.lang)] || up || pageLabels(true) : up || (p.labels || p.texts ? pageLabels() : null); /* solo testi: la lingua di <html lang>, riletta a ogni disegno */
    var value = React.useMemo(function () {
      if (!base) return null; /* niente lingua e niente testi: i componenti leggono <html lang> */
      var o = Object.assign({}, base), su = up && up.lang === o.lang ? up.texts : null, t = p.texts || {}; /* i testi propri di sopra valgono solo nella stessa lingua */
      Object.keys(l).forEach(function (k) { if (l[k] != null) o[k] = l[k]; });
      if (su || p.texts) { o.texts = Object.assign({}, su); Object.keys(t).forEach(function (k) { o.texts[k] = senzaVuoti(Object.assign({}, su && su[k]), t[k]); }); } /* per componente, testo per testo: quelli di qui vincono */
      return o;
    }, [base, up, p.texts, l.close, l.cancel, l.back, l.add, l.remove, l.unread, l.newTab, l.open, l.start]);
    return h(labelsContext().Provider, { value: value }, p.children);
  }

export { LabelsProvider };
