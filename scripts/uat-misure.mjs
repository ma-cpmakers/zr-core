// Le misure del contrasto non testuale del giro `--accessibilita` di uat-cornice.mjs (#3862), in un modulo loro dalla voce
// #4203 perché vitest le provi (resources/demo/uat-misure.test.ts). Le tre funzioni che girano nella pagina
// (`CONTRASTI_DELLA_CORNICE`, `A_RIPOSO`, `ANELLO`) passano a `page.evaluate` come testo: ognuna porta dentro di sé tutto ciò
// che usa, niente di questo modulo.

/** Il contrasto non testuale (WCAG 1.4.11) dei campi della cornice: il confine migliore di ognuno contro il fondo dietro. */
export const CONTRASTI_DELLA_CORNICE = () => {
    // Un colore in [r, g, b, a] (canali da 0 a 255, alfa da 0 a 1). rgb() e rgba() si leggono dai numeri; le altre forme che il
    // browser lascia come sono (oklch, oklab, color(srgb …) di color-mix) le converte lui, disegnandole su una tela di un pixel; un
    // colore che la tela non accetta vale trasparente, mai il nero di partenza.
    let tela;
    try { tela = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); } catch { tela = null; }
    const rgba = (testo) => {
        if (!testo || testo === 'transparent') return [0, 0, 0, 0];
        if (!/^rgba?\(/.test(testo) && tela) {
            tela.clearRect(0, 0, 1, 1);
            tela.fillStyle = 'rgba(0, 0, 0, 0)';
            const vuoto = tela.fillStyle;
            tela.fillStyle = testo;
            // Un colore che la tela non legge lascia il colore di prima: trasparente, cioè nessun confine e nessun anello (N3).
            if (tela.fillStyle === vuoto) return [0, 0, 0, 0];
            tela.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = tela.getImageData(0, 0, 1, 1).data;
            return [r, g, b, a / 255];
        }
        const n = testo.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
        return [n[0], n[1], n[2], n[3] ?? 1];
    };
    // Gli strati di un box-shadow calcolato: colore, spostamenti, sfocatura, allargamento, inset.
    const ombre = (testo) => (!testo || testo === 'none' ? [] : testo.split(/,(?![^(]*\))/).map((o) => o.trim()).flatMap((o) => {
        const m = o.match(/^(.*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px\s+(-?[\d.]+)px(\s+inset)?$/);
        return m ? [{ testo: o, colore: m[1], sfocatura: Number(m[4]), allargo: Number(m[5]), inset: !!m[6] }] : [];
    }));
    const sopra = (c, sotto) => [0, 1, 2].map((i) => c[i] * c[3] + sotto[i] * (1 - c[3])).concat(1);
    const fondo = (el) => {
        const strati = [];
        for (let su = el; su; su = su.parentElement) {
            const c = rgba(getComputedStyle(su).backgroundColor);
            if (c[3] > 0) { strati.push(c); if (c[3] >= 1) break; }
        }
        return strati.reverse().reduce((sotto, c) => sopra(c, sotto), [255, 255, 255, 1]);
    };
    const luce = (c) => { const l = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
    const rapporto = (a, b) => { const [x, y] = [luce(a), luce(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const dellaPagina = (el) => { const main = el.closest('main.zr-main'); return !!main && el !== main && !el.closest('.zr-crumbbar'); };
    const nome = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`;
    // Il confine di un campo: il suo bordo, o il suo fondo sul fondo dietro, sul campo o sui due contenitori che lo avvolgono.
    const campi = [...document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea')]
        .filter((el) => !dellaPagina(el) && el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.getBoundingClientRect().width > 0)
        .map((el) => {
            let migliore = 0;
            let dove = '';
            for (let su = el, passi = 0; su && passi < 3; su = su.parentElement, passi++) {
                const s = getComputedStyle(su);
                const dietro = fondo(su.parentElement ?? su);
                const bordo = rgba(s.borderTopColor);
                if (parseFloat(s.borderTopWidth) > 0 && bordo[3] > 0) {
                    const r = rapporto(sopra(bordo, dietro), dietro);
                    if (r > migliore) { migliore = r; dove = `bordo di ${nome(su)}`; }
                }
                const proprio = rgba(s.backgroundColor);
                if (proprio[3] > 0) {
                    const r = rapporto(sopra(proprio, dietro), dietro);
                    if (r > migliore) { migliore = r; dove = `fondo di ${nome(su)}`; }
                }
                // Un'ombra interna netta (sfocatura 0, almeno 1 px) disegna il bordo come lo fa `border`: il campo Cerca chiuso sopra
                // i 720 px dalla v4.36.0 (#3889, richiesta 279), `inset 0 0 0 1px var(--line-strong)`.
                for (const o of ombre(s.boxShadow)) {
                    const linea = rgba(o.colore);
                    if (!o.inset || o.sfocatura > 0 || o.allargo < 1 || linea[3] === 0) continue;
                    const r = rapporto(sopra(linea, dietro), dietro);
                    if (r > migliore) { migliore = r; dove = `ombra interna di ${nome(su)}`; }
                }
            }
            // Il campo della ricerca si riconosce dal contenitore, non dalle sue classi (R3 e R6 della voce #4203): il suo ❌ porta
            // la richiesta 279 qualunque sia il confine migliore (`dettaglioDelCampo`).
            const ricerca = !!el.closest('.zr-search');
            return {
                campo: `${nome(el)}${ricerca && !/zr-search(?![\w-])/.test(nome(el)) ? ' in .zr-search' : ''}`,
                ricerca,
                rapporto: Math.round(migliore * 100) / 100,
                dove: dove || 'né bordo né fondo',
            };
        });
    return { campi };
};

/**
 * Prima del giro del Tab, senza fuoco e col puntatore fuori dalla cornice: il contorno e le ombre di ogni comando a riposo, in
 * `window.zrAnelliARiposo`. L'anello è solo ciò che compare al fuoco: un'ombra che il comando ha già a riposo (`0 1px 2px
 * rgba(…, .06)`) non lo è (R2 della revisione della v5.3.0, voce #4203). Di un campo si leggono anche i contenitori più vicini,
 * perché il design system può disegnare l'anello attorno al campo intero (`.zr-search:has(input:focus-visible)`, voce #5394).
 */
export const A_RIPOSO = () => {
    document.activeElement?.blur?.();
    const COMANDI = 'a[href], button, input, select, textarea, summary, iframe, video[controls], audio[controls], [contenteditable], [tabindex]';
    const riposo = new WeakMap();
    // Un comando che ha avuto il fuoco non si rilegge più: da lì in poi il suo stile è quello del giro, non del riposo.
    const toccati = new WeakSet();
    const contenitori = new WeakSet();
    const segna = (el) => {
        const s = getComputedStyle(el);
        riposo.set(el, { contorno: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`, ombre: s.boxShadow });
    };
    const CAMPI = 'input:not([type="hidden"]), textarea, select';
    const leggi = (el) => {
        if (toccati.has(el) || el === document.activeElement || !el.matches(COMANDI)) return;
        segna(el);
        if (!el.matches(CAMPI)) return;
        // I contenitori del solo campo, al più tre: non mentre hanno il fuoco dentro, che il loro stile non è quello a riposo.
        for (let su = el.parentElement, n = 0; su && su !== document.body && n < 3 && su.querySelectorAll(CAMPI).length === 1 && !su.contains(document.activeElement); su = su.parentElement, n++) { contenitori.add(su); segna(su); }
    };
    document.querySelectorAll(COMANDI).forEach(leggi);
    // Un comando montato dopo (il pezzo degli avvisi che arriva tardi, un'azione che passa dal cassetto alla barra) si legge
    // quando entra, e si rilegge quando cambiano le sue classi, il suo stile o ciò che lo mette nel giro del Tab, finché non
    // ha il fuoco: così non è ❌ «a riposo non letto» per una pagina lenta (N4), né letto con lo stile di prima di un effetto
    // (M1), e un elemento che prende `tabindex` dopo (il pannello della ricerca che scorre) si legge anche lui (M2).
    window.zrAnelliOsservatore?.disconnect();
    if (window.zrAnelliAlFuoco) document.removeEventListener('focusin', window.zrAnelliAlFuoco, true);
    window.zrAnelliAlFuoco = (evento) => toccati.add(evento.target);
    document.addEventListener('focusin', window.zrAnelliAlFuoco, true);
    window.zrAnelliOsservatore = new MutationObserver((cambi) => cambi.forEach((cambio) => {
        if (cambio.type === 'attributes') {
            leggi(cambio.target);
            // Anche un contenitore già letto che cambia aspetto senza il fuoco dentro: ciò che prende da solo non è l'anello.
            if (contenitori.has(cambio.target) && !cambio.target.contains(document.activeElement)) segna(cambio.target);
            return;
        }
        cambio.addedNodes.forEach((nodo) => {
            if (!(nodo instanceof Element)) return;
            leggi(nodo);
            nodo.querySelectorAll(COMANDI).forEach(leggi);
        });
    }));
    window.zrAnelliOsservatore.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'tabindex', 'href', 'contenteditable', 'controls'] });
    window.zrAnelliARiposo = riposo;
};

/**
 * L'anello di fuoco del comando che ha il fuoco: ciò che a riposo non c'era (`A_RIPOSO`), cioè un contorno visibile o un'ombra
 * che allarga il comando di almeno 1 px, col colore composto sul fondo dietro il comando (sul fondo del comando se l'anello sta
 * dentro), alfa compresa; fra più candidati, il più netto. Un comando di cui `A_RIPOSO` non ha letto lo stato esce con
 * `nonLetto`: la sua misura non vale. Per un campo conta anche l'anello disegnato sul suo contenitore, misurato sul fondo dietro
 * il contenitore; un contenitore non letto a riposo non conta, perché non
 * si sa cosa è comparso, e senza un altro anello la misura esce con `nonLetto` (voce #5394).
 */
export const ANELLO = () => {
    const a = document.activeElement;
    if (!a || a === document.body) return null;
    const main = a.closest('main.zr-main');
    if (main && a !== main && !a.closest('.zr-crumbbar')) return { dellaPagina: true };
    let tela;
    try { tela = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); } catch { tela = null; }
    const rgba = (testo) => {
        if (!testo || testo === 'transparent') return [0, 0, 0, 0];
        if (!/^rgba?\(/.test(testo) && tela) {
            tela.clearRect(0, 0, 1, 1);
            tela.fillStyle = 'rgba(0, 0, 0, 0)';
            const vuoto = tela.fillStyle;
            tela.fillStyle = testo;
            // Un colore che la tela non legge lascia il colore di prima: trasparente, cioè nessun confine e nessun anello (N3).
            if (tela.fillStyle === vuoto) return [0, 0, 0, 0];
            tela.fillRect(0, 0, 1, 1);
            const [r, g, b, al] = tela.getImageData(0, 0, 1, 1).data;
            return [r, g, b, al / 255];
        }
        const n = testo.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
        return [n[0], n[1], n[2], n[3] ?? 1];
    };
    const ombre = (testo) => (!testo || testo === 'none' ? [] : testo.split(/,(?![^(]*\))/).map((o) => o.trim()).flatMap((o) => {
        const m = o.match(/^(.*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px\s+(-?[\d.]+)px(\s+inset)?$/);
        return m ? [{ testo: o, colore: m[1], spostamento: Math.max(Math.abs(Number(m[2])), Math.abs(Number(m[3]))), sfocatura: Number(m[4]), allargo: Number(m[5]), inset: !!m[6] }] : [];
    }));
    const sopra = (c, sotto) => [0, 1, 2].map((i) => c[i] * c[3] + sotto[i] * (1 - c[3])).concat(1);
    const luce = (c) => { const l = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
    const rapporto = (x, y) => { const [p, q] = [luce(x), luce(y)].sort((m, n) => n - m); return (p + 0.05) / (q + 0.05); };
    const candidati = [];
    const cerca = (el, riposo, dove = '') => {
        // Il fondo dietro il comando: gli strati dei contenitori fino al primo opaco, composti (R9 della voce #4203).
        const strati = [];
        for (let su = el.parentElement; su; su = su.parentElement) {
            const c = rgba(getComputedStyle(su).backgroundColor);
            if (c[3] > 0) { strati.push(c); if (c[3] >= 1) break; }
        }
        const dietro = strati.reverse().reduce((sotto, c) => sopra(c, sotto), [255, 255, 255, 1]);
        const s = getComputedStyle(el);
        // Un anello disegnato dentro il comando (un'ombra inset, un contorno con `outline-offset` negativo) sta sul fondo del comando.
        const sulComando = sopra(rgba(s.backgroundColor), dietro);
        const misura = (colore, dentro = false) => { const sotto = dentro ? sulComando : dietro; return Math.round(rapporto(sopra(rgba(colore), sotto), sotto) * 100) / 100; };
        // Il contorno conta se si vede (un contorno trasparente è quello per i colori forzati, R1) e a riposo non c'era così.
        if (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 && rgba(s.outlineColor)[3] > 0 && `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}` !== riposo?.contorno) {
            candidati.push({ anello: `outline ${s.outlineWidth}${dove}`, rapporto: misura(s.outlineColor, parseFloat(s.outlineOffset) < 0) });
        }
        // Delle ombre conta quella comparsa al fuoco che allarga il comando di almeno 1 px, sfocata non più di quanto allarga, o una
        // linea netta spostata di almeno 1 px (`inset 0 -2px 0`, il segno sotto una linguetta: M3); un rilievo (`0 10px 28px 4px`)
        // non è un anello (R4).
        const prima = new Set(ombre(riposo?.ombre ?? 'none').map((o) => o.testo));
        for (const o of ombre(s.boxShadow)) {
            const segno = (o.allargo >= 1 && o.sfocatura <= o.allargo) || (o.sfocatura === 0 && o.spostamento >= 1);
            if (prima.has(o.testo) || !segno || rgba(o.colore)[3] === 0) continue;
            candidati.push({ anello: `box-shadow${o.inset ? ' inset' : ''} ${o.allargo}px${dove}`, rapporto: misura(o.colore, o.inset) });
        }
    };
    const riposo = window.zrAnelliARiposo?.get(a);
    const detto = a.getAttribute('aria-label') || a.textContent?.trim().replace(/\s+/g, ' ') || '';
    const nome = `${a.tagName.toLowerCase()}${typeof a.className === 'string' && a.className ? '.' + a.className.trim().split(/\s+/).join('.') : ''}${detto ? ` «${detto.slice(0, 30)}»` : ''}`;
    cerca(a, riposo);
    const CAMPI = 'input:not([type="hidden"]), textarea, select';
    let contenitoreNonLetto = false;
    if (a.matches(CAMPI)) {
        for (let su = a.parentElement, n = 0; su && su !== document.body && n < 3 && su.querySelectorAll(CAMPI).length === 1; su = su.parentElement, n++) {
            const suo = window.zrAnelliARiposo?.get(su);
            if (suo) cerca(su, suo, ` sul contenitore .${[...su.classList].join('.')}`);
            else contenitoreNonLetto = true;
        }
    }
    const piuNetto = candidati.reduce((x, y) => (y.rapporto > x.rapporto ? y : x), { anello: 'nessuno', rapporto: 0 });
    return { nome, ...piuNetto, ...(riposo && !(contenitoreNonLetto && !candidati.length) ? {} : { nonLetto: true }) };
};

/** Le richieste al design system già aperte per un difetto: il numero accanto al ❌, perché chi legge non ne apra un doppione. */
export const RICHIESTE_NOTE = [[/zr-search(?![\w-])/, 279], [/zr-nav-label/, 276], [/zr-dialog/, 280], [/zr-alert/, 274], [/zr-bell|zr-avatar-btn|zr-top-actions|zr-menu-item/, 283]];

/** Il dettaglio della riga AC.3: col ❌, la richiesta già aperta per quel campo (la 279 per la ricerca), dal campo o dal suo confine migliore. */
export const dettaglioDelCampo = (campo) => {
    const misura = `${campo.rapporto}:1, ${campo.dove}`;
    if (campo.rapporto >= 3) return misura;
    const numero = campo.ricerca ? 279 : RICHIESTE_NOTE.find(([chi]) => chi.test(campo.campo) || chi.test(campo.dove))?.[1];
    return numero ? `${misura} [richiesta ${numero}]` : misura;
};
