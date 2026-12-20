// Italian overlay for Evolution and Mosquitoes.
//
// English is the source and lives where it is written — in the markup, in
// js/help.js and in each room's own prose. This file only supplies Italian,
// keyed by name. Anything missing here falls back to the English, so a
// half-finished translation still reads as a working page rather than a broken
// one. See js/i18n.js for the machinery.
//
// The register matches the English junior version: written for readers of 14 to
// 17 with little or no background in evolution or genetics. Plain words in place of technical ones, short sentences, and an
// impersonal address throughout rather than "tu" — the English addresses nobody
// in particular and the Italian keeps that.
//
// Three tables, three mechanisms:
//   MARKUP  — keyed by data-i18n, replaces an element's innerHTML.
//   RUNTIME — keyed by the first argument of each room's T(), carrying the same
//             {placeholders}. A value may be a function when Italian grammar
//             has to branch on a number or a gender.
//   HELP_IT — the same keys as HELP_TOPICS in js/help.js.
//
// Numbers: js/i18n.js swaps the decimal point for a comma in RUNTIME strings on
// the way out. MARKUP and HELP_IT are used as written, so a decimal typed into
// either of those must already carry its comma ("0,50").

(function () {
  'use strict';

  const MARKUP = {

    // ---------- page furniture ----------
    'page.tab':  'LEGGIMI',
    'page.tab2': 'Copia',
    'page.tab3': 'Ramificazione',
    'page.tab4': 'Destino',
    'page.tab5': 'Deriva e selezione',
    'page.tab6': 'Mutazione',
    'page.tab7': 'Adattamento',
    'page.tabIntro': 'Introduzione',
    'page.tabOutro': 'Conclusione',

    // ---------- Introduction page (before the first room) ----------
    'intro.title': 'A cosa serve una zanzara?',
    'intro.sub': '<span class="sub-label">Prima delle stanze</span> – La domanda, e i tre ingredienti che servono per rispondere.',
    'intro.quote': '«La teoria dell’evoluzione sembra così facile che quasi chiunque può fraintenderla.»',
    'intro.p1': 'L’evoluzione sembra facile perché la si racconta con parole di tutti i giorni: «serve a», «per», «migliorare». In queste pagine si prova a fare a meno proprio di quelle.',
    'intro.h1': 'La domanda',
    'intro.pill1': 'Perché?',
    'intro.pill2': 'A cosa serve?',
    'intro.photo.cap': 'Una zanzara tigre mentre punge. Foto: Department of Foreign Affairs and Trade, CC BY 2.0, via Wikimedia Commons',
    'intro.p2': 'Quasi tutti se lo sono chiesti almeno una volta, di solito di notte: a cosa <em>serve</em> una zanzara? Qualche risposta viene subito — «a nutrire le rondini», «a niente», «a dare fastidio». Conviene sceglierne una adesso: l’ultima pagina ci ritorna.',
    'intro.h2': 'Chi sono le zanzare',
    'intro.p3': 'Le zanzare sono insetti con due sole ali, come le mosche e i moscerini. Ne esistono oltre 3.500 specie, in quasi tutto il mondo. Tre gruppi sono quelli che si incontrano davvero:',
    'intro.photo.alt': 'Una zanzara tigre mentre punge la pelle di una persona',
    'intro.culex.alt': 'Una zanzara del genere Culex',
    'intro.culex': 'La zanzara comune. In latino il nome vuol dire semplicemente «zanzara».',
    'intro.culex.credit': 'Foto: Jedesto, CC BY-SA 4.0, via Wikimedia Commons',
    'intro.anopheles.alt': 'Una zanzara del genere Anopheles mentre si nutre',
    'intro.anopheles': 'Quella che può trasmettere la malaria. Dal greco <em>anōphelḗs</em>: «inutile».',
    'intro.anopheles.credit': 'Foto: CDC / James Gathany, pubblico dominio, via Wikimedia Commons',
    'intro.aedes.alt': 'Una zanzara del genere Aedes, la zanzara tigre',
    'intro.aedes': 'La zanzara tigre e le sue parenti, che possono trasmettere la dengue. Dal greco <em>aēdḗs</em>: «odiosa».',
    'intro.aedes.credit': 'Foto: Department of Foreign Affairs and Trade, CC BY 2.0, via Wikimedia Commons',
    'intro.p4': 'Già chi ha dato loro il nome si chiedeva a che cosa servissero.',
    'intro.h3': 'Come vive una zanzara',
    'intro.p5': 'Larve e pupe vivono nell’acqua: una zanzara passa lì quasi tutta la vita.',
    'intro.box1': 'Solo le femmine pungono: il sangue serve per fare le uova. Maschi e femmine si nutrono di nettare.',
    'intro.p6': 'Il sangue, quindi, non è il cibo della zanzara: lo è il nettare. Il nettare conviene tenerlo a mente.',
    'intro.h4': 'Da dove vengono le zanzare',
    'intro.p7': 'I parenti viventi più stretti delle zanzare sono i moscerini fantasma. Appartengono alla famiglia dei Chaoboridae, il <em>gruppo fratello</em> delle zanzare (famiglia Culicidae): due rami che si sono separati da un’unica antenata comune, come nella <button type="button" class="room-link" onclick="switchTab(\'branching\'); window.scrollTo(0,0);">Stanza della Ramificazione</button>. I moscerini fantasma, quindi, non sono gli antenati delle zanzare: sono i loro cugini. Si nutrono di nettare, le loro larve sono trasparenti e vivono nell’acqua, e gli adulti non pungono. Molto probabilmente viveva così anche l’antenata che le due famiglie hanno in comune.',
    'intro.midge.alt': 'Un moscerino fantasma adulto',
    'intro.midge': 'Un moscerino fantasma (<em>Chaoborus pallidus</em>, famiglia Chaoboridae), adulto.',
    'intro.midge.credit': 'Foto: B. Schoenmakers / Waarneming.nl, CC BY 3.0, via Wikimedia Commons',
    'intro.larva.alt': 'Una larva trasparente di moscerino fantasma',
    'intro.larva': 'La sua larva: trasparente, e vive nell’acqua.',
    'intro.larva.credit': 'Foto: Viridiflavus, CC BY-SA 3.0, via Wikimedia Commons',
    'intro.box2': 'All’inizio, quindi, niente sangue: solo fiori.',
    'intro.p8': 'Il sangue è arrivato dopo. È da qui che parte l’ultima stanza, la <button type="button" class="room-link" onclick="switchTab(\'adaptation\'); window.scrollTo(0,0);">Stanza dell’Adattamento</button>.',
    'intro.h5': 'Ma quindi, perché?',
    'intro.p9': 'Se le antenate vivevano di nettare, perché oggi esistono insetti che pungono rane, uccelli e persone? Per rispondere non serve cercare uno scopo. Servono tre ingredienti: tre processi del tutto ordinari, e nessuno dei tre ha un piano.',
    'intro.mut.h': 'Mutazione',
    'intro.mut.tag': 'caso',
    'intro.mut': 'Errori di copiatura del DNA: da qui vengono le differenze.',
    'intro.drift.h': 'Deriva',
    'intro.drift.tag': 'caso',
    'intro.drift': 'Quali differenze restano e quali spariscono: spesso decide il caso (la fortuna).',
    'intro.sel.h': 'Selezione naturale',
    'intro.sel.tag': 'opportunità',
    'intro.sel': 'Una differenza che, in un certo posto e in un certo momento, aiuta a lasciare più figli.',
    'intro.p10': 'Le sei stanze li mostrano all’opera uno alla volta, e poi tutti insieme. Ogni volta che si rifà girare una simulazione il risultato cambia, e non è un errore.',
    'intro.open': '<a href="#" onclick="switchTab(\'copying\'); window.scrollTo(0,0); return false;">→ Si comincia dalla Stanza della Copia</a>',

    // ---------- Conclusion page (after the last room) ----------
    'outro.title': 'Allora, a cosa serve una zanzara?',
    'outro.sub': '<span class="sub-label">Dopo le stanze</span> – Che cosa hanno mostrato, e la risposta.',
    'outro.h1': 'Che cosa hanno mostrato le sei stanze',
    'outro.li1': '<button type="button" class="room-link" onclick="switchTab(\'copying\'); window.scrollTo(0,0);">Copia</button> — Niente sceglie, eppure tutto cambia. Copiare produce errori, e un errore non è né buono né cattivo di per sé.',
    'outro.li2': '<button type="button" class="room-link" onclick="switchTab(\'branching\'); window.scrollTo(0,0);">Ramificazione</button> — Da una a più zanzare. Così da una sola antenata si originano zanzare diverse.',
    'outro.li3': '<button type="button" class="room-link" onclick="switchTab(\'fate\'); window.scrollTo(0,0);">Destino</button> — Quasi tutte le mutazioni nuove vanno perse. Non perché erano dannose: per sfortuna.',
    'outro.li4': '<button type="button" class="room-link" onclick="switchTab(\'drifting\'); window.scrollTo(0,0);">Deriva e selezione</button> — Quando nessuna versione è migliore decide il caso, e la varietà si riduce. Con un vantaggio, vantaggio e fortuna lavorano insieme: in una popolazione piccola anche la versione migliore può andare persa.',
    'outro.li5': '<button type="button" class="room-link" onclick="switchTab(\'mutation\'); window.scrollTo(0,0);">Mutazione</button> — La mutazione non può scegliere, e la selezione non può prendere la mira: la selezione decide che fine fa una mutazione, non può farla comparire.',
    'outro.li6': '<button type="button" class="room-link" onclick="switchTab(\'adaptation\'); window.scrollTo(0,0);">Adattamento</button> — Un cibo nuovo fa una zanzara nuova. Le mutazioni compaiono allo stesso ritmo dappertutto; è il cibo nuovo a cambiare quali restano.',
    'outro.h2': 'Evoluzione, e a volte adattamento',
    'outro.p1': 'Evoluzione vuol dire cambiamento nel tempo, non progresso: le popolazioni delle stanze sono cambiate senza che niente migliorasse. Ogni tanto il cambiamento è <em>anche</em> adattamento: quando, e dove, la selezione naturale trova qualcosa da premiare. «Quando» e «dove» sono l’opportunità.',
    'outro.p2': 'Le zanzare vere lo mostrano. Alcune pungono uccelli, altre mammiferi, rettili o rane; alcune perfino pesci che escono dall’acqua, e sanguisughe. Nessuna è nata «per» quel menu: il cibo era lì, e alcune linee di zanzare si sono trovate a usarlo.',
    'outro.h3': 'Tre domande, non una',
    'outro.p3': '<strong>Perché?</strong> <strong>A cosa serve?</strong> <strong>È utile?</strong> Sono tre domande diverse, e di solito si usano come se fossero una sola.',
    'outro.eq1.t': 'PERCHÉ <span>≠</span> FINE',
    'outro.eq1': '«Perché» non vuol dire «a quale scopo».',
    'outro.eq2.t': 'EVOLUZIONE <span>≠</span> SERVE A QUALCOSA',
    'outro.eq2': 'L’evoluzione non serve a qualcosa: succede.',
    'outro.eq3.t': 'SELEZIONE NATURALE <span>=</span> SERVE A QUALCOSA',
    'outro.eq3': 'Il «serve a qualcosa» sta tutto qui: quello che la selezione ha premiato serviva, a quella zanzara, in quel posto, in quel momento.',
    'outro.eq4.t': 'PERCHÉ <span>~</span> STORIA',
    'outro.eq4': 'La risposta a un «perché» è una storia.',
    'outro.eq5.t': 'PERCHÉ <span>~</span> MUTAZIONE + EVOLUZIONE',
    'outro.eq5': 'Una storia fatta di mutazioni, e di quello che è successo loro dopo.',
    'outro.h4': 'La risposta',
    'outro.answer': 'A niente.',
    'outro.mut.h': 'Mutazione',
    'outro.mut': 'Errori di copiatura, arrivati alla cieca.',
    'outro.chance.h': 'Caso',
    'outro.chance': 'Quali errori sono rimasti: spesso l’ha deciso la fortuna.',
    'outro.opp.h': 'Opportunità',
    'outro.opp': 'Un cibo che c’era e si poteva usare: nettare, frutta, sangue.',
    'outro.p4': 'Le zanzare non hanno nessun compito da svolgere: sono la conseguenza di mutazione, caso e opportunità. Nessun essere vivente esiste per fare un lavoro. La lunga proboscide di una zanzara non è lì «per» pungere: è quello che è rimasto dopo che le mutazioni l’hanno offerta, la fortuna l’ha lasciata passare e una fonte di cibo l’ha premiata. Rifacendo girare le simulazioni si ottengono ogni volta zanzare diverse.',
    'outro.h5': 'E tutto il resto?',
    'outro.p5': 'Di un panda rosso nessuno si chiede a cosa serva: è simpatico, e tanto basta. La risposta, però, è la stessa della zanzara.',
    'outro.p6': 'Le stesse tre domande si possono rivolgere a se stessi: <em>Perché? A cosa servo? Sono utile?</em> Nessuno «serve a» qualcosa nel senso in cui serve un cacciavite. Non per questo si vale meno.',
    'outro.h6': 'Domande da portarsi via',
    'outro.q1': 'Una mutazione utile può sparire? Una inutile può diffondersi? In quali popolazioni succede più spesso?',
    'outro.q2': 'Se gli antibiotici non creano i batteri resistenti, perché i batteri resistenti diventano sempre più comuni?',
    'outro.q3': 'La proboscide della zanzara è comparsa «per» pungere? Come lo si direbbe meglio?',
    'outro.open': '<a href="#" onclick="switchTab(\'intro\'); window.scrollTo(0,0); return false;">← Si torna all’Introduzione</a>',

    // ---------- room titles ----------
    'readme.title': 'Perché esistono le zanzare?',
    'copying.title': 'La Stanza della Copia',
    'branching.title': 'La Stanza della Ramificazione',
    'fate.title': 'La Stanza del Destino',
    'drifting.title': 'La Stanza della Deriva e della Selezione',
    'mutation.title': 'La Stanza della Mutazione',
    'adaptation.title': 'La Stanza dell’Adattamento',

    // ---------- README ----------
    'readme.sub': 'Benvenuti — si comincia da qui.',
    'readme.p': 'Qui si possono far girare simulazioni e guardare l’evoluzione mentre accade: non c’è niente da calcolare, solo cose da provare e da osservare.',
    'readme.hwhy': 'Perché le zanzare?',
    'readme.why': 'Ogni stanza qui segue una zanzara. Spesso ci si chiede a che cosa <em>servano</em> le zanzare. La risposta dell’evoluzione è: a niente. Nessun essere vivente esiste per fare un lavoro. Le zanzare ci sono perché, in milioni di anni, tre cose del tutto ordinarie hanno trasformato alcuni insetti antichi nelle zanzare che conosciamo oggi: le <strong>mutazioni</strong> (errori di copiatura, che sono casuali), il <strong>caso</strong> (quali di quegli errori sono stati trasmessi, per pura fortuna) e l’<strong>opportunità</strong> (cibo che c’era e poteva essere usato — il nettare di un fiore, il succo di un frutto, il sangue di un animale).',
    'readme.why2': 'Le stanze permettono di guardare ciascuna di queste tre cose all’opera, una alla volta, e poi tutte insieme. Alla fine dovrebbe essere chiaro perché la lunga proboscide di una zanzara non è lì <em>per</em> fare qualcosa: è semplicemente quello che è rimasto dopo che mutazioni, fortuna e una fonte di cibo hanno fatto il loro lavoro.',
    'readme.h3': 'Come si usano le stanze',
    'readme.p2': 'Ogni stanza funziona allo stesso modo. <strong>Si spostano i cursori</strong> e si premono i pulsanti in alto, <strong>si preme Avvia</strong> (o Inizia), poi <strong>si leggono i pannelli</strong> che si riempiono qui sotto.',
    'readme.p3': 'Niente è preparato in anticipo: ogni giro è una simulazione nuova di zecca. Ripetendo due volte le stesse impostazioni si ottengono due risposte diverse — e non è un errore. Questi processi sono governati dal caso. Le impostazioni cambiano ciò che è <em>probabile</em> che accada, mai ciò che <em>accadrà</em>.',
    'readme.p4': 'Tre cose da sapere prima di cominciare:',
    'readme.li0': 'Per semplicità, qui ogni zanzara ha <strong>un solo genitore</strong> e porta una sola copia di ogni gene. Le zanzare vere hanno due genitori e due copie. Questo cambia i dettagli, non le lezioni.',
    'readme.li': 'La <strong>Barra del tempo</strong>, sotto la simulazione nella maggior parte delle stanze, permette di tornare indietro dentro un giro già finito e di rivedere qualunque generazione. Quando un giro finisce non si perde niente.',
    'readme.li2': 'I piccoli pulsanti rossi <strong><span style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:50%;background:var(--help-red);color:#fff;font-family:ui-monospace,monospace;font-size:10px;font-weight:700;vertical-align:middle;">?</span></strong> spiegano che cosa fa un comando, che cosa significano i numeri e che cosa conviene guardare. Se qualcosa sullo schermo lascia perplessi, di solito lì accanto c’è un <strong><span style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:50%;background:var(--help-red);color:#fff;font-family:ui-monospace,monospace;font-size:10px;font-weight:700;vertical-align:middle;">?</span></strong>.',
    'readme.h32': 'Undici parole che vale la pena conoscere',
    'readme.p5': 'Queste undici parole tornano in continuazione. Ognuna è sottolineata la prima volta che compare: basta cliccarci sopra, in qualunque punto del programma, per una spiegazione breve.',
    'readme.li3': '<span class="gloss" data-help="glosChromosome">Cromosoma</span> — una molecola di DNA molto lunga. Porta molti geni, disposti in fila in un ordine fisso.',
    'readme.li4': '<span class="gloss" data-help="glosGene">Gene</span> — un pezzo di DNA che contiene le istruzioni per fare qualcosa, di solito una proteina.',
    'readme.li5': '<span class="gloss" data-help="glosLocus">Locus</span> (al plurale: <em>loci</em>) — un posto su un cromosoma dove un cambiamento nel DNA può creare una nuova versione, un allele. Il suo indirizzo. Spesso lì c’è un gene, ma non sempre.',
    'readme.li6': '<span class="gloss" data-help="glosAllele">Allele</span> — una delle versioni diverse che possono stare a un locus. Le nostre si chiamano <var>A</var>₁ e <var>A</var>₂.',
    'readme.li7': '<span class="gloss" data-help="glosSelection">Selezione</span> — alcune versioni lasciano più figli di altre, generazione dopo generazione, per l’effetto che hanno.',
    'readme.li8': '<span class="gloss" data-help="glosDrift">Deriva</span> — versioni che diventano più o meno comuni soltanto per fortuna. Conta soprattutto nelle popolazioni piccole.',
    'readme.li9': '<span class="gloss" data-help="glosMutation">Mutazione</span> — un errore di copiatura: l’unico modo in cui può comparire una versione nuova di zecca di un gene.',
    'readme.li10': '<span class="gloss" data-help="glosPopulation">Popolazione</span> — il gruppo che vive e si riproduce insieme. Una zanzara da sola non può evolvere; una popolazione sì.',
    'readme.li11': '<span class="gloss" data-help="glosGeneration">Generazione</span> — un giro completo di genitori sostituiti dai figli. L’evoluzione si conta in generazioni, non in anni.',
    'readme.li12': '<span class="gloss" data-help="glosNeutral">Neutro</span> — che non cambia niente nel modo in cui se la cava una zanzara, e quindi a decidere che fine farà è soltanto la fortuna.',
    'readme.li13': '<span class="gloss" data-help="glosHabitat">Ambiente</span> — il posto in cui si vive e si trova da mangiare. Per le nostre zanzare è l’ospite di cui si nutrono: un fiore, un frutto o un animale. Lo stesso cambiamento può essere utile in un ambiente e inutile in un altro.',
    'readme.p6': 'Le sei stanze si appoggiano una sull’altra. Le prime due mostrano da dove vengono le differenze nuove: nessuna copia riesce mai perfetta, e i piccoli errori si accumulano. La Stanza del Destino prende poi uno solo di quegli errori e pone la domanda a cui tutto il resto continua a tornare: una mutazione comincia in un solo individuo, quindi che probabilità ha di lasciare il segno? La Stanza della Deriva e della Selezione passa agli <em>alleli</em> e chiede quale versione prenda il sopravvento: la fortuna, o un vantaggio vero. La Stanza della Mutazione mostra che la mutazione è <em>cieca</em>: non sa quale cambiamento sarebbe utile. E la Stanza dell’Adattamento mette tutto insieme, lasciando che zanzare i cui antenati si nutrivano di fiori si adattino a un cibo nuovo: un frutto o un animale.',
    'readme.p7': 'Attenzione a una parola. Nelle prime due stanze una singola linea di zanzare semplicemente <em>cambia</em>, mentre gli errori di copiatura si accumulano. Dalla Stanza della Deriva e della Selezione in poi, <em>deriva</em> significa qualcosa di più preciso: un allele che diventa più o meno comune, una generazione dopo l’altra, soltanto per fortuna.',

    'readme.card': '<span class="room-num">01</span>La Stanza della Copia',
    'readme.kicker': 'Errori che si accumulano',
    'readme.p8': 'Si copia una zanzara, poi si copia la copia, e avanti così. Ogni copia porta con sé un piccolo errore casuale, e niente li sta guidando da nessuna parte — eppure le zanzare cambiano lo stesso, e cambiano in direzioni diverse.',
    'readme.p9': '<a href="#" onclick="switchTab(\'copying\'); window.scrollTo(0,0); return false;">→ Apri la Stanza della Copia</a>',

    'readme.card2': '<span class="room-num">02</span>La Stanza della Ramificazione',
    'readme.kicker2': 'Come si separano le linee',
    'readme.p10': 'La stessa copiatura, ma adesso una linea può dividersi in due, e ciascuna metà prosegue per conto suo. È così che una specie ne diventa parecchie — ed è per questo che capire chi è imparentato con chi, guardando soltanto l’aspetto, è tanto difficile.',
    'readme.p11': '<a href="#" onclick="switchTab(\'branching\'); window.scrollTo(0,0); return false;">→ Apri la Stanza della Ramificazione</a>',

    'readme.card3': '<span class="room-num">03</span>La Stanza del Destino',
    'readme.kicker3': 'Che fine fa una mutazione nuova',
    'readme.p12': 'Una mutazione, in una zanzara, in una popolazione di <var>N</var>. Due popolazioni la portano avanti fino in fondo — e un conteggio dice quanto raramente accada davvero il lieto fine che vi viene mostrato.',
    'readme.p13': '<a href="#" onclick="switchTab(\'fate\'); window.scrollTo(0,0); return false;">&rarr; Apri la Stanza del Destino</a>',

    'readme.card4': '<span class="room-num">04</span>La Stanza della Deriva e della Selezione',
    'readme.kicker4': 'La fortuna, e poi il vantaggio',
    'readme.p14': 'Una popolazione porta due versioni di un gene. Quale prende il sopravvento? Con il cursore <var>s</var> a 0 la risposta è pura fortuna; alzandolo, una versione comincia a vincere per merito. Fortuna e vantaggio sono sempre al lavoro tutti e due.',
    'readme.p15': '<a href="#" onclick="switchTab(\'drifting\'); window.scrollTo(0,0); return false;">→ Apri la Stanza della Deriva e della Selezione</a>',

    'readme.card5': '<span class="room-num">05</span>La Stanza della Mutazione',
    'readme.kicker5': 'La mutazione non può scegliere',
    'readme.p16': 'Ma da dove vengono, quelle versioni? Si fanno girare quattro ruote per ottenere una zanzara mutante, poi si accende la selezione e si guarda che cosa riesce — e che cosa non riesce — a cambiare.',
    'readme.p17': '<a href="#" onclick="switchTab(\'mutation\'); window.scrollTo(0,0); return false;">→ Apri la Stanza della Mutazione</a>',

    'readme.card6': '<span class="room-num">06</span>La Stanza dell’Adattamento',
    'readme.kicker6': 'Selezione e fortuna insieme',
    'readme.p18': 'Tutto insieme: due zanzare imparentate i cui antenati si nutrivano di fiori, sei caratteristiche, due ospiti nuovi. Si guarda come si adattano a un frutto o a un animale — e come due zanzare passate allo stesso ospite nuovo comincino ad assomigliarsi.',
    'readme.p19': '<a href="#" onclick="switchTab(\'adaptation\'); window.scrollTo(0,0); return false;">→ Apri la Stanza dell’Adattamento</a>',

    'readme.hmat': 'Per insegnanti e studenti: la lezione',
    'readme.mat1': 'Con queste stanze va una lezione, <em>A cosa serve una zanzara?</em> Le sue diapositive mostrano le simulazioni dal vivo, dentro le diapositive stesse: la classe vede una stanza in funzione mentre l’insegnante la spiega. Si può fare tutta intera o in tre parti, una per lezione. Anche gli studenti possono riguardarla da soli, per ritrovare quello che si è fatto in classe.',
    'readme.matAll': '<a href="presentazione/lezione.html" target="_blank" rel="noopener">→ La lezione intera</a>',
    'readme.matP1': '<a href="presentazione/lezione.html?parte=mutazione" target="_blank" rel="noopener">→ Lezione 1 · La mutazione</a>',
    'readme.matP2': '<a href="presentazione/lezione.html?parte=deriva" target="_blank" rel="noopener">→ Lezione 2 · La deriva</a>',
    'readme.matP3': '<a href="presentazione/lezione.html?parte=selezione" target="_blank" rel="noopener">→ Lezione 3 · La selezione naturale</a>',
    'readme.mat2': 'Nella lezione le frecce (o un telecomando) girano le diapositive, <kbd>F</kbd> porta a schermo intero e <kbd>P</kbd> apre una seconda finestra con le note per chi parla.',
    'readme.matS': 'Le schede per gli studenti (PDF, in italiano e in inglese, da stampare): una per lezione, da compilare durante la lezione. A ogni simulazione si scrive prima che cosa si prevede, poi che cosa ha mostrato la stanza, poi perché; alla fine un breve vero o falso, con le soluzioni in fondo.',
    'readme.matS1': 'Lezione 1 · La mutazione (5 pagine): <a href="presentazione/schede/scheda-1-mutazione.pdf" download>in italiano</a> · <a href="presentazione/schede/worksheet-1-mutation.pdf" download>in inglese</a>',
    'readme.matS2': 'Lezione 2 · La deriva (4 pagine): <a href="presentazione/schede/scheda-2-deriva.pdf" download>in italiano</a> · <a href="presentazione/schede/worksheet-2-drift.pdf" download>in inglese</a>',
    'readme.matS3': 'Lezione 3 · La selezione naturale (3 pagine): <a href="presentazione/schede/scheda-3-selezione.pdf" download>in italiano</a> · <a href="presentazione/schede/worksheet-3-selection.pdf" download>in inglese</a>',
    'readme.mat3': 'Le guide per l’insegnante (PDF). Ognuna mostra ogni diapositiva come immagine, con che cosa dire, che cosa preparare e che cosa fare quando qualcosa non va:',
    'readme.matG0': '<a href="presentazione/guide/guida-lezione-intera.pdf" download>Guida alla lezione intera</a> (2,7 MB)',
    'readme.matG1': '<a href="presentazione/guide/guida-1-mutazione.pdf" download>Guida alla Lezione 1 · La mutazione</a> (1,7 MB)',
    'readme.matG2': '<a href="presentazione/guide/guida-2-deriva.pdf" download>Guida alla Lezione 2 · La deriva</a> (1,2 MB)',
    'readme.matG3': '<a href="presentazione/guide/guida-3-selezione.pdf" download>Guida alla Lezione 3 · La selezione naturale</a> (1,9 MB)',
    'readme.mat4': 'Le stesse diapositive anche come <a href="presentazione/zanzare-lezione.pptx" download>file PowerPoint</a> (28 MB), da modificare e adattare. Lì le simulazioni sono immagini, non dal vivo.',
    'readme.h2': 'Una nota su questa versione beta',
    'readme.p20': 'Questa è una versione beta e può contenere ancora qualche errore: stiamo lavorando di continuo per migliorare ogni stanza. Se incontrate problemi, avete domande o volete dare un suggerimento, scrivete a Lino Ometto all’indirizzo <a href="mailto:lino.ometto@unipv.it">lino.ometto@unipv.it</a>.',
    'readme.h22': 'Ringraziamenti',
    'readme.p21': 'Questi laboratori sono stati ideati e diretti da Lino Ometto, che ne ha stabilito i contenuti scientifici, l’impianto didattico e le scelte dietro ogni modello. Il codice delle simulazioni, l’interfaccia e i testi esplicativi sono stati scritti in collaborazione con <a href="https://www.anthropic.com/claude" target="_blank" rel="noopener">Claude</a>, l’assistente di intelligenza artificiale di Anthropic, attraverso <a href="https://claude.com/claude-code" target="_blank" rel="noopener">Claude Code</a>.',

    // ---------- The Copying Room ----------
    'copying.sub': '<span class="sub-label">Errori che si accumulano</span> – Si copia una zanzara, si copia la copia, e si guardano gli errori sommarsi.',
    'copying.h3': 'Si comincia da qui',
    'copying.p': '<strong>Che cosa mostra.</strong> Una zanzara viene copiata. Poi si copia la copia, e avanti così. Ogni copia esce con dentro un piccolo errore casuale. Nessun errore è grande, e nessuno va in una direzione precisa. Si possono far girare fino a 50 linee di copiatura una accanto all’altra, tutte partendo esattamente dalla stessa zanzara.',
    'copying.p2': '<span class="try-label">Da provare.</span> Premete <em>Inizia a copiare</em> e guardate una singola zanzara allontanarsi piano piano dalla zanzara da cui era partita. Poi passate a 3 linee e rifate il giro: tutte e tre partono identiche, e tutte e tre finiscono diverse una dall’altra. Portate la dimensione della <span class="gloss" data-help="glosMutation">mutazione</span> al valore più piccolo e lasciate girare a lungo. Infine passate a 50 linee per vedere tutte le possibilità in una volta sola.',
    'copying.lbl': 'Linee affiancate',
    'copying.lbl2': 'Dimensione della mutazione',
    'copying.lbl3': 'Numero di copie',
    'copying.btn': '▶ Inizia a copiare',
    'copying.kicker': 'Preparate la simulazione<span class="deck-kicker-note">tre scelte, poi premete Inizia a copiare.</span>',
    'copying.btn2': 'Un passo',
    'copying.btn3': '↺ Nuova zanzara di partenza',
    'copying.status': 'gen 0 / 100 — fermo',
    'copying.lbl4': 'Barra del tempo: siete alla generazione',
    'copying.p3': 'Premete <strong>Inizia a copiare</strong> per guardare la <span class="gloss" data-help="glosGeneration">generazione</span> 0 mettersi in viaggio. Ogni linea parte esattamente dalla stessa zanzara: qualunque differenza vediate più avanti non viene da altro che dagli errori di copiatura accumulati.',
    'copying.h32': 'Che cosa notare',
    'copying.p4': 'Qui niente sta scegliendo né migliorando niente, eppure le zanzare cambiano lo stesso — e cambiano in <em>direzioni diverse</em>. Il numero Δ, che misura quanto sono diverse due zanzare, continua a salire.',
    'copying.p5': 'Questo è il fatto su cui è costruito tutto il resto: copiare produce errori, e un errore non è buono o cattivo di per sé.',
    'copying.real': '<strong>Nel mondo reale.</strong> Anche il vostro DNA è stato copiato così. Ogni persona nasce con qualche decina di errori di copiatura che nessuno dei due genitori aveva, su circa tre miliardi di lettere. Quasi nessuno di questi fa qualcosa che si possa notare. Una cellula di zanzara è altrettanto precisa: il DNA di una zanzara tigre è lungo circa 1,3 miliardi di lettere, ogni cellula ne contiene due copie, e per copiarle la cellula ci mette circa tre ore e mezza, con circa tre errori soltanto. Pochi, ma mai zero: e sommando miliardi di cellule e migliaia di generazioni, gli errori si accumulano.',
    'copying.p6': '<strong>Dove porta tutto questo.</strong> Nella <button type="button" class="room-link" onclick="switchTab(\'branching\'); window.scrollTo(0,0);">Stanza della Ramificazione</button> queste linee cominciano a separarsi, ed è così che una specie ne diventa due. E gli errori che avete appena visto accumularsi sono la materia prima con cui lavorano tutte le stanze successive: la <button type="button" class="room-link" onclick="switchTab(\'fate\'); window.scrollTo(0,0);">Stanza del Destino</button> prende uno solo di questi errori e lo segue, dentro una popolazione intera, finché non sparisce o non prende il sopravvento, mentre la <button type="button" class="room-link" onclick="switchTab(\'mutation\'); window.scrollTo(0,0);">Stanza della Mutazione</button> guarda da dove viene, in partenza, un errore del genere.',
    'copying.note': 'COME FUNZIONA LA COPIATURA — Ogni caratteristica della zanzara può cambiare soltanto entro limiti ragionevoli, così una zanzara continua sempre a sembrare una zanzara (per esempio mostra sempre tre zampe e un’ala). Δ è un unico numero per dire quanto sono diverse due zanzare: somma le differenze su tutte le caratteristiche, dove 0,00 vuol dire identiche e intorno a 1,00 vuol dire che non si riconoscerebbero l’una dall’altra.',

    // ---------- The Branching Room ----------
    'branching.sub': '<span class="sub-label">Come si separano le linee</span> – Una linea ne diventa due, e ciascuna metà prosegue da sola.',
    'branching.h3': 'Si comincia da qui',
    'branching.p': '<strong>Che cosa mostra.</strong> La stessa copiatura della <button type="button" class="room-link" onclick="switchTab(\'copying\'); window.scrollTo(0,0);">Stanza della Copia</button>, ma adesso una linea può <em>dividersi</em> in due. Un antenato diventa due linee separate. Ognuna prosegue per conto suo, e ognuna può dividersi di nuovo. Siete voi a scegliere quando avvengono le divisioni, trascinando i segni sull’alberello.',
    'branching.p2': '<span class="try-label">Da provare.</span> Fate un giro con le divisioni dove sono, e guardate l’albero costruirsi da solo attraverso la pagina. Poi trascinate le divisioni in modo che avvengano tutte ravvicinate e rifate il giro: adesso le linee si separano quasi nello stesso momento, e dopo diventa difficilissimo dire quali siano davvero le parenti più strette.',
    'branching.lbl': 'Dimensione della mutazione',
    'branching.lbl2': 'Generazioni totali',
    'branching.lbl3': 'Generazioni delle divisioni (trascinate ogni segno)',
    'branching.btn': '▶ Inizia a copiare',
    'branching.kicker': 'Preparate la simulazione<span class="deck-kicker-note">tre scelte, poi premete Inizia a copiare.</span>',
    'branching.btn2': 'Un passo',
    'branching.btn3': '↺ Nuova zanzara di partenza',
    'branching.status': 'gen 0 / 500 — fermo',
    'branching.lbl4': 'Barra del tempo: siete alla generazione',
    'branching.h32': 'Che cosa notare',
    'branching.p3': 'Due linee che per caso sono cambiate pochissimo possono finire per sembrare parenti strette, anche se si erano separate tantissimo tempo fa. Una linea che è cambiata in fretta può sembrare un’estranea.',
    'branching.p4': 'I biologi si trovano davanti esattamente questo problema quando ricostruiscono come sono imparentate le specie vere: <em>assomigliarsi non è la stessa cosa che essere parenti stretti</em>.',
    'branching.real': '<strong>Nel mondo reale.</strong> Un delfino assomiglia molto più a uno squalo che a una mucca. Eppure i delfini sono mammiferi, e i loro parenti viventi più stretti sono gli ippopotami. L’aspetto metterebbe il delfino insieme ai pesci; il suo DNA lo mette insieme a mucche e ippopotami. È per questo che oggi i biologi costruiscono gli alberi di famiglia a partire dal DNA e non dall’aspetto.',
    'branching.looks0': 'Quando esisteranno tutte e quattro le linee, questa riga confronterà le due zanzare che <em>sembrano</em> più simili con le due che sono davvero le parenti più strette.',
    'branching.p5': '<strong>Dove porta tutto questo.</strong> La <button type="button" class="room-link" onclick="switchTab(\'adaptation\'); window.scrollTo(0,0);">Stanza dell’Adattamento</button> parte da un alberello di famiglia proprio come questo, così le sue due zanzare sono cugine e non estranee — e lì potrete guardare due di loro finire per assomigliarsi per un motivo completamente diverso.',
    'branching.note': 'COME FUNZIONANO LE DIVISIONI — L’antenato A si divide in B e C alla <span class="gloss" data-help="glosGeneration">generazione</span> 0; quella prima divisione è fissa. Le altre due — B→D,E · E→F,G — le stabilite voi trascinando i segni qui sopra. Devono restare in ordine, e distanti almeno 5 generazioni, perché una linea non può dividersi prima di esistere. Le quattro linee sopravvissute (C, D, F, G) continuano poi a cambiare per conto proprio fino all’ultima generazione. Ogni punto di divisione resta sullo schermo come un’immagine congelata dell’antenato in quel momento.',
    // ---------- The Fate Room ----------
    'fate.sub': '<span class="sub-label">Che fine fa una mutazione nuova</span> – Una sola zanzara mutante in una popolazione intera. Di solito la storia finisce lì.',
    'fate.h3': 'Si comincia da qui',
    'fate.p': '<strong>Che cosa mostra.</strong> Nella Stanza della Copia avete visto gli errori accumularsi lungo una linea di zanzare. Qui ne seguiamo <em>uno solo</em>, dentro una popolazione intera. Una zanzara viene copiata una volta e la copia esce diversa: quella è una <span class="gloss" data-help="glosMutation">mutazione</span>. L’aspetto di una zanzara è scritto nel suo DNA, quindi è un errore di copiatura nel DNA a cambiare la zanzara: la versione vecchia di quel tratto di DNA e quella nuova sono due <span class="gloss" data-help="glosAllele">alleli</span>. Quando quella nuova compare per la prima volta, ce l’ha esattamente <em>una</em> zanzara della popolazione. Poi il tempo scorre, e si scopre se quella mutazione sparisce oppure finisce in tutte le zanzare.',
    'fate.p2': '<span class="try-label">Da provare.</span> Premete <em>Crea una mutazione</em> e confrontate il genitore con la sua copia: trovate che cosa è cambiato. Poi premete <em>Lascia scorrere il tempo</em> e leggete il riquadro giallo sotto le due popolazioni. Vi dice quante popolazioni ha dovuto provare il computer prima di trovarne una in cui la mutazione fosse sopravvissuta. Adesso portate la popolazione a 50 zanzare e rifate: quel numero diventa molto più grande. Guardate quanto in fretta finisce la popolazione perdente rispetto a quella vincente. Infine giocate qualche volta al passo 3 e contate le zanzare che non hanno figli.',
    'fate.lbl': 'Zanzare nella popolazione (<var>N</var>)',
    'fate.btn': '✦ Crea una mutazione',
    'fate.kicker': 'Preparate il passo 1<span class="deck-kicker-note">niente da scegliere: premete Crea una mutazione.</span>',
    'fate.kicker2': 'Preparate il passo 2<span class="deck-kicker-note">una scelta, poi premete Lascia scorrere il tempo.</span>',
    'fate.btn2': '↺ Nuova zanzara di partenza',
    'fate.step': 'Passo 1 — compare una mutazione',
    'fate.card': 'Il genitore',
    'fate.card2': 'La copia mutante',
    'fate.step2': 'Passo 2 — una zanzara mutante in una popolazione di <var>N</var>',
    'fate.lede': 'La mutante è una zanzara sola fra <var>N</var>. Ogni zanzara ha la stessa probabilità di avere figli: questa mutazione è <span class="gloss" data-help="glosNeutral">neutra</span>, quindi non è né un aiuto né un problema. L’anello dorato mostra chi ce l’ha.',
    'fate.btn3': '▶ Lascia scorrere il tempo',
    'fate.step3': 'Passo 3 — una generazione alla volta',
    'fate.lede3': 'Perché una mutazione va persa così spesso, se non è né buona né cattiva? Qui c’è la stessa popolazione, al rallentatore. La sua grandezza non cambia mai: ogni zanzara della generazione successiva riceve un genitore, pescato a caso fra quelle di questa. Così una zanzara può essere pescata più volte, oppure mai. Ogni pressione aggiunge la generazione successiva, in una riga nuova, con i figli messi in fila nell’ordine dei loro genitori. Ogni zanzara di G0 ha un colore suo e lo passa ai figli: in ogni riga nuova i colori dicono di chi è figlia ciascuna zanzara. Il numero nell’angolo conta i figli di una zanzara; una zanzara sbiadita non ne ha nessuno.',
    'fate.kicker3': 'Preparate il passo 3<span class="deck-kicker-note">premete il primo pulsante più e più volte.</span>',
    'fate.btn4': '↺ Ricomincia',
    'fate.name': 'Popolazione 1',
    'fate.name2': 'Popolazione 2',
    'fate.lede2': 'Il grafico qui sotto conta quanto è comune la mutazione. A <strong>0</strong> non ce l’ha nessuno nella popolazione; a <strong>1</strong> ce l’hanno proprio tutte le zanzare, e la mutazione è diventata la nuova normalità — si dice che è <span class="gloss" data-help="fixation">fissata</span>. Qualunque valore in mezzo è una popolazione con dentro tutti e due i tipi di zanzara.',
    'fate.p4': 'Ogni versione di ogni gene, in ogni essere vivente, è cominciata come una singola mutazione in un singolo individuo. Questa stanza ne segue una dal momento in cui compare.',
    'fate.h32': 'Che cosa notare',
    'fate.p5': 'In questa stanza niente aiuta la mutazione e niente le mette i bastoni fra le ruote — eppure le due popolazioni finiscono agli estremi opposti. La mutazione non va persa perché era cattiva, e non prende il sopravvento perché era buona. La differenza è pura fortuna: dipende da quali zanzare, per caso, hanno avuto figli.',
    'fate.who': 'Notate anche <em>chi</em> è cambiato. La mutazione è capitata in una zanzara, in un istante. Quello che è venuto dopo — la mutazione che si diffonde o sparisce — è successo a tutta la popolazione, in molte generazioni. Nessuna zanzara evolve: evolvono le popolazioni.',
    'fate.p6': 'Il conteggio nel riquadro giallo è la parte che vale la pena ricordare. Una mutazione nuova di zecca che non dà nessun vantaggio sopravvive all’incirca <em>una volta su <var>N</var></em>: quindi in una popolazione di 20 zanzare va persa circa 19 volte su 20. Il passo 3 mostra da dove vengono quasi tutte quelle perdite: a ogni generazione circa una zanzara su tre non ha nessun figlio, e la mutante ha le stesse probabilità di qualunque altra di essere fra loro. Quasi tutto quello che la mutazione produce sparisce nel giro di poche generazioni. È anche per questo che la popolazione perdente finisce quasi subito, mentre quella vincente ci mette molto di più.',
    'fate.real': '<strong>Nel mondo reale.</strong> Con i cognomi succede lo stesso. Un cognome portato da una sola famiglia in un paese di solito scompare nel giro di poche generazioni, semplicemente perché qualche coppia per caso non ha figli che lo trasmettano. Ogni tanto invece uno si diffonde finché ce l’ha mezzo paese. Nessuno dei due finali dice qualcosa sul cognome.',
    'fate.p7': '<strong>Dove porta tutto questo.</strong> La <button type="button" class="room-link" onclick="switchTab(\'drifting\'); window.scrollTo(0,0);">Stanza della Deriva e della Selezione</button> è lo stesso processo, ma con un nome: <span class="gloss" data-help="glosDrift">deriva</span>. Parte da una popolazione già metà e metà invece che da una zanzara su <var>N</var>, e permette di dare alla mutazione un vantaggio vero per vedere quanta differenza faccia — nelle popolazioni piccole, meno di quanto ci si aspetterebbe. La <button type="button" class="room-link" onclick="switchTab(\'mutation\'); window.scrollTo(0,0);">Stanza della Mutazione</button> la prende dall’altro lato: non che fine fa una mutazione, ma quali mutazioni capitano in partenza.',
    'fate.note': 'COME FUNZIONA QUESTA STANZA — A ogni generazione la popolazione fa <var>N</var> figli, e ogni figlio si sceglie un genitore a caso fra le zanzare presenti. Non succede nient’altro: nessun vantaggio, nessuno svantaggio. Ogni linea del grafico è un giro vero di tutto questo, non una storia scritta in anticipo. Il mucchio di popolazioni dietro al conteggio viene rifatto ogni volta che premete il pulsante, per cui i numeri ballano un po’ ogni volta.',
    'fate.aria.anc': 'Il genitore, prima di essere copiato',
    'fate.aria.mut': 'La copia mutante, a un errore casuale di distanza dal genitore',
    'fate.aria.pop': '{name}: la mutazione è alla frequenza {f}.',
    'fate.aria.lost': '0 — è andata persa',
    'fate.aria.fixed': '1 — si è fissata',

    // ---------- The Drift & Selection Room ----------
    'drifting.sub': '<span class="sub-label">La fortuna, e poi il vantaggio</span> – Due <span class="gloss" data-help="glosAllele">alleli</span>, una popolazione: decide la <span class="gloss" data-help="glosDrift">deriva</span>, o un vantaggio vero?',
    'drifting.h3': 'Si comincia da qui',
    'drifting.p': '<strong>Che cosa mostra.</strong> Le prime due stanze mostravano da dove <em>vengono</em> le differenze nuove, e la Stanza del Destino ne seguiva una sola. Questa chiede che cosa succede quando una popolazione porta già due versioni fianco a fianco. Una <span class="gloss" data-help="glosPopulation">popolazione</span> di <var>N</var> individui, ognuno con una sola copia di un gene: o l’allele <var>A</var>₁ (le zanzare blu) o l’allele <var>A</var>₂ (quelle rosse). I due colori sono solo etichette: possono indicare antenne lunghe e antenne corte, un corpo snello e uno tozzo, o qualunque altra coppia di versioni di una stessa caratteristica. Per costruire la <span class="gloss" data-help="glosGeneration">generazione</span> successiva la ruota gira una volta per ogni individuo, così ogni generazione è una pescata a caso da quella precedente. La quota di popolazione che porta <var>A</var>₁ si chiama <strong><var>p</var></strong>, ed è quella che il grafico segue. Il cursore <strong><var>s</var></strong> dà un vantaggio ad <var>A</var>₁: immaginate che renda una zanzara un po’ più brava a sfuggire a un predatore, e quindi un po’ più probabile che lasci dei figli. Con <var>s</var> = 0 il vantaggio è nullo.',
    'drifting.p2': '<span class="try-label">Da provare.</span> Lasciate <var>s</var> = 0 e fate tre giri. La linea finisce ogni volta in un punto diverso: quella è la <em>deriva</em>. Adesso mettete <var>N</var> = 10 e fate un giro, poi <var>N</var> = 200: le popolazioni piccole saltano di qua e di là, quelle grandi si muovono appena. Infine date ad <var>A</var>₁ un vantaggio vero, <var>s</var> = 0,2, prima con <var>N</var> = 200 e poi con <var>N</var> = 10.',
    'drifting.lbl': 'Dimensione della popolazione <var>N</var>',
    'drifting.lbl2': 'Quota di A₁ all’inizio',
    'drifting.lbl3': 'Generazioni G',
    'drifting.lbl4': 'Vantaggio di <var>A</var>₁',
    'drifting.btn': '▶ Avvia la simulazione',
    'drifting.kicker': 'Preparate la simulazione<span class="deck-kicker-note">quattro scelte, poi premete Avvia la simulazione.</span>',
    'drifting.btn2': '▶ Avvia 10 simulazioni',
    'drifting.btn3': '⏸ Pausa dopo la gen.',
    'drifting.btn4': '↺ Azzera',
    'drifting.status': 'Fate le vostre scelte e premete Avvia.',
    'drifting.name': 'La popolazione',
    'drifting.chip': 'Generazione',
    'drifting.chip2': 'Quota <var>p</var>',
    'drifting.chip3': 'Pescati finora',
    'drifting.chip4': 'Spinta di <var>s</var>',
    'drifting.wheelName': 'Ruota del sorteggio<button class="help-btn" data-help="wheel"></button>',
    'drifting.name2': 'Quanto è comune <var>A</var>₁, generazione dopo generazione<button class="help-btn" data-help="freqChart"></button><button class="help-btn" data-help="deterministic"></button>',
    'drifting.inlnote': 'Vincere e sparire <button class="help-btn" data-help="fixation"></button>',
    'branching.inlnote': 'Colori delle linee <button class="help-btn" data-help="legend"></button> &nbsp;·&nbsp; Zanzare e istantanee delle divisioni <button class="help-btn" data-help="frozenCard"></button>',
    'br.axis': 'generazione →',
    'br.aria.card': 'Linea {id}, forma attuale',
    'mutation.derivedName': 'Alleli derivati<button class="help-btn" data-help="mutDrift"></button>',
    'adaptation.inlnote': 'L’albero si legge da sinistra a destra. L’antenata che si nutriva di fiori si divide nelle antenate di Peppa e di Momo; ognuna di queste si divide poi in una linea fiore e in una linea ambiente, su sfondo colorato. La zanzara in fondo a ogni linea è quella tipica di quella linea <button class="help-btn" data-help="consensusFish"></button>',
    'drifting.lbl5': 'Barra del tempo: siete alla generazione',
    'drifting.h32': 'Che cosa notare',
    'drifting.p3': 'Con <var>s</var> = 0 nessuno dei due alleli è migliore dell’altro, eppure la popolazione finisce sempre per restare con uno solo. La fortuna da sola distrugge la varietà, e una volta che un allele è sparito non può tornare.',
    'drifting.heirs': '<strong>Ma se <var>N</var> non cambia mai, ogni zanzara non lascia esattamente un figlio?</strong> Solo in media. Ogni zanzara nuova pesca a caso il suo genitore, così alcune zanzare vengono pescate due o tre volte e altre nessuna: a ogni generazione circa una su tre non lascia figli, senza essere peggiore delle altre (al passo 3 della <button type="button" class="room-link" onclick="switchTab(\'fate\'); window.scrollTo(0,0);">Stanza del Destino</button> lo si vede succedere, una generazione alla volta). Con le zanzare vere succede lo stesso. Una femmina depone fino a qualche centinaio di uova nella sua vita, e in una popolazione che resta della stessa grandezza solo due, in media, diventano adulte e si riproducono. Quali due, lo decide soprattutto la fortuna: la pozza che si è asciugata, il pesce che ha mangiato le larve. Questa è la deriva: differenze nel numero di figli che non dipendono dalla versione che una zanzara porta. Quando invece ne dipendono, è selezione.',
    'drifting.p4': 'Adesso alzate <var>s</var>. La linea tratteggiata mostra dove andrebbe la selezione se non ci fosse di mezzo la fortuna; la distanza fra quella e la linea vera <em>è</em> la fortuna. In una popolazione grande le due quasi coincidono. In una piccola, un allele che era davvero migliore va perso lo stesso, e spesso. A decidere come va a finire non è <var>s</var> da solo, ma <var>N</var> × <var>s</var>.',
    'drifting.real': '<strong>Nel mondo reale.</strong> I ghepardi sono quasi identici fra loro dal punto di vista genetico. Circa diecimila anni fa si ridussero a pochissimi animali, e in una popolazione così piccola la deriva cancellò quasi tutta la loro varietà. Non è più tornata, perché le mutazioni nuove arrivano molto lentamente.',
    'drifting.p5': '<strong>Dove porta tutto questo.</strong> Questa stanza è partita con i due alleli già presenti. La <button type="button" class="room-link" onclick="switchTab(\'mutation\'); window.scrollTo(0,0);">Stanza della Mutazione</button> chiede da dove siano venuti in partenza — e se la selezione abbia voce in capitolo su questo. La <button type="button" class="room-link" onclick="switchTab(\'adaptation\'); window.scrollTo(0,0);">Stanza dell’Adattamento</button> fa poi lo stesso tiro alla fune su sei caratteristiche di una zanzara tutte insieme.',
    'drifting.note': 'COME FUNZIONA QUESTA STANZA — Ogni individuo porta una copia del gene, o <var>A</var>₁ o <var>A</var>₂. Per costruire la generazione successiva la ruota gira una volta per ogni individuo, così ogni nuovo individuo è una pescata a caso dalla generazione precedente. Le prime 3 generazioni sono disegnate un giro di ruota alla volta, per poterlo guardare mentre accade; dopo, la simulazione va a circa 5 generazioni al secondo. Con <var>s</var> = 0 nessuno ha un vantaggio, e la quota di <var>A</var>₁ si muove solo per fortuna: questa è la deriva genetica. Alzando <var>s</var> la ruota viene inclinata prima di ogni giro, così <var>A</var>₁ ha più probabilità di essere pescato. La linea tratteggiata mostra la strada che prenderebbe la selezione da sola, senza fortuna di mezzo, per cui la distanza fra quella e la linea vera è la fortuna. Nelle popolazioni piccole la deriva è forte, e spesso un allele migliore va perso lo stesso; quelle grandi seguono la tratteggiata da vicino. Quello che conta non è <var>s</var> da solo, ma <var>N</var> × <var>s</var>.',

    // ---------- The Mutation Room ----------
    'mutation.sub': '<span class="sub-label">La mutazione non può scegliere</span> – Si fanno girare le ruote per ottenere un mutante, poi si guarda che cosa riesce a cambiare la <span class="gloss" data-help="glosSelection">selezione</span>.',
    'mutation.h3': 'Si comincia da qui',
    'mutation.p': '<strong>Che cosa mostra.</strong> La <button type="button" class="room-link" onclick="switchTab(\'drifting\'); window.scrollTo(0,0);">Stanza della Deriva e della Selezione</button> lasciava decidere alla selezione quale dei due alleli vincesse. Questa stanza chiede da dove venissero quegli alleli in partenza — e se la selezione abbia voce in capitolo su <em>questo</em>. Ci sono quattro ruote, una per ogni caratteristica: forma del corpo, colore, lunghezza della proboscide e dimensione delle ali. Gli spicchi sono i cambiamenti che potrebbero capitare, e sono apposta di dimensioni diverse, perché nella realtà certi cambiamenti sono davvero più probabili di altri. Quando girano, i quattro risultati compongono una zanzara mutante. Ogni cambiamento poi si diffonde o sparisce in una <span class="gloss" data-help="glosPopulation">popolazione</span> di <var>N</var>.',
    'mutation.p2': '<span class="try-label">Da provare.</span> Premete <em>Gira</em>. Ogni nuovo allele parte come una copia sola, e di solito sparisce. Adesso passate <em>Destino degli alleli</em> su <em>Selezione</em>: questa zanzara si nutre del sangue degli animali, che favoriscono un corpo snello, il colore scuro, una proboscide lunga e ali piccole (segnati con ★). Alzate <em>s</em> e guardate due cose insieme: le ruote, e le linee sul grafico. Un giro solo è un solo lancio di dadi, per cui finite con <em>Avvia 100 simulazioni</em>: le stesse quattro mutazioni, cento volte di fila, e una barra per ciascuna che mostra quante volte ha preso il sopravvento.',
    'mutation.p3': 'In natura il <strong>tasso di <span class="gloss" data-help="glosMutation">mutazione</span></strong> — la probabilità che una caratteristica passi dalla forma che aveva a una nuova — è <strong>bassissimo</strong>, all’incirca un errore ogni miliardo di lettere, o meno, ogni volta che una cellula copia il suo DNA. Qui lo mettiamo da parte e <em>diamo per scontato</em> che in ciascuna delle quattro caratteristiche avvenga una mutazione, per poi chiedere <strong>quale</strong> nuova forma compaia.<button class="help-btn" data-help="mutRate"></button>',
    'mutation.name': 'Originale',
    'mutation.stat': 'la forma di partenza',
    'mutation.name2': 'Mutante',
    'mutation.name3': 'Dopo G gen.',
    'mutation.btn': '🎡 Gira — muta tutte e quattro le caratteristiche',
    'mutation.kicker': 'Preparate la simulazione<span class="deck-kicker-note">due scelte — una terza con Selezione — poi premete Gira.</span>',
    'mutation.btn2': '↻ Rifai il giro — stesse mutazioni',
    'mutation.btn4': '▶ Avvia 100 simulazioni',
    'mutation.batchName': 'Vittorie su 100 giri<button class="help-btn" data-help="mutBatch"></button>',
    'mutation.btn3': '↺ Azzera',
    'mutation.lbl': 'Dimensione della popolazione <var>N</var>',
    'mutation.scenarioLabel': 'Destino degli alleli',
    'mutation.scenarioNeutral': 'Neutro',
    'mutation.scenarioSelection': 'Selezione',
    'mutation.p4': 'Questa zanzara si nutre del sangue degli <strong>animali</strong>. Gli animali favoriscono <strong>un corpo snello</strong> e <strong>il colore scuro</strong>, che si notano meno, <strong>una proboscide lunga</strong> per arrivare al sangue sotto la pelle e <strong>ali piccole</strong>, che fanno meno rumore: le zanzare con queste caratteristiche si nutrono meglio e hanno più figli.<button class="help-btn" data-help="mutSelection"></button>',
    'mutation.p5': 'Stabilite quanto è forte la selezione con <span class="sym"><var>s</var></span> — lo stesso <span class="sym"><var>s</var></span> della Stanza della Deriva e della Selezione, qui condiviso da tutte e quattro le caratteristiche. Due punti da tenere d’occhio: le <strong>ruote</strong> (gli spicchi favoriti, segnati <span class="fav-star">★</span>, non cambiano mai dimensione) e il pannello degli <strong>alleli derivati</strong> (dove adesso gli alleli favoriti salgono e gli altri vengono spinti giù).',
    'mutation.h32': 'Che cosa notare',
    'mutation.p7': 'La selezione piega le linee: gli alleli favoriti salgono, gli altri vengono spinti giù, e alla fine la zanzara ha un aspetto diverso. Ma per quanto in alto spingiate <em>s</em>, gli spicchi ★ <strong>non cambiano mai dimensione</strong>.',
    'mutation.p8': 'È tutto qui il punto, ed è la metà della storia che la stanza precedente non poteva raccontare. La selezione decide che fine fa una mutazione <em>dopo</em> che è comparsa. Non ha nessun modo di rendere più probabile, in partenza, una mutazione utile.',
    'mutation.random': 'Ecco che cosa vuol dire «casuale» quando i biologi dicono che le mutazioni sono casuali. Non vuol dire che ogni cambiamento sia ugualmente probabile: gli spicchi non hanno tutti la stessa grandezza. Vuol dire che quanto è probabile un cambiamento non ha niente a che fare con la sua utilità.',
    'mutation.real': '<strong>Nel mondo reale.</strong> Nel 1943 Salvador Luria e Max Delbrück lo dimostrarono con i batteri. I pochi batteri capaci di sopravvivere a un virus c’erano già <em>prima</em> che il virus arrivasse: la mutazione era avvenuta per caso, non perché servisse. Con gli antibiotici è lo stesso. Il farmaco non crea i batteri resistenti: uccide tutti gli altri.',
    'mutation.real2': '<strong>Una mutazione e una zanzara.</strong> Non tutti gli errori di copiatura cambiano qualcosa. La maggior parte del DNA non porta nessuna istruzione, e anche dentro un gene molte lettere possono cambiare senza che cambi l’istruzione. Eccone una che invece la cambia. Nel gene dell’emoglobina, la proteina che porta l’ossigeno nel sangue, una sola lettera sbagliata ha trasformato GAG in GTG. Chi la eredita da tutti e due i genitori ha l’anemia falciforme, una malattia grave del sangue. Chi la eredita da un genitore solo si ammala meno di malaria, che è portata dalle zanzare <em>Anopheles</em>. Così, dove la malaria è diffusa, la selezione favorisce questa mutazione, che lì è molto più comune. Ma non è comparsa a causa della malaria: è comparsa per caso, come tutte.',
    'mutation.p9': '<strong>Dove porta tutto questo.</strong> La <button type="button" class="room-link" onclick="switchTab(\'adaptation\'); window.scrollTo(0,0);">Stanza dell’Adattamento</button> mette questo insieme a tutto il resto: le mutazioni continuano ad arrivare alla cieca, e la selezione continua a smistarle — sei caratteristiche alla volta, mentre le zanzare passano dai fiori a due ospiti nuovi, cioè a due <span class="gloss" data-help="glosHabitat">ambienti</span> nuovi.',
    'mutation.note': 'MUTAZIONE CASUALE — Ogni ruota è una caratteristica, e ogni spicchio è un cambiamento che le potrebbe capitare. La dimensione di uno spicchio dice quanto è probabile quel cambiamento. Gli spicchi sono apposta di dimensioni diverse, perché nella realtà certi cambiamenti sono molto più facili da fare di altri — ma nessuna di quelle dimensioni ha a che vedere con il fatto che il cambiamento aiuti o no la zanzara. Le quattro caratteristiche cambiano in modo indipendente, quindi un giro produce quattro alleli nuovi, e ciascuno parte come una copia sola in una popolazione di <var>N</var>. Ogni simulazione dura almeno <var>G</var> = 2,5 × <var>N</var> <span class="gloss" data-help="glosGeneration">generazioni</span>, e prosegue finché ogni allele non ha preso il sopravvento o non è sparito. Con la selezione spenta si muovono solo per fortuna; con la selezione accesa quelli favoriti vengono spinti su e gli altri giù — e nessun valore di <var>s</var> cambia mai la dimensione di un solo spicchio.',

    // ---------- The Adaptation Room ----------
    'adaptation.sub': '<span class="sub-label">Selezione e fortuna insieme</span> – Sei caratteristiche, due ospiti nuovi, e accanto a ciascun ospite una linea che resta sul vecchio, per mostrare che cosa fa un cibo nuovo alla <span class="gloss" data-help="glosSelection">selezione</span> e alla <span class="gloss" data-help="glosDrift">deriva</span>.',
    'adaptation.h3': 'Si comincia da qui',
    'adaptation.p': '<strong>Che cosa mostra.</strong> Tutto quello visto finora, in una volta sola. Due zanzare, Peppa e Momo, sono cugine, prodotte da un alberello di famiglia come quello della <button type="button" class="room-link" onclick="switchTab(\'branching\'); window.scrollTo(0,0);">Stanza della Ramificazione</button>. I loro antenati si nutrivano tutti di <strong>fiori</strong> ed erano ben adatti a farlo: corpo snello e giallastro, una proboscide lunga che arriva al nettare, occhi grandi, antenne corte e ali grandi e larghe. Ognuna delle due si divide poi in due linee: una linea <strong>fiore</strong>, che resta sui fiori, e una linea <strong>ambiente</strong>, che passa a un nuovo ospite che si trova lì: un frutto o un animale. Sei caratteristiche (forma del corpo, colore, occhi, antenne, proboscide e ali) cambiano in modo indipendente. Ciascuna muta — come nella <button type="button" class="room-link" onclick="switchTab(\'mutation\'); window.scrollTo(0,0);">Stanza della Mutazione</button> — e poi si diffonde o sparisce, esattamente come nella <button type="button" class="room-link" onclick="switchTab(\'drifting\'); window.scrollTo(0,0);">Stanza della Deriva e della Selezione</button>. Ogni ospite, cioè ogni <span class="gloss" data-help="glosHabitat">ambiente</span>, favorisce una combinazione diversa di caratteristiche.',
    'adaptation.p2': '<span class="try-label">Da provare.</span> Premete Avvia e guardate le due linee di ogni zanzara evolvere fianco a fianco a partire dalla stessa antenata. Quando la simulazione è finita, confrontate la <em>distanza media percorsa</em> dalle linee fiore e dalle linee su un nuovo ospite. Poi date lo <em>stesso</em> nuovo ospite a tutte e due le zanzare e rifate un giro. Come controprova, portate a 0 la forza della selezione e fate un altro giro: adesso nessuno dei due ospiti spinge niente, e le due linee dovrebbero percorrere più o meno la stessa distanza.',
    'adaptation.adaptedLabel': 'Adattamento al nuovo ospite:',
    'adaptation.lbl': 'Generazioni G',
    'adaptation.lbl2': 'Forza della selezione',
    'adaptation.lbl3': 'Dimensione della popolazione',
    'adaptation.seclabel': 'Ambienti (qualunque ospite per ciascuna zanzara — provate a dare a tutte e due lo stesso)',
    'adaptation.lbl4': 'Linea ambiente di Peppa',
    'adaptation.lbl5': 'Linea ambiente di Momo',
    'adaptation.btn': '▶ Avvia la simulazione',
    'adaptation.kicker': 'Preparate la simulazione<span class="deck-kicker-note">sei scelte, poi premete Avvia la simulazione.</span>',
    'adaptation.btn2': '↺ Nuovi fondatori',
    'adaptation.status': 'Fate le vostre scelte e premete Avvia.',
    'adaptation.lbl7': 'Barra del tempo: siete alla generazione',
    // The three habitat buttons repeat once per founder; they share a key,
    // which is fine because their English is identical.
    'adaptation.habFruit': 'frutto',
    'adaptation.habAnimal': 'animale',
    'adaptation.h32': 'Che cosa notare',
    'adaptation.p3': 'Le linee fiore si muovono appena: il fiore continua a favorire quello che già gli si adatta, così la selezione le tiene dove sono. Le linee ambiente vanno molto più lontano, perché su un nuovo ospite lo stesso tipo di selezione le spinge da un’altra parte. Non è la selezione a far cambiare le cose: è un cambio di cibo.',
    'adaptation.p4': 'Due zanzare messe sullo <em>stesso</em> nuovo ospite tendono a finire per assomigliarsi, anche se ciascuna ha fatto la sua strada: questa è l’<em>evoluzione convergente</em>. È l’immagine allo specchio dell’avvertimento della <button type="button" class="room-link" onclick="switchTab(\'branching\'); window.scrollTo(0,0);">Stanza della Ramificazione</button>: lì dei parenti sembravano estranei, qui degli estranei arrivano a sembrare parenti. In un modo o nell’altro, il solo aspetto vi porterà fuori strada.',
    'adaptation.p5': 'E guardate le tabelle delle caratteristiche: le nuove <em><span class="gloss" data-help="glosMutation">mutazioni</span></em> continuano a comparire più o meno allo stesso ritmo in tutte e due le linee, perché la mutazione non ha la minima idea di quale ospite si stia nutrendo la zanzara — esattamente quello che mostrava la <button type="button" class="room-link" onclick="switchTab(\'mutation\'); window.scrollTo(0,0);">Stanza della Mutazione</button>. Quello che la selezione cambia è quante di quelle mutazioni <em>restano</em>.',
    'adaptation.real': '<strong>Nel mondo reale.</strong> La zanzara che trasmette la dengue e la febbre gialla, <em>Aedes aegypti</em>, era in origine un insetto delle foreste africane che pungeva qualunque animale incontrasse. Qualche migliaio di anni fa alcune sue popolazioni, vivendo accanto alle persone, hanno cominciato a preferire gli esseri umani, e insieme è cambiato il loro olfatto. Un cambio di ospite ha fatto una zanzara diversa.',
    'adaptation.p6': '<strong>Dove porta tutto questo.</strong> Guardate ancora le linee ambiente: zanzare i cui antenati si nutrivano di fiori sono diventate insetti piuttosto diversi, a seconda soltanto di quale cibo nuovo si trovava lì. Il corpo tondo e rosso della zanzara che si nutre di frutta non è comparso <em>per</em> adattarsi a un frutto: la mutazione ha offerto cambiamenti a caso, la fortuna ha deciso quali restavano, e il frutto si è trovato a premiarne alcuni. Premete <em>Nuovi fondatori</em> e rifate un giro, e otterrete di nuovo zanzare diverse. La <button type="button" class="room-link" onclick="switchTab(\'outro\'); window.scrollTo(0,0);">Conclusione</button> mette insieme le sei stanze e torna alla prima domanda: a che cosa <em>serve</em> una zanzara?',
    'adaptation.avgLabel': 'Distanza media percorsa dalla propria zanzara di partenza:',
    'adaptation.note': 'ADATTARSI A UN OSPITE — Ognuna delle sei caratteristiche cambia per conto suo. A ogni <span class="gloss" data-help="glosGeneration">generazione</span> c’è una piccola probabilità che ne compaia una versione nuova, e quella versione nuova poi si diffonde nella <span class="gloss" data-help="glosPopulation">popolazione</span> oppure sparisce, sotto selezione e fortuna insieme, esattamente come nella Stanza della Deriva e della Selezione. Che un cambiamento sia favorito o no dipende soltanto dall’ospite su cui si nutre la linea. Gli antenati dei fondatori si nutrivano di <strong>fiori</strong>, che li mantenevano snelli e giallastri, con ali grandi e larghe, una proboscide lunga, occhi grandi e antenne corte. Una linea ambiente passa a un nuovo ospite: un <strong>frutto</strong> favorisce zanzare tonde e rossastre, con una proboscide corta, occhi piccoli e antenne medie, e di ali non si cura; un <strong>animale</strong> favorisce zanzare scure con un corpo normale, antenne lunghe e una proboscide media, e di ali e occhi non si cura. Le zampe non sono mai né favorite né sfavorite: restano lunghe quanto quelle della fondatrice. Le linee fiore passano esattamente per gli stessi ingranaggi sul vecchio ospite, dove il fiore favorisce tutto ciò che riporta una caratteristica verso quello che le si adatta: così qualunque differenza vediate fra le due linee di una stessa zanzara viene dal cambio di cibo.',


  };

  // ---- Runtime prose ---------------------------------------------------------
  // Keyed by the first argument of each room's T(). Placeholders keep the same
  // names as the English. A value may be a function when the grammar has to
  // branch — Italian agreement usually does.

  const RUNTIME = {

    // ---------- The Copying Room ----------
    'cp.play': '▶ Inizia a copiare',
    'cp.pause': '⏸ Pausa',
    'cp.state.idle': 'fermo',
    'cp.state.copying': 'sto copiando…',
    'cp.state.stepped': 'un passo fatto',
    'cp.state.stopped': 'fermato',
    'cp.status': 'gen {g} / {max} — {state}',
    'cp.line': 'Linea {x}',
    'cp.aria.line': '{name}, forma attuale',
    'cp.stat': 'gen {g} · Δ {d} dall’originale',
    'cp.gen0.one': 'Generazione 0. Questa è la zanzara originale: non è ancora stato copiato niente.',
    'cp.gen0.many': 'Generazione 0. Ogni linea è ancora una copia identica della stessa zanzara.',
    'cp.read.one': 'Alla generazione <strong>{g}</strong> questa zanzara è a <strong>Δ = {d}</strong> dall’originale.<button class="help-btn" data-help="divergence"></button> Δ è un solo numero per dire quanto sono diverse due zanzare: somma quanto si è spostata ogni caratteristica, quindi 0,00 vorrebbe dire una copia perfetta. Nessuna singola copia ha cambiato molto: i piccoli cambiamenti semplicemente non hanno mai smesso di sommarsi.',
    'cp.read.pair': 'Alla generazione <strong>{g}</strong>, zanzare che erano partite <em>esattamente uguali</em> sono ormai distanti fino a <strong>Δ = {d}</strong><button class="help-btn" data-help="divergence"></button> — e ciascuna è andata per la sua strada. Δ è un solo numero per dire quanto sono diverse due zanzare: 0,00 vorrebbe dire che sono ancora identiche. La riga qui sotto lo dà per ogni coppia.',
    'cp.read.many': 'Alla generazione <strong>{g}</strong>, le {n} linee sono in media a <strong>Δ = {avg}</strong> dalla zanzara originale,<button class="help-btn" data-help="divergence"></button> e le due più diverse sono distanti <strong>Δ = {max}</strong>. Δ è un solo numero per dire quanto sono diverse due zanzare: 0,00 vorrebbe dire una copia perfetta. Sono partite tutte dalla stessa zanzara.',

    // ---------- The Branching Room ----------
    'br.play': '▶ Inizia a copiare',
    'br.pause': '⏸ Pausa',
    'br.state.idle': 'fermo',
    'br.state.copying': 'sto copiando…',
    'br.state.stepped': 'un passo fatto',
    'br.state.stopped': 'fermato',
    'br.status': 'gen {g} / {max} — {state}',
    'br.legend.anc': 'Antenati',
    'br.legend.split': 'separata da {x}',
    'br.looks.wait': 'Quando esisteranno tutte e quattro le linee, questa riga confronterà le due zanzare che <em>sembrano</em> più simili con le due che sono davvero le parenti più strette.',
    'br.looks.same': 'Alla generazione {g} le due zanzare che si assomigliano di più sono <strong>F</strong> e <strong>G</strong> (Δ {d}), e sono davvero le parenti più strette: le ultime due linee a separarsi. Stavolta l’aspetto ci ha preso. Rifate il giro, o avvicinate le divisioni fra loro, e spesso non andrà così.',
    'br.looks.differ': 'Alla generazione {g} le due zanzare che si assomigliano di più sono <strong>{a}</strong> e <strong>{b}</strong> (Δ {d}). Ma le parenti più strette sono <strong>F</strong> e <strong>G</strong>, le ultime due linee a separarsi (Δ {dr}). Fidandosi del solo aspetto si metterebbero insieme le zanzare sbagliate.',

    // ---------- The Fate Room ----------
    'fate.awaiting': 'in attesa',
    'fate.axisFreq': 'Quanto è comune la mutazione',
    'fate.axisGen': 'Generazione',
    'fate.gen1': '1 generazione',
    'fate.genN': '{n} generazioni',
    'fate.keyFixed': 'Popolazione {p} — mutazione sopravvissuta, generazione {g}',
    'fate.keyLost': 'Popolazione {p} — mutazione persa, generazione {g}',
    'fate.keyRunning': 'Popolazione {p} — ancora in corso',
    'fate.mutSummary': 'Un errore di copiatura, e la zanzara si è spostata di <strong>Δ {d}</strong> dal suo genitore. Nessuno ha scelto questo cambiamento, e nessuno ha controllato se fosse buono: è semplicemente come è venuta la copia.',
    'fate.odds': '<p><strong>Attenzione — queste due popolazioni non sono tipiche.</strong><button class="help-btn" data-help="fateOdds"></button> Per trovare una popolazione in cui la mutazione fosse sopravvissuta, il computer ne ha dovute far girare <strong>{total}</strong>. La mutazione è andata persa in <strong>{losses}</strong> ed è sopravvissuta soltanto in <strong>{fix}</strong> — all’incirca una su {oneIn}.</p><p class="fate-odds-theory">Non è sfortuna di giornata. Una mutazione nuova di zecca che non dà nessun vantaggio sopravvive circa <var>1/N</var> delle volte: qui 1 su {n}, cioè {pct} ogni 100. Le due popolazioni qui sopra sono una perdente e una vincente pescate da quel mucchio, messe fianco a fianco perché altrimenti la vincente non la vedreste quasi mai.</p>',
    'fate.pause': '⏸ Pausa',
    'fate.popStat': 'gen {g} · {k} su {n} hanno la mutazione',
    'fate.reading.done': 'La mutazione era sparita da una popolazione dopo <strong>{lost}</strong>, e aveva conquistato l’altra dopo <strong>{fix}</strong>. Questa differenza è normale: una mutazione destinata a perdersi se ne va quasi subito, mentre una destinata a prendere il sopravvento ha bisogno di circa <strong>2 × {n}</strong> generazioni per arrivarci. Stessa mutazione, stessa popolazione, stesse regole — l’unica differenza è stata la fortuna.',
    'fate.reading.idle': 'Ogni versione di ogni gene, in ogni essere vivente, è cominciata come una singola mutazione in un singolo individuo. Questa stanza ne segue una dal momento in cui compare.',
    'fate.reading.mut': 'Per ora questa mutazione esiste in una zanzara soltanto. Premete <strong>Lascia scorrere il tempo</strong> per mettere quella zanzara in una popolazione di <strong>{n}</strong> e scoprire che fine fa.',
    'fate.reading.run': 'Le due popolazioni partono allo stesso modo: <strong>una</strong> zanzara mutante fra <strong>{n}</strong>. Niente la aiuta e niente le mette i bastoni fra le ruote — ogni zanzara ha esattamente la stessa probabilità di avere figli.',
    'fate.sim': '▶ Lascia scorrere il tempo',
    'fate.stampFixed': 'MUTAZIONE SOPRAVVISSUTA',
    'fate.stampLost': 'MUTAZIONE PERSA',
    'fate.startLine': 'una zanzara su {n} — da qui parte la mutazione',
    'fate.status': 'generazione {g} / {max}',
    'fate.statusDone': 'finito — generazione {g}',
    'fate.statusIdle': 'nessuna mutazione per ora',
    'fate.statusMut': 'mutazione creata — pronti a partire',
    // step 3, the parents game
    'fate.game.aria': 'Una popolazione di {n} zanzare, generazione {g}: {k} hanno la mutazione.',
    'fate.game.needMut': 'Prima create una mutazione al passo 1: questo gioco segue quella.',
    'fate.game.gen': 'Generazione {g} · con la mutazione: {k} su {n}',
    'fate.game.none2': 'Senza figli nella generazione {p}: <strong>{none} su {n}</strong> zanzare, quelle sbiadite. Nessuna di loro era peggiore delle altre.',
    'fate.game.rowMut': '{k} con la mutazione',
    'fate.game.skip': '⋯ le generazioni da G1 a G{to} non sono mostrate ⋯',
    'fate.game.families': 'Colori rimasti: <strong>{f} su {n}</strong>. Ogni colore è la famiglia di una zanzara di G0; anche un colore sparito non torna più.',
    'fate.game.lost': 'La mutazione è sparita, e non può più tornare. Premete <em>Ricomincia</em> per un nuovo tentativo.',
    'fate.game.fixed': 'Adesso tutte le zanzare hanno la mutazione: si è fissata. Non è mai stata migliore della versione vecchia: è stata semplicemente pescata, generazione dopo generazione, per caso.',
    'fate.game.hist': 'Con la mutazione, generazione dopo generazione: {h}',
    'fate.game.tally': 'I vostri tentativi finora: la mutante non ha avuto nessun figlio già nella sua prima generazione in <strong>{lost} su {tries}</strong>. Su molti tentativi succede circa una volta su tre.',
    'fate.game.draw': '🎲 Estrai i genitori',
    'fate.game.next': '➜ Generazione successiva',
    'fate.statusPaused': 'in pausa alla generazione {g}',

    // ---------- The Drift & Selection Room ----------
    'wf.alreadyFixed': 'Con <var>N</var>={n} e <var>p</var>={f} tutti portano già lo stesso allele. Spostate i cursori per vedere succedere qualcosa.',
    'wf.alreadyFixedStatus': 'Popolazione già fissata — cambiate i parametri.',
    'wf.aria.chart': 'Frequenza dell’allele A1 rispetto alla generazione. Alla generazione {g} è {f}.',
    'wf.aria.chartEmpty': 'Frequenza dell’allele rispetto alla generazione — nessuna simulazione ancora',
    'wf.aria.fixed': 'fissato',
    'wf.aria.lost': 'perso',
    'wf.aria.popHap': '{n} individui, {a} dei quali portano A1, una frequenza di {f}.',
    'wf.axisFreq': 'Frequenza <var>p</var>',
    'wf.axisGen': 'Generazione',
    'wf.finished': 'Simulazione finita.',
    'wf.fixBanner': 'L’allele {a} si è FISSATO alla generazione {g}!',
    'wf.fixStatus': 'Finito: un allele ha riempito tutta la popolazione alla generazione {g}.',
    'wf.instant': 'subito',
    'wf.legendA': 'Allele A₁',
    'wf.legenda': 'Allele A₂',
    'wf.multiSummary': 'A₁ ha vinto {a} volte (generazione media {ag}) · A₂ ha vinto {b} volte (generazione media {bg}) · ancora mescolate: {poly}',
    'wf.multiPrev': 'Il gruppo di prima (<var>N</var> = {n}, <var>s</var> = {s}, <var>p</var> = {f}): A₁ ha vinto {a} volte su 10.',
    'wf.pauseAfter': '⏸ Pausa dopo la gen.',
    'wf.pauseReq': '⏸ Pausa richiesta…',
    'wf.paused': 'In pausa alla generazione {g}. Trascinate la Barra del tempo per guardare indietro, oppure premete Riprendi.',
    'wf.ran10': 'Fatte girare 10 popolazioni separate con le stesse impostazioni (<var>N</var>={n}, <var>p</var>={f}, <var>G</var>={g}).',
    'wf.ready': 'Pronti. Premete Avvia la simulazione.',
    'wf.ready10': 'Tutto pronto. Premete Avvia 10 simulazioni.',
    'wf.resume': '▶ Riprendi la simulazione',
    'wf.running10': 'Sto facendo girare 10 simulazioni… generazione {g} / {max}',
    'wf.sampling': 'Generazione {g}: sto pescando gli individui uno per uno…',
    'wf.simulating': 'Sto simulando la generazione {g}…',

    // ---------- The Mutation Room ----------
    'mu.aria.fixed': 'fissata',
    'mu.aria.freq': 'Frequenza dei quattro alleli derivati rispetto alla generazione. Alla generazione {g}, {list}.',
    'mu.aria.freqEmpty': 'Frequenza dei quattro alleli derivati rispetto alla generazione — non è ancora girata nessuna ruota',
    'mu.aria.lost': 'persa',
    // Wheel and slice names are data rather than prose, so they carry their own
    // keys, built from the wheel key and the slice id.
    'mu.wheel.shape': 'Forma del corpo',
    'mu.wheel.colour': 'Colore del corpo',
    'mu.wheel.needle': 'Lunghezza della proboscide',
    'mu.wheel.wings': 'Dimensione delle ali',
    'mu.wheelShort.shape': 'Forma',
    'mu.wheelShort.colour': 'Colore',
    'mu.wheelShort.needle': 'Proboscide',
    'mu.wheelShort.wings': 'Ali',
    'mu.sec.slender': 'Snello',
    'mu.sec.rounder': 'Più tondo',
    'mu.sec.elongated': 'Allungato',
    'mu.sec.humped': 'Gobbo',
    'mu.sec.dark': 'Scuro',
    'mu.sec.green': 'Verde',
    'mu.sec.red': 'Rosso',
    'mu.sec.yellow': 'Giallo',
    'mu.sec.n50up': '50% più lunga',
    'mu.sec.n25up': '25% più lunga',
    'mu.sec.n25dn': '25% più corta',
    'mu.sec.n50dn': '50% più corta',
    'mu.sec.w50up': '50% più grandi',
    'mu.sec.w25up': '25% più grandi',
    'mu.sec.w25dn': '25% più piccole',
    'mu.sec.w50dn': '50% più piccole',

    // The wheel names are feminine or masculine in Italian, so the slice name
    // cannot simply be dropped in front of them as the English does. Both parts
    // arrive already lower-cased from the room.
    'mu.landed': 'Le quattro ruote hanno dato — {first} e {last}. ',
    'mu.landedPart': '{trait}: <strong>{sec}</strong>',
    'mu.running': 'in corso…',
    'mu.batchProgress': 'giro {k} / {n}',
    'mu.batchPopNone': 'di solito: tutte come in partenza',
    'mu.batchPopAll': 'di solito: tutte derivate',
    'mu.batchPopSome': 'di solito: {k} / 4 derivate',
    'mu.batchNeutral': 'solo fortuna: 1/N = {u}',
    'mu.aria.batch': 'Frazione dei {n} giri in cui ogni allele derivato ha preso il sopravvento, dopo {k} giri. {list}. Con la sola fortuna, 1/N = {u}.',
    'mu.batchPart': '{trait} <strong>{sec}</strong> in {k}',
    'mu.and': ' e ',
    'mu.fewerThanOne': 'meno di una',
    'mu.batchReadingNeutral': 'Le stesse quattro mutazioni, giocate {runs} volte in una popolazione di <var>N</var> = {n}. Hanno preso il sopravvento — {list} giri su {runs}. Con la sola fortuna, una copia nuova prende il sopravvento circa 1 volta su <var>N</var> (la linea tratteggiata): ci si aspetta circa {k} su {runs} per ciascuna. Ogni barra dovrebbe stare vicino alla linea, qualunque spicchio abbia dato la sua ruota: alla fortuna non importa quale mutazione fosse.',
    'mu.batchReadingSel': 'Le stesse quattro mutazioni, giocate {runs} volte con <var>s</var> = {s}. Hanno preso il sopravvento — {list} giri su {runs}. La linea tratteggiata è quello che darebbe la sola fortuna. Gli alleli favoriti <span class="fav-star">★</span> dovrebbero stare ben sopra, e gli altri alla pari o sotto. Le ruote hanno deciso quali mutazioni sono comparse; la selezione decide quante volte vince ciascuna.',
    'mu.selAll': '(tutte e quattro le caratteristiche)',
    'mu.selLabel': 'Coefficiente di selezione',
    'mu.selReading': 'La forza della selezione adesso è <strong><span class="sym"><var>s</var></span> = {s}</strong>, uguale per tutte e quattro le caratteristiche. Succedono due cose insieme. Nessuna delle quattro ruote si muove — ogni spicchio favorito (<span class="fav-star">★</span>) resta esattamente grande com’era — quindi la selezione continua a non poter influenzare quale mutazione compaia. Ma nel pannello degli <strong>alleli derivati</strong> le traiettorie si piegano: ogni allele favorito viene spinto su, quelli sfavoriti giù.',
    'mu.startReading': 'Premete <strong>Gira</strong> per far avvenire una mutazione in ciascuna delle quattro caratteristiche. Guardate dove si ferma ogni ruota: gli spicchi sono di dimensioni diverse, per cui certi cambiamenti saltano fuori molto più spesso di altri — ma la dimensione di uno spicchio dice soltanto quanto <em>facilmente la mutazione produce</em> quel cambiamento, mai quanto sarebbe utile.',
    'mu.spinPrompt': '— fate girare le ruote —',
    'mu.spinToRun': 'girate per partire',
    'mu.spinning': 'stanno girando…',
    'mu.statAllAnc': 'tutte come in partenza',
    'mu.statFav': (v) => `4 mutazioni · ${v.n} ${v.n === 1 ? 'favorita' : 'favorite'} ★`,
    'mu.statApplied': 'quattro mutazioni applicate',
    'mu.statAllDer': 'tutte derivate',
    'mu.statDrift': 'deriva neutra',
    'mu.statDriftSel': 'deriva + selezione',
    'mu.scenarioNeutral': 'Lo scenario è <strong>neutro</strong> — i quattro alleli sono tornati alla pura deriva. Scegliete di nuovo <em>Selezione</em> per confrontare.',
    'mu.scenarioSelection': 'Lo scenario è la <strong>selezione</strong>. Questa zanzara si nutre del sangue degli animali, che favoriscono <strong>un corpo snello</strong>, <strong>il colore scuro</strong>, <strong>una proboscide lunga</strong> e <strong>ali piccole</strong> — adesso segnati <span class="fav-star">★</span>. Le ruote non cambiano (la mutazione continua a non sapere quale cambiamento sarebbe utile), ma la linea di ogni nuovo allele adesso si piega secondo quanto è utile qui: quelli favoriti salgono, gli altri scendono. Alzate <span class="sym"><var>s</var></span>, condiviso da tutti e quattro, e osservate.',
    'mu.statSomeDer': '{n} / 4 derivate',
    'mu.tail.drift': 'Ogni nuova versione parte adesso come <strong>una copia sola</strong> nella popolazione. Le quattro linee le seguono tutte e quattro, mosse dalla pura fortuna — e di solito spariscono. Accendete la <strong>selezione naturale</strong> per lasciare che un vantaggio agisca sul loro <em>destino</em> (mai sulla loro origine).',
    'mu.tail.sel': 'Ogni nuova versione parte adesso come <strong>una copia sola</strong> nella popolazione, e le quattro linee le seguono tutte e quattro insieme. Con la selezione naturale accesa, gli alleli favoriti <span class="fav-star">★</span> vengono spinti <em>su</em> e gli altri <em>giù</em> — eppure le ruote che li hanno prodotti non sono cambiate di una virgola.',

    // ---------- Sound ----------
    // sound.pauseWord must match whatever word the Play/Pause buttons show in
    // this language (js/copying-room.js and js/branching-room.js), since it is
    // how sound.js tells a running room from a resting one.
    'sound.pauseWord': 'Pausa',
    'sound.on': 'Attivate il suono della simulazione',
    'sound.off': 'Disattivate il suono della simulazione',

    // ---------- The Adaptation Room ----------
    'ad.avgDelta': 'fiore: {n} · nuovo ospite: {h}',
    'ad.own.adaptedFounder': '{f} {k}/{m}',
    'ad.done': 'Fatto — {n} tappe lungo {g} generazioni.',
    'ad.habCaption': 'ospite {h} — {d}',
    'ad.tree.root': 'Antenata che si nutriva di fiori',
    'ad.tree.founder': 'Antenata di {f} — G0',
    'ad.tree.axis': 'generazione →',
    'ad.tree.aria.root': 'L’antenata che si nutriva di fiori, comune alle due zanzare',
    'ad.tree.aria.founder': 'L’antenata di {f} alla generazione 0',
    'ad.tree.aria.flower': 'La linea fiore di {f}: la zanzara tipica in questo momento',
    'ad.tree.aria.habitat': 'La linea {h} di {f}: la zanzara tipica in questo momento',
    'ad.tblTitle': '{f} · linea {h}',
    'ad.newFounders': 'Nuovi fondatori pronti. Fate le vostre scelte e premete Avvia.',
    'ad.outgroupShort': 'Est.',
    'ad.ready': 'Fate le vostre scelte e premete Avvia.',
    'ad.simulating': 'Sto simulando…',
    'ad.simulatingGen': 'Sto simulando… generazione {g} / {max}',
    'ad.tbl.mut': 'Mut.',
    'ad.tbl.neutral': 'Neutre',
    'ad.tbl.subs': 'Sost.',
    'ad.tbl.total': 'Totale',
    'ad.tbl.trait': 'Caratteristica',
    'ad.trait.shape': 'Forma del corpo',
    'ad.trait.colour': 'Colore',
    'ad.trait.eyes': 'Occhi',
    'ad.trait.antennae': 'Antenne',
    'ad.trait.needle': 'Proboscide',
    'ad.trait.wings': 'Ali',
    'ad.hab.flower': 'fiore',
    'ad.hab.animal': 'animale',
    'ad.flowerCaption': 'Resta sui fiori — {d}',
    'ad.hab.fruit': 'frutto',
    'ad.habDesc.fruit': 'Favorisce: corpo tondo, colore rosso, proboscide corta, occhi piccoli, antenne medie',
    'ad.habDesc.flower': 'Mantiene: corpo snello, colore giallo, ali grandi e larghe, proboscide lunga, occhi grandi, antenne corte',
    'ad.habDesc.animal': 'Favorisce: corpo normale, colore scuro, antenne lunghe, proboscide media',

    // ---------- the help modal itself ----------
    'help.buttonLabel': 'Aiuto',
    'help.close': 'Chiudi l’aiuto',

  };

  // ---- Help topics ---------------------------------------------------------
  // Same keys as HELP_TOPICS in js/help.js. A topic missing here falls back to
  // the English one, so the modal always has something to show.

  const HELP_IT = {

    glosChromosome: {
      title: 'Cromosoma',
      body: `
<p>Una singola molecola di <strong>DNA</strong> molto lunga, che porta molti geni disposti lungo di essa in un ordine fisso.</p>
<p>Immaginatelo come uno scaffale lunghissimo, con i geni come libri sopra — e ogni libro sempre nello stesso posto.</p>
<p>Quasi tutti gli animali e le piante portano <em>due</em> copie di ogni cromosoma, una da ciascun genitore. In queste stanze teniamo le cose semplici e diamo a ogni individuo una copia sola.</p>`
    },

    glosGene: {
      title: 'Gene',
      body: `
<p>Un pezzo di DNA che contiene delle istruzioni — di solito le istruzioni per costruire una proteina.</p>
<p>Ci sono tre parole facili da confondere, e conviene fissarle subito:</p>
<ul>
  <li><strong>gene</strong> — la cosa in sé, per esempio il gene del colore degli occhi;</li>
  <li><strong>locus</strong> — il suo indirizzo sul cromosoma (ma non a ogni indirizzo abita un gene);</li>
  <li><strong>allele</strong> — una versione particolare di quel gene.</li>
</ul>
<p>In queste stanze diciamo di solito <em>locus</em>, perché quello che seguiamo è una posizione che versioni diverse possono occupare, che lì ci sia un gene oppure no.</p>`
    },

    glosLocus: {
      title: 'Locus (al plurale: loci)',
      body: `
<p>Una posizione su un cromosoma — un <em>indirizzo</em>, non ciò che ci abita. La parola è latina e vuol dire «luogo»; al plurale si dice <em>loci</em>.</p>
<p>Un locus non deve per forza contenere un gene. Gran parte del DNA non costruisce proteine: ci sono lunghi tratti di cui non si conosce nessun effetto, piccoli pezzi ripetuti tante volte di fila, e punti che gli scienziati usano come <em>marcatori</em> per distinguere individui o popolazioni. Anche questi sono loci. Quello che rende un posto un locus è soltanto questo: <strong>una mutazione lì, di qualunque tipo, può creare una nuova versione — un nuovo allele</strong>.</p>
<p>La differenza conta appena si comincia a contare. Una popolazione non ha «più o meno geni» a un locus. Ha <strong>alleli</strong> diversi a quell’unico locus, in certe proporzioni.</p>
<p>Quindi a un locus possono esserci in giro parecchi alleli, oppure può restarne uno solo — e una volta che ne resta uno solo, a quel locus non può più cambiare niente.</p>`
    },

    glosAllele: {
      title: 'Allele',
      body: `
<p>Una delle versioni diverse del DNA che possono stare a un locus — di un gene, se lì c’è un gene, ma anche di un tratto di DNA che non costruisce niente. Se il locus è l’indirizzo, l’allele è chi ci abita.</p>
<p>In tutte queste stanze i due alleli si scrivono <strong><var>A</var>₁</strong> e <strong><var>A</var>₂</strong>.</p>
<p>Quello che le simulazioni seguono davvero è la <strong>frequenza allelica</strong>: la quota di tutte le copie presenti nella popolazione che sono <var>A</var>₁, scritta <var>p</var>. Quasi tutto il resto discende da quel singolo numero.</p>`
    },

    glosSelection: {
      title: 'Selezione naturale',
      body: `
<p>Certi alleli vengono trasmessi più spesso di altri, per via di quello che fanno all’individuo che li porta. Quella differenza è la <strong>selezione</strong>, e quanto è forte si scrive <var>s</var>.</p>
<p><strong>La selezione è una spinta, non una garanzia.</strong> In queste stanze inclina le probabilità prima che la generazione successiva venga pescata a caso. Un allele migliore ha <em>più probabilità</em> di diffondersi — mai la certezza.</p>
<p>In una popolazione piccola un allele che era davvero migliore va perso per sfortuna in continuazione. A decidere come va a finire non è <var>s</var> da solo, ma <var>N</var> × <var>s</var>: il vantaggio <em>e</em> la dimensione della popolazione insieme.</p>`
    },

    glosDrift: {
      title: 'Deriva genetica',
      body: `
<p>Un allele che diventa più o meno comune da una generazione all’altra soltanto per <strong>fortuna</strong> — per via di quali individui per caso si sono riprodotti, non perché qualcuno di loro fosse migliore.</p>
<p>Ogni generazione è un campione limitato di quella precedente, e i campioni piccoli sono inaffidabili. Perciò la deriva è forte nelle popolazioni piccole e debole in quelle grandi.</p>
<p>La deriva non ha una direzione, ma ha un finale: lasciata fare, finisce sempre con un allele che riempie la popolazione e tutti gli altri spariti. Questo la rende una <em>distruttrice</em> di varietà — ed è per questo che la mutazione, che fornisce versioni nuove, conta tanto.</p>`
    },

    glosMutation: {
      title: 'Mutazione',
      body: `
<p>Un <strong>errore di copiatura</strong>. Quando il DNA viene copiato, quasi sempre viene copiato alla perfezione — ma ogni tanto qualcosa esce leggermente diverso, e quella differenza viene trasmessa.</p>
<p>Una mutazione è l’unico modo in cui può comparire un <span class="gloss" data-help="glosAllele">allele</span> nuovo di zecca. Tutto quello che fanno le altre stanze — la fortuna, il vantaggio, l’adattamento — non fa che smistare varianti che la mutazione ha già fornito.</p>
<p><strong>È cieca.</strong> Che una mutazione avvenga non ha niente a che vedere con la sua utilità. Quasi tutte non fanno niente, alcune sono dannose, e solo ogni tanto una si rivela utile.</p>`
    },

    glosPopulation: {
      title: 'Popolazione',
      body: `
<p>Il <strong>gruppo di individui</strong> che vivono insieme e insieme hanno figli — e, in queste stanze, la cosa che evolve davvero.</p>
<p>Una zanzara da sola non può evolvere. Nasce, vive, muore, e non cambia mai i suoi geni. Quello che cambia è quanto è comune ciascuna versione <em>in tutto il gruppo</em>, e ci vogliono generazioni.</p>
<p><var>N</var> è quanti individui contiene la popolazione. Conta enormemente: in una popolazione piccola la fortuna è rumorosa, in una grande è quasi silenziosa.</p>`
    },

    glosGeneration: {
      title: 'Generazione',
      body: `
<p><strong>Un giro completo di riproduzione</strong>: tutta la popolazione viene sostituita dai figli che ha prodotto.</p>
<p>Il tempo dell’evoluzione si conta in <em>generazioni</em>, non in anni. È per questo che un batterio, che riesce a fare una generazione nuova in venti minuti, evolve molto più in fretta di un elefante — non perché i suoi geni siano di un tipo diverso, ma perché ha molti più giri a disposizione.</p>
<p>Ogni grafico di queste stanze ha le generazioni lungo il bordo inferiore.</p>`
    },

    glosNeutral: {
      title: 'Neutro',
      body: `
<p>Un cambiamento è <strong>neutro</strong> quando non fa nessuna differenza su quanto bene chi lo porta sopravvive e si riproduce — né meglio né peggio, solo diverso.</p>
<p>La <span class="gloss" data-help="glosSelection">selezione</span> non riesce a vedere un cambiamento neutro, per cui il suo destino è lasciato tutto alla fortuna: si diffonde o sparisce per sola <span class="gloss" data-help="glosDrift">deriva</span>.</p>
<p>Nella Stanza dell’Adattamento la riga <strong>Neutre</strong> di ogni tabella conta i cambiamenti che non hanno fatto differenza né in un senso né nell’altro — soprattutto cambiamenti di caratteristiche di cui l’ospite non si cura.</p>`
    },

    glosHabitat: {
      title: 'Ambiente',
      body: `
<p>Il posto dove qualcosa vive e trova da mangiare, e tutto quello che di quel posto influisce su quanto bene ci se la cava — che cosa c’è da mangiare, la luce, che altro ci vive, chi se lo mangia. Per le zanzare di queste stanze l’ambiente è l’<strong>ospite</strong> di cui si nutrono: un fiore, un frutto o un animale.</p>
<p>È l’ambiente a decidere quali cambiamenti contino come utili. Una proboscide lunga vale la pena di averla per arrivare al nettare in fondo a un fiore e non serve granché su un frutto morbido, per cui la <em>stessa</em> mutazione può essere favorita in un posto e spinta fuori in un altro.</p>
<p>Niente di una zanzara è buono o cattivo di per sé. È buono o cattivo solo e sempre <em>da qualche parte</em> — e niente di lei è lì <em>per</em> qualcosa. Una caratteristica resta perché si è trovata a funzionare dove la zanzara era.</p>`
    },

    fatePopSize: {
      title: 'Zanzare nella popolazione (<var>N</var>)',
      body: `
<p>Nelle altre stanze <var>N</var> è una manopola per la forza della fortuna. Qui fa qualcosa di più preciso, perché una mutazione nuova comincia sempre in <strong>una sola zanzara</strong>: <var>N</var> stabilisce quanto è rara la mutazione in partenza — una zanzara su <var>N</var>.</p>
<p>E quello stesso numero è la probabilità che la mutazione conquisti tutta la popolazione. Non serve nessun conto per capire perché. Da qualche parte, lontano nel futuro, tutte le zanzare della popolazione discenderanno da una sola delle zanzare vive oggi. Ognuna delle <var>N</var> zanzare ha la stessa probabilità di essere quella — e la mutante è una di loro. Quindi la sua probabilità è una su <var>N</var>.</p>
<p><strong>Da provare:</strong> fate girare la stanza con 12 zanzare e poi con 50, e guardate il conteggio nel riquadro giallo. Una popolazione più grande non protegge una mutazione nuova: la seppellisce.</p>`
    },

    fateOdds: {
      title: 'Perché queste due popolazioni ingannano',
      body: `
<p>Mettere una popolazione in cui la mutazione è andata persa accanto a una in cui è sopravvissuta è una cosa utile da guardare: stessa mutazione, stesse regole, finali opposti. Ma se ci si limita a dare un’occhiata alle due immagini, sembra che i due finali siano ugualmente probabili. E non lo sono affatto.</p>
<p>Perciò la stanza non fa girare semplicemente due popolazioni. Ne fa girare un mucchio, vi dice il punteggio vero, e solo dopo tira fuori una perdente e una vincente da mostrarvi. La vincente è un giro autentico — il computer non ha barato per farlo succedere — ma è un giro <em>raro</em>, e il riquadro giallo vi dice quanto.</p>
<p>Soltanto in una popolazione su <var>N</var>, all’incirca, la mutazione finisce per sopravvivere. In tutte le altre è sparita, e quasi sempre nel giro di una o due generazioni. Questo è il destino ordinario di una mutazione, ed è il motivo per cui all’evoluzione servono mutazioni che continuano ad arrivare, e non una volta sola.</p>`
    },

    popN: {
      title: 'Dimensione della popolazione (<var>N</var>)',
      body: `
<p><strong><var>N</var> è quanti individui ci sono nella popolazione</strong>, ognuno con una copia del gene.</p>
<p><var>N</var> comanda <strong>quanto è forte la fortuna</strong>. Ogni generazione è una pescata a caso da quella precedente, e i campioni piccoli sono inaffidabili — proprio come 10 lanci di moneta danno un risultato sbilanciato molto più facilmente di 1000.</p>
<p><strong>Da provare:</strong> fate girare la stessa frequenza di partenza con <var>N</var> = 10 e poi con <var>N</var> = 200. La popolazione piccola sbanda di qua e di là e in fretta resta con un allele solo; quella grande si muove appena. Non è cambiato niente, se non quanti individui ci sono.</p>`
    },

    freqF: {
      title: 'Frequenza di partenza (<var>p</var>)',
      body: `
<p><strong><var>p</var> è la quota di popolazione che porta l’allele <var>A</var>₁ all’inizio</strong>, da 0 (nessuno) a 1 (tutti). <var>p</var> = 0,5 vuol dire metà e metà fra <var>A</var>₁ e <var>A</var>₂.</p>
<p>La popolazione di partenza viene costruita per avvicinarsi a <var>p</var> il più possibile, ma gli individui sono interi, per cui il valore vero di partenza può essere un capello diverso dal cursore. Il numero mostrato è quello vero.</p>
<p><strong>Perché conta:</strong> con la sola fortuna, la probabilità che un allele finisca per riempire la popolazione è semplicemente quanto è comune adesso. Un allele a <var>p</var> = 0,1 ha il 10% di probabilità di prendere il sopravvento e il 90% di sparire.</p>`
    },

    genG: {
      title: 'Generazioni (<var>G</var>)',
      body: `
<p><strong>Per quante generazioni gira la simulazione.</strong> Una generazione è un giro completo di riproduzione: tutta la popolazione viene sostituita da una nuova, pescata a caso da quella.</p>
<p>Un giro si ferma prima se un allele riempie la popolazione (<var>p</var> = 1) oppure sparisce (<var>p</var> = 0). Dopo non può più cambiare niente, perché non c’è più niente fra cui scegliere.</p>
<p><strong>Regola pratica:</strong> con la sola fortuna, perché un allele vinca serve di solito un numero di generazioni pari ad alcune volte <var>N</var>. Se i vostri giri continuano a finire con tutti e due gli alleli ancora in giro, alzate <var>G</var> oppure abbassate <var>N</var>.</p>`
    },

    mutSize: {
      title: 'Dimensione della mutazione',
      body: `
<p><strong>Quanto può essere diversa ogni copia da quella da cui è stata fatta.</strong> Ogni volta che la zanzara viene copiata, ciascuna delle sue caratteristiche riceve una spintarella casuale. Questo cursore stabilisce quanto è grande, di solito, quella spintarella.</p>
<p>Le spintarelle sono <strong>imparziali</strong>: hanno la stessa probabilità di andare in su o in giù, e non mirano a niente. Qui niente sta guidando la zanzara da nessuna parte.</p>
<p>Il cursore è una manopola relativa, non un passo esatto. La Stanza della Ramificazione gira per molte più generazioni, per cui allo stesso valore usa una spintarella più gentile — altrimenti le sue zanzare smetterebbero quasi subito di essere riconoscibili.</p>
<p><strong>Che cosa notare:</strong> anche al valore più piccolo la zanzara si allontana lo stesso dall’originale, se le si danno abbastanza generazioni. Nessuna singola copia cambia molto; sono i cambiamenti che non smettono mai di sommarsi.</p>`
    },

    divergence: {
      title: 'Quanto sono diverse due zanzare (Δ)',
      body: `
<p><strong>Δ è un unico numero per dire quanto sono diverse due zanzare.</strong> La differenza di ogni caratteristica viene misurata rispetto a quanto quella caratteristica potrebbe variare al massimo, e poi si sommano tutte.</p>
<p><strong>Δ = 0,00</strong> vuol dire identiche. Più il numero è grande, più sembrano diversi.</p>
<p>Misura <em>soltanto l’aspetto</em>, non quanto sono imparentate due zanzare. Due linee possono arrivare allo stesso Δ per strade completamente diverse, e una linea che per caso è cambiata pochissimo può continuare a sembrare una parente stretta.</p>
<p>Nella Stanza della Ramificazione, guardate come due linee separatesi tantissimo tempo fa possano lo stesso ritrovarsi con un Δ piccolo: il solo aspetto le metterebbe insieme come parenti strette.</p>`
    },

    selS: {
      title: 'Vantaggio di <var>A</var>₁ (<var>s</var>)',
      body: `
<p><strong><var>s</var> è quanto l’allele <var>A</var>₁ è avvantaggiato</strong> nel passare alla generazione successiva. A <var>s</var> = 0,10, un individuo <var>A</var>₁ ha il 10% di probabilità in più di essere pescato rispetto a uno <var>A</var>₂.</p>
<p><strong>A <var>s</var> = 0 nessuno dei due alleli ha un vantaggio</strong>, e la stanza mostra la fortuna da sola. Partite da lì, così potrete vedere che cosa aggiunge la selezione quando la alzate.</p>
<p><strong>Quello che conta è <var>N</var> × <var>s</var>, non <var>s</var> da solo.</strong> In una popolazione grande anche un vantaggio piccolo vince in modo affidabile. In una piccola, la sfortuna butta via di continuo un allele che era davvero migliore.</p>`
    },

    traitS: {
      title: 'Forza della selezione (<var>s</var>)',
      body: `
<p>Stabilisce <strong>quanto forte spinge l’ambiente</strong>. Questo unico cursore è condiviso da tutte e sei le caratteristiche.</p>
<p>Il cursore stabilisce soltanto <em>quanto forte</em> è la spinta: a decidere <em>da che parte</em> è l’ambiente. Quando compare una versione nuova di una caratteristica, viene confrontata con quella attuale: se sposta la zanzara verso quello che l’ambiente favorisce, viene aiutata; se la allontana, viene frenata.</p>
<p>Le caratteristiche su cui l’ambiente non ha opinioni non vengono spinte da nessuna parte, per quanto in alto mettiate questo cursore. Un animale, per esempio, di ali e occhi non si cura.</p>
<p><strong>Mettetelo a 0</strong> e né il fiore né il nuovo ospite spingono niente: tutte e due le linee sono lasciate alla fortuna — una controprova utile che la differenza che si vede di solito sia davvero selezione.</p>`
    },

    traitTable: {
      title: 'La tabella delle mutazioni',
      body: `
<p><strong>Mut.</strong> conta quante nuove versioni di quella caratteristica sono <em>comparse</em>. <strong>Sost.</strong> conta quante sono davvero <em>rimaste</em>, diventando la forma normale per tutta la linea.</p>
<p>Quasi tutte le versioni nuove spariscono, per cui Sost. è sempre il numero molto più piccolo.</p>
<p>I colori delle righe mostrano che cosa interessa all’ambiente: le caratteristiche <span style="background:rgba(46,90,140,0.15);padding:0 4px;">blu</span> sono spinte da questo ambiente, quelle <span style="background:var(--paper-dim);padding:0 4px;">grigie</span> sono lasciate alla fortuna, e la riga <span style="background:rgba(168,52,42,0.15);padding:0 4px;">Neutre</span> fa il totale dei cambiamenti che non sono stati spinti da nessuna parte.</p>
<p><strong>Che cosa confrontare:</strong> le versioni nuove compaiono più o meno allo stesso ritmo in una linea fiore e in una linea ambiente, perché la mutazione non ha idea di quale ospite si stia nutrendo la zanzara. La differenza sta in <strong>Sost.</strong>: la selezione ne trasforma molte di più in cambiamenti permanenti.</p>`
    },

    wheel: {
      title: 'La ruota del sorteggio',
      body: `
<p>La ruota mostra una pescata sola. Lo spicchio blu è la quota di popolazione che porta <var>A</var>₁, quello rosso la quota che porta <var>A</var>₂, e un giro sceglie <strong>un individuo</strong> per la generazione successiva.</p>
<p>Una generazione intera vuol dire farla girare una volta per ogni individuo. La ruota non cambia mentre questo succede, per cui lo stesso individuo può essere pescato più volte — oppure mai. La deriva genetica è tutta qui: nessuno è migliore, è solo che il campione non è mai esatto.</p>
<p>Alzare <var>s</var> <strong>inclina la ruota</strong> prima di ogni giro, rendendo lo spicchio di <var>A</var>₁ un po’ più grande della sua quota vera. La fascia dorata sul bordo mostra di quanto si è spostato, e il riquadro <strong>Spinta di <var>s</var></strong> lo dà in cifre. La selezione inclina le probabilità; a pescare è sempre la fortuna.</p>
<p>Le prime tre generazioni sono girate una alla volta, per poterlo guardare mentre accade. Dopo, le stesse pescate vengono fatte all’istante.</p>`
    },

    popGrid: {
      title: 'La popolazione',
      body: `
<p><strong>Ogni zanzara è un individuo</strong> della generazione che state guardando. Blu vuol dire che porta l’allele <var>A</var>₁; rosso vuol dire che porta <var>A</var>₂.</p>
<p><strong>I colori sono solo etichette.</strong> Blu e rosso possono indicare i due alleli di una qualunque caratteristica: antenne lunghe e antenne corte, un corpo snello e uno tozzo, una proboscide lunga e una corta. Qualunque sia la caratteristica, la stanza fa la stessa cosa: segue quante zanzare portano ciascuna versione.</p>
<p>Durante le prime tre generazioni le zanzare compaiono una alla volta, mentre la ruota pesca ogni nuovo individuo. Dopo, una generazione intera compare tutta insieme.</p>
<p>Guardate il miscuglio di colori cambiare da una generazione all’altra. Quando tutte le zanzare sono dello stesso colore il giro è finito: non è rimasto più niente da cambiare.</p>`
    },

    freqChart: {
      title: 'Il grafico delle frequenze',
      body: `
<p>Questo segue <strong>quanto è comune l’allele <var>A</var>₁</strong> mentre passano le generazioni. La linea nera continua è quello che è successo davvero; le barre blu e rosse dietro mostrano come era divisa la popolazione a ogni generazione.</p>
<p>La linea è tutta a zig-zag perché ogni generazione è una nuova pescata a caso. Si ferma se arriva a 0 o a 1, perché da lì non può più tornare indietro.</p>
<p><strong>Fate girare le stesse impostazioni più volte.</strong> Non ci sono mai due linee uguali. Le vostre impostazioni decidono che cosa è <em>probabile</em>, mai che cosa succede davvero in un giro particolare — ed è tutto qui il punto.</p>`
    },

    deterministic: {
      title: 'La linea tratteggiata',
      body: `
<p>La <strong>linea tratteggiata</strong> mostra dove porterebbe la selezione la popolazione <em>se non ci fosse per niente di mezzo la fortuna</em>: in una popolazione immaginaria così enorme che il caso si compensa del tutto.</p>
<p>La linea continua è quello che è successo davvero. <strong>La distanza fra le due è la fortuna.</strong></p>
<p>Alzate <var>N</var> e le due linee si avvicinano, perché i campioni più grandi sono più affidabili. Abbassate <var>N</var> e la linea vera se ne va lontanissimo dalla tratteggiata: può perfino finire per perdere del tutto l’allele migliore mentre la tratteggiata sale sicura verso 1.</p>`
    },

    run10: {
      title: 'Avvia 10 simulazioni',
      body: `
<p>Fa girare <strong>dieci popolazioni separate</strong> con esattamente le stesse impostazioni e disegna tutte e dieci le linee su un unico grafico.</p>
<p>Un giro solo non dice quasi niente su qualcosa governato dal caso: è soltanto una delle tante cose che sarebbero potute succedere. Dieci giri cominciano a mostrare tutto il ventaglio.</p>
<p>Il riassunto conta quanti sono finiti con <var>A</var>₁, quanti con <var>A</var>₂ e quanti avevano ancora tutti e due.</p>
<p><strong>Provatelo con un vantaggio vero (<var>s</var> sopra 0) e un <var>N</var> piccolo</strong>, poi contate quante volte l’allele migliore perde lo stesso.</p>`
    },

    fixation: {
      title: 'Vincere e sparire',
      body: `
<p>Un allele ha <strong>preso il sopravvento</strong> quando ce l’hanno tutti (frequenza 1), ed è <strong>sparito</strong> quando non ce l’ha nessuno (frequenza 0). La striscia vi dice quale delle due è successa, e in che generazione.</p>
<p>Sono tutti e due vicoli ciechi. Con un allele solo rimasto non c’è più niente su cui possano lavorare la fortuna o la selezione, per cui la popolazione non può più cambiare da sola. Il giro si ferma lì.</p>
<p>È per questo che la deriva <em>distrugge</em> la varietà: lasciata fare abbastanza a lungo, e senza mutazioni nuove in arrivo, ogni popolazione finisce con tutti uguali.</p>`
    },

    splitGens: {
      title: 'Quando si dividono le linee',
      body: `
<p>Stabilisce <strong>quando ogni linea si divide in due</strong>. Trascinate i segni colorati per spostare i punti di divisione; l’alberello si aggiorna mentre trascinate.</p>
<p>La prima divisione è fissa alla generazione 0. Le altre due devono restare in ordine, e distanti qualche generazione, perché una linea non può dividersi prima di esistere.</p>
<p><strong>Vale la pena provare:</strong> ammucchiate tutte le divisioni ravvicinate. Così si ottengono linee separatesi quasi nello stesso momento, e dopo diventa difficilissimo distinguerle — esattamente la situazione in cui un albero di famiglia ricostruito sbaglia. Poi allargatele e confrontate.</p>`
    },

    legend: {
      title: 'I colori',
      body: `
<p>Ogni linea sopravvissuta ha il suo colore, usato per il suo ramo attraverso la pagina, così si può seguire una linea da sinistra a destra.</p>
<p>Il <strong>nero</strong> segna gli antenati: linee che sono esistite per un po’ e poi si sono divise in due.</p>
<p>Le quattro linee colorate sono quelle ancora in corsa all’ultima generazione.</p>`
    },

    frozenCard: {
      title: 'Le zanzare',
      body: `
<p>Ogni zanzara mostra com’era quella linea in quel momento. La distanza <em>attraverso</em> la pagina è il tempo, per cui più a destra sta una zanzara, più è tardi.</p>
<p>Quando una linea si divide, la sua zanzara viene <strong>congelata</strong> nel punto in cui il ramo si biforca. È un’istantanea permanente dell’antenato nell’attimo in cui si è diviso. Le due linee nuove partono come copie esatte di quello e da lì si allontanano.</p>
<p>Nella biologia vera quegli antenati sono morti da un pezzo, per cui non si riesce quasi mai a vederli: si hanno soltanto le specie vive all’estremità destra, e da quelle bisogna ragionare all’indietro.</p>`
    },

    consensusFish: {
      title: 'La zanzara in fondo a ogni linea',
      body: `
<p>Ogni linea dell’albero finisce con la <strong>zanzara tipica</strong> di quella linea in quel momento, non un individuo particolare. Per ogni caratteristica disegna la forma che porta la maggioranza della popolazione.</p>
<p>Una versione nuova compare quindi nel disegno appena più della metà delle zanzare ce l’ha, il che succede molto prima che ce l’abbiano <em>tutte</em>.</p>
<p>Perciò nel disegno può sembrare che una caratteristica cambi di colpo mentre la popolazione è ancora mescolata, e può tornare indietro se quella versione più avanti sparisce. Le tabelle sotto l’albero dicono che cosa è rimasto davvero per sempre.</p>`
    },

    adaptDivMatrix: {
      title: 'Quanta strada ha fatto ogni linea',
      body: `
<p>Alla fine di un giro, ogni linea viene confrontata con la zanzara da cui era partita. Δ è quanta strada ha fatto: 0,00 vorrebbe dire che ha ancora esattamente l’aspetto del suo antenato.</p>
<p>I due numeri fanno la media di quelle distanze sulle due zanzare — una volta per le loro linee <strong>fiore</strong> e una volta per le loro linee su un <strong>nuovo ospite</strong>.</p>
<p><strong>La media del nuovo ospite sta normalmente ben sopra quella del fiore.</strong> Tutte e due le linee sono sotto selezione; la differenza è che il fiore tiene le sue linee dove sono già, mentre un nuovo ospite le spinge da un’altra parte. Mettete a 0 la forza della selezione e rifate un giro: i due numeri dovrebbero venire vicini, perché allora tutte e due le linee vanno avanti solo per fortuna.</p>
<p><strong>Δ è una distanza, e non dice nulla sulla direzione.</strong> Una zanzara potrebbe allontanarsi dal suo antenato tanto quanto un’altra, che i cambiamenti siano o no quelli premiati dal suo ambiente. <strong>Adattamento al nuovo ospite</strong> conta quello che Δ non può: delle caratteristiche che questo ambiente valuta davvero, quante sono cambiate nella direzione che l’ambiente preferisce.</p>`
    },

    mutRate: {
      title: 'Quanto spesso avvengono le mutazioni',
      body: `
<p>Una mutazione è un <strong>errore di copiatura</strong>: una caratteristica passa dalla forma che aveva a una nuova.</p>
<p>Nella realtà è rarissimo. All’incirca un errore ogni miliardo di lettere, o meno, ogni volta che una cellula copia il suo DNA: una cellula di zanzara tigre ne fa circa tre sui suoi 2,6 miliardi. Quindi quasi ogni lettera viene copiata alla perfezione, quasi ogni volta.</p>
<p><strong>Questa stanza non parla di quanto spesso avvengano le mutazioni.</strong> Dà semplicemente per scontato che ne sia avvenuta una in ciascuna delle quattro caratteristiche, e pone una domanda diversa: dato che una mutazione <em>c’è stata</em>, quale cambiamento si ottiene — ed essere utile fa qualche differenza su questo?</p>`
    },

    mutWheel: {
      title: 'La ruota delle mutazioni di una caratteristica',
      body: `
<p>Ogni ruota appartiene a una caratteristica. Ogni spicchio è un cambiamento che le potrebbe capitare, e la <strong>dimensione dello spicchio è quanto è probabile quel cambiamento</strong>.</p>
<p>Gli spicchi sono disuguali apposta, perché nella realtà certi cambiamenti sono molto più facili da fare di altri: un piccolo cambiamento di dimensione, per esempio, è un errore più facile di uno enorme.</p>
<p>Quindi <strong>«Mutazione casuale» non vuol dire che ogni risultato è ugualmente probabile.</strong> Vuol dire qualcosa di più preciso, e di più importante: le probabilità non hanno niente a che vedere con il fatto che il cambiamento <em>aiuti</em> la zanzara. Accendete la selezione e controllate gli spicchi: non si muovono mai.</p>`
    },

    mutDrift: {
      title: 'Che fine fanno i quattro nuovi alleli',
      body: `
<p>Creare una mutazione è solo il primo passo. Le quattro caratteristiche cambiano in modo indipendente, per cui un giro crea <strong>quattro alleli nuovi</strong>, e il pannello li segue tutti e quattro insieme, con una linea colorata ciascuno.</p>
<p>Ognuno parte come <strong>una copia sola</strong> in una popolazione di <var>N</var>, quindi comincia davvero rarissimo.</p>
<p>Ogni giro dura almeno <var>G</var> = 2,5 × <var>N</var> generazioni, e se una linea non si è ancora sistemata il giro prosegue semplicemente finché non lo fa. Tutte e quattro condividono un unico asse del tempo, per cui una linea che si sistema presto resta piatta mentre le altre vanno avanti.</p>
<p>Con la selezione <em>spenta</em> ogni linea si muove per sola fortuna — e un allele nuovo di zecca sparisce quasi sempre. Con la selezione <em>accesa</em>, quelli favoriti vengono spinti su e gli altri giù.</p>
<p>L’ultimo pannello costruisce la zanzara tipica della popolazione una volta che tutto si è sistemato, mettendole addosso ogni versione nuova soltanto dove ha davvero preso il sopravvento.</p>`
    },

    mutBatch: {
      title: 'Le stesse quattro mutazioni, cento volte',
      body: `
<p>Un giro solo è un solo lancio di dadi. Un allele nuovo di zecca sparisce quasi sempre, per cui da un giro solo non si capisce se un allele che ha preso il sopravvento era favorito o soltanto fortunato.</p>
<p><strong>Avvia 100 simulazioni</strong> tiene le quattro mutazioni che le ruote vi hanno appena dato e gioca che cosa succede loro <strong>100 volte</strong>, ogni volta partendo da una copia sola.</p>
<p>Ogni barra mostra <strong>quante volte quell’allele ha preso il sopravvento</strong>, sui 100 giri. La <strong>linea tratteggiata</strong> è quello che darebbe la sola fortuna: una copia nuova prende il sopravvento circa 1 volta su <var>N</var>.</p>
<p>Con la selezione <em>spenta</em>, ogni barra dovrebbe stare vicino alla linea tratteggiata, qualunque spicchio abbia dato la sua ruota. Con la selezione <em>accesa</em>, quelle favorite (<strong>★</strong>) dovrebbero stare ben sopra.</p>
<p>Cento giri sono ancora fortuna, solo di meno: una barra può benissimo segnare 0,00 o 0,05 quando la linea dice 0,02. Cambiate <var>N</var>, <var>s</var> o lo scenario e i cento giri vengono rigiocati; <strong>Rifai il giro</strong> torna a un giro solo.</p>`
    },

    mutSelection: {
      title: 'La selezione cambia il destino, non l’origine',
      body: `
<p>Questa zanzara si nutre del sangue degli animali, che favoriscono un corpo snello, il colore scuro, una proboscide lunga e ali piccole. Sono segnati con <strong>★</strong>. Un cursore stabilisce quanto è forte la spinta, e vale per tutte e quattro le caratteristiche.</p>
<p>Alzarlo fa <strong>due</strong> cose — e ce n’è una che <strong>non</strong> fa. Piega le linee nel pannello degli <em>alleli derivati</em>, spingendo su quelli favoriti e giù gli altri, e cambia la zanzara con cui si finisce.</p>
<p>Quello che non può <strong>mai</strong> fare è ridimensionare uno spicchio su una ruota. Gli spicchi ★ restano esattamente grandi com’erano, per quanto forte spingiate.</p>
<p>È tutto qui il punto. La mutazione propone cambiamenti, alla cieca, con probabilità fisse. La selezione decide che cosa succede loro dopo. Modella il <em>destino</em> di una mutazione, mai la sua <em>origine</em>.</p>
<p>Quindi una zanzara che si nutre di sangue non si fa crescere una proboscide lunga perché le serve. Una proboscide più lunga deve prima comparire per caso, e solo allora l'ospite animale può favorirla.</p>`
    }

  };

  // Both tables share one namespace: markup keys are room-prefixed
  // ('copying.p'), runtime keys use each room's own short prefix ('cp.status'),
  // so they cannot collide.
  window.I18N.register('it', MARKUP);
  window.I18N.register('it', RUNTIME);
  window.HELP_IT = Object.assign(window.HELP_IT || {}, HELP_IT);
})();
