// Generato da scripts/componenti.mjs: non si ritocca a mano.
// Sono righe private di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) che servono
// a 36 nomi registrati: stanno qui una volta sola e chi le usa le importa.
// A un riallineamento si rigenera con `npm run componenti`.
import { useLabels } from '../useLabels';

  /* i testi propri di un componente (InlineEdit, DataTable, AgendaGrid) nella stessa lingua dei testi comuni; la prop labels vince sempre (richiesta 205).
     Con name, sopra quelli del componente valgono i testi che l'app dà nel LabelsProvider (texts[name], richiesta 398): un componente che non porta le altre lingue le riceve dall'app */
  function useCompLabels(texts, own, name) { var C = useLabels(), t = name && C.texts && C.texts[name]; return Object.assign({}, texts[C.lang] || texts.it, t || {}, own || {}); }

export { useCompLabels };
