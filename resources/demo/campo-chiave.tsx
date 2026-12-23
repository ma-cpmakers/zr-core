// campo-chiave.html: la chiave mostrata una volta, col pulsante «Copia» (voce #5559, AI Board F2), presa dall'ingresso per le
// app. Con `?lingua=es` o `?lingua=en` la pagina è in quella lingua. La chiave è finta e marcata UAT; la pagina non la scrive in
// console: dice solo che è stata copiata (`data-uat-copia`), e «Fatto» smonta il campo, come la pagina di AI Board.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CampoChiave } from '../js/app';
import { Button, PageHeader } from '../js/zeiras/componenti';
import '../css/zeiras.css';
import '../css/zeiras-token.css';

const scelti = new URLSearchParams(window.location.search);
document.documentElement.lang = scelti.get('lingua') ?? 'it';

function Pagina() {
    const [copie, mettiCopie] = useState(0);
    const [chiusa, mettiChiusa] = useState(false);

    return (
        <main style={{ maxWidth: '560px', margin: '0 auto', padding: 'var(--space-6) var(--space-4)' }}>
            <PageHeader title="UAT Agente creato" />
            {chiusa ? (
                <p data-uat-chiusa="">UAT chiave chiusa</p>
            ) : (
                <>
                    <CampoChiave label="UAT Chiave dell'agente" chiave="zg_UAT0core5559xK2mQ7vB4LpT8sWn3RcY6hJd1EuA5oF9gZ" onCopy={() => mettiCopie((n) => n + 1)} />
                    <Button type="button" onClick={() => mettiChiusa(true)}>
                        UAT Fatto
                    </Button>
                </>
            )}
            <p data-uat-copia="">{copie}</p>
        </main>
    );
}

createRoot(document.getElementById('pagina')!).render(<Pagina />);
