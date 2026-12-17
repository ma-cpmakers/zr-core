// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SettingsLayout di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.
import * as React from 'react';
import { h } from './interni/h';
import { cx } from './interni/cx';
import { SectionNav } from './SectionNav';
import '../../css/zeiras/SettingsLayout.css';

  /* ---------- SettingsLayout: la pagina «Impostazioni» di ogni modulo, l'indice a sinistra e le sezioni a destra (richiesta 510) ---------- */
  function SettingsLayout(p) {
    /* nav: le prop di SectionNav, o un elemento già fatto dall'app; children: le sezioni, di norma SectionCard */
    var nav = p.nav ? (React.isValidElement(p.nav) ? p.nav : h(SectionNav, p.nav)) : null;
    return h('div', { className: cx('zr-settings', p.className) },
      h('div', { className: cx('zr-settings-grid', !nav && 'is-solo') },
        nav ? h('div', { className: 'zr-settings-index' }, nav) : null,
        h('div', { className: 'zr-settings-sections' }, p.children)));
  }

export { SettingsLayout };
