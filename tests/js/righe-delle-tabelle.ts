// happy-dom (20.14) non ha `rows` sulle sezioni della tabella (thead, tbody, tfoot), che i browser hanno da sempre: dalla v5.40.0
// la DataTable del design system (lotto 0551, richiesta 406) legge `tbody.rows` per dire quale riga è una fermata del Tab.
// Qui la si dà, come nei browser: le righe figlie dirette della sezione.
const sezione = globalThis.HTMLTableSectionElement?.prototype;
if (sezione && !('rows' in sezione)) {
    Object.defineProperty(sezione, 'rows', {
        configurable: true,
        get(this: HTMLTableSectionElement) {
            return Array.prototype.filter.call(this.children, (c: Element) => c.tagName === 'TR');
        },
    });
}
