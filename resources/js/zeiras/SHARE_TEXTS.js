// Generato da scripts/componenti.mjs: non si ritocca a mano.
// È SHARE_TEXTS di resources/zeiras/bundle.js (il design system di Zeiras, copia derivata) in un modulo suo: le sue
// righe del bundle e quelle private che usa lui solo; il resto lo importa.
// A un riallineamento si rigenera con `npm run componenti`.

  /* ---------- ShareDialog: il dialogo comune «Condividi» (richiesta 426) ---------- */
  /* controllato: cosa si può condividere (things), i link che ci sono (links) e le funzioni li dà la pagina; il dialogo chiede e non salva niente da sé.
     Sezioni: «Cosa si condivide» (cosa vede chi apre il link, e le scelte della cosa), «Link» (chi può aprirlo: i membri, chiunque, una persona; scadenza, codice,
     le opzioni), «Link attivi · N» (copia, apri a chiunque o solo ai membri, come lo vede l'esterno, revoca annullabile nel Toast, la versione più recente), «Esporta» */
  var SHARE_TEXTS = {
    it: { title: 'Condividi', description: 'Scegli cosa condividere e chi può aprirlo: chi ha il link vede solo ciò che scegli, in sola lettura.', rule: 'Regola di partenza: {rule}.',
      what: 'Cosa si condivide', sees: 'Cosa vede chi apre il link', link: 'Link', active: 'Link attivi · {n}', exportTitle: 'Esporta', who: 'Chi può aprirlo',
      members: 'Solo i membri del workspace', membersHint: 'Si apre dentro Zeiras, ognuno vede ciò che il suo ruolo permette.', anyone: 'Chiunque abbia il link', anyoneHint: 'Pagina in sola lettura fuori da Zeiras.',
      person: 'Solo una persona', personHint: 'Link personale: lo apre solo chi ha questa email, con una scadenza sua.', onlyMembers: 'Questo oggetto non può avere un link aperto a tutti.',
      membersNote: 'Scadenza e codice non servono: chi apre il link ha già un ruolo.', expiry: 'Scadenza', d7: '7 giorni', d30: '30 giorni', d90: '90 giorni', never: 'Nessuna scadenza', pickDate: 'Una data…',
      expiresOn: 'Scade il', dateEmpty: 'Scegli il giorno della scadenza.', code: 'Chiedi un codice a chi apre il link', anyoneTitle: 'Chiunque riceva questo link può vedere «{what}»', anyoneText: 'In sola lettura, fuori da Zeiras.',
      email: 'Email della persona', emailError: 'Scrivi l’email della persona, come nome@esempio.it.', personExpiry: 'Scadenza del link personale', personTitle: 'Solo {email} può aprire questo link', somebody: 'la persona indicata',
      personText: 'In sola lettura, e solo fino alla scadenza.', create: 'Crea il link', cancel: 'Annulla', done: 'Fatto', created: 'Link creato e copiato.', createdNoCopy: 'Link creato: «Copia» lo copia.', createdMore: ' Eccolo qui sotto: «Copia» lo ricopia, «Fatto» chiude.',
      failed: 'Non è stato possibile creare il link. Riprova.', forAnyone: 'Per chiunque', forMembers: 'Per i membri', forPerson: 'Per {email}', expires: 'Scade il {date}', noExpiry: 'Non scade', codeIs: 'Codice {code}',
      withCode: 'Con codice', version: 'Versione {n} condivisa', createdBy: 'Creato il {date} da {who}', createdOn: 'Creato il {date}', statusActive: 'Attivo', statusExpired: 'Scaduto', statusRevoked: 'Revocato',
      copy: 'Copia', copyOf: 'Copia il link {title}', toAnyone: 'Apri a chiunque', toMembers: 'Solo membri', external: 'Apri come lo vede l’esterno', revoke: 'Revoca', revokeOf: 'Revoca {title}', toMembersOf: 'Solo membri: {title}', toAnyoneOf: 'Apri a chiunque: {title}', externalOf: 'Apri come lo vede l’esterno: {title}', updateOf: 'Aggiorna il link: {title}',
      revoked: 'Link revocato: chi lo apre ora vede che non è più valido.', undo: 'Annulla', undoOf: 'Annulla la revoca di {title}', sep: ' · ', newer: 'C’è una versione più recente (versione {n})', newerText: 'Chi apre il link vede ancora la versione {v}.', update: 'Aggiorna il link',
      none: 'Nessun link ancora: ne crei uno qui sopra.', noneRead: 'Nessun link ancora.', exportText: 'Un file per te, senza link: «{what}», com’è oggi.', pdf: 'PDF', csv: 'Foglio di calcolo (CSV)', cannot: 'Solo chi gestisce può creare un link.',
      address: 'Indirizzo', copyAddress: 'Copia l’indirizzo', addressCopied: 'Indirizzo copiato.', copyDenied: 'Il browser non ha permesso di copiare: seleziona l’indirizzo e copialo a mano.' },
    en: { title: 'Share', description: 'Choose what to share and who can open it: people with the link see only what you choose, read-only.', rule: 'Default rule: {rule}.',
      what: 'What is shared', sees: 'What people with the link see', link: 'Link', active: 'Active links · {n}', exportTitle: 'Export', who: 'Who can open it',
      members: 'Workspace members only', membersHint: 'Opens inside Zeiras; everyone sees what their role allows.', anyone: 'Anyone with the link', anyoneHint: 'Read-only page outside Zeiras.',
      person: 'One person only', personHint: 'Personal link: only the owner of this email can open it, with its own expiry.', onlyMembers: 'This item can’t have a link open to everyone.',
      membersNote: 'No expiry or code needed: people who open the link already have a role.', expiry: 'Expiry', d7: '7 days', d30: '30 days', d90: '90 days', never: 'No expiry', pickDate: 'A date…',
      expiresOn: 'Expires on', dateEmpty: 'Choose the expiry date.', code: 'Ask for a code to open the link', anyoneTitle: 'Anyone who gets this link can see “{what}”', anyoneText: 'Read-only, outside Zeiras.',
      email: 'Email of the person', emailError: 'Enter the person’s email, like name@example.com.', personExpiry: 'Personal link expiry', personTitle: 'Only {email} can open this link', somebody: 'the person you named',
      personText: 'Read-only, and only until it expires.', create: 'Create link', cancel: 'Cancel', done: 'Done', created: 'Link created and copied.', createdNoCopy: 'Link created: “Copy” copies it.', createdMore: ' It’s below: “Copy” copies it again, “Done” closes.',
      failed: 'Couldn’t create the link. Try again.', forAnyone: 'For anyone', forMembers: 'For members', forPerson: 'For {email}', expires: 'Expires {date}', noExpiry: 'No expiry', codeIs: 'Code {code}',
      withCode: 'With code', version: 'Version {n} shared', createdBy: 'Created {date} by {who}', createdOn: 'Created {date}', statusActive: 'Active', statusExpired: 'Expired', statusRevoked: 'Revoked',
      copy: 'Copy', copyOf: 'Copy the link {title}', toAnyone: 'Open to anyone', toMembers: 'Members only', external: 'Open as outsiders see it', revoke: 'Revoke', revokeOf: 'Revoke {title}', toMembersOf: 'Members only: {title}', toAnyoneOf: 'Open to anyone: {title}', externalOf: 'Open as outsiders see it: {title}', updateOf: 'Update link: {title}',
      revoked: 'Link revoked: anyone who opens it now sees it’s no longer valid.', undo: 'Undo', undoOf: 'Undo revoking {title}', sep: ' · ', newer: 'There’s a newer version (version {n})', newerText: 'People with the link still see version {v}.', update: 'Update link',
      none: 'No links yet: create one above.', noneRead: 'No links yet.', exportText: 'A file for you, no link: “{what}”, as it is today.', pdf: 'PDF', csv: 'Spreadsheet (CSV)', cannot: 'Only managers can create a link.',
      address: 'Address', copyAddress: 'Copy the address', addressCopied: 'Address copied.', copyDenied: 'Your browser didn’t allow copying: select the address and copy it by hand.' },
    es: { title: 'Compartir', description: 'Elige qué compartir y quién puede abrirlo: quien tiene el enlace ve solo lo que eliges, en solo lectura.', rule: 'Regla de partida: {rule}.',
      what: 'Qué se comparte', sees: 'Qué ve quien abre el enlace', link: 'Enlace', active: 'Enlaces activos · {n}', exportTitle: 'Exportar', who: 'Quién puede abrirlo',
      members: 'Solo los miembros del workspace', membersHint: 'Se abre dentro de Zeiras; cada uno ve lo que su rol permite.', anyone: 'Cualquiera con el enlace', anyoneHint: 'Página de solo lectura fuera de Zeiras.',
      person: 'Solo una persona', personHint: 'Enlace personal: solo lo abre quien tiene este email, con su propia caducidad.', onlyMembers: 'Este elemento no puede tener un enlace abierto a todos.',
      membersNote: 'No hacen falta caducidad ni código: quien abre el enlace ya tiene un rol.', expiry: 'Caducidad', d7: '7 días', d30: '30 días', d90: '90 días', never: 'Sin caducidad', pickDate: 'Una fecha…',
      expiresOn: 'Caduca el', dateEmpty: 'Elige el día de caducidad.', code: 'Pedir un código a quien abre el enlace', anyoneTitle: 'Cualquiera que reciba este enlace puede ver «{what}»', anyoneText: 'En solo lectura, fuera de Zeiras.',
      email: 'Email de la persona', emailError: 'Escribe el email de la persona, como nombre@ejemplo.es.', personExpiry: 'Caducidad del enlace personal', personTitle: 'Solo {email} puede abrir este enlace', somebody: 'la persona indicada',
      personText: 'En solo lectura, y solo hasta que caduque.', create: 'Crear el enlace', cancel: 'Cancelar', done: 'Hecho', created: 'Enlace creado y copiado.', createdNoCopy: 'Enlace creado: «Copiar» lo copia.', createdMore: ' Está aquí debajo: «Copiar» lo vuelve a copiar, «Hecho» cierra.',
      failed: 'No se ha podido crear el enlace. Inténtalo de nuevo.', forAnyone: 'Para cualquiera', forMembers: 'Para los miembros', forPerson: 'Para {email}', expires: 'Caduca el {date}', noExpiry: 'No caduca', codeIs: 'Código {code}',
      withCode: 'Con código', version: 'Versión {n} compartida', createdBy: 'Creado el {date} por {who}', createdOn: 'Creado el {date}', statusActive: 'Activo', statusExpired: 'Caducado', statusRevoked: 'Revocado',
      copy: 'Copiar', copyOf: 'Copiar el enlace {title}', toAnyone: 'Abrir a cualquiera', toMembers: 'Solo miembros', external: 'Abrir como lo ve alguien de fuera', revoke: 'Revocar', revokeOf: 'Revocar {title}', toMembersOf: 'Solo miembros: {title}', toAnyoneOf: 'Abrir a cualquiera: {title}', externalOf: 'Abrir como lo ve alguien de fuera: {title}', updateOf: 'Actualizar el enlace: {title}',
      revoked: 'Enlace revocado: quien lo abre ahora ve que ya no es válido.', undo: 'Deshacer', undoOf: 'Deshacer la revocación de {title}', sep: ' · ', newer: 'Hay una versión más reciente (versión {n})', newerText: 'Quien abre el enlace sigue viendo la versión {v}.', update: 'Actualizar el enlace',
      none: 'Aún no hay enlaces: crea uno aquí arriba.', noneRead: 'Aún no hay enlaces.', exportText: 'Un archivo para ti, sin enlace: «{what}», tal como está hoy.', pdf: 'PDF', csv: 'Hoja de cálculo (CSV)', cannot: 'Solo quien gestiona puede crear un enlace.',
      address: 'Dirección', copyAddress: 'Copiar la dirección', addressCopied: 'Dirección copiada.', copyDenied: 'El navegador no permitió copiar: selecciona la dirección y cópiala a mano.' } };

export { SHARE_TEXTS };
