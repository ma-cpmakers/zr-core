// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 2 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.

  function rtEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rtHref(v) { var s = String(v || '').trim(); return /^(https?:\/\/|mailto:)/i.test(s) && !/[\u0000-\u0020]/.test(s.replace(/^mailto:/i, '')) ? s : null; }
  var RT_DROP = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT|SVG|MATH|HEAD|TITLE|META|LINK|BUTTON|INPUT|SELECT|TEXTAREA|IMG|VIDEO|AUDIO|CANVAS)$/;
  var RT_PARA = /^(P|DIV|BLOCKQUOTE|PRE|ADDRESS|DT|DD|LI|FIGCAPTION|H[1-6])$/, RT_WRAP = /^(SECTION|ARTICLE|HEADER|FOOTER|MAIN|NAV|ASIDE|FIGURE|TABLE|THEAD|TBODY|TFOOT|TR|TD|TH|DL|FORM|FIELDSET|DETAILS|SUMMARY|BODY|HTML)$/;
  var RT_BLOCKS = 'p,div,blockquote,pre,address,dt,dd,li,ul,ol,h1,h2,h3,h4,h5,h6,section,article,header,footer,main,nav,aside,figure,table,tr,td,th,dl,form,fieldset,details';
  /* il solo HTML che il campo tiene e manda: paragrafi, a capo, grassetto, corsivo, titolo (h3), elenchi, link http, https e mailto, senza nessun attributo
     oltre a href. Tutto il resto diventa testo con la forma di base (gli stili, le classi, le immagini, gli script spariscono). Un testo senza tag: un paragrafo per riga */
  /* un valore è HTML solo se ha un tag vero: il nome seguito da spazio, «/» o «>» («Anna <a.rossi@x.it>» resta testo, «mc<sup>2</sup>» è HTML) */
  var RT_TAG = /<\/?(p|br|hr|div|span|strong|b|em|i|u|s|del|ins|mark|small|sub|sup|code|kbd|q|cite|abbr|h[1-6]|ul|ol|li|dl|dt|dd|a|blockquote|pre|table|caption|thead|tbody|tfoot|tr|td|th|img|picture|video|audio|canvas|script|style|iframe|font|section|article|header|footer|main|nav|aside|figure|figcaption|details|summary|form|label|input|button|select|textarea|template|noscript|body|html|head|title|meta|link|svg|math|object|embed)(?=[\s\/>])[^>]*>|<!--/i;

export { RT_BLOCKS, RT_DROP, RT_PARA, RT_TAG, RT_WRAP, rtEsc, rtHref };
