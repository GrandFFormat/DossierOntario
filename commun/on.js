// DossierOntario — le code du site.
//
// Anglais par défaut, français complet : chaque libellé existe dans les deux langues.
// Le thème sombre est un CHOIX du visiteur (jamais le réglage du système), comme dans
// toute la famille Dossier. Les clés de rangement suivent la convention de la famille,
// avec les mêmes valeurs (« dark »/« light », « en »/« fr »).
//
// Aucune donnée n'est écrite ici : tout vient des fichiers de data/site/, eux-mêmes
// produits par les scrapers. Un champ absent s'affiche comme absent, jamais deviné.

(function () {
  'use strict';

  const CLE_THEME = 'dossier:theme';
  const CLE_LANGUE = 'dossier:langue';

  const ranger = (cle, valeur) => { try { localStorage.setItem(cle, valeur); } catch (e) {} };
  const lire = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };

  // ---------------------------------------------------------------- archives
  // ?archives=44 sur /bills ou /votes : la copie figée d'une législature terminée
  // (data/archives/<n>/, écrite par scripts/build-site-data.js), avec un bandeau.
  const ordinalEn = (n) => n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');
  const ARCHIVE = (() => {
    const n = Number(new URLSearchParams(location.search).get('archives'));
    return Number.isInteger(n) && n > 0 ? n : null;
  })();
  const ARCHIVABLES = { bills: 'bills', votes: 'votes', 'votes-projets': 'votes-projets', 'resumes-en': 'resumes-en', 'resumes-fr': 'resumes-fr' };
  const cheminDonnee = (nom) => (ARCHIVE && ARCHIVABLES[nom] ? `/data/archives/${ARCHIVE}/${nom}.json` : `/data/site/${nom}.json`);
  const lienProjet = (p) =>
    ARCHIVE ? p.url : `/bill/${encodeURIComponent(String(p.numero).toLowerCase())}`;

  // ---------------------------------------------------------------- les mots
  const MOTS = {
    en: {
      'nav.accueil': 'Home', 'nav.projets': 'Bills', 'nav.votes': 'Votes',
      'projets.tousVotes': 'All recorded votes, motions included →',
      'nav.deputes': 'MPPs & cabinet', 'nav.sources': 'Sources',
      'nav.lois': 'Law +', 'lois.titre': "Ontario's new laws", 'lois.sous': '<b>Every Ontario law given Royal Assent since January 2026, in a few sentences.</b> A law that has received Royal Assent is not always in force: each box says what already applies and what is still to come.',
      'nav.lexique': 'Lexicon', 'nav.rtv': 'Represent your city', 'nav.villes': 'Cities', 'nav.comites': 'Committees', 'nav.archives': 'Archives',
      'archives.titre': 'Archives',
      'archives.intro': 'When a Parliament ends, its bills and recorded votes stay here, frozen as they were on its last day.',
      'archives.attente': (n) => `The ${ordinalEn(n)} Parliament will be archived here when the ${ordinalEn(n + 1)} opens.`,
      'archives.carte': (n) => `${ordinalEn(n)} Parliament`,
      'archives.projets': (n) => `Bills of the ${ordinalEn(n)} Parliament →`,
      'archives.votes': (n) => `Votes of the ${ordinalEn(n)} Parliament →`,
      'archives.bandeau': (n) => `<b>Archives of the ${ordinalEn(n)} Parliament.</b> These bills belong to a Parliament that has ended.`,
      'archives.bandeauVotes': (n) => `<b>Archives of the ${ordinalEn(n)} Parliament.</b> These votes belong to a Parliament that has ended.`,
      'archives.retourProjets': '← Current bills', 'archives.retourVotes': '← Current votes',
      'comites.titre': 'Standing committees',
      'comites.intro': 'A bill sent to committee is gone over line by line, witnesses are heard, and it can be amended. Committees also sit while the House is adjourned — which is why a bill can move in August with the Legislature away.',
      'comites.votes': 'Committees hold recorded votes too — about three times as many as the House, on amendments. The Assembly publishes them only inside the transcripts, in running prose, and only when a member asks for one: roughly one committee decision in seven. They are not listed on this site yet.',
      'comites.projets': (n) => `${n} bill${n > 1 ? 's' : ''}`,
      'comites.jours': (n) => `${n} committee sitting${n > 1 ? 's' : ''}`,
      'comites.transcriptions': (n) => `${n} transcript${n > 1 ? 's' : ''}`,
      'comites.transcription': 'Transcript →',
      'comites.sansTranscription': 'no committee transcript (decided in the House)',
      'comites.activite': 'Latest work on bills',
      'comites.aucune': 'No bill has been referred to this committee this session.',
      'comites.page': 'The committee on ola.org →',
      'comites.ouvrir': 'The bills it studied, its sittings, who sits on it',
      'comites.seances': 'Its sittings — one transcript each (in English only, as published)',
      'comites.autresSeances': 'Other sittings — on business other than a bill',
      'comites.etudies': 'Bills it studied', 'comites.composition': 'Who sits on it',
      'comites.legislatifs': 'Committees that studied bills',
      'comites.surveillance': 'Oversight committees',
      'lexique.titre': 'Plain-language lexicon',
      'lexique.intro': 'Parliamentary words, explained in ordinary ones. These explanations are ours, not the Assembly’s: we write them to be understood, not to be precise in the legal sense. For the formal definitions, the Assembly publishes its own glossary.',
      'lexique.officiel': 'The Assembly’s glossary of procedural terms →',
      'entete.erable': 'Go to the federal site — DossierCanada',
      'entete.langue': 'Français', 'entete.theme': 'Theme', 'entete.plus': 'A+', 'entete.moins': 'A−',
      'pied.nonOfficiel': 'Unofficial site — not affiliated with the Legislative Assembly of Ontario',
      'pied.sources': 'Public data from the Legislative Assembly of Ontario (ola.org) and the Ontario Data Catalogue',
      'pied.gratuit': 'Free, no advertising.', 'haut.titre': 'Go to the top of the page',
      'pied.maj': 'Data read on',
      'chiffre.projets': 'public bills', 'chiffre.sanctionnes': 'became law',
      'chiffre.votes': 'recorded votes', 'chiffre.deputes': 'seats',
      'relache.titre': 'The House is not sitting',
      'relache.texte': (fin, retour) =>
        `The last sitting day was ${fin}. Nothing moves until the House returns on ${retour} — the numbers below are not stale, the Legislature is simply away.`,
      'relache.texteSansRetour': (fin) =>
        `The last sitting day was ${fin}, and no next sitting has been announced yet. The numbers below are not stale, the Legislature is simply away.`,
      'mission.surTitre': 'Our mission',
      'mission.enonce': 'The Assembly’s own site is the most reliable source there is. This one just makes it <span class="surlignage">easier to follow.</span>',
      'mission.euxTitre': 'What ola.org does',
      'mission.eux': '<li>Organises everything by official document — bills, minutes, Hansard</li><li>The legal, complete and authoritative source</li><li>Neutral: it never summarises and never compares</li>',
      'mission.nousTitre': 'What this site tries to do',
      'mission.nous': '<li>Organises everything by bill: one card, its whole path</li><li>Translates the jargon into ordinary words (see the Lexicon)</li><li>Says what is missing and why, and links back to the source on every item</li>',
      'temoins.texte': 'This site uses Google Analytics cookies to count visits. Nothing is set unless you accept.',
      'temoins.oui': 'Accept', 'temoins.non': 'Refuse',
      'ticker.legislature': (l, s) => `${l}th Parliament — ${s === 1 ? '1st' : s === 2 ? '2nd' : s === 3 ? '3rd' : s + 'th'} session`,
      'ticker.votes': (n) => `${n} recorded votes`, 'ticker.projets': (n) => `${n} bills tracked`,
      'ticker.lois': (n) => `${n} became law`, 'ticker.sieges': (n) => `${n} seats`,
      'ticker.defis': 'Bills challenged by citizens', 'ticker.devise': 'Independent citizen site · real public data',
      'une.quiSiege': 'Who sits at Queen’s Park', 'une.majorite': (n) => `${n} seats for a majority`, 'une.membres': 'members of provincial parliament',
      'une.publics': 'public bills', 'une.publicsSous': 'Government and members’ bills that change the law for everyone',
      'une.prives': 'private bills', 'une.privesSous': 'Narrow bills for one person, company or municipality',
      'une.votes': 'recorded votes', 'une.votesSous': 'Divisions where each MPP’s name is recorded',
      'une.pub': 'ads or fees', 'une.pubSous': 'Unofficial, free and bilingual',
      'une.etapesTitre': (n) => `Where the ${n} public bills stand`,
      'une.etapeSous.1': 'Introduced, no debate', 'une.etapeSous.2': 'Debate on the principle', 'une.etapeSous.3': 'Clause-by-clause study',
      'une.etapeSous.4': 'Final vote', 'une.etapeSous.5': 'Now law',
      'une.derniersVotes': 'Latest recorded votes', 'une.pour': 'Yea', 'une.contre': 'Nay',
      'une.pourContre': (p, c) => `${p} yea · ${c} nay`, 'une.tousVotes': 'All recorded votes',
      'une.lexique': 'From the lexicon', 'une.tousTermes': 'All terms',
      'accueil.tousProjets': 'All bills', 'accueil.votes': 'Recorded votes',
      'mission.enonceSimple': 'The Assembly’s site is the most reliable source there is. This one just makes it easier to follow.',
      'comp.eux.1': 'Organised by official document', 'comp.nous.1': 'Grouped by bill',
      'comp.eux.2': 'Votes in the Journals, day by day', 'comp.nous.2': 'Every vote, MPP by MPP',
      'comp.eux.3': 'Legal text of each bill', 'comp.nous.3': 'Plain-language summary, linked to the text',
      'comp.eux.4': 'The authoritative record', 'comp.nous.4': 'A link back to it on every item',
      'rouge.titre': 'Free.<br>No advertising.', 'rouge.sur': 'Same idea, other legislatures',
      'pied.naviguer': 'Navigate', 'pied.donnees': 'Data', 'pied.ailleurs': 'Elsewhere',
      'comites.cherche': 'Search a bill by number or title', 'comites.trouves': (n) => `${n} committee stud${n > 1 ? 'ies' : 'y'} of this bill`,
      'comites.aucunTrouve': 'No committee has studied a bill matching this search.',
      'projet.retour': '← All bills', 'projet.lienPage': 'This bill’s own page',
      // « En bref » (19 déc. 2026) : la phrase claire et l’étiquette du titre officiel qui la suit.
      'projet.enBref': 'In short', 'projet.titreOfficiel': 'Official title:',
      'projet.titreOfficielEn': 'Official title:',
      'e404.sur': 'Error 404 · Motion defeated', 'e404.titre': 'This page was prorogued.',
      'e404.texte': 'It was tabled, sent to committee, and never heard from again. No recorded vote, no Hansard, not even a petition on paper.',
      'e404.pour': 'Yeas', 'e404.contre': 'Nays', 'e404.speaker': 'The Speaker rules the address out of order.',
      'e404.accueil': 'Back to the House', 'e404.projets': 'Bills that do exist',
      'avis.reprise': 'This site might be shut down due to low traffic and a desire to focus on Quebec. Want to take it over? You would still be part of the web of Canadian provinces, attached via <a href="https://dossiercanada.ca/">dossiercanada.ca</a>. Money-wise, it would probably cost you about $30 a month for a Claude subscription, and that’s pretty much it. If you want it, shoot me an email: <a href="mailto:info@dossierquebec.ca">info@dossierquebec.ca</a>',
      'nav.ottawaSous': 'city council',
      'ottawa.retour': '← DossierOntario', 'ottawa.sur': 'City of Ottawa · city council and standing committees',
      'ottawa.titre': 'What Ottawa city council decided',
      'ottawa.intro': '<b>Unofficial, and new.</b> The last two months of decisions of Ottawa City Council and its standing committees, read from the minutes the City publishes, one card per decision, with a plain-language summary written by AI. Every card links to the official minutes.',
      'ottawa.chSeances': 'meetings', 'ottawa.chDecisions': 'decisions', 'ottawa.chVotes': 'recorded votes',
      'ottawa.fenetre': (du, au) => `Decisions from ${du} to ${au}, City Council and standing committees. The Committee of Adjustment and the boards (police, library, health) are not included.`,
      'ottawa.conditions': 'The City’s terms of use ask for permission before republishing its content. This page is a prototype, built to show the City the result before asking. The City has not been contacted yet. Terms:',
      'ottawa.compte': (n) => `${n} decision${n > 1 ? 's' : ''}`, 'ottawa.seanceNo': (n) => `meeting ${n}`,
      'ottawa.ouvrir': '+ What was decided', 'ottawa.resume': 'In plain words', 'ottawa.officiel': 'What the minutes say',
      // « En bref » : la dernière séance de chaque conseil, comme commun/seances-en-bref.js de DQ.
      'ottawa.ebTitre': 'In brief: the latest meeting of Council and of each committee · AI-generated summary',
      'ottawa.ebNote': '<strong>From the City\'s minutes.</strong> Each card\'s sentence is an AI-written summary of them. The highlighted items are chosen without AI. The minutes prevail: the link is at the bottom of each card.',
      'ottawa.ebSorte': 'Minutes · decided', 'ottawa.ebSeanceDu': 'Meeting of', 'ottawa.ebTout': 'All its decisions →', 'ottawa.ebOfficiel': 'Official version: minutes ↗',
      'ottawa.ebVotes': (n) => `Recorded vote${n > 1 ? 's' : ''} (${n})`, 'ottawa.ebAucunVote': 'No recorded vote at this meeting.', 'ottawa.ebPlus': (n) => `and ${n} more →`,
      'ottawa.ebDivise': 'split vote', 'ottawa.ebPourContre': (p, c) => `<b class="p">${p}</b> for · <b class="c">${c}</b> against`,
      // Pied de page des pages de ville, comme DQ.
      'ottawa.piedTexte': 'Independent citizen site. No connection with the City of Ottawa, no official status. If anything differs, the City\'s original document prevails. <a href="/ottawa/sources">Sources</a>.',
      'ottawa.piedLiens': '<a href="/">DossierOntario: the Legislative Assembly in plain language</a> · <a href="/rules">The rules of the site</a> · <a href="/ottawa/sources">Sources</a> · <a href="https://ottawa.ca/en" target="_blank" rel="noopener">City of Ottawa site ↗</a> · A project by <a href="https://www.dafrsolution.com/en" target="_blank" rel="noopener">DAFR Solution</a>',
      // Tableaux des contrats, comme la page Contrats de Montréal sur DQ.
      'ottawa.fournisseur': 'Supplier', 'ottawa.nbContrats': 'Contracts', 'ottawa.montant': 'Amount', 'ottawa.part': 'Share', 'ottawa.objet': 'Subject', 'ottawa.voirPlus': 'Show more',
      'ottawa.topAide': 'Total of the 2025 contracts of $25,000 and more. Click a name to see its contracts.',
      'ottawa.suite': 'Also recorded', 'ottawa.resultat': 'Result', 'ottawa.dossier': 'File',
      'ottawa.voteNominal': 'Recorded vote', 'ottawa.dissidence': (n) => `${n} dissent${n > 1 ? 's' : ''}`,
      'ottawa.dissidents': 'Dissent:', 'ottawa.propose': 'Moved by', 'ottawa.appuye': 'seconded by',
      'ottawa.pour': (n) => `For (${n})`, 'ottawa.contre': (n) => `Against (${n})`,
      'ottawa.pieces': (n) => `${n} document${n > 1 ? 's' : ''}`, 'ottawa.autresPieces': (n) => `and ${n} more in the minutes`,
      'ottawa.pv': 'Read the minutes on the City’s site', 'ottawa.source': 'Source: the City of Ottawa’s meeting portal (eScribe)',
      // --- Volet Ottawa : les onglets
      'ottawa.ongletAccueil': 'Overview', 'ottawa.ongletDecisions': 'Decisions', 'ottawa.ongletConseil': 'Council', 'ottawa.ongletContrats': 'Contracts', 'ottawa.ongletBudget': 'Budget & taxes', 'ottawa.ongletPres': 'Near me', 'ottawa.ongletLexique': 'Lexicon', 'ottawa.ongletSources': 'Sources',
      'ottawa.sur2': 'City of Ottawa · city council and standing committees', 'ottawa.surAccueil': 'City of Ottawa · an unofficial citizen file', 'ottawa.titreAccueil': 'Ottawa, decision by decision',
      'ottawa.introAccueil': '<b>Unofficial, and new.</b> Everything here comes from what the City of Ottawa publishes: its minutes, its open data. Nothing is invented. Every item links back to its source.',
      'ottawa.surConseil': 'City of Ottawa · 2022-2026 Term of Council', 'ottawa.titreConseil': 'Who sits on Ottawa city council',
      'ottawa.surContrats': 'City of Ottawa · contracts awarded under delegated authority', 'ottawa.titreContrats': 'Who the City pays, and for what',
      'ottawa.surBudget': 'City of Ottawa · taxes by ward and 2026 draft budget', 'ottawa.titreBudget': 'Where the money comes from, and where it goes',
      'ottawa.surPres': 'City of Ottawa · your ward, your councillor, what is coming', 'ottawa.titrePres': 'Near me',
      'ottawa.surLexique': 'City of Ottawa · the words of the council, explained', 'ottawa.titreLexique': 'Municipal lexicon',
      'ottawa.introLexique': 'Council words, explained in ordinary ones. These explanations are ours, not the City’s. For the exact rule, the official text always wins.',
      'ottawa.surSources': 'City of Ottawa · where it all comes from', 'ottawa.titreSources': 'Sources and limits',
      'ottawa.chElus': 'elected members', 'ottawa.chQuartiers': 'wards', 'ottawa.chSeancesPresence': 'council meetings counted for attendance',
      'ottawa.dernieresSeances': 'The latest meetings, in one sentence', 'ottawa.dernieresDecisions': 'The latest decisions', 'ottawa.explorer': 'Explore the file',
      'ottawa.voirDecisions': (n) => `${n} decision${n > 1 ? 's' : ''} →`,
      'ottawa.descDecisions': 'Every decision of council and its committees in the last two months, in plain words, with the official text.',
      'ottawa.descConseil': 'The mayor and the 24 councillors, their ward on the map, their attendance, how to reach them.',
      'ottawa.descContrats': 'Every contract of $25,000 or more signed by staff in 2025, who got it and why it was not competed when it was not.',
      'ottawa.descBudget': 'Taxes by ward since 2022, the 2026 draft budget, reserves, fees and how Ottawa compares to Ontario.',
      'ottawa.descPres': 'Your street or postal code: your ward, your councillor, the parks, the construction and the permits around you.',
      'ottawa.descLexique': 'By-law, recorded vote, bulk consent, delegation of authority: the words of city hall, explained.',
      'ottawa.quartierNo': (n) => `Ward ${n}`, 'ottawa.villeEntiere': 'City-wide', 'ottawa.touteLaVille': 'Elected by the whole city', 'ottawa.quartier': 'Ward',
      'ottawa.maire': 'Mayor', 'ottawa.conseiller': 'Councillor', 'ottawa.presence': 'Attendance', 'ottawa.courriel': 'Email', 'ottawa.telephone': 'Phone', 'ottawa.site': 'Site', 'ottawa.ficheVille': 'Profile on ottawa.ca',
      'ottawa.mandat': 'The minutes of November 12, 2026 call it the final Council meeting of the 2022-2026 Term. Members below are those of that term, as published in the City’s open data. Osgoode had two councillors during the term.',
      'ottawa.presenceNote': (du, au, n) => `Attendance counts City Council meetings only, from ${du} to ${au} (${n} meetings), as published by the City. Committee meetings are not counted.`,
      'ottawa.carteTitre': 'The 24 wards', 'ottawa.carteAide': 'Click a ward on the map, or a name below.', 'ottawa.carteAlt': 'Map of Ottawa’s 24 wards', 'ottawa.tousElus': 'Everyone',
      'ottawa.sourceDonnees': 'Source: City of Ottawa open data,',
      'ottawa.chContrats': 'contracts in 2025', 'ottawa.chTotal': 'total awarded', 'ottawa.chNonConc': 'non-competitive', 'ottawa.chNonConcTotal': 'non-competitive, in dollars',
      'ottawa.contratsIntro': 'The City publishes in its open data the contracts of $25,000 or more awarded by staff under the authority Council delegated to them. These are the two 2025 lists (January–June and July–December), supplier by supplier. “Non-competitive” means the contract was awarded without a competitive process, for the reason given.',
      'ottawa.topFournisseurs': 'The 15 biggest suppliers', 'ottawa.tousContrats': 'All contracts', 'ottawa.rechercheContrats': 'Search a supplier, a word, a contract number', 'ottawa.service': 'Department', 'ottawa.tousServices': 'All departments', 'ottawa.nonConcurrentiel': 'Non-competitive',
      'ottawa.compteContrats': (n, m) => `${n} contract${n > 1 ? 's' : ''}, ${m} in total`, 'ottawa.h1': 'Jan–Jun 2025', 'ottawa.h2': 'Jul–Dec 2025',
      'ottawa.chFonctionnement': 'operating budget 2026 (draft)', 'ottawa.chImmobilisations': 'capital budget 2026 (draft)', 'ottawa.chTaxes': 'municipal taxes by ward, 2026', 'ottawa.chHausse': 'tax increase 2026, Ottawa',
      'ottawa.budgetIntro': 'The 2026 draft budget as tabled by staff, from the City’s open data “Budget Explorer”, and the taxes levied in each ward since 2022. A draft is what Council debates. The adopted budget may differ.', 'ottawa.budgetNote': 'The City’s files do not name the unit of the budget amounts. Their total (operating 2026: 5,220,570) matches a budget of about $5.2 billion, so we read the amounts as thousands of dollars. This is our deduction, not an official statement.',
      'ottawa.autres': 'Other', 'ottawa.votreQuartierTaxes': 'Your ward', 'ottawa.quartierAide': 'Pick your ward to see the taxes the City levies there. “Near me” finds your ward from your address.',
      'ottawa.evalCourt': (a) => `Assessed value of all properties, ${a}`, 'ottawa.taxesCourt': (a) => `Municipal taxes levied, ${a}`, 'ottawa.hausseCourt': (a) => `Increase in ${a}`, 'ottawa.depuis2022': 'Change in taxes levied since 2022',
      'ottawa.ouVa': (a) => `Where the money goes in ${a}`, 'ottawa.ouVaAide': (t) => `Operating spending of ${t}, by committee. The biggest seven, then everything else.`,
      'ottawa.dOuVient': (a) => `Where the money comes from in ${a}`, 'ottawa.dOuVientAide': (t) => `Operating revenues of ${t}, by source.`,
      'ottawa.immoAide': (t) => `${t} of capital spending, by purpose. Open the detail for the funding sources and the committees.`, 'ottawa.detail': 'Detail', 'ottawa.plusLoin': 'Further: projects, reserves, fees, other cities',
      'ottawa.taxesTitre': 'Municipal taxes by ward', 'ottawa.taxesAide': 'The assessed value of all properties in the ward, the municipal taxes levied on them and the year’s increase, as published by the City. The last column is the change in taxes levied since 2022, which reflects new buildings as well as rate increases.',
      'ottawa.evaluation': 'Assessed value', 'ottawa.taxesPercues': 'Taxes levied', 'ottawa.hausseTaxe': 'Increase',
      'ottawa.depensesTitre': (a) => `Operating spending ${a}, by committee`, 'ottawa.revenusTitre': (a) => `Operating revenues ${a}, by source`, 'ottawa.immoTitre': (a) => `Capital program ${a}`,
      'ottawa.parCategorie': 'By purpose', 'ottawa.parFinancement': 'By funding source', 'ottawa.parComite': 'By committee',
      'ottawa.projetsTitre': (n) => `The ${n} capital projects`, 'ottawa.rechercheProjets': 'Search a project, a street, a service…', 'ottawa.rien': 'Nothing found.',
      'ottawa.reservesTitre': (a) => `Reserve funds, ${a}`, 'ottawa.reserve': 'Reserve', 'ottawa.ouverture': 'Opening balance', 'ottawa.fermeture': 'Closing balance', 'ottawa.reservesNote': (n) => `The 15 largest of ${n} reserves.`,
      'ottawa.fraisTitre': (n) => `User fees: ${n} rates`, 'ottawa.fraisAide': 'Everything the City charges for, from a dog licence to a building permit, with the 2025 and 2026 rates. Type a word to find a fee.', 'ottawa.rechercheFrais': 'Search a fee (parking, permit, pool, licence…)', 'ottawa.fraisQuoi': 'Fee', 'ottawa.variation': 'Change',
      'ottawa.comparaisonTitre': 'Tax increases since 2015, Ottawa and other Ontario cities', 'ottawa.annee': 'Year',
      'ottawa.presIntro': 'Type your street and number, or your postal code: nothing is sent anywhere, the lookup happens in your browser from the City’s address list. You get your ward, your councillor, the parks, the construction planned and the building permits issued in 2026 around you.',
      'ottawa.rue': 'Street', 'ottawa.ruePlaceholder': 'Bank Street, Montréal Road…', 'ottawa.numero': 'No.', 'ottawa.codePostal': 'Or a postal code', 'ottawa.chercher': 'Find', 'ottawa.ouQuartier': 'Or pick a ward:',
      'ottawa.adressesAbsentes': 'The address list is not loaded yet. Pick your ward in the list or on the map.', 'ottawa.cpInvalide': 'A postal code looks like K1A 0A6.', 'ottawa.cpInconnu': 'This postal code is not in the City of Ottawa’s address list.',
      'ottawa.rueDansPlusieurs': (q) => `This street crosses several wards (${q}). Add a street number to be sure. Showing the ward with most of its addresses.`,
      'ottawa.votreQuartier': 'Your ward', 'ottawa.travaux': 'Construction', 'ottawa.parcs': 'Parks', 'ottawa.permis': 'Permits 2026', 'ottawa.chargement': 'Loading…',
      'ottawa.travauxAide': 'Road, water, sewer, pathway and facility work the City plans or has under way in this ward, by type, from its construction forecast.', 'ottawa.travauxQuand': 'When', 'ottawa.accessible': 'accessible',
      'ottawa.permisResume': (n, v, l) => `${n} building permits issued in 2026 in this ward, ${v} of construction value, ${l} new dwelling units. The 30 most recent:`, 'ottawa.logements': (n) => `${n} unit${n > 1 ? 's' : ''}`, 'ottawa.permisPlus': (n) => `and ${n} more in the City’s open data.`,
      'ottawa.decisionsQuartier': 'Council decisions name the ward in their title: see the Decisions tab',
      'ottawa.presTotaux': (t, p, pe, v) => `City-wide: ${t} construction items, ${p} parks, ${pe} permits in 2026 (${v}).`, 'ottawa.presVie': 'Your address never leaves your browser.',
      'ottawa.lexiqueOfficiel': 'City Council on ottawa.ca',
      'ottawa.sourcesIntro': 'Every number on the Ottawa pages comes from a document the City publishes. Here is the list, what we do with each one and what we do not do.',
      'ottawa.sourcesTitre': 'What we read', 'ottawa.srcPv': 'Minutes of Council and committees (eScribe)', 'ottawa.srcPvQuoi': 'Read in both languages, item by item: titles, text, result, motions, recorded votes, dissents, attachments.',
      'ottawa.src_elus': 'Mayor and councillors: names, wards, contact details.', 'ottawa.src_quartiers': 'The ward boundaries drawn on the maps.', 'ottawa.src_presences': 'Who attended each council meeting.', 'ottawa.src_taxes': 'Assessed value, taxes levied and increase, per ward and year.',
      'ottawa.src_contratsH1': 'Contracts of $25,000 and more, first half of 2025.', 'ottawa.src_contratsH2': 'Contracts of $25,000 and more, second half of 2025.', 'ottawa.src_budget2026': 'Nine tables of the 2026 draft budget: spending, revenues, capital, reserves, fees, projects, comparison.',
      'ottawa.src_travauxLineaires': 'Planned road, water, sewer and pathway work.', 'ottawa.src_travauxPoints': 'Planned facility, park, bridge and culvert work.', 'ottawa.src_parcs': 'Parks and green spaces, with address and type.', 'ottawa.src_permis2026': 'Building permits issued in 2026, month by month.', 'ottawa.src_adresses': 'Every municipal address, used to find your ward in your browser.',
      'ottawa.licenceTexte': 'The open data is used under the',
      'ottawa.conditionsTitre': 'The City’s terms of use', 'ottawa.conditionsTexte': 'The minutes are not open data. The City’s terms of use ask for permission before republishing its content. We built this page first, so the City can see exactly what is republished, how it is attributed and that every item links back. The City has not been contacted yet. If the City asks us to remove something, we will. Terms:',
      'ottawa.limitesTitre': 'What this file does not do',
      'ottawa.limites': ['It covers City Council and its standing committees only. The Committee of Adjustment, the Transit Commission’s sub-bodies, the Police Services Board, the Library Board and Ottawa Public Health are not read.', 'It starts with the last two months of the 2022-2026 term. Older decisions are in the City’s own archive.', 'The plain-language summaries are written by an AI from the official text, one language at a time; they can be wrong. The official text is always on the card.', 'Budget amounts are read as thousands of dollars by deduction, because the City’s files do not state the unit. See the note on the Budget tab.', 'Attendance counts Council meetings only, within the window the City publishes.', 'Nothing on ottawa.ca or open.ottawa.ca is read automatically. We read the meeting portal (eScribe) and the ArcGIS services behind the open data.'],
      'ottawa.commentTitre': 'How it is done',
      'ottawa.comment': ['Scripts read the sources in the open, with a user agent that names this site and a contact address, at least two seconds between requests. Sites that ask for a longer delay, like open.ottawa.ca, are not read at all.', 'The City is not asked for anything it does not already publish. No account, no scraping behind a login, no media sites.', 'The data is refreshed by hand for now. The Ottawa file is a demonstration, not a live feed. The date each page shows is the date the data was read.', 'The code is public: see “Source code” in the footer.'],
      'ottawa.journalTitre': 'What changed on the Ottawa pages',
      'pied.code': 'Source code', 'pied.claude': 'A project by', 'pied.etmoi': 'DAFR Solution',
      'etmoi.titre': 'Why this site exists', 'etmoi.maj': 'Site updates',
      // La page « The rules » (/rules), 5 oct. 2026 : chaque règle a sa preuve dans le dépôt.
      'pied.cafe': 'Buy me a coffee', 'pied.flaticon': 'Icons: Flaticon',
      'pied.regles': 'The rules', 'regles.titre': 'The rules',
      'regles.intro': 'This site publishes only what the Legislative Assembly of Ontario and the Government of Ontario have themselves published, with a link to the original. <b>And it says clearly what is missing.</b>',
      'regles.1.h': 'No invented data',
      'regles.1.p': 'This is rule number one. If a piece of information is missing, the field stays empty or the site says it is unknown. We do not guess and we do not fill in.',
      'regles.2.h': 'Official sources only',
      'regles.2.p': 'Everything on this site is read from two places: the <b>Legislative Assembly of Ontario</b> (ola.org) for bills, their stages and official texts, recorded votes, MPPs, committees and petitions; and the <b>Ontario Data Catalogue</b> (data.ontario.ca) for ministers and their official titles. Nothing is taken from the news media or from any other website.',
      'regles.3.h': 'We respect a website’s refusal',
      'regles.3.p': 'Our reader says honestly who it is and never pretends to be a browser. It follows each site’s robots.txt: that is why we follow links instead of using the Assembly’s own search engine. It waits between two requests: 2 seconds on ola.org, and 10 seconds on data.ontario.ca, which asks for it. We never get around a protection: a refusal is an answer, not an obstacle.',
      'regles.4.h': 'Free and non-commercial',
      'regles.4.p': 'The Assembly’s terms of use allow extracts to be reproduced for reasonable, fair and non-commercial use. So this site is free, with no advertising and nothing for sale. It reproduces short extracts, names its sources and links back to the official page.',
      'regles.5.h': 'The official text always prevails',
      'regles.5.p': 'Plain-language summaries are written by AI from the official text published on ola.org, and each one is marked as such. The AI is instructed to add nothing that is not in the text and to make no judgement. When a text is too thin to be summarised honestly, we show no summary at all. The official text is always one click away, and it is the one that counts. This site is independent and has no official status.',
      'regles.6.h': 'What we work out, we say',
      'regles.6.p': 'One thing on this site is deduced rather than read: ola.org does not say whether a bill comes from the government, so the “Government” filter is worked out from the sponsor, a minister. Ministers’ official titles come from the Ontario government’s own bilingual list: we do not translate a title ourselves.',
      'regles.7.h': 'Our vote count is checked',
      'regles.7.p': 'At every refresh, the site counts the recorded votes announced in the Assembly’s official minutes, sitting day by sitting day, and compares that number with its own.',
      'regles.8.h': 'We explain what is missing',
      'regles.8.p': 'When the Assembly does not publish something, the page says so: divisions published with their totals only, without the names; absences, which the Assembly does not publish; committee votes, which are not listed here yet; bills with no French text, whose summary is shown in English with a note. Ontario has no electronic petitions, and Hansard is not translated.',
      'regles.suite': 'These rules apply everywhere on the site. See where each piece of data comes from on the <a href="/sources">Sources</a> page, and follow what changes in the <a href="/about">site updates</a>.',
      'bd.intro1': 'Hi! My name is', 'bd.intro3': 'Welcome to dossierontario.ca, your first step into democracy!',
      'bd.mot1': 'If we want people to understand politics, it has to be brought down to their level.',
      'bd.mot2': 'When I first tried to take an interest in it, on top of not knowing the jargon, bills came as two lines… and fifty PDFs. Most people would simply walk away.',
      'bd.mot3': 'So I had an idea: use artificial intelligence first to read through all of it, then to put it in plain words. That’s how DossierCanada was born.',
      'bd.mot4': 'Alongside the AI recap, I’ve given people a lexicon that explains the basics of political jargon. Plain-language law exists — think of this as its equivalent for politics!',
      'bd.linkedin': 'Find me on LinkedIn ↗',
      'mission.titre': 'Read the record, not the press release',
      'mission.texte': "Every bill, every recorded vote and every member, taken from the Assembly's own record and linked back to it. Free, bilingual, and not official.",
      'projets.titre': 'Bills', 'projets.recherche': 'Search by number or title',
      'projets.tous': 'All', 'projets.gouvernement': 'Government', 'projets.depute': "Members'",
      'projets.prive': 'Private', 'projets.sanctionne': 'Became law', 'projets.encours': 'In progress',
      'projets.aucun': 'No bill matches.',
      'projets.recent': 'Recent activity', 'projets.sansDate': 'No known activity date',
      'projets.defis': 'Challenged',
      'recents.titre': 'Recently active bills',
      'recents.indice': '↓ Click anywhere in a card to read what the bill does ↓',
      'recents.tous': 'See more on the bills page →',
      'neuf.titre': 'What’s new', 'neuf.sous': 'The latest real activity at the Legislature',
      'motions.titre': 'Latest motions', 'motions.sous': 'Recorded votes on motions, newest first. The Assembly publishes the number and who moved it; the full text is on ola.org.', 'motions.par': (n) => `moved by ${n}`, 'motions.plus': '5 more', 'motions.pour': (p, c) => `${p} for, ${c} against`, 'motions.lire': 'Read on ola.org ↗',
      'neuf.relache': (fin, retour) => `The House has not sat since ${fin}; it returns on ${retour}. That is normal — committees can still sit in the meantime, and their work is below.`,
      'neuf.relacheSansRetour': (fin) => `The House has not sat since ${fin}, and no return date has been announced. Committees can still sit in the meantime; their work is below.`,
      'neuf.normal': 'The latest days on which a bill moved or a committee sat, from the official record.',
      'neuf.tout': 'See everything in the Archives', 'neuf.autres': (n) => `and ${n} other bill${n > 1 ? 's' : ''} that day`,
      // Encadré copié de DossierBC ; règles lues sur ola.org/en/get-involved/petitions le 16 nov. 2026 (Hugette).
      'petitions.papier': "<b>✍️ In Ontario, a petition is still signed in ink.</b> No online, emailed or photocopied petitions: every signature must be original, written on the petition itself. And a petition only reaches the House if an MPP agrees to present it. Nothing requires them to. The government then has 24 sitting days to answer. Quebec’s <a href=\"https://www.assnat.qc.ca/fr/exprimez-votre-opinion/petition/index.html\" target=\"_blank\" rel=\"noopener\">National Assembly</a> has accepted online petitions since 2009, the <a href=\"https://www.ourcommons.ca/procedure/procedure-and-practice-3/ch_22_4-e.html\" target=\"_blank\" rel=\"noopener\">House of Commons</a> since 2015. <a href=\"https://www.ola.org/en/get-involved/petitions\" target=\"_blank\" rel=\"noopener\">The official rules ↗</a>",
      'petitions.titre': 'Petitions to the Legislature', 'petitions.sous': 'On paper only in Ontario',
      'petitions.comment': 'Ontario has no online petitions. A petition is signed by hand, an MPP presents it in the House, and the government has 24 sitting days to answer.',
      'petitions.chiffres': (s, p, r) => `${s} subjects this session · ${p} presentations · ${r} answered by the government`,
      'petitions.presentee': (m, d) => `presented by ${m}, ${d}`,
      'petitions.repondue': (d) => `answered ${d}`,
      'petitions.attente': 'awaiting the government’s answer',
      'petitions.anglais': 'The Assembly publishes this index in English only.',
      'petitions.bouton': 'How to petition — on ola.org', 'petitions.index': 'The full index on ola.org',
      'defis.titre': 'Bills challenged by citizens',
      'defis.petitions': '<b>** In Ontario, petitions are signed on paper only: the Assembly does not accept electronic petitions. **</b>',
      'defis.sous': 'The moment one person asks for an explanation, the bill appears here — back it in one click.',
      'defis.vide': 'No one has challenged a bill yet. Open a bill in progress and ask for an explanation: it will appear here.',
      'defis.aller': 'Go to the bills', 'defis.plus': 'See more',
      'defis.numero': (n) => `Bill ${n}`,
      'defi.demander': '✋ Ask for an explanation', 'defi.retirer': '✓ Challenged — remove',
      'defi.connexion': '🔒 Sign in to challenge',
      'defi.indice': 'Asks the sponsor to explain this bill in plain words. One request per person.',
      'defi.indiceAnonyme': 'An account (email) is required: one request per person, no anonymous requests.',
      'defi.compte': (n) => `🔥 ${n} request${n > 1 ? 's' : ''}`,
      'defi.limite': 'You have made 10 requests in the last 30 days — the limit. Come back later.',
      'defi.consultation': 'This is a read-only account: it cannot make requests.',
      'defi.erreur': 'Your request could not be recorded. Try again in a moment.',
      'defi.deconnexion': 'Sign out',
      'defi.connexionTitre': 'Sign in to DossierOntario',
      'defi.connexionTexte': 'Enter your email and you will receive a link that signs you in — no password. The same account works on DossierQuébec. We keep your email and the bills you challenged; only the totals are public, never names.',
      'defi.courriel': 'Your email', 'defi.courrielInvalide': 'That email address does not look right.',
      'defi.envoyer': 'Send the link', 'defi.annuler': 'Cancel',
      'defi.lienEnvoye': 'Link sent — check your inbox (and your spam folder).',
      'defi.erreurLien': 'The link could not be sent. Check the address and try again.',
      'partage.titre': 'Share:', 'partage.copier': 'Copy the link', 'partage.sur': (r) => `Share on ${r}`,
      'partage.texte': (num, titre) => `Bill ${num} — ${titre}`, 'partage.numero': (num) => `Bill ${num}`,
      'projets.compte': (n) => `${n} bill${n > 1 ? 's' : ''}`,
      'etape.1': '1st reading', 'etape.2': '2nd reading', 'etape.3': 'Committee',
      'etape.4': '3rd reading', 'etape.5': 'Royal assent',
      'groupe.5': 'Became law', 'groupe.4': 'At third reading', 'groupe.3': 'In committee',
      'groupe.2': 'At second reading', 'groupe.1': 'Tabled, nothing since',
      'projet.parraine': 'Sponsored by',
      'projet.ouvrir': 'What this bill does',
      'projet.resume': 'In plain words',
      'projet.resumeAnglais': 'Summary in English: the Assembly did not publish this bill in French.',
      'projet.resumeTronque': 'This bill is very long: the summary covers only its first part. The full text is on ola.org.',
      'projet.resumeIA': 'Written by AI from the official text published on ola.org. Not an official document, and not the law as amended since.',
      'projet.sansResume': 'No plain-language summary for this bill yet: it is written the morning after a bill is tabled. The official text is on ola.org.',
      'projet.source': 'Read the bill on ola.org', 'projet.votes': 'recorded votes',
      'projet.compteVotes': (n) => `${n} recorded vote${n > 1 ? 's' : ''}`,
      'projet.boiteVotes': 'Who voted for and against',
      'projet.boiteLois': (n) => `Laws and regulations affected (${n})`,
      'projet.loisNote': 'The list from first reading, as published by the Assembly.',      'projet.avertissement': 'Open a bill to read a plain-language summary, written by AI from the official text and marked as such. The official text itself is on ola.org, one click away.',
      'projet.derniere': 'Last activity',
      'votes.titre': 'Recorded votes', 'votes.pour': 'Ayes', 'votes.contre': 'Nays',
      'votes.resultat': 'Outcome', 'votes.date': 'Date', 'votes.sujet': 'Question',
      'votes.detail': 'Who voted how', 'votes.fermer': 'Close',
      'votes.ancien': 'no longer an MPP',
      'votes.sansNoms': 'For this division the Assembly published the totals only, not the names. The minutes are the source.',
      'votes.pv': 'Minutes of the day →',
      'votes.compte': (n) => `${n} division${n > 1 ? 's' : ''}`,
      'votes.nominatif': 'Recorded division',
      'votes.page': 'Full vote on ola.org →',
      'votes.absences': 'Ontario records only the members who voted: there is no abstention and no absence list. The party breakdown is counted from the names, not published as such.',
      'votes.ajournement-chambre': 'Motion to adjourn the House',
      'votes.ajournement-debat': 'Motion to adjourn the debate',
      'votes.proposePar': 'moved by',
      'deputes.titre': 'MPPs and cabinet', 'deputes.autres': 'The rest of the Legislature', 'deputes.aucun': 'No MPP matches.',
      'deputes.secretaire': 'The Secretary of the Cabinet, who heads the public service, is not an MPP and is not listed here.', 'deputes.recherche': 'Search by name or riding', 'deputes.aide': '<b>90+</b>', 'deputes.triAsc': 'Recorded votes, lowest first', 'deputes.triDesc': 'Recorded votes, highest first',
      'deputes.circo': 'Riding', 'deputes.votes': 'Recorded votes', 'deputes.parraines': 'Bills sponsored',
      'deputes.compteMinistres': (n) => `${n} ministers — official titles from ONTERM`,
      'deputes.compteDeputes': (n) => `${n} MPPs`, 'deputes.parPartis': 'By party',
      'deputes.votesNote': '“Recorded votes”: the divisions in which the member’s name appears, out of those held since their first one. Ontario records only who voted — a missed vote can be an absence or a choice, and the Speaker does not vote — so this is not an official attendance rate. “Bills sponsored” counts co-sponsorships.', 'deputes.parti': 'Party', 'deputes.courriel': 'Email',
      'presence.titre': 'Reading the voting record', 'presence.pour100': (p) => `: of every 100 recorded votes held since their first vote this Parliament, the member's name appears in ${p} — for or against, either way.`,
      'presence.mediane': 'median', 'presence.vert': 'Green', 'presence.jaune': 'Yellow', 'presence.sans': 'No colour',
      'presence.vertTxt': (m) => `${m} % and up — the Legislature's median`, 'presence.jauneTxt': (j, m) => `${j} % to ${m - 1} % — ${j} % is the median of members under ${m} %`,
      'presence.sansTxt': (j) => `under ${j} %`, 'presence.etendue': (n, a, b, m) => `Across the ${n} members counted: ${a} % to ${b} %; half are at ${m} % or more. Recalculated every morning from the Legislature's division records.`,
      'cabinet.titre': 'Cabinet',
      'accueil.chapo': "Ontario's 124 MPPs pass the laws that shape schools, housing, health care and mining. DossierOntario follows every bill, every recorded vote and every member — from the official record, with a link back to it on each item.",
      'commandite.sur': 'Sponsorship', 'commandite.h': 'Sponsor your city', 'commandite.cta': 'Sponsor →',
      'commandite.p': "Open the follow-up of your city's council: agendas, votes and resolutions in plain language. A local sponsorship funds a city's coverage.",
      'etat.maj': (d) => `Updated ${d} from the official record at ola.org`, 'etat.drapeau': 'The flag of Ontario ↗', 'recents.fiche': 'Open the bill →', 'recents.clair': 'Plain language',
      'accueil.titre1': 'WHAT THE', 'accueil.titre2': 'LEGISLATURE', 'accueil.titre3': 'IS DOING',
      'intro.projets': '<b>44th Parliament, 1st session.</b> A bill goes through first reading, second reading, committee, third reading and royal assent. Most bills introduced by members never leave first reading — that is not a failure of this site, it is what the record shows.',
      'intro.votes': 'A recorded division happens when five or more MPPs stand to ask for one. Only then are individual names recorded. MPPs who were absent are not listed — the Assembly does not publish absences, so neither do we.',
      'projets.plus': (n, r) => (r > n ? `▾ Show ${n} more (${r} left)` : `▾ Show ${n} more`),
      'projets.omnibus': 'Omnibus', 'projet.omnibus': (n) => `Omnibus · ${n} schedules`, 'projet.annexe': (n) => `Schedule ${n}`,
      'projet.omnibusAide': 'An omnibus bill bundles changes to several different laws, one per schedule.',
      'projet.omnibusAvis': (n) => `<b>Omnibus bill.</b> It touches ${n} laws, one per schedule — some amended, sometimes a new one: the title only names part of it. Summarised from the official explanatory note, schedule by schedule.`,
      'intro.projetsCourt': '<b>44th Parliament, 1st session.</b> Summaries are written by AI from the official text, which is one click away on ola.org.',
      'intro.deduction': 'ola.org does not say whether a bill comes from the government: we work it out from the sponsor — a minister, with a portfolio in brackets. Everything else on this page is taken from the record word for word.',
      'intro.cabinet': "Official titles come from the Ontario government's own bilingual reference list (ONTERM), published in the Ontario Data Catalogue. We do not translate a title ourselves.",
      'sources.intro': '<b>This site is not official.</b> It has no link with the Legislative Assembly of Ontario or the Government of Ontario. It is free, with no advertising. It reproduces short extracts and links back to the source, as the Assembly’s terms of use allow for reasonable, fair and non-commercial use.',
      'sources.doù': 'Where the data comes from',
      'sources.quoi': 'Data', 'sources.source': 'Source',
      'sources.pasTitre': 'What this site does not do',
      'sources.pas': 'It never invents a missing value: an unknown field is shown as unknown. It never gets around a site’s protections — our reader identifies itself honestly and follows ola.org’s robots.txt, which is why we follow links instead of using the Assembly’s own search engine. Ontario has no electronic petitions, and Hansard is not translated, so neither appears here.',
      'sources.l1': 'Bills, stages, official texts (the source of the plain-language summaries)',
      'sources.l2': 'Recorded votes',
      'sources.l3': 'MPPs, party standings, contact details', 'sources.l4': 'Ministers, official French titles',
    },
    fr: {
      'nav.accueil': 'Accueil', 'nav.projets': 'Projets de loi', 'nav.votes': 'Votes',
      'projets.tousVotes': 'Tous les votes nominaux, motions comprises →',
      'nav.deputes': 'Député·e·s et ministres', 'nav.sources': 'Sources',
      'nav.lois': 'Loi +', 'lois.titre': 'Les nouvelles lois de l’Ontario', 'lois.sous': '<b>Chaque loi de l’Ontario sanctionnée depuis janvier 2026, en quelques phrases.</b> Une loi sanctionnée n’est pas toujours en vigueur : chaque boîte dit ce qui s’applique déjà et ce qui reste à venir.',
      'nav.lexique': 'Lexique', 'nav.rtv': 'Représentez votre ville', 'nav.villes': 'Villes', 'nav.comites': 'Comités', 'nav.archives': 'Archives',
      'archives.titre': 'Archives',
      'archives.intro': 'Quand une législature prend fin, ses projets de loi et ses votes nominatifs restent ici, figés tels qu’à son dernier jour.',
      'archives.attente': (n) => `La ${n}e législature sera archivée ici à l’ouverture de la ${n + 1}e.`,
      'archives.carte': (n) => `${n}e législature`,
      'archives.projets': (n) => `Projets de loi de la ${n}e législature →`,
      'archives.votes': (n) => `Votes de la ${n}e législature →`,
      'archives.bandeau': (n) => `<b>Archives de la ${n}e législature.</b> Ces projets de loi appartiennent à une législature terminée.`,
      'archives.bandeauVotes': (n) => `<b>Archives de la ${n}e législature.</b> Ces votes appartiennent à une législature terminée.`,
      'archives.retourProjets': '← Projets de loi en cours', 'archives.retourVotes': '← Votes en cours',
      'comites.titre': 'Les comités permanents',
      'comites.intro': 'Un projet de loi renvoyé en comité y est étudié article par article ; des témoins sont entendus et le texte peut être amendé. Les comités siègent aussi pendant l’ajournement de la Chambre — c’est pourquoi un projet peut avancer en août, l’Assemblée absente.',
      'comites.votes': 'Les comités tiennent eux aussi des votes nominatifs — environ trois fois plus que la Chambre, sur des amendements. L’Assemblée ne les publie qu’à l’intérieur des transcriptions, au fil du texte, et seulement quand un·e député·e le demande : à peu près une décision de comité sur sept. Ils ne sont pas encore recensés sur ce site.',
      'comites.projets': (n) => `${n} projet${n > 1 ? 's' : ''} de loi`,
      'comites.jours': (n) => `${n} séance${n > 1 ? 's' : ''} du comité`,
      'comites.transcriptions': (n) => `${n} transcription${n > 1 ? 's' : ''}`,
      'comites.transcription': 'Transcription →',
      'comites.sansTranscription': 'pas de transcription de comité (décidé à la Chambre)',
      'comites.activite': 'Derniers travaux sur des projets de loi',
      'comites.aucune': 'Aucun projet de loi ne lui a été renvoyé cette session.',
      'comites.page': 'Le comité sur ola.org →',
      'comites.ouvrir': 'Les projets étudiés, ses séances, ses membres',
      'comites.seances': 'Ses séances — une transcription chacune (en anglais seulement, telle que publiée)',
      'comites.autresSeances': 'Autres séances — sur autre chose qu’un projet de loi',
      'comites.etudies': 'Projets de loi étudiés', 'comites.composition': 'Qui y siège',
      'comites.legislatifs': 'Comités qui ont étudié des projets de loi',
      'comites.surveillance': 'Comités de surveillance',
      'lexique.titre': 'Le lexique en langage clair',
      'lexique.intro': 'Les mots du Parlement, expliqués avec des mots de tous les jours. Ces explications sont les nôtres, pas celles de l’Assemblée : elles cherchent à être comprises, pas à être exactes au sens juridique. Pour les définitions formelles, l’Assemblée publie son propre glossaire.',
      'lexique.officiel': 'Le glossaire des termes de procédure de l’Assemblée →',
      'entete.erable': 'Aller au site fédéral — DossierCanada',
      'entete.langue': 'English', 'entete.theme': 'Thème', 'entete.plus': 'A+', 'entete.moins': 'A−',
      'pied.nonOfficiel': "Site non officiel — sans lien avec l'Assemblée législative de l'Ontario",
      'pied.sources': "Données publiques de l'Assemblée législative de l'Ontario (ola.org) et du Catalogue de données de l'Ontario",
      'pied.gratuit': 'Gratuit et sans publicité.', 'haut.titre': 'Retour en haut',
      'pied.maj': 'Données lues le',
      'chiffre.projets': 'projets de loi publics', 'chiffre.sanctionnes': 'devenus lois',
      'chiffre.votes': 'votes nominatifs', 'chiffre.deputes': 'sièges',
      'relache.titre': 'La Chambre ne siège pas',
      'relache.texte': (fin, retour) =>
        `La dernière séance remonte au ${fin}. Rien ne bougera avant le retour de la Chambre, le ${retour} — les chiffres ci-dessous ne sont pas périmés, l'Assemblée est simplement absente.`,
      'relache.texteSansRetour': (fin) =>
        `La dernière séance remonte au ${fin}, et aucune prochaine séance n'est encore annoncée. Les chiffres ci-dessous ne sont pas périmés, l'Assemblée est simplement absente.`,
      'mission.surTitre': 'Notre mission',
      'mission.enonce': 'Le site de l’Assemblée est la source la plus fiable qui existe. Celui-ci la rend juste <span class="surlignage">plus facile à suivre.</span>',
      'mission.euxTitre': 'Ce que fait ola.org',
      'mission.eux': '<li>Organise tout par document officiel — projets, procès-verbaux, Journal des débats</li><li>La source légale, complète et qui fait foi</li><li>Neutre : il ne résume jamais et ne compare jamais</li>',
      'mission.nousTitre': 'Ce que ce site essaie de faire',
      'mission.nous': '<li>Organise tout par projet de loi : une carte, tout son parcours</li><li>Traduit le jargon en mots de tous les jours (voir le Lexique)</li><li>Dit ce qui manque et pourquoi, et renvoie à la source sur chaque élément</li>',
      'temoins.texte': 'Ce site utilise les témoins (cookies) de Google Analytics pour compter les visites. Rien n’est enregistré sans votre accord.',
      'temoins.oui': 'Accepter', 'temoins.non': 'Refuser',
      'ticker.legislature': (l, s) => `${l}e législature — ${s === 1 ? '1re' : s + 'e'} session`,
      'ticker.votes': (n) => `${n} votes nominatifs enregistrés`, 'ticker.projets': (n) => `${n} projets de loi suivis`,
      'ticker.lois': (n) => `${n} devenus lois`, 'ticker.sieges': (n) => `${n} sièges`,
      'ticker.defis': 'Projets challengés par les citoyen·ne·s', 'ticker.devise': 'Site citoyen indépendant · vraies données publiques',
      'une.quiSiege': 'Qui siège à Queen’s Park', 'une.majorite': (n) => `${n} sièges pour la majorité`, 'une.membres': 'député·e·s provinciaux',
      'une.publics': 'projets de loi publics', 'une.publicsSous': 'Du gouvernement et des député·e·s : ils changent la loi pour tout le monde',
      'une.prives': 'projets de loi d’intérêt privé', 'une.privesSous': 'Pour une seule personne, entreprise ou municipalité',
      'une.votes': 'votes nominatifs', 'une.votesSous': 'Les votes où le nom de chaque député·e est consigné',
      'une.pub': 'publicité ou frais', 'une.pubSous': 'Non officiel, gratuit et bilingue',
      'une.etapesTitre': (n) => `Où en sont les ${n} projets de loi publics`,
      'une.etapeSous.1': 'Déposé, sans débat', 'une.etapeSous.2': 'Débat sur le principe', 'une.etapeSous.3': 'Étude article par article',
      'une.etapeSous.4': 'Vote final', 'une.etapeSous.5': 'Devenu loi',
      'une.derniersVotes': 'Derniers votes nominatifs', 'une.pour': 'Pour', 'une.contre': 'Contre',
      'une.pourContre': (p, c) => `${p} pour · ${c} contre`, 'une.tousVotes': 'Tous les votes nominatifs',
      'une.lexique': 'Tiré du lexique', 'une.tousTermes': 'Tous les termes',
      'accueil.tousProjets': 'Tous les projets de loi', 'accueil.votes': 'Votes nominatifs',
      'mission.enonceSimple': 'Le site de l’Assemblée est la source la plus fiable qui existe. Celui-ci la rend juste plus facile à suivre.',
      'comp.eux.1': 'Organisé par document officiel', 'comp.nous.1': 'Regroupé par projet de loi',
      'comp.eux.2': 'Les votes dans les procès-verbaux, jour par jour', 'comp.nous.2': 'Chaque vote, député·e par député·e',
      'comp.eux.3': 'Le texte légal de chaque projet', 'comp.nous.3': 'Un résumé en langage clair, lié au texte',
      'comp.eux.4': 'Le compte rendu qui fait foi', 'comp.nous.4': 'Un lien vers lui sur chaque élément',
      'rouge.titre': 'Gratuit.<br>Sans publicité.', 'rouge.sur': 'La même idée, d’autres assemblées',
      'pied.naviguer': 'Naviguer', 'pied.donnees': 'Données', 'pied.ailleurs': 'Ailleurs',
      'comites.cherche': 'Chercher un projet de loi par numéro ou titre', 'comites.trouves': (n) => `${n} étude${n > 1 ? 's' : ''} en comité pour cette recherche`,
      'comites.aucunTrouve': 'Aucun comité n’a étudié de projet de loi qui correspond à cette recherche.',
      'projet.retour': '← Tous les projets de loi', 'projet.lienPage': 'La page de ce projet de loi',
      // « En bref » : 174 lois de l’Ontario ont un titre français officiel, 60 n’ont que
      // l’anglais. D’où deux étiquettes, choisies projet par projet.
      'projet.enBref': 'En bref', 'projet.titreOfficiel': 'Titre officiel :',
      'projet.titreOfficielEn': 'Titre officiel, en anglais :',
      'e404.sur': 'Erreur 404 · Motion rejetée', 'e404.titre': 'Cette page a été prorogée.',
      'e404.texte': 'Déposée, renvoyée en comité, et plus jamais revue. Aucun vote nominatif, rien au Journal des débats, même pas une pétition sur papier.',
      'e404.pour': 'Pour', 'e404.contre': 'Contre', 'e404.speaker': 'La présidence déclare cette adresse irrecevable.',
      'e404.accueil': 'Retour à la Chambre', 'e404.projets': 'Les projets de loi qui existent',
      'avis.reprise': 'Ce site pourrait fermer, faute d’achalandage et pour me concentrer sur le Québec. Envie de le reprendre ? Il resterait dans le réseau des provinces canadiennes, rattaché par <a href="https://dossiercanada.ca/">dossiercanada.ca</a>. Côté argent, ça vous coûterait probablement environ 30 $ par mois pour un abonnement Claude, et c’est à peu près tout. Si ça vous intéresse, écrivez-moi : <a href="mailto:info@dossierquebec.ca">info@dossierquebec.ca</a>',
      'nav.ottawaSous': 'conseil municipal',
      'ottawa.retour': '← DossierOntario', 'ottawa.sur': 'Ville d’Ottawa · conseil municipal et comités permanents',
      'ottawa.titre': 'Ce que le conseil municipal d’Ottawa a décidé',
      'ottawa.intro': '<b>Non officiel, et tout neuf.</b> Les deux derniers mois de décisions du conseil municipal d’Ottawa et de ses comités permanents, lues dans les procès-verbaux que la Ville publie, une carte par décision, avec un résumé en langage clair rédigé par une IA. Chaque carte mène au procès-verbal officiel.',
      'ottawa.chSeances': 'séances', 'ottawa.chDecisions': 'décisions', 'ottawa.chVotes': 'votes nominaux',
      'ottawa.fenetre': (du, au) => `Décisions du ${du} au ${au}, conseil municipal et comités permanents. Le Comité de dérogation et les conseils d’administration (police, bibliothèque, santé) n’y sont pas.`,
      'ottawa.conditions': 'Les conditions d’utilisation de la Ville demandent une permission avant de republier son contenu. Cette page est un prototype, construit pour montrer le résultat à la Ville avant de lui demander. La Ville n’a pas encore été contactée. Conditions :',
      'ottawa.compte': (n) => `${n} décision${n > 1 ? 's' : ''}`, 'ottawa.seanceNo': (n) => `séance ${n}`,
      'ottawa.ouvrir': '+ Ce qui a été décidé', 'ottawa.resume': 'En mots simples', 'ottawa.officiel': 'Ce que dit le procès-verbal',
      'ottawa.ebTitre': 'En bref : la dernière séance du conseil et de chaque comité · résumé généré par IA',
      'ottawa.ebNote': '<strong>D’après le procès-verbal de la Ville.</strong> La phrase de chaque carte en est un résumé écrit par IA. Les points mis en avant sont choisis sans IA. Le procès-verbal fait foi : le lien est au bas de chaque carte.',
      'ottawa.ebSorte': 'Procès-verbal · décidé', 'ottawa.ebSeanceDu': 'Séance du', 'ottawa.ebTout': 'Toutes ses décisions →', 'ottawa.ebOfficiel': 'Version officielle : procès-verbal ↗',
      'ottawa.ebVotes': (n) => `Vote${n > 1 ? 's' : ''} nominal${n > 1 ? 'aux' : ''} (${n})`, 'ottawa.ebAucunVote': 'Aucun vote nominal à cette séance.', 'ottawa.ebPlus': (n) => `et ${n} autre${n > 1 ? 's' : ''} →`,
      'ottawa.ebDivise': 'vote divisé', 'ottawa.ebPourContre': (p, c) => `<b class="p">${p}</b> pour · <b class="c">${c}</b> contre`,
      'ottawa.piedTexte': 'Site citoyen indépendant. Aucun lien avec la Ville d’Ottawa, aucun caractère officiel. En cas d’écart, le document d’origine de la Ville fait foi. <a href="/ottawa/sources">Sources</a>.',
      'ottawa.piedLiens': '<a href="/">DossierOntario : l’Assemblée législative en clair</a> · <a href="/rules">Les règles du site</a> · <a href="/ottawa/sources">Sources</a> · <a href="https://ottawa.ca/fr" target="_blank" rel="noopener">Site de la Ville d’Ottawa ↗</a> · Une réalisation de <a href="https://www.dafrsolution.com" target="_blank" rel="noopener">DAFR Solution</a>',
      'ottawa.fournisseur': 'Fournisseur', 'ottawa.nbContrats': 'Contrats', 'ottawa.montant': 'Montant', 'ottawa.part': 'Part', 'ottawa.objet': 'Objet', 'ottawa.voirPlus': 'Voir plus',
      'ottawa.topAide': 'Total des contrats de 25 000 $ et plus de 2025. Cliquer un nom affiche ses contrats.',
      'ottawa.suite': 'Aussi consigné', 'ottawa.resultat': 'Résultat', 'ottawa.dossier': 'Dossier',
      'ottawa.voteNominal': 'Vote nominal', 'ottawa.dissidence': (n) => `${n} dissidence${n > 1 ? 's' : ''}`,
      'ottawa.dissidents': 'Dissidence :', 'ottawa.propose': 'Proposée par', 'ottawa.appuye': 'appuyée par',
      'ottawa.pour': (n) => `Pour (${n})`, 'ottawa.contre': (n) => `Contre (${n})`,
      'ottawa.pieces': (n) => `${n} document${n > 1 ? 's' : ''}`, 'ottawa.autresPieces': (n) => `et ${n} de plus dans le procès-verbal`,
      'ottawa.pv': 'Lire le procès-verbal sur le site de la Ville', 'ottawa.source': 'Source : le portail des séances de la Ville d’Ottawa (eScribe)',
      // --- Volet Ottawa : les onglets
      'ottawa.ongletAccueil': 'Aperçu', 'ottawa.ongletDecisions': 'Décisions', 'ottawa.ongletConseil': 'Conseil', 'ottawa.ongletContrats': 'Contrats', 'ottawa.ongletBudget': 'Budget et taxes', 'ottawa.ongletPres': 'Près de chez moi', 'ottawa.ongletLexique': 'Lexique', 'ottawa.ongletSources': 'Sources',
      'ottawa.sur2': 'Ville d’Ottawa · conseil municipal et comités permanents', 'ottawa.surAccueil': 'Ville d’Ottawa · un dossier citoyen non officiel', 'ottawa.titreAccueil': 'Ottawa, décision par décision',
      'ottawa.introAccueil': '<b>Non officiel, et tout neuf.</b> Tout ce qui est ici vient de ce que la Ville d’Ottawa publie : ses procès-verbaux, ses données ouvertes. Rien n’est inventé. Chaque élément mène à sa source.',
      'ottawa.surConseil': 'Ville d’Ottawa · mandat du Conseil 2022-2026', 'ottawa.titreConseil': 'Qui siège au conseil municipal d’Ottawa',
      'ottawa.surContrats': 'Ville d’Ottawa · contrats octroyés par délégation de pouvoir', 'ottawa.titreContrats': 'Qui la Ville paie, et pour quoi',
      'ottawa.surBudget': 'Ville d’Ottawa · taxes par quartier et budget provisoire 2026', 'ottawa.titreBudget': 'D’où vient l’argent, et où il va',
      'ottawa.surPres': 'Ville d’Ottawa · votre quartier, votre élu·e, ce qui s’en vient', 'ottawa.titrePres': 'Près de chez moi',
      'ottawa.surLexique': 'Ville d’Ottawa · les mots du conseil, expliqués', 'ottawa.titreLexique': 'Lexique municipal',
      'ottawa.introLexique': 'Les mots du conseil, expliqués avec des mots ordinaires. Ces explications sont les nôtres, pas celles de la Ville. Pour la règle exacte, le texte officiel a toujours le dernier mot.',
      'ottawa.surSources': 'Ville d’Ottawa · d’où tout ça vient', 'ottawa.titreSources': 'Sources et limites',
      'ottawa.chElus': 'élu·e·s', 'ottawa.chQuartiers': 'quartiers', 'ottawa.chSeancesPresence': 'séances du conseil comptées pour la présence',
      'ottawa.dernieresSeances': 'Les dernières séances, en une phrase', 'ottawa.dernieresDecisions': 'Les dernières décisions', 'ottawa.explorer': 'Explorer le dossier',
      'ottawa.voirDecisions': (n) => `${n} décision${n > 1 ? 's' : ''} →`,
      'ottawa.descDecisions': 'Chaque décision du conseil et de ses comités depuis deux mois, en mots simples, avec le texte officiel.',
      'ottawa.descConseil': 'Le maire et les 24 conseillers et conseillères, leur quartier sur la carte, leur présence, comment les joindre.',
      'ottawa.descContrats': 'Chaque contrat de 25 000 $ et plus signé par le personnel en 2025, qui l’a eu, et la raison quand il n’y a pas eu d’appel d’offres.',
      'ottawa.descBudget': 'Les taxes par quartier depuis 2022, le budget provisoire 2026, les réserves, les frais et Ottawa face à l’Ontario.',
      'ottawa.descPres': 'Votre rue ou votre code postal : votre quartier, votre conseiller ou conseillère, les parcs, les travaux et les permis autour de vous.',
      'ottawa.descLexique': 'Règlement, vote nominal, consentement en bloc, délégation de pouvoir : les mots de l’hôtel de ville, expliqués.',
      'ottawa.quartierNo': (n) => `quartier ${n}`, 'ottawa.villeEntiere': 'Toute la ville', 'ottawa.touteLaVille': 'Élu par toute la ville', 'ottawa.quartier': 'Quartier',
      'ottawa.maire': 'Maire', 'ottawa.conseiller': 'Conseiller·ère', 'ottawa.presence': 'Présence', 'ottawa.courriel': 'Courriel', 'ottawa.telephone': 'Téléphone', 'ottawa.site': 'Site', 'ottawa.ficheVille': 'Fiche sur ottawa.ca',
      'ottawa.mandat': 'Le procès-verbal du 12 novembre 2026 en fait la dernière séance du Conseil du mandat 2022-2026. Les membres ci-dessous sont ceux de ce mandat, tels que publiés dans les données ouvertes de la Ville. Osgoode a eu deux conseillers pendant le mandat.',
      'ottawa.presenceNote': (du, au, n) => `La présence compte les séances du conseil municipal seulement, du ${du} au ${au} (${n} séances), telles que publiées par la Ville. Les séances de comité ne sont pas comptées.`,
      'ottawa.carteTitre': 'Les 24 quartiers', 'ottawa.carteAide': 'Cliquez un quartier sur la carte, ou un nom ci-dessous.', 'ottawa.carteAlt': 'Carte des 24 quartiers d’Ottawa', 'ottawa.tousElus': 'Tout le monde',
      'ottawa.sourceDonnees': 'Source : données ouvertes de la Ville d’Ottawa,',
      'ottawa.chContrats': 'contrats en 2025', 'ottawa.chTotal': 'total octroyé', 'ottawa.chNonConc': 'sans appel d’offres', 'ottawa.chNonConcTotal': 'sans appel d’offres, en dollars',
      'ottawa.contratsIntro': 'La Ville publie dans ses données ouvertes les contrats de 25 000 $ et plus octroyés par le personnel en vertu du pouvoir que le Conseil lui a délégué. Voici les deux listes de 2025 (janvier–juin et juillet–décembre), fournisseur par fournisseur. « Sans appel d’offres » veut dire que le contrat a été octroyé sans mise en concurrence, pour la raison indiquée.',
      'ottawa.topFournisseurs': 'Les 15 plus gros fournisseurs', 'ottawa.tousContrats': 'Tous les contrats', 'ottawa.rechercheContrats': 'Chercher un fournisseur, un mot, un numéro de contrat', 'ottawa.service': 'Service', 'ottawa.tousServices': 'Tous les services', 'ottawa.nonConcurrentiel': 'Sans appel d’offres',
      'ottawa.compteContrats': (n, m) => `${n} contrat${n > 1 ? 's' : ''}, ${m} au total`, 'ottawa.h1': 'janv.–juin 2025', 'ottawa.h2': 'juill.–déc. 2025',
      'ottawa.chFonctionnement': 'budget de fonctionnement 2026 (provisoire)', 'ottawa.chImmobilisations': 'budget d’immobilisations 2026 (provisoire)', 'ottawa.chTaxes': 'taxes municipales par quartier, 2026', 'ottawa.chHausse': 'hausse de taxes 2026, Ottawa',
      'ottawa.budgetIntro': 'Le budget provisoire 2026 tel que déposé par le personnel, tiré de l’« explorateur du budget » des données ouvertes de la Ville, et les taxes perçues dans chaque quartier depuis 2022. Un budget provisoire, c’est ce que le Conseil débat. Le budget adopté peut différer.', 'ottawa.budgetNote': 'Les fichiers de la Ville ne nomment pas l’unité des montants du budget. Leur somme (fonctionnement 2026 : 5 220 570) correspond à un budget d’environ 5,2 milliards de dollars : on lit donc les montants en milliers de dollars. C’est notre déduction, pas une mention officielle.',
      'ottawa.autres': 'Autres', 'ottawa.votreQuartierTaxes': 'Votre quartier', 'ottawa.quartierAide': 'Choisissez votre quartier pour voir les taxes que la Ville y perçoit. « Près de chez moi » trouve votre quartier à partir de votre adresse.',
      'ottawa.evalCourt': (a) => `Valeur imposable de toutes les propriétés, ${a}`, 'ottawa.taxesCourt': (a) => `Taxes municipales perçues, ${a}`, 'ottawa.hausseCourt': (a) => `Hausse en ${a}`, 'ottawa.depuis2022': 'Variation des taxes perçues depuis 2022',
      'ottawa.ouVa': (a) => `Où va l’argent en ${a}`, 'ottawa.ouVaAide': (t) => `Dépenses de fonctionnement de ${t}, par comité. Les sept plus grosses, puis tout le reste.`,
      'ottawa.dOuVient': (a) => `D’où vient l’argent en ${a}`, 'ottawa.dOuVientAide': (t) => `Revenus de fonctionnement de ${t}, par source.`,
      'ottawa.immoAide': (t) => `${t} d’immobilisations, par but. Ouvrez le détail pour les sources de financement et les comités.`, 'ottawa.detail': 'Détail', 'ottawa.plusLoin': 'Pour aller plus loin : projets, réserves, frais, autres villes',
      'ottawa.taxesTitre': 'Taxes municipales par quartier', 'ottawa.taxesAide': 'La valeur imposable de toutes les propriétés du quartier, les taxes municipales qui y sont perçues et la hausse de l’année, telles que publiées par la Ville. La dernière colonne est la variation des taxes perçues depuis 2022, qui reflète les nouvelles constructions autant que les hausses de taux.',
      'ottawa.evaluation': 'Valeur imposable', 'ottawa.taxesPercues': 'Taxes perçues', 'ottawa.hausseTaxe': 'Hausse',
      'ottawa.depensesTitre': (a) => `Dépenses de fonctionnement ${a}, par comité`, 'ottawa.revenusTitre': (a) => `Revenus de fonctionnement ${a}, par source`, 'ottawa.immoTitre': (a) => `Programme d’immobilisations ${a}`,
      'ottawa.parCategorie': 'Par but', 'ottawa.parFinancement': 'Par source de financement', 'ottawa.parComite': 'Par comité',
      'ottawa.projetsTitre': (n) => `Les ${n} projets d’immobilisations`, 'ottawa.rechercheProjets': 'Chercher un projet, une rue, un service…', 'ottawa.rien': 'Rien trouvé.',
      'ottawa.reservesTitre': (a) => `Fonds de réserve, ${a}`, 'ottawa.reserve': 'Réserve', 'ottawa.ouverture': 'Solde d’ouverture', 'ottawa.fermeture': 'Solde de fermeture', 'ottawa.reservesNote': (n) => `Les 15 plus grosses des ${n} réserves.`,
      'ottawa.fraisTitre': (n) => `Frais d’utilisation : ${n} tarifs`, 'ottawa.fraisAide': 'Tout ce que la Ville fait payer, du permis de chien au permis de construire, avec les tarifs 2025 et 2026. Tapez un mot pour trouver un frais.', 'ottawa.rechercheFrais': 'Chercher un frais (stationnement, permis, piscine, licence…)', 'ottawa.fraisQuoi': 'Frais', 'ottawa.variation': 'Variation',
      'ottawa.comparaisonTitre': 'Hausses de taxes depuis 2015, Ottawa et d’autres villes de l’Ontario', 'ottawa.annee': 'Année',
      'ottawa.presIntro': 'Tapez votre rue et votre numéro, ou votre code postal : rien n’est envoyé nulle part, la recherche se fait dans votre navigateur à partir de la liste d’adresses de la Ville. Vous obtenez votre quartier, votre conseiller ou conseillère, les parcs, les travaux prévus et les permis de construire délivrés en 2026 autour de vous.',
      'ottawa.rue': 'Rue', 'ottawa.ruePlaceholder': 'rue Bank, chemin de Montréal…', 'ottawa.numero': 'No', 'ottawa.codePostal': 'Ou un code postal', 'ottawa.chercher': 'Trouver', 'ottawa.ouQuartier': 'Ou choisissez un quartier :',
      'ottawa.adressesAbsentes': 'La liste d’adresses n’est pas encore chargée. Choisissez votre quartier dans la liste ou sur la carte.', 'ottawa.cpInvalide': 'Un code postal ressemble à K1A 0A6.', 'ottawa.cpInconnu': 'Ce code postal n’est pas dans la liste d’adresses de la Ville d’Ottawa.',
      'ottawa.rueDansPlusieurs': (q) => `Cette rue traverse plusieurs quartiers (${q}). Ajoutez un numéro pour être sûr. On montre le quartier qui a le plus de ses adresses.`,
      'ottawa.votreQuartier': 'Votre quartier', 'ottawa.travaux': 'Travaux', 'ottawa.parcs': 'Parcs', 'ottawa.permis': 'Permis 2026', 'ottawa.chargement': 'Chargement…',
      'ottawa.travauxAide': 'Travaux de voirie, d’eau, d’égout, de sentiers et d’installations que la Ville prévoit ou a en cours dans ce quartier, par type, d’après ses prévisions de construction.', 'ottawa.travauxQuand': 'Quand', 'ottawa.accessible': 'accessible',
      'ottawa.permisResume': (n, v, l) => `${n} permis de construire délivrés en 2026 dans ce quartier, ${v} de valeur de construction, ${l} nouveaux logements. Les 30 plus récents :`, 'ottawa.logements': (n) => `${n} logement${n > 1 ? 's' : ''}`, 'ottawa.permisPlus': (n) => `et ${n} de plus dans les données ouvertes de la Ville.`,
      'ottawa.decisionsQuartier': 'Les décisions du conseil nomment le quartier dans leur titre : voir l’onglet Décisions',
      'ottawa.presTotaux': (t, p, pe, v) => `Toute la ville : ${t} travaux, ${p} parcs, ${pe} permis en 2026 (${v}).`, 'ottawa.presVie': 'Votre adresse ne quitte jamais votre navigateur.',
      'ottawa.lexiqueOfficiel': 'Le conseil municipal sur ottawa.ca',
      'ottawa.sourcesIntro': 'Chaque chiffre des pages d’Ottawa vient d’un document que la Ville publie. Voici la liste, ce qu’on fait de chacun et ce qu’on ne fait pas.',
      'ottawa.sourcesTitre': 'Ce qu’on lit', 'ottawa.srcPv': 'Procès-verbaux du Conseil et des comités (eScribe)', 'ottawa.srcPvQuoi': 'Lus dans les deux langues, point par point : titres, texte, résultat, motions, votes nominaux, dissidences, pièces jointes.',
      'ottawa.src_elus': 'Maire et conseillers : noms, quartiers, coordonnées.', 'ottawa.src_quartiers': 'Les limites de quartier dessinées sur les cartes.', 'ottawa.src_presences': 'Qui était présent à chaque séance du conseil.', 'ottawa.src_taxes': 'Valeur imposable, taxes perçues et hausse, par quartier et par année.',
      'ottawa.src_contratsH1': 'Contrats de 25 000 $ et plus, premier semestre 2025.', 'ottawa.src_contratsH2': 'Contrats de 25 000 $ et plus, second semestre 2025.', 'ottawa.src_budget2026': 'Neuf tableaux du budget provisoire 2026 : dépenses, revenus, immobilisations, réserves, frais, projets, comparaison.',
      'ottawa.src_travauxLineaires': 'Travaux prévus de voirie, d’eau, d’égout et de sentiers.', 'ottawa.src_travauxPoints': 'Travaux prévus d’installations, de parcs, de ponts et de ponceaux.', 'ottawa.src_parcs': 'Parcs et espaces verts, avec adresse et type.', 'ottawa.src_permis2026': 'Permis de construire délivrés en 2026, mois par mois.', 'ottawa.src_adresses': 'Chaque adresse municipale, pour trouver votre quartier dans votre navigateur.',
      'ottawa.licenceTexte': 'Les données ouvertes sont utilisées en vertu de la licence',
      'ottawa.conditionsTitre': 'Les conditions d’utilisation de la Ville', 'ottawa.conditionsTexte': 'Les procès-verbaux ne sont pas des données ouvertes. Les conditions d’utilisation de la Ville demandent une permission avant de republier son contenu. On a construit cette page d’abord, pour que la Ville voie exactement ce qui est republié, comment c’est attribué et que chaque élément mène à sa source. La Ville n’a pas encore été contactée. Si la Ville demande de retirer quelque chose, on le fera. Conditions :',
      'ottawa.limitesTitre': 'Ce que ce dossier ne fait pas',
      'ottawa.limites': ['Il couvre le conseil municipal et ses comités permanents seulement. Le Comité de dérogation, les sous-organes de la Commission du transport en commun, la Commission de services policiers, le conseil de la bibliothèque et Santé publique Ottawa ne sont pas lus.', 'Il commence avec les deux derniers mois du mandat 2022-2026. Les décisions plus anciennes sont dans les archives de la Ville.', 'Les résumés en langage clair sont écrits par une IA à partir du texte officiel, une langue à la fois ; ils peuvent se tromper. Le texte officiel est toujours sur la carte.', 'Les montants du budget sont lus en milliers de dollars par déduction, parce que les fichiers de la Ville n’indiquent pas l’unité. Voir la note de l’onglet Budget.', 'La présence compte les séances du Conseil seulement, dans la fenêtre que la Ville publie.', 'Rien sur ottawa.ca ni sur open.ottawa.ca n’est lu automatiquement. On lit le portail des séances (eScribe) et les services ArcGIS derrière les données ouvertes.'],
      'ottawa.commentTitre': 'Comment c’est fait',
      'ottawa.comment': ['Des scripts lisent les sources à visage découvert, avec un agent utilisateur qui nomme ce site et une adresse de contact, au moins deux secondes entre deux requêtes. Les sites qui demandent un délai plus long, comme open.ottawa.ca, ne sont pas lus du tout.', 'On ne demande rien à la Ville qu’elle ne publie pas déjà. Aucun compte, rien derrière une connexion, aucun site de média.', 'Les données sont rafraîchies à la main pour l’instant. Le dossier d’Ottawa est une démonstration, pas un fil en direct. La date affichée sur chaque page est celle de la lecture des données.', 'Le code est public : voir « Code source » dans le pied de page.'],
      'ottawa.journalTitre': 'Ce qui a changé sur les pages d’Ottawa',
      'pied.code': 'Code source', 'pied.claude': 'Une réalisation de', 'pied.etmoi': 'DAFR Solution',
      'etmoi.titre': 'Pourquoi ce site existe', 'etmoi.maj': 'Mises à jour du site',
      // La page « The rules » (/rules), 5 oct. 2026 : chaque règle a sa preuve dans le dépôt.
      'pied.cafe': 'Offre-moi un café', 'pied.flaticon': 'Icônes : Flaticon',
      'pied.regles': 'Les règles', 'regles.titre': 'Les règles',
      'regles.intro': 'Ce site ne publie que ce que l’Assemblée législative de l’Ontario et le gouvernement de l’Ontario ont eux-mêmes publié, avec un lien vers l’original. <b>Et il dit clairement ce qui manque.</b>',
      'regles.1.h': 'Jamais de donnée inventée',
      'regles.1.p': 'C’est la règle numéro un. Si une information manque, la case reste vide ou le site dit qu’elle est inconnue. On ne devine pas et on ne complète pas.',
      'regles.2.h': 'Sources officielles seulement',
      'regles.2.p': 'Tout ce qui est sur ce site est lu à deux endroits : l’<b>Assemblée législative de l’Ontario</b> (ola.org) pour les projets de loi, leurs étapes et leurs textes officiels, les votes nominatifs, les député·e·s, les comités et les pétitions ; et le <b>Catalogue de données de l’Ontario</b> (data.ontario.ca) pour les ministres et leurs titres officiels. Rien n’est tiré des médias ni d’aucun autre site.',
      'regles.3.h': 'On respecte les refus des sites',
      'regles.3.p': 'Notre lecteur dit honnêtement qui il est et ne se fait jamais passer pour un navigateur. Il respecte le robots.txt de chaque site : c’est pour cette raison qu’on suit les liens au lieu d’utiliser le moteur de recherche de l’Assemblée. Il attend entre deux requêtes : 2 secondes sur ola.org, et 10 secondes sur data.ontario.ca, qui le demande. On ne contourne jamais une protection : un refus est une réponse, pas un obstacle.',
      'regles.4.h': 'Gratuit et non commercial',
      'regles.4.p': 'Les conditions d’utilisation de l’Assemblée permettent de reproduire des extraits pour un usage raisonnable, équitable et non commercial. Ce site est donc gratuit, sans publicité, et rien n’y est vendu. Il reprend de courts extraits, nomme ses sources et renvoie à la page officielle.',
      'regles.5.h': 'Le texte officiel fait toujours foi',
      'regles.5.p': 'Les résumés en langage clair sont rédigés par une IA à partir du texte officiel publié sur ola.org, et chacun est marqué comme tel. L’IA a pour consigne de ne rien ajouter qui ne soit pas dans le texte et de ne porter aucun jugement. Quand un texte est trop mince pour être résumé honnêtement, on n’affiche aucun résumé. Le texte officiel reste à un clic, et c’est lui qui compte. Ce site est indépendant et n’a aucun caractère officiel.',
      'regles.6.h': 'Ce qui est déduit est dit',
      'regles.6.p': 'Une chose sur ce site est déduite plutôt que lue : ola.org n’écrit nulle part qu’un projet vient du gouvernement ; le filtre « Du gouvernement » est donc déduit du parrain, un ministre. Les titres officiels des ministres viennent de la liste bilingue du gouvernement de l’Ontario : on ne traduit aucun titre nous-mêmes.',
      'regles.7.h': 'Notre compte des votes est vérifié',
      'regles.7.p': 'À chaque rafraîchissement, le site compte les votes nominatifs annoncés dans les procès-verbaux officiels de l’Assemblée, jour de séance par jour de séance, et compare ce nombre au sien.',
      'regles.8.h': 'On explique ce qui manque',
      'regles.8.p': 'Quand l’Assemblée ne publie pas quelque chose, la page le dit : les votes publiés avec leurs totaux seulement, sans les noms ; les absences, que l’Assemblée ne publie pas ; les votes en comité, qui ne sont pas encore recensés ici ; les projets sans texte français, dont le résumé s’affiche en anglais avec une mention. L’Ontario n’a pas de pétitions électroniques, et le Journal des débats n’est pas traduit.',
      'regles.suite': 'Ces règles s’appliquent partout sur le site. Voyez d’où vient chaque donnée sur la page <a href="/sources">Sources</a>, et suivez ce qui change dans les <a href="/about">mises à jour du site</a>.',
      'bd.intro1': 'Bonjour, moi c’est', 'bd.intro3': 'et dossierontario.ca, c’est votre premier pas vers la démocratie !',
      'bd.mot1': 'Si on veut que les gens comprennent la politique, il faut la ramener à leur niveau.',
      'bd.mot2': 'Quand j’ai voulu m’y intéresser, en plus de ne pas connaître le jargon, les projets de loi tenaient en deux lignes… et cinquante PDF. Le commun des mortels passait son chemin.',
      'bd.mot3': 'J’ai eu l’idée de me servir de l’intelligence artificielle pour, d’abord, analyser tout ça, et ensuite le vulgariser. C’est comme ça que DossierCanada est né.',
      'bd.mot4': 'En plus du récapitulatif écrit par l’IA, j’ai mis à la disposition des gens un lexique qui explique les fondements du jargon politique. Voyez-moi comme un guide juridique en langage clair — mais pour la politique !',
      'bd.linkedin': 'Me joindre sur LinkedIn ↗',
      'mission.titre': 'Lire le compte rendu, pas le communiqué',
      'mission.texte': "Chaque projet de loi, chaque vote nominatif et chaque élu·e, pris dans le compte rendu de l'Assemblée et reliés à lui. Gratuit, bilingue, et non officiel.",
      'projets.titre': 'Projets de loi', 'projets.recherche': 'Chercher par numéro ou par titre',
      'projets.tous': 'Tous', 'projets.gouvernement': 'Du gouvernement', 'projets.depute': 'De député·e·s',
      'projets.prive': "D'intérêt privé", 'projets.sanctionne': 'Devenu loi', 'projets.encours': 'En cours',
      'projets.aucun': 'Aucun projet ne correspond.',
      'projets.recent': 'Activité récente', 'projets.sansDate': 'Aucune date d’activité connue',
      'projets.defis': 'Challengés',
      'recents.titre': 'Projets de loi récemment actifs',
      'recents.indice': '↓ Cliquez n’importe où dans une carte pour voir ce que fait le projet ↓',
      'recents.tous': 'Voir plus dans la page des projets de loi →',
      'neuf.titre': 'Quoi de neuf', 'neuf.sous': 'Les dernières activités réelles à l’Assemblée',
      'motions.titre': 'Dernières motions', 'motions.sous': 'Les votes nominatifs sur des motions, du plus récent au plus ancien. L’Assemblée publie le numéro et qui l’a proposée ; le texte complet est sur ola.org.', 'motions.par': (n) => `proposée par ${n}`, 'motions.plus': '5 de plus', 'motions.pour': (p, c) => `${p} pour, ${c} contre`, 'motions.lire': 'Lire sur ola.org ↗',
      'neuf.relache': (fin, retour) => `La Chambre n’a pas siégé depuis le ${fin} ; elle reprend le ${retour}. C’est normal — les comités peuvent siéger entre-temps, et leur travail est ci-dessous.`,
      'neuf.relacheSansRetour': (fin) => `La Chambre n’a pas siégé depuis le ${fin}, et aucune date de reprise n’est annoncée. Les comités peuvent siéger entre-temps ; leur travail est ci-dessous.`,
      'neuf.normal': 'Les dernières journées où un projet a bougé ou un comité a siégé, d’après le compte rendu officiel.',
      'neuf.tout': 'Tout voir dans les Archives', 'neuf.autres': (n) => `et ${n} autre${n > 1 ? 's' : ''} projet${n > 1 ? 's' : ''} ce jour-là`,
      'petitions.papier': "<b>✍️ En Ontario, une pétition se signe encore à l’encre.</b> Pas de pétition en ligne, par courriel ni photocopiée : chaque signature doit être originale, écrite sur la pétition elle-même. Et la pétition n’arrive en Chambre que si un ou une député·e accepte de la présenter. Rien ne l’y oblige. Le gouvernement a ensuite 24 jours de séance pour répondre. L’<a href=\"https://www.assnat.qc.ca/fr/exprimez-votre-opinion/petition/index.html\" target=\"_blank\" rel=\"noopener\">Assemblée nationale du Québec</a> accepte les pétitions en ligne depuis 2009, la <a href=\"https://www.ourcommons.ca/procedure/procedure-and-practice-3/ch_22_4-f.html\" target=\"_blank\" rel=\"noopener\">Chambre des communes</a> depuis 2015. <a href=\"https://www.ola.org/fr/participer/petitions\" target=\"_blank\" rel=\"noopener\">Les règles officielles ↗</a>",
      'petitions.titre': 'Pétitions à l’Assemblée', 'petitions.sous': 'Sur papier seulement en Ontario',
      'petitions.comment': 'L’Ontario n’a pas de pétition électronique. Une pétition se signe à la main, un ou une député·e la présente à la Chambre, et le gouvernement a 24 jours de séance pour y répondre.',
      'petitions.chiffres': (s, p, r) => `${s} sujets cette session · ${p} présentations · ${r} avec la réponse du gouvernement`,
      'petitions.presentee': (m, d) => `présentée par ${m}, le ${d}`,
      'petitions.repondue': (d) => `réponse le ${d}`,
      'petitions.attente': 'en attente de la réponse du gouvernement',
      'petitions.anglais': 'L’Assemblée publie cet index en anglais seulement.',
      'petitions.bouton': 'Comment présenter une pétition — sur ola.org', 'petitions.index': 'L’index complet sur ola.org',
      'defis.titre': 'Projets challengés par les citoyen·ne·s',
      'defis.petitions': '<b>** En Ontario, les pétitions se signent sur papier seulement : l’Assemblée n’accepte pas de pétition électronique. **</b>',
      'defis.sous': 'Dès qu’une personne demande une explication, le projet apparaît ici — appuyez en un clic.',
      'defis.vide': 'Personne n’a encore challengé de projet. Ouvrez un projet en cours et demandez une explication : il apparaîtra ici.',
      'defis.aller': 'Aller aux projets de loi', 'defis.plus': 'Voir plus',
      'defis.numero': (n) => `Projet ${n}`,
      'defi.demander': '✋ Demander une explication', 'defi.retirer': '✓ Challengé — retirer',
      'defi.connexion': '🔒 Se connecter pour challenger',
      'defi.indice': 'Demande au parrain d’expliquer ce projet en langage clair. Une demande par personne.',
      'defi.indiceAnonyme': 'Un compte (courriel) est requis : une demande par personne, aucune demande anonyme.',
      'defi.compte': (n) => `🔥 ${n} demande${n > 1 ? 's' : ''}`,
      'defi.limite': 'Vous avez fait 10 demandes dans les 30 derniers jours — c’est la limite. Revenez plus tard.',
      'defi.consultation': 'Ce compte est en consultation seulement : il ne peut pas faire de demande.',
      'defi.erreur': 'Votre demande n’a pas pu être enregistrée. Réessayez dans un instant.',
      'defi.deconnexion': 'Se déconnecter',
      'defi.connexionTitre': 'Se connecter à DossierOntario',
      'defi.connexionTexte': 'Entrez votre courriel : vous recevrez un lien qui vous connecte, sans mot de passe. Le même compte sert sur DossierQuébec. Nous gardons votre courriel et les projets que vous avez challengés ; seuls les totaux sont publics, jamais les noms.',
      'defi.courriel': 'Votre courriel', 'defi.courrielInvalide': 'Cette adresse courriel ne semble pas valide.',
      'defi.envoyer': 'Envoyer le lien', 'defi.annuler': 'Annuler',
      'defi.lienEnvoye': 'Lien envoyé — vérifiez votre boîte de réception (et les indésirables).',
      'defi.erreurLien': 'Le lien n’a pas pu être envoyé. Vérifiez l’adresse et réessayez.',
      'partage.titre': 'Partager :', 'partage.copier': 'Copier le lien', 'partage.sur': (r) => `Partager sur ${r}`,
      'partage.texte': (num, titre) => `Projet de loi ${num} — ${titre}`, 'partage.numero': (num) => `Projet de loi ${num}`,
      'projets.compte': (n) => `${n} projet${n > 1 ? 's' : ''} de loi`,
      'etape.1': '1re lecture', 'etape.2': '2e lecture', 'etape.3': 'Comité',
      'etape.4': '3e lecture', 'etape.5': 'Sanction royale',
      'groupe.5': 'Devenus lois', 'groupe.4': 'En troisième lecture', 'groupe.3': 'En comité',
      'groupe.2': 'En deuxième lecture', 'groupe.1': 'Déposés, rien depuis',
      'projet.parraine': 'Parrainé par',
      'projet.ouvrir': 'Ce que fait ce projet',
      'projet.resume': 'En clair',
      'projet.resumeAnglais': 'Résumé en anglais : l’Assemblée n’a pas publié ce projet en français.',
      'projet.resumeTronque': 'Ce projet est très long : le résumé n’en couvre que la première partie. Le texte complet est sur ola.org.',
      'projet.resumeIA': 'Rédigé par une IA à partir du texte officiel publié sur ola.org. Ce n’est pas un document officiel, ni la loi telle qu’amendée depuis.',
      'projet.sansResume': 'Pas encore de résumé en clair pour ce projet : il s’écrit le matin qui suit son dépôt. Le texte officiel est sur ola.org.',
      'projet.source': 'Lire le projet sur ola.org', 'projet.votes': 'votes nominatifs',
      'projet.compteVotes': (n) => `${n} vote${n > 1 ? 's' : ''} nominati${n > 1 ? 'fs' : 'f'}`,
      'projet.boiteVotes': 'Qui a voté pour ou contre',
      'projet.boiteLois': (n) => `Lois et règlements touchés (${n})`,
      'projet.loisNote': 'La liste de la première lecture, telle que publiée par l’Assemblée.',      'projet.avertissement': 'Ouvrez un projet pour lire un résumé en langage clair, rédigé par une IA à partir du texte officiel et signalé comme tel. Le texte officiel lui-même est sur ola.org, à un clic.',
      'projet.derniere': 'Dernière activité',
      'votes.titre': 'Votes nominatifs', 'votes.pour': 'Pour', 'votes.contre': 'Contre',
      'votes.resultat': 'Résultat', 'votes.date': 'Date', 'votes.sujet': 'Question',
      'votes.detail': 'Qui a voté quoi', 'votes.fermer': 'Fermer',
      'votes.ancien': 'ne siège plus',
      'votes.sansNoms': 'Pour ce vote, l’Assemblée n’a publié que les totaux, sans les noms. Le procès-verbal fait foi.',
      'votes.pv': 'Procès-verbal du jour →',
      'votes.compte': (n) => `${n} vote${n > 1 ? 's' : ''}`,
      'votes.nominatif': 'Vote nominatif',
      'votes.page': 'Le vote complet sur ola.org →',
      'votes.absences': 'L’Ontario ne consigne que les député·e·s qui ont voté : il n’y a ni abstention ni liste d’absences. La répartition par parti est comptée à partir des noms, elle n’est pas publiée telle quelle.',
      'votes.ajournement-chambre': 'Motion d’ajournement de l’Assemblée',
      'votes.ajournement-debat': 'Motion d’ajournement du débat',
      'votes.proposePar': 'proposée par',
      'deputes.titre': 'Député·e·s et ministres', 'deputes.autres': 'Le reste de l’Assemblée', 'deputes.aucun': 'Aucun·e député·e ne correspond.',
      'deputes.secretaire': 'La secrétaire du Conseil des ministres, qui dirige la fonction publique, n’est pas députée et n’est pas listée ici.', 'deputes.recherche': 'Chercher par nom ou circonscription', 'deputes.aide': '<b>90+</b>', 'deputes.triAsc': 'Votes nominatifs, du plus bas au plus haut', 'deputes.triDesc': 'Votes nominatifs, du plus haut au plus bas',
      'deputes.circo': 'Circonscription', 'deputes.votes': 'Votes nominatifs', 'deputes.parraines': 'Projets parrainés',
      'deputes.compteMinistres': (n) => `${n} ministres — titres officiels d’ONTERM`,
      'deputes.compteDeputes': (n) => `${n} député·e·s`, 'deputes.parPartis': 'Par parti',
      'deputes.votesNote': '« Votes nominatifs » : les votes où le nom de la personne figure, sur ceux tenus depuis son premier. L’Ontario ne consigne que qui a voté — un vote manqué peut être une absence ou un choix, et le président de la Chambre ne vote pas — : ce n’est donc pas un taux de présence officiel. « Projets parrainés » compte aussi les coparrainages.', 'deputes.parti': 'Parti', 'deputes.courriel': 'Courriel',
      'presence.titre': 'Lire la présence aux votes', 'presence.pour100': (p) => ` : sur 100 votes par appel nominal tenus depuis son premier vote de la législature, le nom de la personne figure dans ${p} — pour ou contre, peu importe le sens.`,
      'presence.mediane': 'médiane', 'presence.vert': 'Vert', 'presence.jaune': 'Jaune', 'presence.sans': 'Sans couleur',
      'presence.vertTxt': (m) => `${m} % et plus — la médiane de l’Assemblée`, 'presence.jauneTxt': (j, m) => `de ${j} % à ${m - 1} % — ${j} % est la médiane des élu·e·s sous ${m} %`,
      'presence.sansTxt': (j) => `moins de ${j} %`, 'presence.etendue': (n, a, b, m) => `Chez les ${n} élu·e·s compté·e·s : de ${a} % à ${b} % ; la moitié est à ${m} % ou plus. Recalculé chaque matin à partir du registre des votes de l’Assemblée.`,
      'cabinet.titre': 'Conseil des ministres',
      'accueil.chapo': "Les 124 député·e·s de l'Ontario adoptent les lois qui touchent les écoles, le logement, les soins et les mines. DossierOntario suit chaque projet de loi, chaque vote nominatif et chaque élu·e — à partir du compte rendu officiel, avec un lien vers lui sur chaque élément.",
      'commandite.sur': 'Commandite', 'commandite.h': 'Commanditez votre ville', 'commandite.cta': 'Commanditer →',
      'commandite.p': "Ouvrez le suivi du conseil municipal de votre ville : ordres du jour, votes et résolutions en langage clair. Une commandite locale finance la couverture d'une ville.",
      'etat.maj': (d) => `Mis à jour le ${d} à partir du compte rendu officiel d’ola.org`, 'etat.drapeau': 'Le drapeau franco-ontarien ↗', 'recents.fiche': 'Ouvrir la fiche →', 'recents.clair': 'En clair',
      'accueil.titre1': 'CE QUE', 'accueil.titre2': 'L’ASSEMBLÉE', 'accueil.titre3': 'FAIT',
      'intro.projets': '<b>44e législature, 1re session.</b> Un projet de loi passe par la première lecture, la deuxième lecture, le comité, la troisième lecture et la sanction royale. La plupart des projets déposés par des député·e·s ne dépassent jamais la première lecture — ce n’est pas un trou dans ce site, c’est ce que dit le compte rendu.',
      'intro.votes': 'Il y a vote nominatif quand cinq député·e·s ou plus se lèvent pour le demander. Les noms ne sont consignés qu’à ce moment-là. Les absent·e·s n’apparaissent pas : l’Assemblée ne publie pas les absences, et nous n’en déduisons rien.',
      'projets.plus': (n, r) => (r > n ? `▾ Voir ${n} de plus (${r} restants)` : `▾ Voir ${n} de plus`),
      'projets.omnibus': 'Omnibus', 'projet.omnibus': (n) => `Omnibus · ${n} annexes`, 'projet.annexe': (n) => `Annexe ${n}`,
      'projet.omnibusAide': 'Un projet de loi omnibus regroupe des changements à plusieurs lois différentes, une par annexe.',
      'projet.omnibusAvis': (n) => `<b>Projet de loi omnibus.</b> Il touche ${n} lois, une par annexe — certaines modifiées, parfois une nouvelle : le titre n’en nomme qu’une partie. Résumé à partir de la note explicative officielle, annexe par annexe.`,
      'intro.projetsCourt': '<b>44e législature, 1re session.</b> Les résumés sont rédigés par une IA à partir du texte officiel, à un clic sur ola.org.',
      'intro.deduction': 'ola.org n’écrit nulle part qu’un projet vient du gouvernement : on le déduit du parrain — un ministre, avec son portefeuille entre parenthèses. Tout le reste de cette page est repris du compte rendu, mot pour mot.',
      'intro.cabinet': 'Les titres officiels viennent de la liste bilingue du gouvernement de l’Ontario (ONTERM), publiée dans le Catalogue de données. Nous ne traduisons jamais un titre nous-mêmes.',
      'sources.intro': '<b>Ce site n’est pas officiel.</b> Il n’a aucun lien avec l’Assemblée législative de l’Ontario ni avec le gouvernement de l’Ontario. Il est gratuit et sans publicité. Il reprend de courts extraits et renvoie à la source, comme les conditions d’utilisation de l’Assemblée le permettent pour un usage raisonnable, équitable et non commercial.',
      'sources.doù': 'D’où viennent les données',
      'sources.quoi': 'Donnée', 'sources.source': 'Source',
      'sources.pasTitre': 'Ce que ce site ne fait pas',
      'sources.pas': 'Il n’invente jamais une donnée manquante : un champ inconnu est affiché comme inconnu. Il ne contourne aucune protection — notre lecteur s’identifie honnêtement et respecte le robots.txt d’ola.org, ce qui explique qu’on suive les liens au lieu d’utiliser le moteur de recherche de l’Assemblée. L’Ontario n’a pas de pétitions électroniques, et le Journal des débats n’est pas traduit : ni l’un ni l’autre n’apparaît ici.',
      'sources.l1': 'Projets de loi, étapes, textes officiels (la source des résumés en clair)',
      'sources.l2': 'Votes nominatifs',
      'sources.l3': 'Député·e·s, état des partis, coordonnées', 'sources.l4': 'Ministres, titres officiels français',
    },
  };

  let langue = lire(CLE_LANGUE) === 'fr' ? 'fr' : 'en';
  const mot = (cle, ...args) => {
    const v = MOTS[langue][cle] ?? MOTS.en[cle] ?? cle;
    return typeof v === 'function' ? v(...args) : v;
  };
  /** Choisit la version française si elle existe ET si on est en français. */
  const selonLangue = (en, fr) => (langue === 'fr' && fr ? fr : en);

  // « En bref » (19 déc. 2026, repris de DossierAlberta) : la phrase claire qui remplace le
  // titre officiel partout où un projet paraît. Un projet sans phrase, faute de résumé, garde
  // son titre. L’étiquette se décide projet par projet : seuls 174 titres français sont officiels.
  const enBrefDe = (p) => (p && p.enBref ? selonLangue(p.enBref.en, p.enBref.fr) : null);
  const titreOfficiel = (p) => echapper(selonLangue(p.titreEn, p.titreFr))
    + (langue === 'fr' && !p.titreFr ? ' <span class="sur-titre-langue">(titre officiel, en anglais)</span>' : '');
  // « Bill 60 — titre officiel » en petit, au-dessus de la phrase claire.
  const surTitreOfficiel = (p, balise = 'p') =>
    `<${balise} class="sur-titre-officiel"><b>${mot('defis.numero', echapper(p.numero))}</b> — ${titreOfficiel(p)}</${balise}>`;

  const date = (iso) => {
    if (!iso) return null;
    const d = new Date(`${iso}T12:00:00`);
    return d.toLocaleDateString(langue === 'fr' ? 'fr-CA' : 'en-CA', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  const echapper = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Le sigle d'un parti, pour la pastille d'une carte : « Progressive Conservative Party of
  // Ontario » ne tient pas sur une ligne de carte, et l'écrire au long trois fois par carte
  // noie le reste. Ce sont les formes que tout le monde emploie en Ontario, pas des
  // abréviations inventées — et le nom officiel entier reste dans l'infobulle, sur la page
  // des député·e·s et dans les données. Un parti inconnu de cette table s'écrit au long
  // plutôt que de disparaître.
  const SIGLES = {
    'Progressive Conservative Party of Ontario': 'PC',
    'New Democratic Party of Ontario': 'NDP',
    'Ontario Liberal Party': 'Liberal',
    'Green Party of Ontario': 'Green',
    'Parti progressiste-conservateur de l’Ontario': 'PC',
    "Parti progressiste-conservateur de l'Ontario": 'PC',
    'Nouveau Parti démocratique de l’Ontario': 'NPD',
    "Nouveau Parti démocratique de l'Ontario": 'NPD',
    'Parti libéral de l’Ontario': 'Libéral',
    "Parti libéral de l'Ontario": 'Libéral',
    'Parti vert de l’Ontario': 'Vert',
    "Parti vert de l'Ontario": 'Vert',
  };
  const sigleParti = (nom) => SIGLES[nom] ?? nom;

  // Un fichier de résumés par langue, demandé une seule fois. Un échec ne reste pas collé :
  // on l'oublie, pour que le pli suivant réessaie.
  // Les votes de chaque projet (votes-projets.json), demandés à la première boîte ouverte.
  let _votesProjets = null;
  const chargerVotesProjets = () =>
    (_votesProjets ??= fetch(cheminDonnee('votes-projets'))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((d) => { if (!d) _votesProjets = null; return d; }));

  const _resumes = {};
  const chargerResumes = (lg) =>
    (_resumes[lg] ??= fetch(cheminDonnee(`resumes-${lg}`))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((d) => {
        if (!d) delete _resumes[lg];
        return d;
      }));

  // Noir ou blanc sur la couleur du parti, selon sa luminance : l'orange du NPD et le gris
  // d'une personne indépendante sont trop clairs pour du texte blanc.
  const texteSurParti = (hex) => {
    const m = /^#([0-9a-f]{6})$/i.exec(String(hex ?? ''));
    if (!m) return '#FFFFFF';
    const n = parseInt(m[1], 16);
    const luminance = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    return luminance > 160 ? '#111111' : '#FFFFFF';
  };

  // ---------------------------------------------------------------- en-tête
  // La barre du haut reste sur une rangée tant que logo, onglets et contrôles y tiennent
  // vraiment (mesuré, dans la langue affichée) ; sinon les onglets passent dessous.
  function ajusterBarre() {
    const rang = document.querySelector('.entete-rang');
    if (!rang) return;
    rang.classList.remove('barre-pliee');
    const st = getComputedStyle(rang);
    const dispo = rang.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
    const enfants = [...rang.children];
    const besoin = enfants.reduce((n, e) => n + e.scrollWidth, 0) + parseFloat(st.columnGap || 0) * (enfants.length - 1);
    rang.classList.toggle('barre-pliee', besoin > dispo);
  }
  window.addEventListener('resize', ajusterBarre, { passive: true });

  // La bascule montre le drapeau de l'AUTRE langue, comme DossierNBrunswick : EN = Ontario,
  // FR = franco-ontarien. Dessins simplifiés, à cette taille.
  const DRAPEAUX = {
    en: '<svg class="lg-drapeau" viewBox="0 0 28 14" aria-hidden="true"><path fill="#c8102e" d="M0 0h28v14H0z"/><path fill="#012169" d="M0 0h14v7H0z"/><path stroke="#fff" stroke-width="1.6" d="M0 0l14 7M14 0L0 7"/><path stroke="#c8102e" stroke-width=".6" d="M0 0l14 7M14 0L0 7"/><path stroke="#fff" stroke-width="2.400" d="M7 0v7M0 3.500h14"/><path stroke="#c8102e" stroke-width="1.300" d="M7 0v7M0 3.500h14"/><path fill="#00613c" d="M18 3h6v5q0 2-3 3-3-1-3-3z"/><path fill="#fff" d="M18 3h6v2.400h-6z"/><path stroke="#c8102e" stroke-width=".8" d="M21 3v2.400M18 4.200h6"/></svg>',
    fr: '<svg class="lg-drapeau" viewBox="0 0 28 14" aria-hidden="true"><path fill="#fff" d="M0 0h28v14H0z"/><path fill="#00613c" d="M0 0h14v14H0z"/><image href="/commun/lys.png" x="3" y="1" width="8" height="12"/><g fill="#00613c" transform="translate(21 7.500)"><path id="t" d="M0 0q-2.600-2.400 0-5 2.600 2.600 0 5z"/><path transform="rotate(120)" d="M0 0q-2.600-2.400 0-5 2.600 2.600 0 5z"/><path transform="rotate(240)" d="M0 0q-2.600-2.400 0-5 2.600 2.600 0 5z"/></g></svg>'.replace(' id="t"', ''),
  };
  function appliquerLangue() {
    document.documentElement.lang = langue;
    const autre = langue === 'fr' ? 'en' : 'fr';
    const bascule = document.querySelector('[data-action="langue"]');
    if (bascule) {
      bascule.innerHTML = `${DRAPEAUX[autre]}<b lang="${autre}">${autre.toUpperCase()}</b>`;
      bascule.title = autre === 'en' ? 'English version' : 'Version française';
      bascule.setAttribute('aria-label', bascule.title);
    }
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = mot(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = mot(el.getAttribute('data-i18n-html'));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = mot(el.getAttribute('data-i18n-title'));
      if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.title);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = mot(el.getAttribute('data-i18n-placeholder'));
    });
    ajusterBarre();
  }

  function poserEntete() {
    const theme = lire(CLE_THEME) === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);

    document.querySelector('[data-action="menu"]')?.addEventListener('click', (e) => {
      const ouvert = document.querySelector('.entete').classList.toggle('menu-ouvert');
      e.currentTarget.setAttribute('aria-expanded', String(ouvert));
    });

    document.querySelector('[data-action="theme"]')?.addEventListener('click', () => {
      const nouveau = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nouveau);
      ranger(CLE_THEME, nouveau);
    });

    document.querySelector('[data-action="langue"]')?.addEventListener('click', () => {
      langue = langue === 'fr' ? 'en' : 'fr';
      ranger(CLE_LANGUE, langue);
      appliquerLangue();
      rendre();
    });

    // Témoins : le bandeau ne revient pas une fois qu'on a répondu, oui ou non.
    const bandeau = document.querySelector('[data-role="temoins"]');
    if (bandeau && !lire('dossier:temoins')) bandeau.hidden = false;
    bandeau?.querySelectorAll('[data-temoins]').forEach((b) =>
      b.addEventListener('click', () => {
        const oui = b.dataset.temoins === 'oui';
        ranger('dossier:temoins', oui ? 'oui' : 'non');
        if (oui && typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: 'granted' });
        bandeau.hidden = true;
      })
    );

    // « …et moi » dans le pied de page ouvre le mot de Martin.

    let zoom = Number(lire('dossier:zoom')) || 100;
    const appliquerZoom = () => {
      document.body.style.zoom = zoom === 100 ? '' : String(zoom / 100);  // les tailles sont en px : seul zoom agrandit vraiment
      ranger('dossier:zoom', String(zoom));
      const n = document.querySelector('[data-role="zoom"]'); if (n) n.textContent = `${zoom}%`;
    };
    document.querySelector('[data-action="plus"]')?.addEventListener('click', () => {
      zoom = Math.min(160, zoom + 10); appliquerZoom();
    });
    document.querySelector('[data-action="moins"]')?.addEventListener('click', () => {
      zoom = Math.max(80, zoom - 10); appliquerZoom();
    });
    if (zoom !== 100) appliquerZoom();

    const erable = document.querySelector('.erable');
    if (erable && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(() => erable.classList.toggle('est-rouge'), 20000);
    }
  }

  // ---------------------------------------------------------------- données
  const DONNEES = {};

  async function charger() {
    const voulus = (document.body.dataset.donnees || '').split(/\s+/).filter(Boolean);
    await Promise.all(
      voulus.map(async (nom) => {
        try {
          // « contenu:x » = un fichier ÉCRIT (le lexique) ; sinon, une donnée RÉCOLTÉE.
          const chemin = nom.startsWith('contenu:')
            ? `/contenu/${nom.slice(8)}.json`
            : nom === 'archives' ? '/data/archives/index.json' : cheminDonnee(nom);
          const res = await fetch(chemin, { cache: 'no-cache' });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          DONNEES[nom.replace('contenu:', '')] = await res.json();
        } catch (err) {
          console.error(`Données « ${nom} » indisponibles :`, err.message);
          DONNEES[nom.replace('contenu:', '')] = null;
        }
      })
    );
  }

  // ---------------------------------------------------------------- « challenger » un projet
  // Le geste central de la famille Dossier : une personne connectée demande que le parrain
  // explique un projet de loi. Même compte que DossierQuébec (même projet Supabase), table à
  // part — voir scripts/supabase-ontario.sql, qui porte toutes les règles (une demande par
  // personne et par projet, 10 par 30 jours, comptes de consultation refusés).
  //
  // La clé ci-dessous est la clé PUBLIQUE (« publishable ») du projet : elle est faite pour
  // être dans le navigateur, et ne donne que ce que les règles RLS permettent. Aucun secret.
  //
  // Tant que le SQL n'est pas installé, on_flag_counts répond une erreur : le bouton ne
  // s'affiche simplement pas, rien ne casse.
  const SUPABASE = {
    url: 'https://wfgcqftgtmptfutrbujz.supabase.co',
    cle: 'sb_publishable_CutVYEz29QYUV3tCDsAhSQ_RvZUQ3G6',
  };
  const DEFI = { dispo: false, comptes: new Map(), miens: new Set(), usager: null };

  // La bibliothèque Supabase n'est chargée que si on en a besoin (une session à reprendre, ou
  // quelqu'un qui clique) : les totaux se lisent par un simple fetch.
  let _clientP = null;
  const clientSupabase = () =>
    (_clientP ??= new Promise((ok, ko) => {
      const creer = () => ok(window.supabase.createClient(SUPABASE.url, SUPABASE.cle));
      if (window.supabase) return creer();
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
      s.onload = creer;
      s.onerror = () => { _clientP = null; ko(new Error('supabase-js')); };
      document.head.append(s);
    }));

  async function chargerDefi() {
    try {
      const r = await fetch(`${SUPABASE.url}/rest/v1/rpc/on_flag_counts`, {
        method: 'POST',
        headers: { apikey: SUPABASE.cle, Authorization: `Bearer ${SUPABASE.cle}`, 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!r.ok) return false;
      DEFI.comptes = new Map((await r.json()).map((x) => [String(x.numero), Number(x.cnt)]));
      DEFI.dispo = true;
    } catch (e) {
      return false;
    }
    // Une session à reprendre : le retour du lien de connexion (#access_token=…), ou un jeton
    // déjà rangé par une visite précédente. Sinon, pas de bibliothèque à télécharger.
    let session = /access_token/.test(location.hash);
    try { session ||= Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token')); } catch (e) {}
    if (session) {
      try {
        const c = await clientSupabase();
        const { data } = await c.auth.getSession();
        DEFI.usager = data.session?.user ?? null;
        if (DEFI.usager) {
          const { data: lignes } = await c.from('on_bill_flags').select('numero').eq('legislature', 44).eq('session', 1);
          DEFI.miens = new Set((lignes ?? []).map((x) => String(x.numero)));
        }
        if (/access_token/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
      } catch (e) {}
    }
    return true;
  }

  function ouvrirConnexion() {
    let d = document.getElementById('dialogue-connexion');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'dialogue-connexion';
      d.className = 'dialogue';
      document.body.append(d);
    }
    d.innerHTML = `<div class="dialogue-corps">
      <h3 class="carte-titre">${mot('defi.connexionTitre')}</h3>
      <p class="courant">${mot('defi.connexionTexte')}</p>
      <input class="champ" type="email" autocomplete="email" placeholder="${mot('defi.courriel')}" aria-label="${mot('defi.courriel')}">
      <p class="legende" data-role="etat" aria-live="polite"></p>
      <div class="dialogue-boutons">
        <button class="filtre" data-role="annuler">${mot('defi.annuler')}</button>
        <button class="bouton-defi" data-role="envoyer">${mot('defi.envoyer')}</button>
      </div></div>`;
    const champ = d.querySelector('input');
    const etat = d.querySelector('[data-role="etat"]');
    d.querySelector('[data-role="annuler"]').onclick = () => d.close();
    d.querySelector('[data-role="envoyer"]').onclick = async (e) => {
      const courriel = champ.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(courriel)) { etat.textContent = mot('defi.courrielInvalide'); return; }
      e.currentTarget.disabled = true;
      try {
        const c = await clientSupabase();
        const { error } = await c.auth.signInWithOtp({ email: courriel, options: { emailRedirectTo: `${location.origin}/bills` } });
        etat.textContent = error ? mot('defi.erreurLien') : mot('defi.lienEnvoye');
      } catch (err) {
        etat.textContent = mot('defi.erreurLien');
      }
      e.currentTarget.disabled = false;
    };
    d.showModal();
    champ.focus();
  }

  async function basculerDefi(numero) {
    const c = await clientSupabase();
    const deja = DEFI.miens.has(numero);
    const { error } = deja
      ? await c.from('on_bill_flags').delete().eq('user_id', DEFI.usager.id).eq('numero', numero).eq('legislature', 44).eq('session', 1)
      : await c.from('on_bill_flags').insert({ user_id: DEFI.usager.id, numero });
    if (error && error.code !== '23505') {
      // 42501 = refusé par la règle : la limite de 10 demandes par 30 jours. Le déclencheur des
      // comptes de consultation, lui, se reconnaît à son message.
      alert(/consultation/i.test(error.message ?? '') ? mot('defi.consultation') : error.code === '42501' ? mot('defi.limite') : mot('defi.erreur'));
      return;
    }
    if (deja) {
      DEFI.miens.delete(numero);
      DEFI.comptes.set(numero, Math.max(0, (DEFI.comptes.get(numero) ?? 1) - 1));
    } else {
      DEFI.miens.add(numero);
      if (!error) DEFI.comptes.set(numero, (DEFI.comptes.get(numero) ?? 0) + 1);
    }
  }

  // LE BOUTON CAFÉ sous le partage de chaque projet (Martin, 28 déc. 2026), copié de DossierNBrunswick.
  const LIEN_CAFE = 'https://donate.stripe.com/fZu6oH4pt5OY3sY5Fy9fW01';
  const LIBELLES_CAFE = [
    ['Soutenez-nous !', 'Support us!'],
    ['Aidez DossierOntario à rester gratuit !', 'Help keep DossierOntario free!'],
    ['Gardez DossierOntario vivant !', 'Keep DossierOntario alive!'],
    ['Vive DossierOntario libre !', 'Long live a free DossierOntario!'],
    ['Contribuez au site !', 'Contribute to the site!'],
    ['Vive l’information publique !', 'Long live public information!'],
    ['Donnez un coup de pouce !', 'Give us a hand!'],
    ['Soutenez la cause !', 'Support the cause!'],
    ['Un café pour l’équipe ?', 'A coffee for the team?'],
    ['Cappuccino ou espresso ?', 'Cappuccino or espresso?'],
    ['Appuyez-nous !', 'Back us!'],
    ['La démocratie, lisible !', 'Democracy, readable!'],
    ['Un petit geste !', 'A small gesture!'],
    ['Appuyez la cause !', 'Back the cause!'],
    ['Croyez au projet !', 'Believe in the project!'],
    ['Allongé ou serré ?', 'Long or short?'],
    ['Latté ou espresso ?', 'Latte or espresso?'],
    ['Un double, peut-être ?', 'A double, maybe?'],
  ];
  // Mélangés une fois par chargement de page (Martin : « un shuffle à chaque fois ») : l'ordre change
  // d'une visite à l'autre, mais reste le même quand la liste se redessine, et jamais deux pareils de suite.
  const ORDRE_CAFE = LIBELLES_CAFE.map((_, i) => i);
  for(let i = ORDRE_CAFE.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [ORDRE_CAFE[i], ORDRE_CAFE[j]] = [ORDRE_CAFE[j], ORDRE_CAFE[i]]; }
  const ICONES_CAFE = ['cafe-croissant', 'cafe-carafe', 'cafe-moulin', 'cafe-filtre', 'cafe-coeur',
    'cafe-machine4', 'cafe-terrasse', 'cafe-tasse-or', 'cafe-latte', 'cafe-the', 'cafe-pastille'].map((n) => `/commun/${n}.png`);
  // Chaque case ouvre sur une icône différente de ses voisines (Martin, 3 nov. 2026), comme les textes.
  const ORDRE_ICONES = ICONES_CAFE.map((_, i) => i);
  for(let i = ORDRE_ICONES.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [ORDRE_ICONES[i], ORDRE_ICONES[j]] = [ORDRE_ICONES[j], ORDRE_ICONES[i]]; }
  let _rangCafe = 0;
  function boutonCafe(isEn){
    const rangIcone = ORDRE_ICONES[_rangCafe % ORDRE_ICONES.length];
    const [fr, en] = LIBELLES_CAFE[ORDRE_CAFE[_rangCafe++ % ORDRE_CAFE.length]];
    return `<div class="bill-cafe-row"><a class="bill-cafe-btn" href="${LIEN_CAFE}" target="_blank" rel="noopener" onclick="event.stopPropagation()" aria-label="${isEn ? 'Buy us a coffee (opens in a new tab)' : 'Offrez-nous un café (s’ouvre dans un nouvel onglet)'}"><img class="icone" src="${ICONES_CAFE[rangIcone]}" data-rang="${rangIcone}" width="24" height="24" alt="">${isEn ? en : fr}<span class="bulle" aria-hidden="true">${'<i class="pt" style="animation:none"></i>'.repeat(5)}</span></a></div>`;
  }

  const DUREE_CAFE = 8;
  const CAFE_tasse = `<svg width="18" height="18" viewBox="0 0 18 18"><g class="couvercle"><rect x="1" y="3" width="12" height="3" fill="#131313"/></g><path d="M2 7h10v7a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#fff" stroke="#131313" stroke-width="1.6"/><path d="M12 9h2a2 2 0 0 1 0 4h-2" fill="none" stroke="#131313" stroke-width="1.6"/></svg>`;
  const CAFE_emporter = `<svg width="14" height="18" viewBox="0 0 14 18"><rect x="1" y="1" width="12" height="3" rx="1" fill="#6B4A3A" stroke="#3A2A22" stroke-width="1"/><path d="M2 4h10l-1.3 13H3.3z" fill="#F6D7A7" stroke="#3A2A22" stroke-width="1"/><path d="M2.5 7.5h9l-.5 5h-8z" fill="#C88A55"/><ellipse cx="7" cy="10" rx="1.4" ry="2" fill="#5A3A2A"/></svg>`;
  const CAFE_brune = `<svg width="18" height="18" viewBox="0 0 18 18"><path d="M5 4c-1-1.5 1-2 0-3.5M8 4c-1-1.5 1-2 0-3.5" fill="none" stroke="#9A9A9A" stroke-width="1.1"/><path d="M2 6h10v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#8A5A3B" stroke="#3A2A22" stroke-width="1"/><path d="M12 8h1.5a2 2 0 0 1 0 4H12" fill="none" stroke="#8A5A3B" stroke-width="1.8"/><ellipse cx="7" cy="6.3" rx="4.4" ry=".8" fill="#fff"/></svg>`;
  const CAFE_glace = `<svg width="14" height="19" viewBox="0 0 14 19"><path d="M8 6l2-5h2" fill="none" stroke="#555" stroke-width="1.4"/><path d="M2 7a5 4 0 0 1 10 0z" fill="#E4E4E4" stroke="#131313" stroke-width="1"/><rect x="1" y="7" width="12" height="2" fill="#D0D0D0" stroke="#131313" stroke-width="1"/><path d="M2 9h10l-1 9H3z" fill="#fff" stroke="#131313" stroke-width="1"/><path d="M2.4 12h9.2l-.7 6H3.1z" fill="#C9A27E"/><rect x="4" y="13" width="2" height="2" fill="#fff" stroke="#131313" stroke-width=".6"/><rect x="7.5" y="14.5" width="2" height="2" fill="#fff" stroke="#131313" stroke-width=".6"/></svg>`;
  const CAFES_BULLE = [CAFE_tasse, CAFE_emporter, CAFE_brune, CAFE_glace];
  // L'icône de gauche flippe toutes les 8 s, comme la feuille d'érable (Martin, 3 nov. 2026), 4 s après
  // le passage des cafés dans la bulle, jamais en même temps :
  // croissant et tasse d'abord, puis carafe, moulin, filtre, tasse au cœur, et on recommence.
  // Préchargées : sans ça, la première fois, l'icône clignotait le temps que l'image arrive.
  let _iconesCafe = false;   // les icônes se chargent au premier passage d'un café, pas à l'ouverture de chaque page
  function flipIcone(bouton){
    const i = bouton.querySelector('.icone');
    if(!i) return;
    // Au hasard, jamais la même deux fois de suite (le croissant reste la première).
    const avant = Number(i.dataset.rang || 0);
    const rang = (avant + 1 + Math.floor(Math.random() * (ICONES_CAFE.length - 1))) % ICONES_CAFE.length;
    i.dataset.rang = rang;
    i.classList.add('tourne');
    setTimeout(() => { i.src = ICONES_CAFE[rang]; i.classList.remove('tourne'); }, 300);
  }
  function passageCafe(bulle){
    if(!_iconesCafe){ _iconesCafe = true; ICONES_CAFE.forEach((u) => { const p = new Image(); p.src = u; }); }
    const file = CAFES_BULLE.slice().sort(() => Math.random() - .5).slice(0, 1 + Math.floor(Math.random() * 3));
    bulle.innerHTML = '<i class="pt"></i>'.repeat(5)
      + file.map((ic, i) => `<span class="passant" style="--suite:${i}">${ic}</span>`).reverse().join('');
  }
  setInterval(() => {
    if(document.hidden || document.body.classList.contains('abonne') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const maintenant = Date.now();
    document.querySelectorAll('.bill-cafe-btn .bulle').forEach((bulle) => {
      if(!bulle.dataset.prochain) bulle.dataset.prochain = maintenant + Math.random() * DUREE_CAFE * 1000;
      else if(maintenant >= Number(bulle.dataset.prochain)){
        bulle.dataset.prochain = maintenant + DUREE_CAFE * 1000;
        passageCafe(bulle);
        setTimeout(() => flipIcone(bulle.closest('.bill-cafe-btn')), DUREE_CAFE * 500);
      }
    });
  }, 400);

  // Les boutons de partage d'un projet (3 nov. 2026, comme DQ) : le vrai logo blanc sur la
  // couleur du réseau, centrés, sans le mot « Share ». ⧉ copie le lien.
  const LOGOS_PARTAGE = [
    ['x', 'X', '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z"/></svg>'],
    ['fb', 'Facebook', '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.6 24V13.1h3.7l.55-4.3H13.6V6.1c0-1.24.35-2.09 2.13-2.09H18V.17A30 30 0 0 0 14.7 0C11.4 0 9.2 2 9.2 5.66v3.14H5.5v4.3h3.7V24z"/></svg>'],
    ['li', 'LinkedIn', '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.34 7.43a2.47 2.47 0 1 1 0-4.94 2.47 2.47 0 0 1 0 4.94zM7.48 20.45H3.2V9h4.28zM20.45 20.45h-4.26v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H7.94V9h4.1v1.56h.06c.57-1.08 1.96-2.22 4.04-2.22 4.32 0 5.12 2.84 5.12 6.54z"/></svg>'],
    ['reddit', 'Reddit', '<svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="11.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="7.6" cy="11" r="1.1" fill="currentColor"/><circle cx="12.4" cy="11" r="1.1" fill="currentColor"/><path d="M7.4 13.7c1.5 1 3.7 1 5.2 0" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M10 5l1-3.3 3 .8" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="15.3" cy="2.8" r="1.3" fill="currentColor"/></svg>'],
    ['threads', 'Threads', '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.2 11.2c-.4-3-2.3-4.4-5-4.4-2 0-3.5.9-4.3 2.3M16.8 11.3c-2.6-.6-7.3-.5-7.3 2.2 0 2.6 4.6 2.7 6 .3 1-1.6 1.1-4 .6-5.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M17 11.4c3.2 1.3 3.6 5 1.2 7.3-2.6 2.5-8.9 2.7-11.7-.9C4 14.7 4.2 7.6 7.3 4.6c2.6-2.6 8.3-2.8 11.2.3 1 1 1.6 2.2 1.9 3.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'],
    ['bsky', 'Bluesky', '<svg width="15" height="14" viewBox="0 0 24 22" aria-hidden="true"><path fill="currentColor" d="M12 9.6C10.6 6.9 6.8 1.9 3.6 1.3 1.3.9 1 3 1 4.4c0 1.3.8 6.2 1.3 7.1 1 1.9 3.5 2.4 5.9 2-4 .8-5.6 3-3 5.4 3.6 3.3 5.6-.6 6.8-3.2.1.2 0 0 0 0 1.2 2.6 3.2 6.5 6.8 3.2 2.6-2.4 1-4.6-3-5.4 2.4.4 4.9-.1 5.9-2 .5-.9 1.3-5.8 1.3-7.1 0-1.4-.3-3.5-2.6-3.1-3.2.6-7 5.6-8.4 8.3z"/></svg>'],
  ];
  const boutonsPartage = () =>
    LOGOS_PARTAGE.map(([cle, nom, svg]) =>
      `<button class="bouton-partage" type="button" data-partage="${cle}" data-reseau="${cle}" aria-label="${mot('partage.sur', nom)}" title="${nom}">${svg}</button>`
    ).join('') + `<button class="bouton-partage" type="button" data-partage="copie" aria-label="${mot('partage.copier')}" title="${mot('partage.copier')}">⧉</button>`;

  // Partager un projet : un lien vers SA page (/bill/9).
  // Le « En bref » voyage avec le lien (Martin, 23 déc. 2026). Certains réseaux coupent ou refusent
  // un texte trop long : le titre officiel saute alors, le numéro et la phrase claire restent.
  function textePartage(numero, titre, p, ou, url) {
    const court = enBrefDe(p);
    if (!court) return mot('partage.texte', numero, titre);
    const phrase = `${mot('projet.enBref')}${langue === 'fr' ? ' :' : ':'} ${court}`;
    const complet = `${mot('partage.texte', numero, titre)}${ou === 'reddit' ? ' · ' : '\n'}${phrase}`;
    // X compte tout lien pour 23 signes, plus l'espace ; Bluesky compte l'adresse au complet.
    const place = { x: 280 - 24, bsky: 300 - url.length - 1, reddit: 300 }[ou] ?? Infinity;
    return complet.length <= place ? complet : `${mot('partage.numero', numero)} — ${phrase}`;
  }
  function partager(numero, titre, ou, bouton, p) {
    // En français, l'adresse /fr/bill/… : son aperçu est en français (build-pages.js).
    const url = `https://dossierontario.ca/${langue === 'fr' ? 'fr/' : ''}bill/${encodeURIComponent(String(numero).toLowerCase())}`;
    const texte = textePartage(numero, titre, p, ou, url);
    if (ou === 'x') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(texte)}&url=${encodeURIComponent(url)}`, '_blank', 'noopener,width=600,height=520');
    } else if (ou === 'fb') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener,width=600,height=520');
    } else if (ou === 'li') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank', 'noopener,width=600,height=560');
    } else if (ou === 'reddit') {
      window.open(`https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(texte)}`, '_blank', 'noopener,width=760,height=640');
    } else if (ou === 'threads') {
      window.open(`https://www.threads.net/intent/post?text=${encodeURIComponent(texte + ' ' + url)}`, '_blank', 'noopener,width=600,height=640');
    } else if (ou === 'bsky') {
      window.open(`https://bsky.app/intent/compose?text=${encodeURIComponent(texte + ' ' + url)}`, '_blank', 'noopener,width=600,height=640');
    } else {
      // Accusé de réception SUR le bouton, pas une fenêtre à fermer (leçon de DQ).
      (navigator.clipboard ? navigator.clipboard.writeText(`${texte}${texte.includes('\n') ? '\n' : ' '}${url}`) : Promise.reject())
        .then(() => {
          const avant = bouton.textContent;
          bouton.textContent = '✓';
          setTimeout(() => { bouton.textContent = avant; }, 1500);
        })
        .catch(() => prompt(mot('partage.copier'), `${texte.replace('\n', ' ')} ${url}`));
    }
  }

  // ---------------------------------------------------------------- rendus
  const VUES = {};

  // L'accueil éditorial (30 sept. 2026, maquette de Martin). Tout est lu dans apercu.json.
  VUES.accueil = () => {
    const a = DONNEES.apercu;
    const cible = document.querySelector('section[data-vue="accueil"]');
    if (!cible || !a) return;
    const c = a.chiffres;

    const leg = document.querySelector('[data-role="legislature"]');
    if (leg) leg.textContent = mot('ticker.legislature', a.legislature ?? 44, a.session ?? 1);

    // --- Qui siège : 124 cases, une par siège, colonne par colonne, dans l'ordre des partis.
    // Teintes de la maquette (noir, rouge, rose, gris) : on lit la PLACE, pas le parti — la
    // légende nomme chaque parti en clair.
    const TEINTES = ['var(--ink)', 'var(--rouge)', 'var(--teinte-3, #F4A08F)', '#9A9A9A', '#D4D4D4'];
    const sieges = (a.sieges ?? []).map((s, i) => ({ ...s, teinte: TEINTES[i] ?? '#D4D4D4' }));
    const total = sieges.reduce((n, s) => n + s.sieges, 0);
    const majorite = Math.floor(total / 2) + 1;
    const cases = sieges.flatMap((s) => Array(s.sieges).fill(s.teinte));
    const zoneSieges = document.querySelector('[data-role="sieges"]');
    if (zoneSieges && total) {
      zoneSieges.innerHTML = `
        <div class="tete-case"><p class="sur-titre sur-titre-noir">${mot('une.quiSiege')}</p><span class="legende">${mot('une.majorite', majorite)}</span></div>
        <p class="grand-chiffre">${total} <span>${mot('une.membres')}</span></p>
        <div class="gaufre" style="--lignes:5">${cases.map((coul, i) => `<i style="background:${coul}"${i === majorite - 1 ? ' class="seuil"' : ''}></i>`).join('')}</div>
        <div class="legende-partis">${sieges
          .map((s) => `<div><span class="pastille-teinte" style="background:${s.teinte}"></span><b>${s.sieges}</b><span>${echapper(selonLangue(s.parti, s.partiFr))}</span></div>`)
          .join('')}</div>`;
    }

    // --- Quatre chiffres, puis où en sont les projets publics.
    const chiffres = [
      [c.projets, 'une.publics', 'une.publicsSous'],
      [a.prives, 'une.prives', 'une.privesSous'],
      [c.votes, 'une.votes', 'une.votesSous'],
      [0, 'une.pub', 'une.pubSous'],
    ];
    const etapes = a.etapes ?? {};
    const totalEtapes = [1, 2, 3, 4, 5].reduce((n, k) => n + (etapes[k] ?? 0), 0);
    // Les quatre chiffres vont dans le bloc de couleur de l'affiche.
    const blocChiffres = document.querySelector('[data-role="chiffres"]');
    if (blocChiffres) blocChiffres.innerHTML = chiffres
      .map(([n, cle, sous]) => `<div title="${echapper(mot(sous))}"><b>${n ?? '—'}</b><span>${mot(cle)}</span></div>`).join('');
    const etat = document.querySelector('[data-role="etat"]');
    if (etat && a.maj) etat.textContent = mot('etat.maj', date(a.maj.slice(0, 10)));
    const drapeau = document.querySelector('[data-role="drapeau"]');
    if (drapeau) {
      drapeau.textContent = mot('etat.drapeau');
      drapeau.href = selonLangue('https://en.wikipedia.org/wiki/Flag_of_Ontario', 'https://fr.wikipedia.org/wiki/Drapeau_franco-ontarien');
    }
    cible.innerHTML = `
      ${totalEtapes ? `<div class="cases case-etapes"><div class="case">
        <h2 class="titre-case">${mot('une.etapesTitre', totalEtapes)}</h2>
        <div class="barre-etapes">${[1, 2, 3, 4, 5]
          .filter((k) => etapes[k])
          .map((k) => `<span class="etape-${k}" style="flex:${etapes[k]}">${etapes[k]}</span>`)
          .join('')}</div>
        <ol class="noms-etapes">${[1, 2, 3, 4, 5]
          .map((k) => `<li><b>0${k}</b> ${mot(`etape.${k}`)}<small>${mot(`une.etapeSous.${k}`)}</small></li>`)
          .join('')}</ol>
      </div></div>` : ''}`;

    // --- Les derniers votes, avec la part des pour et des contre.
    const zv = document.querySelector('[data-role="votes-recents"]');
    if (zv && a.derniersVotes?.length) {
      zv.innerHTML = `<h2 class="titre-case">${mot('une.derniersVotes')}</h2>
        <p class="legende cles-votes"><span class="cle-pour"></span>${mot('une.pour')} <span class="cle-contre"></span>${mot('une.contre')}</p>
        ${a.derniersVotes
          .map((v) => {
            const n = (v.pour ?? 0) + (v.contre ?? 0) || 1;
            const adopte = /carried|adopt/i.test(v.resultatEn ?? '');
            return `<a class="vote-ligne" href="${echapper(selonLangue(v.url, v.urlFr))}" target="_blank" rel="noopener">
              <span class="vote-tete"><b>${echapper(selonLangue(v.sujetEn, v.sujetFr))}</b><em class="${adopte ? '' : 'rejete'}">${echapper(selonLangue(v.resultatEn, v.resultatFr))}</em></span>
              <span class="barre-vote"><span class="pour" style="width:${(100 * v.pour) / n}%"></span><span class="contre" style="width:${(100 * v.contre) / n}%"></span></span>
              <small>${date(v.date)} · ${echapper(selonLangue(v.typeEn, v.typeFr))} · ${mot('une.pourContre', v.pour, v.contre)}</small>
            </a>`;
          })
          .join('')}
        <a class="bouton-trait" href="/votes"><span>${mot('une.tousVotes')}</span> <span aria-hidden="true">→</span></a>`;
    }

    // --- La mission en tableau : ola.org à gauche, ce site à droite.
    const comp = document.querySelector('[data-role="comparatif"]');
    if (comp) {
      const rangs = [1, 2, 3, 4].map((k) => `<tr><td>${mot(`comp.eux.${k}`)}</td><td>${mot(`comp.nous.${k}`)}</td></tr>`).join('');
      comp.innerHTML = `<thead><tr><th>ola.org</th><th>DossierOntario</th></tr></thead><tbody>${rangs}</tbody>`;
    }

    // --- Quatre mots du lexique.
    const zl = document.querySelector('[data-role="lexique-accueil"]');
    const lex = DONNEES.lexique;
    if (zl && lex) {
      const voulus = ['Royal assent', 'Recorded division', 'Private bill', 'Second reading'];
      const entrees = lex.groupes.flatMap((g) => g.entrees).filter((x) => voulus.includes(x.terme.en))
        .sort((x, y) => voulus.indexOf(x.terme.en) - voulus.indexOf(y.terme.en));
      zl.innerHTML = `<div class="case">
        <div class="tete-case"><h2 class="titre-case">${mot('une.lexique')}</h2><a class="lien-rouge" href="/glossary">${mot('une.tousTermes')} →</a></div>
        <div class="grille-4">${entrees
          .map((x) => `<div><h3>${echapper(selonLangue(x.terme.en, x.terme.fr))}</h3><p>${echapper(selonLangue(x.texte.en, x.texte.fr))}</p></div>`)
          .join('')}</div></div>`;
    }

    bandeDefis().then(recentsAccueil, recentsAccueil);
    nouvellesAccueil(a);
  };

  // « What's new » et « Petitions », côte à côte, comme « Quoi de neuf » et « Pétitions » sur
  // DossierQuébec. Tout vient de apercu.json (build-site-data.js).
  // L'accueil garde les 7 derniers jours d'activité (comptés depuis la plus récente) et au plus
  // 8 lignes ; le reste est dans les Archives.
  function neufRecent(jours) {
    if (!jours.length) return [];
    const fin = new Date(jours[0].date + 'T00:00:00Z'); fin.setUTCDate(fin.getUTCDate() - 6);
    const debut = fin.toISOString().slice(0, 10);
    let reste = 8;
    return jours.filter((x) => x.date >= debut).map((x) => {
      const lignes = x.lignes.slice(0, Math.max(reste, 0)); reste -= lignes.length;
      return { ...x, lignes, autres: lignes.length < x.lignes.length ? 0 : x.autres };
    }).filter((x) => x.lignes.length);
  }

  function nouvellesAccueil(a) {
    const zone = document.querySelector('[data-role="nouvelles"]');
    if (!zone || !a) return;

    // --- Dernières motions (Martin, 19 nov. 2026) : remplace « Quoi de neuf », qui répétait
    // « Projets de loi récemment actifs ». Les votes nominatifs sur des motions (apercu.json →
    // motions), 5 à la fois, « 5 de plus » ensuite. Rien d'inventé : numéro, auteur·e, résultat,
    // décompte et le lien vers le vote sur ola.org.
    const motions = a.motions ?? [];
    let montrees = 5;
    const ligneMotion = (m) => {
      const adoptee = /carried/i.test(m.resultatEn ?? '');
      return `<li><b>${echapper(selonLangue(m.sujetEn, m.sujetFr))}</b> <span class="legende">· ${mot('motions.par', echapper(selonLangue(m.parEn, m.parFr)))}</span><br>
        <span class="motion-res ${adoptee ? 'motion-adoptee' : 'motion-rejetee'}">${echapper(selonLangue(m.resultatEn, m.resultatFr))}</span>
        <span class="legende">${mot('motions.pour', m.pour, m.contre)} · ${date(m.date)}</span>
        <a class="lien-source" href="${echapper(selonLangue(m.url, m.urlFr ?? m.url))}" target="_blank" rel="noopener">${mot('motions.lire')}</a></li>`;
    };
    const dessinerMotions = () => {
      const z = zone.querySelector('[data-role="neuf"]');
      z.innerHTML = `<ul class="liste-neuf liste-motions">${motions.slice(0, montrees).map(ligneMotion).join('')}</ul>
        ${montrees < motions.length ? `<button type="button" class="bouton-trait motions-plus" data-mesure="on-motions-plus"><span>${mot('motions.plus')}</span> <span aria-hidden="true">↓</span></button>` : ''}`;
      z.querySelector('.motions-plus')?.addEventListener('click', () => { montrees += 5; dessinerMotions(); });
    };
    if (motions.length) dessinerMotions();

    // --- Pétitions : ce qui existe en Ontario, c'est-à-dire des pétitions sur papier.
    const p = a.petitions;
    const zp = document.querySelector('[data-role="petitions"]');
    if (zp) zp.innerHTML = p
      ? `<p class="courant">${mot('petitions.comment')}</p>
        <p class="petitions-chiffres">${mot('petitions.chiffres', p.sujets, p.presentations, p.repondues)}</p>
        <ul class="liste-petitions">${p.recentes
          .map(
            (x) => `<li>
              <span class="legende">No. ${x.numero}</span>
              <b>${echapper(x.sujet)}</b>
              <span class="legende">${mot('petitions.presentee', echapper(x.membre), date(x.depot))} · ${
                x.reponse ? mot('petitions.repondue', date(x.reponse)) : mot('petitions.attente')
              }</span>
            </li>`
          )
          .join('')}</ul>
        ${langue === 'fr' ? `<p class="legende avis-ia">${mot('petitions.anglais')}</p>` : ''}
        <div class="actions-petitions"><a class="bouton-source" href="${selonLangue(
          'https://www.ola.org/en/get-involved/petitions',
          'https://www.ola.org/fr/participer/petitions'
        )}" target="_blank" rel="noopener">${mot('petitions.bouton')} →</a>
        <a class="lien-source" href="${echapper(p.source)}" target="_blank" rel="noopener">${mot('petitions.index')} →</a></div>`
      : `<p class="courant">${mot('petitions.comment')}</p>`;

    zone.hidden = false;
  }

  // Sous la bande jaune, comme sur DossierQuébec : les quatre projets qui ont bougé le plus
  // récemment, avec EXACTEMENT la carte de la page des projets (carteProjet) — elle s'ouvre
  // d'un clic, montre le résumé en clair, le bouton « challenger » et le partage.
  async function recentsAccueil() {
    const zone = document.querySelector('[data-role="recents"]');
    if (!zone) return;
    const projets = DONNEES.bills?.projets ?? (await chargerProjets());
    if (!projets) return;
    const liste = zone.querySelector('[data-role="recents-liste"]');
    const dessiner = () => {
      liste.innerHTML = [...projets]
        .sort((a, b) => (b.derniereActivite ?? '').localeCompare(a.derniereActivite ?? ''))
        .slice(0, 4)
        // 28 déc. 2026 (Martin) : les rangées de DossierNBrunswick, qui se déplient sur place ;
        // la première est ouverte, une seule à la fois.
        .map((p, i) => `<details class="nb-ligne" data-numero="${echapper(p.numero)}"${i === 0 ? ' open' : ''}>
          <summary><span class="nb-ligne-num">${selonLangue('No.', 'N°')} ${echapper(p.numero)}</span>
            <span class="nb-ligne-titre">${enBrefDe(p) ? `<span class="sur-titre-officiel">${titreOfficiel(p)}</span><span class="enbref-tag">${echapper(mot('projet.enBref'))} · </span>${echapper(enBrefDe(p))}` : titreOfficiel(p)}</span>
            <span class="nb-ligne-etape${p.etape === 5 ? ' nb-ligne-sanctionne' : ''}">${mot(`etape.${p.etape || 1}`)}</span>
            <svg class="nb-ligne-fleche" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></summary>
          <div class="nb-ligne-corps"><div><div class="nb-ligne-sur">${mot('recents.clair')}</div><div data-role="points"></div></div>
            <div class="nb-ligne-meta">${p.derniereActivite ? `<div>${date(p.derniereActivite)}</div>` : ''}<a href="${echapper(lienProjet(p))}">${mot('recents.fiche')}</a></div></div>
        </details>`)
        .join('');
      const remplir = async (d) => {
        const z = d.querySelector('[data-role="points"]');
        if (z.dataset.rempli) return;
        z.dataset.rempli = '1';
        const n = d.dataset.numero;
        const r = (await chargerResumes(langue))?.[n] ?? (langue === 'fr' ? (await chargerResumes('en'))?.[n] : null);
        const points = r ? (r.p?.length ? r.p : (r.a ?? []).map((x) => x.t)) : [];
        z.innerHTML = points.length ? `<ul>${points.slice(0, 3).map((x) => `<li>${echapper(x)}</li>`).join('')}</ul>` : `<p>${mot('projet.sansResume')}</p>`;
      };
      const lignes = [...liste.querySelectorAll('details')];
      lignes.forEach((d) => {
        if (d.open) remplir(d);
        d.addEventListener('toggle', () => {
          if (!d.open || !d.isConnected) return;
          remplir(d);
          lignes.forEach((x) => { if (x !== d) x.open = false; });
        });
      });
    };
    dessiner();
    zone.hidden = false;
  }

  // ---------------------------------------------------------------- la bande des projets challengés
  // Comme sur l'accueil de DossierQuébec : les projets que des gens ont challengés, les plus
  // demandés d'abord, trois à la fois, avec le compteur, le bouton et le partage. L'accueil ne
  // charge pas les projets : bills.json (15 ko compressés) n'est demandé que s'il y a au
  // moins une demande à afficher.
  let _projetsP = null;
  const chargerProjets = () =>
    (_projetsP ??= fetch('/data/site/bills.json')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((d) => { if (!d) _projetsP = null; return d?.projets ?? null; }));

  async function bandeDefis() {
    const bande = document.querySelector('[data-role="defis"]');
    if (!bande) return;
    if (!(await chargerDefi())) return;   // table absente : la bande reste cachée
    const liste = bande.querySelector('[data-role="defis-liste"]');
    let page = 0;

    const dessiner = async () => {
      const demandes = [...DEFI.comptes].filter(([, n]) => n > 0);
      if (!demandes.length) {
        // Personne n'a encore rien demandé : on le dit, et on montre où le faire. Seulement
        // parce que les totaux ONT été lus — sinon la bande serait restée cachée.
        liste.innerHTML = `<div class="defis-vide"><p class="courant">${mot('defis.vide')}</p>
          <a class="bouton-defi" href="/bills">${mot('defis.aller')} →</a></div>`;
        bande.hidden = false;
        return;
      }
      const projets = await chargerProjets();
      if (!projets) return;
      const parNumero = new Map(projets.map((p) => [String(p.numero), p]));
      const cartes = demandes
        .map(([numero, n]) => ({ n, p: parNumero.get(numero) }))
        .filter((x) => x.p)
        .sort((a, b) => b.n - a.n || String(a.p.numero).localeCompare(String(b.p.numero), 'en', { numeric: true }))
        .slice(0, 9);
      const pages = Math.ceil(cartes.length / 3);
      page = Math.min(page, pages - 1);

      liste.innerHTML = `
        ${pages > 1 ? `<button class="bouton-defi defis-plus" data-role="defis-plus">${mot('defis.plus')} →</button>` : ''}
        <div class="defis-grille">${cartes
          .slice(page * 3, page * 3 + 3)
          .map(({ n, p }) => {
            const numero = String(p.numero);
            const fait = DEFI.miens.has(numero);
            const etape = p.etape === 5 ? mot('projets.sanctionne') : mot(`groupe.${p.etape}`);
            return `<article class="defi-carte" data-numero="${echapper(numero)}">
              <div class="defi-carte-tete">
                <span class="defi-numero">${mot('defis.numero', numero)}</span>
                <span class="pastille pastille-defi">🔥 ${n}</span>
              </div>
              ${(() => {
                const c = enBrefDe(p);
                if (!c) return `<h3 class="defi-carte-titre">${echapper(selonLangue(p.titreEn, p.titreFr))}</h3>`;
                return `<div class="sur-titre-officiel">${titreOfficiel(p)}</div>`
                  + `<h3 class="defi-carte-titre defi-enbref"><span class="enbref-tag">${echapper(mot('projet.enBref'))} · </span>${echapper(c)}</h3>`;
              })()}
              <p class="defi-etape">${echapper(etape)}</p>
              ${
                p.etape < 5
                  ? `<button class="bouton-defi ${fait ? 'actif' : ''}" data-defi="${echapper(numero)}">${
                      !DEFI.usager ? mot('defi.connexion') : fait ? mot('defi.retirer') : mot('defi.demander')
                    }</button>`
                  : ''
              }
              <div class="partage">${boutonsPartage()}</div>
            </article>`;
          })
          .join('')}</div>`;
      bande.hidden = false;
    };

    // Un seul écouteur pour toute la bande. Un clic sur la carte (hors bouton) mène à la
    // carte complète du projet, sur la page des projets.
    liste.addEventListener('click', async (e) => {
      const b = e.target.closest('button');
      const carte = e.target.closest('.defi-carte');
      if (!b) {
        if (carte) location.href = `/bill/${encodeURIComponent(String(carte.dataset.numero).toLowerCase())}`;
        return;
      }
      if (b.dataset.role === 'defis-plus') {
        page = (page + 1) % Math.ceil([...DEFI.comptes].filter(([, n]) => n > 0).length / 3 || 1);
        return dessiner();
      }
      const numero = carte?.dataset.numero;
      if (b.dataset.defi) {
        if (!DEFI.usager) return ouvrirConnexion();
        b.disabled = true;
        await basculerDefi(b.dataset.defi);
        return dessiner();
      }
      if (b.dataset.partage && numero) {
        const p = (await chargerProjets())?.find((x) => String(x.numero) === numero);
        partager(numero, selonLangue(p?.titreEn, p?.titreFr) ?? '', b.dataset.partage, b, p);
      }
    });

    await dessiner();
  }

  // ---------------------------------------------------------------- la carte d'un projet
  // Partagée par la page des projets et l'accueil (« Recently active bills ») : une seule carte,
  // pas deux copies qui divergent.
  function carteProjet(p, recent = false, surPage = false) {
    const court = enBrefDe(p);
    const titre = court || selonLangue(p.titreEn, p.titreFr);
    // Sur la pastille, du langage clair (la charte l'exige) ; l'état officiel, mot
    // pour mot, reste affiché juste en dessous.
    const statut = selonLangue(p.statutEn, p.statutFr) ?? p.statutDerniereEtape;
    const etiquette =
      p.etape === 5 ? mot('projets.sanctionne') : p.etape === 1 ? mot('etape.1') : mot('projets.encours');
    const pastille =
      p.etape === 5 ? 'pastille-sanctionne' : p.etape >= 2 ? 'pastille-encours' : '';
    const etapes = [1, 2, 3, 4, 5]
      // Comme sur DQ : les étapes passées pleines, l'étape ACTUELLE en jaune, les suivantes
      // en creux. Avant, les cinq étaient pleines pour une loi sanctionnée : on ne voyait pas
      // où le projet s'était arrêté.
      .map((n) => `<div class="etape ${p.etape > n ? 'franchie' : p.etape === n ? 'courante' : ''}">${mot(`etape.${n}`)}</div>`)
      .join('');
    const lien = selonLangue(p.url, p.urlFr);
    const parti = selonLangue(p.parrainParti, p.parrainPartiFr);
    const pastilleParti = parti
      ? `<span class="pastille pastille-parti" style="background:${echapper(p.parrainCouleur ?? '#8B8578')};
           border-color:${echapper(p.parrainCouleur ?? '#8B8578')}; color:${texteSurParti(p.parrainCouleur)}"
           title="${echapper(parti)}">${echapper(sigleParti(parti))}</span>`
      : '';
    // La note explicative reste PLIÉE. Dépliée sur chaque carte, elle donnait 191 pavés de
    // prose juridique à la file : la liste ne se parcourait plus, et l'extrait coupé à 260
    // signes s'arrêtait au milieu d'une phrase. Pliée, la liste se lit ; dépliée, la note
    // est entière et le texte officiel est à un clic.
    // Même plan que la carte de DossierQuébec : une carte PLEINE LARGEUR par projet. En
    // grille de trois, une carte ouverte devenait un couloir de texte de 400 px de large à
    // côté de deux cartes vides, et les cinq étapes se cassaient sur deux lignes. Fermée :
    // numéro, titre, parrain, pastilles, étapes. Ouverte : le texte à gauche (résumé, puis
    // note officielle), l'état du projet et la sortie vers ola.org à droite.
    // Une législature terminée (?archives=N) ne se challenge plus : ni bouton ni compteur.
    const nDefi = ARCHIVE ? 0 : DEFI.comptes.get(String(p.numero)) ?? 0;
    return `<article class="carte carte-projet" data-numero="${echapper(p.numero)}">
      <div class="projet-tete">
        <a class="numero" href="${echapper(lienProjet(p))}" title="${mot('projet.lienPage')}">${echapper(p.numero)}</a>
        <div class="projet-tete-texte">
          ${court ? surTitreOfficiel(p, surPage ? 'h1' : 'p') : ''}
          <h3 class="carte-titre${court ? ' carte-enbref' : ''}"><a class="lien-titre" href="${echapper(lienProjet(p))}">${court ? `<span class="enbref-tag">${echapper(mot('projet.enBref'))} · </span>` : ''}${echapper(titre)}</a></h3>
          <p class="legende">${mot('projet.parraine')} ${echapper(p.parrains.join(', '))}${
            // En mode « activité récente », la date est ce qu'on vient voir : elle monte dans
            // la tête de la carte au lieu d'attendre qu'on l'ouvre.
            recent && p.derniereActivite ? ` · <b class="date-activite">${mot('projet.derniere')} : ${date(p.derniereActivite)}</b>` : ''
          }</p>
        </div>
        <div class="projet-pastilles">
          ${nDefi ? `<span class="pastille pastille-defi">${mot('defi.compte', nDefi)}</span>` : ''}
          ${pastilleParti}
          ${p.type === 'prive' ? `<span class="pastille">${mot('projets.prive')}</span>` : ''}
          ${p.omnibus ? `<span class="pastille pastille-omnibus" title="${mot('projet.omnibusAide')}">${mot('projet.omnibus', p.omnibus)}</span>` : ''}
          <span class="pastille ${pastille}">${echapper(etiquette)}</span>
        </div>
      </div>
      <div class="etapes">${etapes}</div>
      <details class="projet-detail">
        <summary>${mot('projet.ouvrir')}</summary>
        <div class="projet-detail-corps">
          <div class="projet-texte">
            <!-- La note explicative de l'Assemblée n'est plus reprise ici (24 sept. 2026) :
                 sous le résumé, c'était un mur de prose juridique en double d'une page
                 qu'ola.org publie déjà, à un clic du bouton à droite. -->
            <div class="zone-resume" data-numero="${echapper(p.numero)}"></div>
            ${caseLois(p)}
            ${caseVotes(p)}
          </div>
          <aside class="projet-cote">
            <!-- Challenger et partager en tête de la colonne : on les voit sans descendre. -->
            ${
              // Challenger : seulement un projet qui n'est pas devenu loi, et seulement quand
              // la table existe (DEFI.dispo). Voir chargerDefi().
              !ARCHIVE && DEFI.dispo && p.etape < 5
                ? `<div class="defi">
                    <p class="legende defi-indice">${DEFI.usager ? mot('defi.indice') : mot('defi.indiceAnonyme')}${
                      DEFI.usager ? ` <button class="lien-mini" data-role="deconnexion">${mot('defi.deconnexion')}</button>` : ''
                    }</p>
                    <button class="bouton-defi ${DEFI.miens.has(String(p.numero)) ? 'actif' : ''}" data-defi="${echapper(p.numero)}">${
                      !DEFI.usager ? mot('defi.connexion') : DEFI.miens.has(String(p.numero)) ? mot('defi.retirer') : mot('defi.demander')
                    }</button>
                  </div>`
                : ''
            }
            <div class="partage">${boutonsPartage()}</div>
            ${boutonCafe(langue !== 'fr')}
            <h4 class="sous-titre">${mot('projet.derniere')}</h4>
            <div class="boite-activite">
              ${p.derniereActivite ? `<b>${date(p.derniereActivite)}</b>` : ''}
              ${statut ? `<span>${echapper(statut)}</span>` : ''}
              ${p.votes ? `<span>${mot('projet.compteVotes', p.votes)}</span>` : ''}
            </div>
            <a class="bouton-source" href="${echapper(lien)}" target="_blank" rel="noopener">${mot('projet.source')} →</a>
          </aside>
        </div>
      </details>
    </article>`;
  }

  // Les résumés en clair vivent dans data/site/resumes-<langue>.json et n'arrivent qu'au
  // premier pli ouvert : dans bills.json, ils faisaient presque doubler le poids de la page
  // (voir build-site-data.js). Ils passent AVANT la note officielle — c'est ce qu'on vient
  // chercher —, et la note reste dessous, mot pour mot : le résumé y mène, il ne la remplace pas.
  // La boîte des votes d'un projet (comme DossierQuébec) : le décompte du dernier vote dans le
  // titre, sans clic ; les cartes de vote, du plus ancien au plus récent, dessinées comme sur
  // /votes, et les noms chargés seulement à l'ouverture (votes-projets.json).
  const etapeVote = (t) => (t ?? '').replace(/^Vote (on|de la|du|de l’|de l')\s*/i, '').replace(/^./, (c) => c.toUpperCase());
  // Lois et règlements touchés (7 nov. 2026), la boîte bill-lois de DossierQuébec. Le français
  // vient de la version française d'ola.org ; sans elle, la liste reste en anglais, balisée telle.
  function caseLois(p) {
    const liste = (langue === 'fr' && p.lf) || p.le;
    if (!liste?.length) return '';
    const lg = langue === 'fr' && !p.lf ? ' lang="en"' : '';
    return `<details class="bill-lois">
      <summary>${mot('projet.boiteLois', liste.length)}</summary>
      <ul${lg}>${liste.map((l) => `<li>${echapper(l)}</li>`).join('')}</ul>
      <p class="legende bill-lois-note">${mot('projet.loisNote')}</p>
    </details>`;
  }

  function caseVotes(p) {
    const r = p.vr;
    if (!r?.n) return '';
    // Format de Martin (DQ a9bbb02) : « titre : pour / contre », puis (étape · N votes) s'il y en a
    // plusieurs. L'Ontario ne consigne pas d'abstention : deux nombres, dans l'ordre du titre.
    const deuxPoints = langue === 'fr' ? ' :' : ':';
    const suite = r.n > 1 ? ` <span class="legende">(${echapper(etapeVote(selonLangue(r.en, r.fr)))} · ${mot('projet.compteVotes', r.n)})</span>` : '';
    return `<details class="boite-votes bill-votes" data-numero="${echapper(p.numero)}">
      <summary><span class="boite-votes-titre">${mot('projet.boiteVotes')}</span>${deuxPoints} <b>${r.pour} / ${r.contre}</b>${suite}</summary>
      <div class="zone-votes-projet"></div>
    </details>`;
  }

  async function remplirVotesProjet(details) {
    const zone = details.querySelector('.zone-votes-projet');
    if (!zone || zone.dataset.rempli) return;
    zone.dataset.rempli = '1';
    const d = await chargerVotesProjets();
    if (!d) { delete zone.dataset.rempli; return; }
    const liste = d.projets?.[details.dataset.numero] ?? [];
    const nom = (id) => d.noms?.[id] ?? [id, null, null, null];
    const colonne = (v, camp) => {
      const noms = v.votants.filter((x) => x[1] === camp).map((x) => {
        const [n, couleur, , , ancien] = nom(x[0]);
        return `<li><span class="puce-parti" style="background:${echapper(couleur ?? '#8B8578')}" aria-hidden="true"></span>${echapper(n)}${
          ancien ? ` <span class="legende">· ${mot('votes.ancien')}</span>` : ''}</li>`;
      }).join('');
      return `<div class="colonne-votants"><h4 class="tete-${camp}">${mot(`votes.${camp}`)} — ${camp === 'pour' ? v.pour : v.contre}</h4><ul>${noms}</ul></div>`;
    };
    const partis = (v) => {
      const m = new Map();
      for (const [id, camp] of v.votants) {
        const [, couleur, en, fr] = nom(id);
        const n = selonLangue(en, fr) ?? '—';
        if (!m.has(n)) m.set(n, { n, couleur: couleur ?? '#8B8578', pour: 0, contre: 0 });
        m.get(n)[camp]++;
      }
      return [...m.values()].sort((a, b) => b.pour + b.contre - (a.pour + a.contre)).map((x) => `<div class="parti-boite">
          <h4 style="background:${echapper(x.couleur)}">${echapper(x.n)}</h4>
          <dl><dt>${mot('votes.pour')}</dt><dd class="pour">${x.pour}</dd><dt>${mot('votes.contre')}</dt><dd class="contre">${x.contre}</dd></dl>
        </div>`).join('');
    };
    const barre = (v) => {
      const t = (v.pour ?? 0) + (v.contre ?? 0);
      if (!t) return '';
      const part = (n) => `${((n / t) * 100).toFixed(1)}%`;
      return `<div class="barre-proportion" role="img" aria-label="${mot('votes.pour')} ${v.pour}, ${mot('votes.contre')} ${v.contre}">
        <span class="part-pour" style="width:${part(v.pour)}"></span><span class="part-contre" style="width:${part(v.contre)}"></span></div>`;
    };
    zone.innerHTML = liste.map((v) => {
      const adopte = /^Carried|^Adopt/i.test(v.resultatEn ?? v.resultatFr ?? '');
      return `<details class="carte carte-vote-projet">
        <summary class="vote-entete">
          <span class="pastille ${adopte ? 'pastille-adopte' : 'pastille-rejete'}">${echapper(selonLangue(v.resultatEn, v.resultatFr) ?? '')}</span>
          <h3 class="carte-titre">${echapper(etapeVote(selonLangue(v.typeEn, v.typeFr)) || mot('votes.titre'))}</h3>
          <span class="vote-comptes"><b class="pour">${v.pour}</b> ${mot('votes.pour')} <b class="contre">${v.contre}</b> ${mot('votes.contre')}</span>
        </summary>
        <p class="legende">${echapper([date(v.date), mot('votes.nominatif')].filter(Boolean).join(' · '))}</p>
        ${barre(v)}
        <div class="partis">${partis(v)}</div>
        <div class="colonnes-votants">${colonne(v, 'pour')}${colonne(v, 'contre')}</div>
        <a class="bouton bouton-jaune" href="${echapper(selonLangue(v.url, v.urlFr))}" target="_blank" rel="noopener">${mot('votes.page')}</a>
      </details>`;
    }).join('') + `<p class="legende note-vote">${mot('votes.absences')}</p>`;
  }

  async function remplirResume(details) {
    const zone = details.querySelector('.zone-resume');
    if (!zone || zone.dataset.rempli) return;
    zone.dataset.rempli = '1';   // posé tout de suite : deux ouvertures rapides ne chargent qu'une fois
    const numero = zone.dataset.numero;
    const donnees = await chargerResumes(langue);
    if (!donnees) { delete zone.dataset.rempli; return; }   // réseau : on réessaiera au prochain pli
    let r = donnees[numero];
    let enAnglais = false;
    // 52 projets n'ont pas de texte français sur ola.org, donc pas de résumé français. On
    // montre alors l'anglais, en le disant, plutôt que rien ou une traduction maison.
    if (!r && langue === 'fr') {
      r = (await chargerResumes('en'))?.[numero];
      enAnglais = !!r;
    }
    // Un projet tout juste déposé n'a pas encore son résumé (il s'écrit au rafraîchissement
    // du matin) : on le dit, plutôt qu'une colonne vide.
    if (!r) {
      zone.innerHTML = `<p class="legende avis-ia">${mot('projet.sansResume')}</p>`;
      return;
    }
    const lg = enAnglais ? ' lang="en"' : '';
    // Loi omnibus : un aperçu, puis chaque annexe sous le nom de la loi qu'elle touche.
    const annexes = (r.a ?? [])
      .map((a) => `<h5 class="annexe-titre"${lg}><span>${mot('projet.annexe', a.n)}</span> ${echapper(a.t)}</h5>
        <ul class="resume"${lg}>${a.p.map((x) => `<li>${echapper(x)}</li>`).join('')}</ul>`)
      .join('');
    zone.innerHTML = `<h4 class="sous-titre">${mot('projet.resume')}</h4>
      ${r.a ? `<p class="avis-omnibus">${mot('projet.omnibusAvis', r.a.length)}</p>` : ''}
      ${r.p.length ? `<ul class="resume"${lg}>${r.p.map((x) => `<li>${echapper(x)}</li>`).join('')}</ul>` : ''}
      ${annexes}`
      + `
      <p class="legende avis-ia">${mot('projet.resumeIA')}${r.t ? ` ${mot('projet.resumeTronque')}` : ''}${
        enAnglais ? ` ${mot('projet.resumeAnglais')}` : ''
      }</p>`;
  }

  // Branche une zone qui contient des cartes de projet (page des projets, accueil) : le
  // résumé au premier pli, le clic n'importe où sur la carte, et ses boutons. Une seule fois
  // par zone ; `redessiner` refait la liste après un challenge ou une déconnexion.
  // La première carte visible (hors d'un groupe fermé) est ouverte d'office (Martin, 16 nov. 2026).
  function ouvrirPremiere(cible) {
    const c = [...cible.querySelectorAll('.carte-projet .projet-detail')]
      .find((d) => !d.closest('.carte-projet').parentElement.closest('details:not([open])'));
    if (c) c.open = true;
  }

  function brancherCartes(cible, projets, redessiner) {
    // « toggle » ne remonte pas dans le DOM : on l'écoute en phase de capture, une seule fois
    // pour toute la section, même si la vue est redessinée (changement de langue, filtres).
    if (!cible.dataset.ecouteResumes) {
      cible.dataset.ecouteResumes = '1';
      cible.addEventListener('toggle', (e) => {
        if (e.target.matches?.('.projet-detail') && e.target.open) {
          remplirResume(e.target);
          // Une carte à la fois (Martin, 16 nov. 2026) : en ouvrir une ferme celle qui était ouverte.
          cible.querySelectorAll('.projet-detail[open]').forEach((x) => { if (x !== e.target) x.open = false; });
        }
        if (e.target.matches?.('.boite-votes') && e.target.open) remplirVotesProjet(e.target);
      }, true);
      // Un clic N'IMPORTE OÙ sur la carte l'ouvre ou la ferme, comme sur DossierQuébec — pas
      // seulement sur la petite ligne « What this bill does » en bas. Sauf sur un lien ou un
      // bouton (ils font leur travail), sur la ligne du pli elle-même (le navigateur s'en
      // charge déjà), et quand on vient de sélectionner du texte pour le copier.
      cible.addEventListener('click', (e) => {
        const carte = e.target.closest?.('.carte-projet');
        // Comme DQ : un clic dans la liste des lois ne ferme pas la carte ; ailleurs que sur le +
        // ou un lien, il ouvre ou ferme la liste, et seulement elle.
        const lois = e.target.closest?.('.bill-lois');
        if (lois) {
          if (!e.target.closest('summary, a')) lois.open = !lois.open;
          return;
        }
        if (!carte || e.target.closest('a, button, summary, .boite-votes')) return;
        if (String(window.getSelection?.() ?? '').trim()) return;
        const pli = carte.querySelector('.projet-detail');
        if (pli) pli.open = !pli.open;
      });
    }

    // Les boutons d'une carte : challenger, se déconnecter, partager.
    const rouvrir = (numero) => {
      const c = cible.querySelector(`.carte-projet[data-numero="${CSS.escape(numero)}"] .projet-detail`);
      if (c) c.open = true;
    };
    if (!cible.dataset.ecouteBoutons) {
      cible.dataset.ecouteBoutons = '1';
      cible.addEventListener('click', async (e) => {
        const b = e.target.closest?.('button');
        if (!b) return;
        const carte = b.closest('.carte-projet');
        const numero = carte?.dataset.numero;
        if (b.dataset.defi) {
          if (!DEFI.usager) return ouvrirConnexion();
          b.disabled = true;
          await basculerDefi(b.dataset.defi);
          redessiner();
          rouvrir(b.dataset.defi);
        } else if (b.dataset.role === 'deconnexion') {
          try { await (await clientSupabase()).auth.signOut(); } catch (err) {}
          DEFI.usager = null;
          DEFI.miens = new Set();
          redessiner();
          if (numero) rouvrir(numero);
        } else if (b.dataset.partage && numero) {
          const p = projets.find((x) => String(x.numero) === numero);
          partager(numero, selonLangue(p?.titreEn, p?.titreFr) ?? '', b.dataset.partage, b, p);
        }
      });
    }
  }

  VUES.projets = () => {
    const cible = document.querySelector('section[data-vue="projets"]');
    const projets = DONNEES.bills?.projets;
    if (!cible || !projets) return;

    let filtre = 'tous';
    // L'étape (devenu loi / en cours) se combine avec le type : « du gouvernement » ET
    // « devenus lois », par exemple. Un second clic sur l'étape la retire.
    let statut = '';
    const STATUTS = ['sanctionne', 'encours'];
    // « Recent activity » : un MODE d'affichage, pas un filtre de plus. Il se combine avec
    // les filtres (projets du gouvernement les plus récemment actifs, par exemple) et
    // remplace le classement par étape par une liste du plus récent au plus ancien.
    let recent = true;   // Martin, 16 nov. 2026 : « Activité récente » par défaut
    let recherche = '';
    // ?sponsor=Doug Ford (lien « N bills sponsored » d'une carte de député·e) : la recherche se
    // remplit de ce nom et la liste ne garde QUE ses projets. Même rapprochement que cleNom()
    // de scrapers/ola.js : « Ford, Hon. Doug » = « Doug Ford ». Modifier la recherche le retire.
    const cleNom = (nom) => {
      const s = (nom ?? '').replace(/\b(The Honourable|L[’']honorable|Hon\.)\s*/gi, '').trim();
      let famille, prenoms;
      if (s.includes(',')) [famille, prenoms = ''] = s.split(',');
      else { const mots = s.split(/\s+/).filter(Boolean); famille = mots.pop() ?? ''; prenoms = mots.join(' '); }
      const utiles = (c) => c.split(/\s+/).map((x) => x.trim()).filter((x) => x && !/^[A-Za-zÀ-ÿ]\.$/.test(x));
      const norm = (x) => (x ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
      return `${norm(utiles(prenoms)[0])}|${norm(utiles(famille).pop())}`;
    };
    const sponsorDemande = new URLSearchParams(location.search).get('sponsor');
    let parrain = sponsorDemande ? cleNom(sponsorDemande) : '';

    const carte = (p) => carteProjet(p, recent);
    // 5 cartes par groupe, puis un bouton « +10 » qui dévoile les 10 suivantes, et ainsi de
    // suite : les cartes cachées sont déjà dans la page, le bouton ne fait que les montrer.
    // Chaque groupe se replie derrière son titre, comme sur la page Député·e·s : la liste
    // entière faisait défiler 191 cartes. On retient les groupes ouverts d'un dessin à
    // l'autre (filtres, langue) ; une recherche ouvre tous ceux qui ont un résultat.
    const ouverts = new Set();
    const pli = (cle, titre, compte, liste) =>
      `<details class="section-pli pli-projets" data-cle="${cle}" ${recherche || ouverts.has(cle) ? 'open' : ''}>
        <summary class="tete-section"><h2 class="grand-titre">${titre}</h2><span class="legende">${compte}</span></summary>
        ${paquet(liste)}
      </details>`;
    const paquet = (liste) =>
      `<div class="liste-projets">${liste
        .map((p, i) => (i < 5 ? carte(p) : carte(p).replace('<article', '<article hidden')))
        .join('')}</div>${liste.length > 5 ? `<button class="filtre plus-projets" data-role="plus">${mot('projets.plus', Math.min(10, liste.length - 5), liste.length - 5)}</button>` : ''}`;



    const retenu = (p, f) =>
      f === 'tous' ||
      (f === 'omnibus'
        ? p.omnibus > 0
        : f === 'defis'
        ? (DEFI.comptes.get(String(p.numero)) ?? 0) > 0
        : f === 'sanctionne' ? p.etape === 5 : f === 'encours' ? p.etape < 5 : p.typeProjet === f);

    // Les résumés de la langue affichée, demandés à la première vraie recherche.
    let resumesCherches = null;
    const texteResume = (r) => (r == null ? '' : typeof r === 'object' ? Object.values(r).map(texteResume).join(' ') : String(r));

    const dessinerBase = () => {
      // Le compte du filtre « 🔥 Challenged » suit les demandes qu'on ajoute ou retire.
      const puceDefis = cible.querySelector('[data-filtre="defis"]');
      if (puceDefis && !puceDefis.hidden) puceDefis.querySelector('.compte').textContent = projets.filter((p) => retenu(p, 'defis')).length;
      // Les comptes des étapes suivent le type choisi : ils disent ce qu'un clic montrera.
      for (const s of STATUTS) {
        const b = cible.querySelector(`[data-statut="${s}"] .compte`);
        if (b) b.textContent = projets.filter((p) => retenu(p, filtre) && retenu(p, s)).length;
      }
      // « bill 12 », « bill no. 12 », « pl 12 », « projet de loi n° 12 » : le projet 12 et rien d'autre.
      const numCherche = (/^(?:(?:bill|pl|projet de loi)\s*(?:n[°ºo]?\.?\s*)?|n[°ºo]\.?\s*)((?:pr)?\d+)$/.exec(recherche) ?? [])[1] ?? null;
      const visibles = projets.filter((p) => {
        const texte = recherche && !numCherche
          ? `${p.numero} ${p.titreEn} ${p.titreFr ?? ''} ${p.enBref?.en ?? ''} ${p.enBref?.fr ?? ''} ${texteResume(resumesCherches?.[p.numero])}`.toLowerCase()
          : '';
        const cherche = parrain ? p.parrains.some((n) => cleNom(n) === parrain)
          : !recherche || (numCherche ? String(p.numero).toLowerCase() === numCherche : texte.includes(recherche));
        return retenu(p, filtre) && (!statut || retenu(p, statut)) && cherche;
      });
      cible.querySelector('[data-role="compte"]').textContent = mot('projets.compte', visibles.length);

      if (recent) {
        // Du plus récemment actif au plus ancien, sous une tête par mois : l'œil a où se
        // poser, et on voit d'un coup si la Chambre a siégé ce mois-là. Un projet sans date
        // d'activité connue va à la fin, sous sa propre tête, plutôt que d'être daté au hasard.
        const tries = [...visibles].sort((a, b) => (b.derniereActivite ?? '').localeCompare(a.derniereActivite ?? ''));
        const parMois = new Map();
        for (const p of tries) {
          const cle = p.derniereActivite ? p.derniereActivite.slice(0, 7) : '';
          if (!parMois.has(cle)) parMois.set(cle, []);
          parMois.get(cle).push(p);
        }
        const nomMois = (cle) =>
          cle
            ? new Date(`${cle}-15T12:00:00`).toLocaleDateString(langue === 'fr' ? 'fr-CA' : 'en-CA', { month: 'long', year: 'numeric' })
            : mot('projets.sansDate');
        cible.querySelector('[data-role="liste"]').innerHTML = tries.length
          ? [...parMois]
              .map(
                ([cle, liste]) => pli(`mois-${cle}`, nomMois(cle), mot('projets.compte', liste.length), liste)
              )
              .join('')
          : `<p class="courant">${mot('projets.aucun')}</p>`;
        return;
      }

      // Rangés par étape franchie, de la sanction royale au simple dépôt : sans ces
      // têtes de groupe, 191 cartes se suivent sans que l'œil ait où se poser.
      const groupes = [5, 4, 3, 2, 1]
        .map((etape) => ({
          etape,
          projets: visibles
            .filter((p) => p.etape === etape)
            .sort((a, b) => (b.derniereActivite ?? '').localeCompare(a.derniereActivite ?? '')),
        }))
        .filter((g) => g.projets.length);

      cible.querySelector('[data-role="liste"]').innerHTML = groupes.length
        ? groupes
            .map(
              (g) => pli(`etape-${g.etape}`, mot(`groupe.${g.etape}`), mot('projets.compte', g.projets.length), g.projets)
            )
            .join('')
        : `<p class="courant">${mot('projets.aucun')}</p>`;
    };
    // Martin, 16 nov. 2026 : la première carte visible est toujours ouverte.
    const dessiner = () => {
      dessinerBase();
      // Le premier groupe (le mois ou l'étape la plus récente) est ouvert si aucun ne l'est.
      const premier = cible.querySelector('.pli-projets');
      if (premier && !recherche && !cible.querySelector('.pli-projets[open]')) { premier.open = true; ouverts.add(premier.dataset.cle); }
      ouvrirPremiere(cible);
    };

    // Chaque filtre annonce combien de projets il montrera : on ne clique pas à l'aveugle.
    const filtres = ['tous', 'gouvernement', 'depute', 'prive', 'sanctionne', 'encours']
      .map((f) => {
        const n = projets.filter((p) => retenu(p, f)).length;
        const attr = STATUTS.includes(f) ? `data-statut="${f}"` : `data-filtre="${f}"`;
        return `<button class="filtre ${f === 'tous' ? 'actif' : ''}" ${attr}>${mot(
          `projets.${f}`
        )} <span class="compte">${n}</span></button>`;
      })
      .join('') +
      // « 🔥 Challenged », comme sur DQ. Caché tant que les totaux ne sont pas lus : son compte
      // n'existe qu'à ce moment-là (voir chargerDefi plus bas).
      `<button class="filtre" data-filtre="defis" hidden>🔥 ${mot('projets.defis')} <span class="compte">0</span></button>` +
      // Les lois omnibus (plusieurs annexes), juste après « Challengés ».
      `<button class="filtre" data-filtre="omnibus">${mot('projets.omnibus')} <span class="compte">${projets.filter((p) => p.omnibus > 0).length}</span></button>`;

    cible.innerHTML = `
      <div class="barre-filtres">
        <input class="champ" type="search" data-role="recherche" placeholder="${mot('projets.recherche')}" aria-label="${mot('projets.recherche')}">
        <button class="filtre filtre-mode actif" data-role="recent" aria-pressed="true">↻ ${mot('projets.recent')}</button>
        ${filtres}
      </div>
      <p class="legende" data-role="compte"></p>
      <div data-role="liste"></div>`;

    cible.querySelector('[data-role="liste"]').addEventListener('toggle', (e) => {
      const d = e.target;
      if (!d.matches?.('.pli-projets')) return;
      if (d.open) ouverts.add(d.dataset.cle); else ouverts.delete(d.dataset.cle);
      // Un mois à la fois (Martin, 16 nov. 2026) : en ouvrir un ferme les autres, sauf pendant une recherche.
      if (d.open && !recherche) cible.querySelectorAll('.pli-projets[open]').forEach((x) => { if (x !== d) x.open = false; });
    }, true);
    cible.querySelector('[data-role="liste"]').addEventListener('click', (e) => {
      const bouton = e.target.closest('[data-role="plus"]');
      if (!bouton) return;
      const caches = [...bouton.previousElementSibling.querySelectorAll(':scope > [hidden]')];
      caches.slice(0, 10).forEach((c) => (c.hidden = false));
      const reste = caches.length - 10;
      if (reste > 0) bouton.textContent = mot('projets.plus', Math.min(10, reste), reste);
      else bouton.remove();
    });

    cible.querySelectorAll('[data-filtre]').forEach((b) =>
      b.addEventListener('click', () => {
        cible.querySelectorAll('[data-filtre]').forEach((x) => x.classList.remove('actif'));
        b.classList.add('actif');
        filtre = b.dataset.filtre;
        dessiner();
      })
    );
    cible.querySelectorAll('[data-statut]').forEach((b) =>
      b.addEventListener('click', () => {
        statut = statut === b.dataset.statut ? '' : b.dataset.statut;
        cible.querySelectorAll('[data-statut]').forEach((x) => x.classList.toggle('actif', x.dataset.statut === statut));
        dessiner();
      })
    );
    cible.querySelector('[data-role="recent"]').addEventListener('click', (e) => {
      recent = !recent;
      e.currentTarget.classList.toggle('actif', recent);
      e.currentTarget.setAttribute('aria-pressed', String(recent));
      dessiner();
    });
    cible.querySelector('[data-role="recherche"]').addEventListener('input', (e) => {
      recherche = e.target.value.trim().toLowerCase();
      parrain = '';
      dessiner();
      if (recherche && !resumesCherches) chargerResumes(langue).then((d) => {
        if (d && !resumesCherches) { resumesCherches = d; if (recherche) dessiner(); }
      });
    });
    if (parrain) {
      const champ = cible.querySelector('[data-role="recherche"]');
      champ.value = sponsorDemande;
      recherche = sponsorDemande.toLowerCase();   // ouvre les groupes qui ont un résultat
    }
    dessiner();

    brancherCartes(cible, projets, dessiner);

    // Un lien partagé (/bills?bill=9) ouvre SA carte à l'arrivée. On attend les compteurs de
    // demandes, qui redessinent la liste : sinon la carte ouverte se refermait aussitôt.
    const ouvrirDepuisAdresse = () => {
      const voulu = new URLSearchParams(location.search).get('bill');
      if (!voulu) return;
      if (!ARCHIVE && projets.some((p) => String(p.numero).toLowerCase() === voulu.toLowerCase())) {
        location.replace(`/bill/${encodeURIComponent(voulu.toLowerCase())}`);
        return;
      }
      const carte = cible.querySelector(`.carte-projet[data-numero="${CSS.escape(voulu)}"]`);
      if (!carte) return;
      carte.querySelector('.projet-detail').open = true;
      carte.scrollIntoView({ block: 'start' });
      window.scrollBy(0, -120);
    };
    chargerDefi().then((ok) => {
      if (ok) {
        const puce = cible.querySelector('[data-filtre="defis"]');
        if (puce) {
          puce.querySelector('.compte').textContent = projets.filter((p) => retenu(p, 'defis')).length;
          puce.hidden = false;
        }
        dessiner();
      }
      ouvrirDepuisAdresse();
    });
  };

  // La page d'un seul projet de loi (/bill/109) : la vraie carte, ouverte d'office, à la
  // place du texte écrit pour Google (build-pages.js).
  VUES.projet = () => {
    const cible = document.querySelector('section[data-vue="projet"]');
    const projets = DONNEES.bills?.projets;
    if (!cible || !projets) return;
    const p = projets.find((x) => String(x.numero) === cible.dataset.numero);
    if (!p) return;
    const titre = document.querySelector('[data-i18n-numero]');
    if (titre) titre.textContent = mot('defis.numero', p.numero);
    const dessiner = () => {
      cible.innerHTML = `<div class="liste-projets">${carteProjet(p, true, true)}</div>`;
      const d = cible.querySelector('.projet-detail');
      if (d) d.open = true;
    };
    dessiner();
    brancherCartes(cible, projets, dessiner);
    chargerDefi().then((ok) => ok && dessiner());
    document.title = `${mot('defis.numero', p.numero)} — ${selonLangue(p.titreEn, p.titreFr)} — DossierOntario`;
  };

  VUES.votes = () => {
    const cible = document.querySelector('section[data-vue="votes"]');
    const votes = DONNEES.votes?.votes;
    const deputes = DONNEES.members?.deputes ?? [];
    if (!cible || !votes) return;
    const parIdentifiant = new Map(deputes.map((d) => [d.identifiant, d]));
    // Les personnes qui ont voté puis quitté l'Assemblée gardent leur nom, avec la
    // mention qu'elles n'y siègent plus.
    const anciens = new Map(Object.entries(DONNEES.votes?.anciens ?? {}));

    // Le titre d'un vote : le sujet officiel quand il existe, sinon l'étiquette composée
    // à partir de ce que le procès-verbal énonce (quelle motion, proposée par qui).
    const sujet = (v) => {
      const officiel = selonLangue(v.sujetEn, v.sujetFr);
      if (officiel) return officiel;
      if (!v.motion) return mot('votes.titre');
      return v.proposePar
        ? `${mot('votes.' + v.motion)} — ${mot('votes.proposePar')} ${v.proposePar}`
        : mot('votes.' + v.motion);
    };

    /** Qui a voté : la fiche du ou de la député·e, même s'il ou elle ne siège plus. */
    const fiche = (identifiant) => parIdentifiant.get(identifiant) ?? anciens.get(identifiant) ?? null;

    /** Le compte par parti, calculé à partir des noms — l'Assemblée ne le publie pas. */
    const parPartis = (v) => {
      const partis = new Map();
      for (const [identifiant, camp] of v.votants) {
        const d = fiche(identifiant);
        const nom = d ? selonLangue(d.parti, d.partiFr) ?? '—' : '—';
        if (!partis.has(nom)) {
          partis.set(nom, { nom, couleur: d?.couleurParti ?? '#8B8578', pour: 0, contre: 0 });
        }
        partis.get(nom)[camp]++;
      }
      return [...partis.values()].sort((a, b) => b.pour + b.contre - (a.pour + a.contre));
    };

    const colonne = (v, camp) => {
      const noms = v.votants
        .filter((x) => x[1] === camp)
        .map((x) => {
          const d = fiche(x[0]);
          const ancien = !parIdentifiant.has(x[0]) && anciens.has(x[0]);
          return `<li><span class="puce-parti" style="background:${echapper(
            d?.couleurParti ?? '#8B8578'
          )}" aria-hidden="true"></span>${echapper(d ? d.nom : x[0])}${
            ancien ? ` <span class="legende">· ${mot('votes.ancien')}</span>` : ''
          }</li>`;
        })
        .join('');
      const total = camp === 'pour' ? v.pour : v.contre;
      return `<div class="colonne-votants">
        <h4 class="tete-${camp}">${mot(`votes.${camp}`)} — ${total}</h4>
        <ul>${noms}</ul>
      </div>`;
    };

    const detail = (v) => {
      const partis = parPartis(v)
        .map(
          (p) => `<div class="parti-boite">
            <h4 style="background:${echapper(p.couleur)}">${echapper(p.nom)}</h4>
            <dl>
              <dt>${mot('votes.pour')}</dt><dd class="pour">${p.pour}</dd>
              <dt>${mot('votes.contre')}</dt><dd class="contre">${p.contre}</dd>
            </dl>
          </div>`
        )
        .join('');

      return `<div class="partis">${partis}</div>
        <div class="colonnes-votants">${colonne(v, 'pour')}${colonne(v, 'contre')}</div>`;
    };

    /** La barre de proportion : verte pour les pour, rouge pour les contre. */
    const barre = (v) => {
      const total = (v.pour ?? 0) + (v.contre ?? 0);
      if (!total) return '';
      const part = (n) => `${((n / total) * 100).toFixed(1)}%`;
      return `<div class="barre-proportion" role="img"
        aria-label="${mot('votes.pour')} ${v.pour}, ${mot('votes.contre')} ${v.contre}">
        <span class="part-pour" style="width:${part(v.pour)}"></span>
        <span class="part-contre" style="width:${part(v.contre)}"></span>
      </div>`;
    };

    // Un vote n'arrive jamais seul : la Chambre en tient plusieurs le même jour. On les
    // range donc par jour de séance, du plus récent au plus ancien.
    const parJour = new Map();
    for (const v of votes) {
      const jour = v.date ?? '—';
      if (!parJour.has(jour)) parJour.set(jour, []);
      parJour.get(jour).push(v);
    }

    const carteVote = (v) => {
      const adopte = /^Carried|^Adopt/i.test(v.resultatEn ?? v.resultatFr ?? '');
      const meta = [
        date(v.date),
        mot('votes.nominatif'),
        selonLangue(v.typeEn, v.typeFr),
      ].filter(Boolean);

      return `<details class="carte">
        <summary class="vote-entete">
          <span class="pastille ${adopte ? 'pastille-adopte' : 'pastille-rejete'}">${echapper(
            selonLangue(v.resultatEn, v.resultatFr) ?? ''
          )}</span>
          <h3 class="carte-titre">${echapper(sujet(v))}</h3>
          <span class="vote-comptes"><b class="pour">${v.pour}</b> ${mot('votes.pour')}
            <b class="contre">${v.contre}</b> ${mot('votes.contre')}</span>
        </summary>
        <p class="legende">${echapper(meta.join(' · '))}</p>
        ${barre(v)}
        ${v.sansNoms ? `<p class="courant">${mot('votes.sansNoms')}</p>` : detail(v)}
        <p class="legende note-vote">${mot('votes.absences')}</p>
        <a class="bouton bouton-jaune" href="${echapper(selonLangue(v.url, v.urlFr))}"
           target="_blank" rel="noopener">${v.sansNoms ? mot('votes.pv') : mot('votes.page')}</a>
      </details>`;
    };

    cible.innerHTML = [...parJour.entries()]
      .map(
        ([jour, duJour]) => `<div class="jour-votes"><h2 class="titre-groupe">${date(jour) ?? jour}
            <span class="compte">${mot('votes.compte', duJour.length)}</span></h2>
          ${duJour.map(carteVote).join('')}</div>`
      )
      .join('') + `<button class="filtre plus-projets" data-role="plus-votes" hidden></button>`;

    // 6 votes d'abord, puis « Voir 10 de plus », et ainsi de suite (demande de Martin). Un
    // jour dont aucun vote n'est encore montré cache aussi son titre.
    let montres = 6;
    const cartes = [...cible.querySelectorAll('.jour-votes > .carte')];
    const bouton = cible.querySelector('[data-role="plus-votes"]');
    const appliquer = () => {
      cartes.forEach((c, i) => (c.hidden = i >= montres));
      cible.querySelectorAll('.jour-votes').forEach((j) => (j.hidden = !j.querySelector('.carte:not([hidden])')));
      const reste = cartes.length - montres;
      bouton.hidden = reste <= 0;
      if (reste > 0) bouton.textContent = mot('projets.plus', Math.min(10, reste), reste);
    };
    bouton.addEventListener('click', () => { montres += 10; appliquer(); });
    appliquer();
  };

  VUES.comites = () => {
    const cible = document.querySelector('section[data-vue="comites"]');
    const donnees = DONNEES.comites;
    if (!cible || !donnees) return;

    const membre = (m) => `<li>
      <span class="puce-parti" style="background:${echapper(m.couleurParti ?? '#8B8578')}" aria-hidden="true"></span>
      ${m.url ? `<a href="${echapper(m.url)}" target="_blank" rel="noopener">${echapper(m.nom)}</a>` : echapper(m.nom)}
      ${m.role && !/^members?$/i.test(m.role) ? `<span class="legende">${echapper(m.role)}</span>` : ''}
    </li>`;

    // Un projet de loi se déplie sur ses journées de comité, et chaque journée mène à la
    // transcription de ce jour-là. Les transcriptions appartiennent au projet dont elles
    // parlent : en colonne séparée, elles n'étaient qu'une liste de dates orphelines.
    const projet = (p) => {
      const journees = p.journees
        .map(
          (j) => `<li>
            <span class="legende">${date(j.date) ?? ''}</span>
            ${echapper(selonLangue(j.evenementEn, j.evenementFr) ?? '')}
            ${
              j.transcription
                ? `<a class="lien-source" href="${echapper(j.transcription)}" target="_blank"
                     rel="noopener">${mot('comites.transcription')}</a>`
                : `<span class="legende">${mot('comites.sansTranscription')}</span>`
            }
          </li>`
        )
        .join('');

      return `<details class="projet-comite" data-cherche="${echapper(`${p.numero} ${p.titreEn} ${p.titreFr ?? ''}`.toLowerCase())}">
        <summary>
          <span class="numero">${echapper(p.numero)}</span>
          <span class="projet-titre">${echapper(selonLangue(p.titreEn, p.titreFr))}</span>
          <span class="legende">${
            // On compte les SÉANCES du comité (un jour = une transcription), pas toutes les dates
            // du parcours : « renvoyé au comité » et « rapport fait » sont des décisions de la
            // Chambre. Le projet 105 affichait « 4 sitting days » pour 2 séances réelles.
            (() => {
              const n = p.journees.filter((j) => j.transcription).length;
              return n ? `${mot('comites.jours', n)} · ` : '';
            })()
          }${date(p.derniereDate) ?? ''}</span>
        </summary>
        <ul class="liste-sobre journees">${journees}</ul>
      </details>`;
    };

    // Une teinte par comité (demande de Martin : plus de couleur), dans un ordre fixe.
    let rang = 0;
    const carte = (c) => {
      const teinte = rang++ % 6;
      const chiffres = [
        c.projets.length ? mot('comites.projets', c.projets.length) : null,
        c.transcriptions ? mot('comites.transcriptions', c.transcriptions) : null,
      ].filter(Boolean);

      return `<article class="comite teinte-comite-${teinte}">
        <div class="comite-entete">
          <h2 class="comite-nom">${echapper(selonLangue(c.nomEn, c.nomFr))}</h2>
          <p class="legende">${chiffres.join(' · ')}</p>
        </div>
        <details class="projet-detail comite-pli">
          <summary>${mot('comites.ouvrir')}</summary>
          <div class="comite-pli-corps">
        <!-- Le mandat officiel n'est plus recopié (24 sept. 2026) : c'est le texte du Règlement
             (« As per Standing Order 110(d)… »), qui ne dit pas à quoi sert le comité. Le rôle
             d'un comité s'explique dans le lexique ; le mandat reste sur la page ola.org. -->
        <div class="comite-colonnes">
          <section>
            <h3 class="comite-soustitre">${mot('comites.etudies')}</h3>
            ${c.projets.length
              ? `<ul class="liste-sobre">${c.projets.map(projet).join('')}</ul>`
              : `<p class="courant">${mot('comites.aucune')}</p>`}
            ${
              // Les séances hors projet de loi (build-site-data.js) : sans cette liste, la carte
              // annonçait des transcriptions qu'on ne trouvait nulle part.
              c.seances?.length
                ? `<h3 class="comite-soustitre">${mot(c.projets.length ? 'comites.autresSeances' : 'comites.seances')}</h3>
                   <ul class="liste-sobre journees">${c.seances
                     .map(
                       (s) => `<li><span class="legende">${date(s.date) ?? ''}</span>
                         ${(s.sujets ?? []).map((x) => echapper(selonLangue(x.en, x.fr))).join(' · ')}
                         <a class="lien-source" href="${echapper(s.url)}" target="_blank" rel="noopener">${mot('comites.transcription')}</a></li>`
                     )
                     .join('')}</ul>`
                : ''
            }
          </section>
          <section>
            <h3 class="comite-soustitre">${mot('comites.composition')}</h3>
            <ul class="liste-membres">${c.membres.map(membre).join('')}</ul>
            <a class="lien-source" href="${echapper(selonLangue(c.url, c.urlFr))}"
               target="_blank" rel="noopener">${mot('comites.page')}</a>
          </section>
        </div>
          </div>
        </details>
      </article>`;
    };

    // Ceux qui ont reçu des projets de loi d'abord : c'est là que se fait le travail
    // législatif. Les comités de surveillance suivent, sous leur propre titre.
    const avecProjets = donnees.comites.filter((c) => c.projets.length);
    const surveillance = donnees.comites.filter((c) => !c.projets.length);

    cible.innerHTML =
      // Chercher un projet de loi : seuls les comités qui l'ont étudié restent, ouverts, avec
      // le projet trouvé déplié (demande de Martin).
      `<div class="barre-filtres"><input class="champ" type="search" data-role="cherche-comite"
        placeholder="${mot('comites.cherche')}" aria-label="${mot('comites.cherche')}"></div>
      <p class="legende" data-role="cherche-resultat" hidden></p>` +
      `<h2 class="titre-groupe">${mot('comites.legislatifs')}
        <span class="compte">${avecProjets.length}</span></h2>` +
      avecProjets.map(carte).join('') +
      (surveillance.length
        ? `<h2 class="titre-groupe">${mot('comites.surveillance')}
            <span class="compte">${surveillance.length}</span></h2>` + surveillance.map(carte).join('')
        : '');

    const champ = cible.querySelector('[data-role="cherche-comite"]');
    const resultat = cible.querySelector('[data-role="cherche-resultat"]');
    champ.addEventListener('input', () => {
      const q = champ.value.trim().toLowerCase();
      let trouves = 0;
      cible.querySelectorAll('.comite').forEach((c) => {
        const projets = [...c.querySelectorAll('.projet-comite')];
        const bons = q ? projets.filter((p) => p.dataset.cherche.includes(q)) : [];
        projets.forEach((p) => {
          p.hidden = !!q && !bons.includes(p);
          p.open = !!q && bons.includes(p);
        });
        c.hidden = !!q && !bons.length;
        const pli = c.querySelector(':scope > .comite-pli');
        if (pli) pli.open = !!q && bons.length > 0;
        trouves += bons.length;
      });
      cible.querySelectorAll('h2.titre-groupe').forEach((h) => (h.hidden = !!q));
      resultat.hidden = !q;
      if (q) resultat.textContent = trouves ? mot('comites.trouves', trouves) : mot('comites.aucunTrouve');
    });

    // Chaque comité est REPLIÉ : ouverts, les huit empilaient projets, séances et membres sur
    // des écrans et des écrans. Comme les projets de loi, un clic n'importe où sur la carte
    // l'ouvre ou la ferme — sauf un lien, une ligne de pli (un projet étudié se déplie
    // lui-même) ou du texte qu'on vient de sélectionner.
    if (!cible.dataset.ecouteClic) {
      cible.dataset.ecouteClic = '1';
      cible.addEventListener('click', (e) => {
        const carte = e.target.closest?.('.comite');
        if (!carte || e.target.closest('a, button, summary, .boite-votes')) return;
        if (String(window.getSelection?.() ?? '').trim()) return;
        const pli = carte.querySelector(':scope > .comite-pli');
        if (pli) pli.open = !pli.open;
      });
    }
  };

  VUES.lexique = () => {
    const cible = document.querySelector('section[data-vue="lexique"]');
    const lex = DONNEES.lexique;
    if (!cible || !lex) return;

    const entree = (e) => `<article class="carte carte-lex">
      <h3 class="carte-titre">${echapper(selonLangue(e.terme.en, e.terme.fr))}</h3>
      <p class="courant">${echapper(selonLangue(e.texte.en, e.texte.fr))}</p>
    </article>`;

    const ancre = (i) => `groupe-${i + 1}`;

    /**
     * Le bloc d'explication d'un groupe : plus long qu'une fiche, parce que certaines
     * choses ne s'expliquent pas en trois lignes — le rôle d'un comité, par exemple.
     *
     * Les {accolades} sont remplies par les chiffres du jour (data/site/apercu.json) :
     * un nombre écrit à la main dans un texte finit toujours par mentir. Les **gras** et
     * les *italiques* sont les seules mises en forme permises, et le texte est échappé
     * AVANT d'être balisé — le contenu reste du texte, jamais du HTML.
     */
    const explication = (g) => {
      if (!g.intro) return '';
      const chiffres = DONNEES.apercu?.chiffres ?? {};
      const valeurs = { enComite: chiffres.projetsEnComite, publics: chiffres.projets };

      const rendre = (p) =>
        echapper(p.replace(/\{(\w+)\}/g, (tel, cle) => (valeurs[cle] != null ? valeurs[cle] : tel)))
          .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
          .replace(/\*([^*]+)\*/g, '<i>$1</i>');

      const paragraphes = selonLangue(g.intro.en, g.intro.fr).map((p) => `<p>${rendre(p)}</p>`).join('');
      const note = g.note ? `<p class="legende">${echapper(selonLangue(g.note.en, g.note.fr))}</p>` : '';
      return `<div class="explication">${paragraphes}${note}</div>`;
    };

    cible.innerHTML =
      // Cinq groupes et vingt-quatre termes : des raccourcis évitent de tout faire défiler.
      `<nav class="raccourcis" aria-label="${mot('lexique.titre')}">${lex.groupes
        .map((g, i) => `<a href="#${ancre(i)}" class="teinte-${i % 5}"><b>${i + 1}</b> ${echapper(selonLangue(g.titre.en, g.titre.fr))}</a>`)
        .join('')}</nav>` +
      lex.groupes
        .map(
          // Une teinte par groupe (dans la palette du site, jamais celle d'un parti) : le
          // numéro, le bandeau du titre, le filet des fiches.
          (g, i) => `<section class="groupe-lex teinte-${i % 5}">
            <h2 class="titre-lex" id="${ancre(i)}"><span class="num-lex">${i + 1}</span>${echapper(selonLangue(g.titre.en, g.titre.fr))}
              <span class="compte">${g.entrees.length}</span></h2>
            ${explication(g)}
            <div class="grille">${g.entrees.map(entree).join('')}</div>
          </section>`
        )
        .join('') +
      `<p class="legende" style="margin-top:22px">
        <a class="lien-source" href="${echapper(langue === 'fr' ? lex.source.fr : lex.source.en)}"
           target="_blank" rel="noopener">${mot('lexique.officiel')}</a></p>`;
  };

  // Député·e·s ET Conseil des ministres, sur une seule page (24 sept. 2026, comme « Ministres et
  // député·e·s » sur DQ). Le Conseil en tête, dans son ordre officiel ; puis le reste de
  // l'Assemblée. Chaque carte dit le rôle : ministre, ou adjoint·e parlementaire. Les titres
  // viennent d'ONTERM (build-site-data.js), jamais d'une traduction maison.
  // « …et moi » : le mot de Martin est dans la page (etmoi.texte) ; ici, les mises à jour du
  // site, lues dans contenu/journal.json — la plus récente en haut.
  // Le volet de ville d'Ottawa (15 nov. 2026) : une séance = un pli, une décision = une carte,
  // comme les projets de loi. Le résumé en clair est dans la page (pas de chargement tardif :
  // deux mois tiennent dans un seul fichier).
  VUES.ottawa = () => {
    sousNav();
    const cible = document.querySelector('section[data-vue="ottawa"]');
    const d = DONNEES.ottawa;
    if (!cible || !d) return;

    const resultat = (p) => {
      const r = selonLangue(p.resultatEn, p.resultatFr) ?? '';
      const perdu = /^(lost|rejet)/i.test(p.resultatEn ?? '');
      const recu = /^(received|reçu)/i.test(p.resultatEn ?? '');
      return `<span class="pastille ${perdu ? 'pastille-rejete' : recu ? '' : 'pastille-adopte'}">${echapper(r)}</span>`;
    };

    const carte = (s, p) => {
      const titre = selonLangue(p.titreEn, p.titreFr);
      const puces = selonLangue(p.resumeEn, p.resumeFr);
      const texte = selonLangue(p.texteEn, p.texteFr);
      const suite = selonLangue(p.compteRenduEn, p.compteRenduFr);
      const vote = p.vote;
      return `<article class="carte carte-projet carte-ottawa" id="d-${echapper(s.id)}-${echapper(p.numero)}" data-numero="${echapper(p.numero)}">
        <div class="projet-tete">
          <span class="numero">${echapper(p.numero)}</span>
          <div class="projet-tete-texte">
            <h3 class="carte-titre">${echapper(titre)}</h3>
            <p class="legende">${[
              p.quartier ? echapper(p.quartier) : null,
              p.sectionEn ? echapper(selonLangue(p.sectionEn, p.sectionFr)) : null,
              p.dossier ? `${mot('ottawa.dossier')} ${echapper(p.dossier)}` : null,
            ].filter(Boolean).join(' · ')}</p>
          </div>
          <div class="projet-pastilles">
            ${vote ? `<span class="pastille pastille-vote">${mot('ottawa.voteNominal')}</span>` : ''}
            ${p.dissidences?.length ? `<span class="pastille pastille-dissidence">${mot('ottawa.dissidence', p.dissidences.length)}</span>` : ''}
            ${resultat(p)}
          </div>
        </div>
        <details class="projet-detail">
          <summary>${mot('ottawa.ouvrir')}</summary>
          <div class="projet-detail-corps">
            <div class="projet-texte">
              ${puces ? `<h4 class="sous-titre">${mot('ottawa.resume')}</h4>
                <ul class="resume">${puces.map((x) => `<li>${echapper(x)}</li>`).join('')}</ul>
                <p class="legende avis-ia">${echapper(selonLangue(d.avertissementEn, d.avertissementFr) ?? '')}</p>` : ''}
              ${texte ? `<h4 class="sous-titre">${mot('ottawa.officiel')}</h4><p class="texte-officiel">${echapper(texte)}</p>` : ''}
              ${suite ? `<h4 class="sous-titre">${mot('ottawa.suite')}</h4><p class="texte-officiel">${echapper(suite)}</p>` : ''}
            </div>
            <aside class="projet-cote">
              <h4 class="sous-titre">${mot('ottawa.resultat')}</h4>
              <div class="boite-activite">
                <b>${echapper(selonLangue(p.resultatEn, p.resultatFr) ?? '')}</b>
                ${p.dissidences?.length ? `<span>${mot('ottawa.dissidents')} ${echapper(p.dissidences.join(', '))}</span>` : ''}
                ${p.motions?.[0]?.propose ? `<span>${mot('ottawa.propose')} ${echapper(p.motions[0].propose)}${p.motions[0].appuye ? ` · ${mot('ottawa.appuye')} ${echapper(p.motions[0].appuye)}` : ''}</span>` : ''}
              </div>
              ${vote ? `<div class="vote-ottawa">
                <p><b class="pour">${mot('ottawa.pour', vote.pour?.length ?? 0)}</b> ${echapper((vote.pour ?? []).join(', '))}</p>
                <p><b class="contre">${mot('ottawa.contre', vote.contre?.length ?? 0)}</b> ${echapper((vote.contre ?? []).join(', '))}</p>
              </div>` : ''}
              ${p.pieces?.length ? `<h4 class="sous-titre">${mot('ottawa.pieces', p.pieces.length)}</h4>
                <ul class="pieces-ottawa">${p.pieces.slice(0, 8).map((x) => `<li><a href="${echapper(x.url)}" target="_blank" rel="noopener">${echapper(x.titre)}</a></li>`).join('')}${p.pieces.length > 8 ? `<li class="legende">${mot('ottawa.autresPieces', p.pieces.length - 8)}</li>` : ''}</ul>` : ''}
              <a class="bouton-source" href="${echapper(selonLangue(s.urlEn, s.urlFr))}" target="_blank" rel="noopener">${mot('ottawa.pv')} →</a>
            </aside>
          </div>
        </details>
      </article>`;
    };

    const seance = (s, i) => `<details class="section-pli pli-projets" id="s-${echapper(s.id)}" ${i === 0 ? 'open' : ''}>
        <summary class="tete-section"><h2 class="grand-titre">${echapper(selonLangue(s.nomEn, s.nomFr))} — ${date(s.date)}</h2>
          <span class="legende">${mot('ottawa.compte', s.decisions.length)}${s.numeroSeance ? ` · ${mot('ottawa.seanceNo', s.numeroSeance)}` : ''}</span></summary>
        ${selonLangue(s.enBrefEn, s.enBrefFr) ? `<p class="en-bref">${echapper(selonLangue(s.enBrefEn, s.enBrefFr))}</p>` : ''}
        <div class="liste-projets">${s.decisions.map((p) => carte(s, p)).join('')}</div>
      </details>`;

    // « En bref » : la dernière séance du conseil et de chaque comité, en tête de la page, comme
    // commun/seances-en-bref.js de DQ (Martin, 15 nov. 2026 : le récap décisionnel de Montréal).
    // Une carte par instance : la phrase (IA, mots-clés soulignés), trois points marquants choisis
    // sans IA, les votes nominaux, puis les liens vers la liste et le procès-verbal officiel.
    const couper = (t, n) => (t.length > n ? t.slice(0, n).replace(/[\s,;:–-]+\S*$/, '') + '…' : t);
    const souligner = (phrase, mots) => {
      let html = echapper(phrase);
      for (const m of mots ?? []) {
        const e = echapper(m);
        const i = html.indexOf(e);
        if (i >= 0) html = html.slice(0, i) + `<span class="eb-mot">${e}</span>` + html.slice(i + e.length);
      }
      return html;
    };
    const ebVotes = (s) => {
      const votes = s.votes ?? [];
      if (!votes.length) return `<p class="eb-votes-aucun">${mot('ottawa.ebAucunVote')}</p>`;
      const lignes = votes.slice(0, 2).map((v) => {
        const t = v.pour + v.contre || 1;
        return `<a class="eb-vote" href="#d-${echapper(s.id)}-${echapper(v.numero)}">
          <span class="eb-vote-titre">${echapper(couper(selonLangue(v.titreEn, v.titreFr) ?? v.numero, 70))}</span>
          <span class="eb-vote-compte">${mot('ottawa.ebPourContre', v.pour, v.contre)}</span>
          <span class="eb-vote-barre"><i class="p" style="width:${((v.pour / t) * 100).toFixed(1)}%"></i><i class="c" style="width:${((v.contre / t) * 100).toFixed(1)}%"></i></span>
        </a>`;
      }).join('');
      const reste = votes.length - 2;
      return `<div class="eb-votes"><span class="eb-votes-titre">${mot('ottawa.ebVotes', votes.length)}</span>${lignes}${reste > 0 ? `<a class="eb-votes-plus" href="#s-${echapper(s.id)}">${mot('ottawa.ebPlus', reste)}</a>` : ''}</div>`;
    };
    const ebCarte = (s) => {
      const phrase = selonLangue(s.enBrefEn, s.enBrefFr);
      const points = (s.points ?? []).map((p) => `<li><a href="#d-${echapper(s.id)}-${echapper(p.numero)}"><span class="eb-titre">${echapper(couper(selonLangue(p.titreEn, p.titreFr) ?? '', 85))}</span>${
        selonLangue(p.montantEn, p.montantFr) ? `<span class="eb-montant">${echapper(selonLangue(p.montantEn, p.montantFr))}</span>` : ''}${p.divise ? `<span class="eb-divise">${mot('ottawa.ebDivise')}</span>` : ''}</a></li>`).join('');
      return `<article class="eb-carte">
        <span class="eb-sorte">${mot('ottawa.ebSorte')}</span>
        <header><h3>${echapper(selonLangue(s.nomEn, s.nomFr))}</h3><span class="eb-date">${mot('ottawa.ebSeanceDu')} ${date(s.date)} · ${mot('ottawa.compte', s.decisions.length)}</span></header>
        ${phrase ? `<div class="eb-phrase">${souligner(phrase, langue === 'fr' ? s.motsClesFr : s.motsClesEn)}</div>` : ''}
        ${points ? `<ul class="eb-points">${points}</ul>` : ''}
        ${ebVotes(s)}
        <div class="eb-liens"><a class="eb-tout" href="#s-${echapper(s.id)}">${mot('ottawa.ebTout')}</a><a class="eb-officiel" href="${echapper(selonLangue(s.urlEn, s.urlFr))}" target="_blank" rel="noopener">${mot('ottawa.ebOfficiel')}</a></div>
      </article>`;
    };
    const vuesInstances = new Set();
    const dernieres = d.seances.filter((s) => !vuesInstances.has(s.nomEn) && vuesInstances.add(s.nomEn))
      .sort((a, b) => (a.nomEn === 'City Council' ? -1 : b.nomEn === 'City Council' ? 1 : 0));
    const enBrefBloc = dernieres.length ? `<div class="eb-gros">
        <div class="eb-entete">${mot('ottawa.ebTitre')}</div>
        <div class="eb-note">${mot('ottawa.ebNote')}</div>
        <div class="eb-grille">${dernieres.map(ebCarte).join('')}</div>
      </div>` : '';

    const total = d.seances.reduce((n, s) => n + s.decisions.length, 0);
    cible.innerHTML = `
      <div class="chiffres">
        <div class="chiffre"><b>${d.seances.length}</b><span>${mot('ottawa.chSeances')}</span></div>
        <div class="chiffre"><b>${total}</b><span>${mot('ottawa.chDecisions')}</span></div>
        <div class="chiffre"><b>${d.seances.flatMap((s) => s.decisions).filter((p) => p.vote).length}</b><span>${mot('ottawa.chVotes')}</span></div>
      </div>
      <div class="encadre">${mot('ottawa.fenetre', date(d.fenetre.du), date(d.fenetre.au))} ${mot('ottawa.conditions')}
        <a class="lien-source" href="${echapper(d.conditions)}" target="_blank" rel="noopener">ottawa.ca</a>.</div>
      ${enBrefBloc}
      ${d.seances.map(seance).join('')}
      <p class="legende" style="margin-top:22px"><a class="lien-source" href="${echapper(d.source)}" target="_blank" rel="noopener">${mot('ottawa.source')}</a> · ${mot('pied.maj')} ${date(d.lus.slice(0, 10))}</p>`;
    brancherCartes(cible, [], () => {});
    // Un lien du bloc « En bref » (#s-… une séance, #d-… une décision) ouvre ce qu'il vise.
    const viser = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      const pli = el.closest('details.section-pli') ?? (el.matches('details') ? el : null);
      if (pli) pli.open = true;
      const detail = el.querySelector(':scope > details.projet-detail');
      if (detail) detail.open = true;
      requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    };
    window.addEventListener('hashchange', viser);
    viser();
  };

  // ================================================================= Volet Ottawa : les onglets
  // (15 nov. 2026, d'après quebec/REPRODUIRE-POUR-UNE-AUTRE-VILLE.md). Chaque onglet ne charge
  // que son fichier ; les travaux, parcs et permis d'un quartier arrivent à la demande.
  const nb = (n, dec = 0) => (n == null || Number.isNaN(n) ? '—' : Number(n).toLocaleString(langue === 'fr' ? 'fr-CA' : 'en-CA', { maximumFractionDigits: dec }));
  const argent = (n, dec = 0) => (n == null ? '—' : langue === 'fr' ? `${nb(n, dec)} $` : `$${nb(n, dec)}`);
  const argentK = (n) => argent((n ?? 0) * 1000); // les montants du budget sont en milliers (déduction, voir budget.note)
  const abrege = (n) => {
    if (n == null) return '—';
    const a = Math.abs(n);
    if (a >= 1e9) return langue === 'fr' ? `${nb(n / 1e9, 2)} G$` : `$${nb(n / 1e9, 2)}B`;
    if (a >= 1e6) return langue === 'fr' ? `${nb(n / 1e6, 1)} M$` : `$${nb(n / 1e6, 1)}M`;
    return argent(n);
  };
  const sousNav = () => {
    document.querySelectorAll('.sous-onglets a, .onglets-ville a').forEach((a) => { a.textContent = mot(a.getAttribute('data-i18n')); });
  };
  const nomQuartier = (q) => (q ? `${selonLangue(q.nomEn, q.nomFr)} (${mot('ottawa.quartierNo', q.numero)})` : mot('ottawa.villeEntiere'));
  const elusParQuartier = (conseil) => {
    const m = new Map();
    for (const e of conseil.elus) if (e.quartier) (m.get(e.quartier) ?? m.set(e.quartier, []).get(e.quartier)).push(e);
    return m;
  };
  const carteElu = (e, q, options = {}) => {
    const p = e.presence;
    const taux = p ? Math.round((p.presents / p.seances) * 100) : null;
    return `<article class="carte-elu" data-quartier="${e.quartier ?? ''}">
      <p class="role">${e.role === 'Mayor' ? mot('ottawa.maire') : mot('ottawa.conseiller')}${e.periode ? ` · ${echapper(e.periode)}` : ''}</p>
      <h3>${echapper(`${e.prenom} ${e.nom}`)}</h3>
      <p class="legende">${e.quartier ? nomQuartier(q) : mot('ottawa.touteLaVille')}${q?.secteurEn ? ` · ${echapper(selonLangue(q.secteurEn, q.secteurFr))}` : ''}</p>
      <dl>
        ${p ? `<dt>${mot('ottawa.presence')}</dt><dd><b>${taux} %</b> <span class="legende">(${p.presents}/${p.seances})</span></dd>` : ''}
        ${e.courriel ? `<dt>${mot('ottawa.courriel')}</dt><dd><a href="mailto:${echapper(e.courriel)}">${echapper(e.courriel)}</a></dd>` : ''}
        ${e.telephone ? `<dt>${mot('ottawa.telephone')}</dt><dd>${echapper(e.telephone)}</dd>` : ''}
        ${e.site ? `<dt>${mot('ottawa.site')}</dt><dd><a href="${echapper(e.site)}" target="_blank" rel="noopener">${echapper(e.site.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a></dd>` : ''}
      </dl>
      ${options.sansSource ? '' : `<p class="legende" style="margin:8px 0 0"><a class="lien-source" href="${echapper(e.source)}" target="_blank" rel="noopener">${mot('ottawa.ficheVille')}</a></p>`}
    </article>`;
  };

  // La carte des quartiers : une projection plate (longitude × cos(latitude)), assez pour
  // reconnaître la ville. Chaque quartier est un chemin cliquable, son numéro au centre.
  const carteQuartiers = (geo, actif) => {
    if (!geo?.features?.length) return '';
    const anneaux = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    const pts = [];
    for (const f of geo.features) for (const poly of anneaux(f.geometry)) for (const [x, y] of poly[0]) pts.push([x, y]);
    const latMoy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const k = Math.cos((latMoy * Math.PI) / 180);
    for (const [x, y] of pts) { minX = Math.min(minX, x * k); maxX = Math.max(maxX, x * k); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    const L = 720, H = Math.round((L * (maxY - minY)) / (maxX - minX));
    const px = (x, y) => [(((x * k - minX) / (maxX - minX)) * L).toFixed(1), ((1 - (y - minY) / (maxY - minY)) * H).toFixed(1)];
    const formes = geo.features.map((f) => {
      const d = anneaux(f.geometry).map((poly) => poly.map((ring) => `M${ring.map(([x, y]) => px(x, y).join(',')).join('L')}Z`).join('')).join('');
      const plus = anneaux(f.geometry).sort((a, b) => b[0].length - a[0].length)[0][0];
      const c = plus.reduce((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0]).map((v) => v / plus.length);
      const [cx, cy] = px(c[0], c[1]);
      const n = f.properties.numero;
      return `<g data-quartier="${n}"><path d="${d}" class="${n === actif ? 'actif' : ''}"><title>${echapper(selonLangue(f.properties.nomEn, f.properties.nomFr))} (${n})</title></path><text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle">${n}</text></g>`;
    });
    return `<svg class="carte-quartiers" viewBox="0 0 ${L} ${H}" role="img" aria-label="${mot('ottawa.carteAlt')}">${formes.join('')}</svg>`;
  };

  // ---------------------------------------------------------------- Accueil du volet
  VUES.ottawaAccueil = () => {
    sousNav();
    const cible = document.querySelector('section[data-vue="ottawaAccueil"]');
    const d = DONNEES.ottawa, conseil = DONNEES['ottawa-conseil'];
    if (!cible || !d) return;
    const decisions = d.seances.flatMap((s) => s.decisions.map((p) => ({ s, p })));
    const recentes = decisions.slice(0, 6);
    const enBref = d.seances.slice(0, 4).map((s) => {
      const phrase = selonLangue(s.enBrefEn, s.enBrefFr);
      return `<li><b>${echapper(selonLangue(s.nomEn, s.nomFr))}</b> · ${date(s.date)}<span class="legende">${phrase ? ` — ${echapper(phrase)}` : ''} <a href="/ottawa/decisions">${mot('ottawa.voirDecisions', s.decisions.length)}</a></span></li>`;
    });
    const onglet = (href, titre, texte) => `<a class="carte carte-lex carte-lien" href="${href}"><h3 class="carte-titre">${titre}</h3><p class="courant">${texte}</p></a>`;
    cible.innerHTML = `
      <div class="chiffres">
        <div class="chiffre"><b>${d.seances.length}</b><span>${mot('ottawa.chSeances')}</span></div>
        <div class="chiffre"><b>${decisions.length}</b><span>${mot('ottawa.chDecisions')}</span></div>
        <div class="chiffre"><b>${conseil ? conseil.elus.length : '—'}</b><span>${mot('ottawa.chElus')}</span></div>
        <div class="chiffre"><b>${conseil ? conseil.quartiers.length : '—'}</b><span>${mot('ottawa.chQuartiers')}</span></div>
      </div>
      <h2 class="grand-titre">${mot('ottawa.dernieresSeances')}</h2>
      <ul class="liste-sobre">${enBref.join('')}</ul>
      <h2 class="grand-titre" style="margin-top:28px">${mot('ottawa.dernieresDecisions')}</h2>
      <ul class="liste-sobre">${recentes.map(({ s, p }) => `<li><a href="/ottawa/decisions">${echapper(selonLangue(p.titreEn, p.titreFr))}</a><span class="legende">${echapper(selonLangue(s.nomEn, s.nomFr))} · ${date(s.date)} · ${echapper(selonLangue(p.resultatEn, p.resultatFr) ?? '')}</span></li>`).join('')}</ul>
      <h2 class="grand-titre" style="margin-top:28px">${mot('ottawa.explorer')}</h2>
      <div class="grille">
        ${onglet('/ottawa/decisions', mot('ottawa.ongletDecisions'), mot('ottawa.descDecisions'))}
        ${onglet('/ottawa/council', mot('ottawa.ongletConseil'), mot('ottawa.descConseil'))}
        ${onglet('/ottawa/contracts', mot('ottawa.ongletContrats'), mot('ottawa.descContrats'))}
        ${onglet('/ottawa/budget', mot('ottawa.ongletBudget'), mot('ottawa.descBudget'))}
        ${onglet('/ottawa/near-me', mot('ottawa.ongletPres'), mot('ottawa.descPres'))}
        ${onglet('/ottawa/lexicon', mot('ottawa.ongletLexique'), mot('ottawa.descLexique'))}
      </div>
      <div class="encadre" style="margin-top:26px">${mot('ottawa.fenetre', date(d.fenetre.du), date(d.fenetre.au))} ${mot('ottawa.conditions')}
        <a class="lien-source" href="${echapper(d.conditions)}" target="_blank" rel="noopener">ottawa.ca</a>. <a href="/ottawa/sources">${mot('ottawa.ongletSources')} →</a></div>
      <p class="legende">${mot('pied.maj')} ${date(d.lus.slice(0, 10))}</p>`;
  };

  // ---------------------------------------------------------------- Conseil municipal
  VUES.ottawaConseil = () => {
    sousNav();
    const cible = document.querySelector('section[data-vue="ottawaConseil"]');
    const c = DONNEES['ottawa-conseil'], geo = DONNEES['ottawa-quartiers'];
    if (!cible || !c) return;
    const quartiers = new Map(c.quartiers.map((q) => [q.numero, q]));
    const tri = [...c.elus].sort((a, b) => (a.role === 'Mayor' ? -1 : b.role === 'Mayor' ? 1 : (a.quartier ?? 99) - (b.quartier ?? 99)));
    const n = c.presencesNote;
    let actif = null;
    const dessiner = () => {
      const liste = actif ? tri.filter((e) => e.quartier === actif) : tri;
      cible.innerHTML = `
        <div class="chiffres">
          <div class="chiffre"><b>1</b><span>${mot('ottawa.maire')}</span></div>
          <div class="chiffre"><b>${c.quartiers.length}</b><span>${mot('ottawa.chQuartiers')}</span></div>
          <div class="chiffre"><b>${n?.seances ?? '—'}</b><span>${mot('ottawa.chSeancesPresence')}</span></div>
        </div>
        <div class="encadre">${mot('ottawa.mandat')} ${n ? mot('ottawa.presenceNote', date(n.depuis), date(n.jusqua), n.seances) : ''}</div>
        <h2 class="grand-titre">${mot('ottawa.carteTitre')}</h2>
        <p class="legende">${mot('ottawa.carteAide')}</p>
        ${carteQuartiers(geo, actif)}
        <div class="onglets-pres" style="margin-top:14px">
          <button class="filtre ${actif ? '' : 'actif'}" data-q="">${mot('ottawa.tousElus')}</button>
          ${c.quartiers.map((q) => `<button class="filtre ${q.numero === actif ? 'actif' : ''}" data-q="${q.numero}">${q.numero} · ${echapper(selonLangue(q.nomEn, q.nomFr))}</button>`).join('')}
        </div>
        <div class="grille-elus">${liste.map((e) => carteElu(e, quartiers.get(e.quartier))).join('')}</div>
        <p class="legende">${mot('ottawa.sourceDonnees')} <a class="lien-source" href="${echapper(c.licence.url)}" target="_blank" rel="noopener">${echapper(c.licence.nom)}</a> · ${mot('pied.maj')} ${date(c.lus.slice(0, 10))}</p>`;
      cible.querySelectorAll('.carte-quartiers g, .onglets-pres button').forEach((el) => el.addEventListener('click', () => {
        const q = Number(el.dataset.quartier ?? el.dataset.q) || null;
        actif = q === actif ? null : q;
        dessiner();
        if (actif) cible.querySelector('.grille-elus')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }));
    };
    dessiner();
  };

  // ---------------------------------------------------------------- Contrats
  VUES.ottawaContrats = () => {
    sousNav();
    const cible = document.querySelector('section[data-vue="ottawaContrats"]');
    const d = DONNEES['ottawa-contrats'];
    if (!cible || !d) return;
    // [0 contrat, 1 service, 2 description, 3 type, 4 montant, 5 fournisseur, 6 motif non concurrentiel, 7 période, 8 consultation]
    // Même page que les contrats de Montréal sur DQ : les chiffres, le tableau des 15 plus gros
    // fournisseurs (un clic sur le nom remplit la recherche), puis le tableau de tous les contrats.
    const tous = d.c.filter((c) => c[4] != null).sort((a, b) => b[4] - a[4]);
    const total = tous.reduce((s, c) => s + c[4], 0);
    const nonConc = tous.filter((c) => c[6]);
    const services = [...new Set(tous.map((c) => c[1]).filter(Boolean))].sort();
    const parFournisseur = new Map();
    for (const c of tous) {
      const f = parFournisseur.get(c[5]) ?? { n: 0, m: 0, g: 0 };
      f.n++; f.m += c[4]; if (c[6]) f.g++;
      parFournisseur.set(c[5], f);
    }
    const top = [...parFournisseur].sort((a, b) => b[1].m - a[1].m).slice(0, 15);
    let recherche = '', service = '', seulementNC = false, montre = 50;
    const filtrer = () => {
      const r = recherche.trim().toLowerCase();
      return tous.filter((c) => (!service || c[1] === service) && (!seulementNC || c[6]) && (!r || `${c[0]} ${c[2]} ${c[5]} ${c[1]}`.toLowerCase().includes(r)));
    };
    const ligne = (c) => `<tr><td>${echapper(c[2])}<span class="motif">${c[6] ? `<span class="puce puce-nc">${mot('ottawa.nonConcurrentiel')}</span> ${echapper(c[6])} · ` : ''}${echapper(c[1] ?? '')} · ${echapper(c[3] ?? '')} · ${echapper(c[0])} · ${c[7] === '2025-H1' ? mot('ottawa.h1') : mot('ottawa.h2')}${c[8] ? ` · ${echapper(c[8])}` : ''}</span></td><td>${echapper(c[5])}</td><td class="n">${argent(c[4])}</td></tr>`;
    const dessiner = () => {
      const liste = filtrer();
      cible.innerHTML = `
        <div class="chiffres">
          <div class="chiffre"><b>${nb(tous.length)}</b><span>${mot('ottawa.chContrats')}</span></div>
          <div class="chiffre"><b>${abrege(total)}</b><span>${mot('ottawa.chTotal')}</span></div>
          <div class="chiffre"><b>${nb(nonConc.length)}</b><span>${mot('ottawa.chNonConc')}</span></div>
          <div class="chiffre"><b>${abrege(nonConc.reduce((s, c) => s + c[4], 0))}</b><span>${mot('ottawa.chNonConcTotal')}</span></div>
        </div>
        <div class="encadre">${mot('ottawa.contratsIntro')}</div>
        <h2 class="grand-titre">${mot('ottawa.topFournisseurs')}</h2>
        <p class="legende">${mot('ottawa.topAide')}</p>
        <div class="tableau-defile"><table class="tableau-volet"><thead><tr><th>${mot('ottawa.fournisseur')}</th><th class="n">${mot('ottawa.nbContrats')}</th><th class="n">${mot('ottawa.nonConcurrentiel')}</th><th class="n">${mot('ottawa.montant')}</th><th class="n">${mot('ottawa.part')}</th></tr></thead><tbody>${
          top.map(([f, x]) => `<tr><td><a href="#liste-contrats" data-f="${echapper(f)}">${echapper(f)}</a></td><td class="n">${x.n}</td><td class="n">${x.g || ''}</td><td class="n">${argent(x.m)}</td><td class="n">${nb((x.m / total) * 100)} %</td></tr>`).join('')
        }</tbody></table></div>
        <h2 class="grand-titre">${mot('ottawa.tousContrats')}</h2>
        <div class="barre-filtres">
          <input class="champ" type="search" data-role="recherche" value="${echapper(recherche)}" placeholder="${mot('ottawa.rechercheContrats')}" aria-label="${mot('ottawa.rechercheContrats')}">
          <select class="champ" data-role="service" aria-label="${mot('ottawa.service')}"><option value="">${mot('ottawa.tousServices')}</option>${services.map((s) => `<option ${s === service ? 'selected' : ''}>${echapper(s)}</option>`).join('')}</select>
          <button class="filtre ${seulementNC ? 'actif' : ''}" data-role="nc" aria-pressed="${seulementNC}">${mot('ottawa.nonConcurrentiel')}</button>
        </div>
        <p class="legende" aria-live="polite">${mot('ottawa.compteContrats', liste.length, abrege(liste.reduce((s, c) => s + c[4], 0)))}</p>
        <div class="tableau-defile" id="liste-contrats"><table class="tableau-volet"><thead><tr><th>${mot('ottawa.objet')}</th><th>${mot('ottawa.fournisseur')}</th><th class="n">${mot('ottawa.montant')}</th></tr></thead><tbody>${liste.slice(0, montre).map(ligne).join('')}</tbody></table></div>
        ${liste.length > montre ? `<p><button class="filtre" data-role="plus">${mot('ottawa.voirPlus')}</button></p>` : ''}
        <p class="legende" style="margin-top:22px">${mot('ottawa.sourceDonnees')} <a class="lien-source" href="${echapper(d.licence.url)}" target="_blank" rel="noopener">${echapper(d.licence.nom)}</a> · ${mot('pied.maj')} ${date(d.lus.slice(0, 10))}</p>`;
      const champ = cible.querySelector('[data-role="recherche"]');
      champ.addEventListener('input', () => { recherche = champ.value; montre = 50; const pos = champ.selectionStart; dessiner(); const c2 = cible.querySelector('[data-role="recherche"]'); c2.focus(); c2.setSelectionRange(pos, pos); });
      cible.querySelector('[data-role="service"]').addEventListener('change', (e) => { service = e.target.value; montre = 50; dessiner(); });
      cible.querySelector('[data-role="nc"]').addEventListener('click', () => { seulementNC = !seulementNC; montre = 50; dessiner(); });
      cible.querySelector('[data-role="plus"]')?.addEventListener('click', () => { const y = window.scrollY; montre += 100; dessiner(); window.scrollTo(0, y); });
      cible.querySelectorAll('a[data-f]').forEach((a) => a.addEventListener('click', (e) => {
        e.preventDefault(); recherche = a.dataset.f; service = ''; seulementNC = false; montre = 50; dessiner();
        cible.querySelector('[data-role="recherche"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }));
    };
    dessiner();
  };

  // ---------------------------------------------------------------- Budget et taxes
  VUES.ottawaBudget = () => {
    sousNav();
    const cible = document.querySelector('section[data-vue="ottawaBudget"]');
    const d = DONNEES['ottawa-budget'];
    if (!cible || !d) return;
    const b = d.budget;
    const annee = 2026;
    const dep = b.fonctionnementDepenses.filter((x) => x.annee === annee).sort((a, b2) => b2.total - a.total);
    const depTotal = dep.reduce((s, x) => s + x.total, 0);
    const rev = b.fonctionnementRevenus.filter((x) => x.annee === annee).sort((a, b2) => b2.total - a.total);
    const revTotal = rev.reduce((s, x) => s + x.total, 0);
    const immoCat = b.immobilisationsParCategorie.filter((x) => x.annee === annee).sort((a, b2) => b2.total - a.total);
    const immoFin = b.immobilisationsParFinancement.filter((x) => x.annee === annee).sort((a, b2) => b2.total - a.total);
    const immoCom = b.immobilisationsParComite.filter((x) => x.annee === annee).sort((a, b2) => b2.total - a.total);
    const reserves = b.reserves.filter((x) => x.annee === annee).sort((a, b2) => b2.fermeture - a.fermeture);
    const comp = b.comparaison.filter((x) => x.annee >= 2015);
    const derniereHausse = [...comp].filter((x) => x.ville === 'Ottawa').sort((a, b2) => b2.annee - a.annee)[0];
    const taxes = [...d.taxes].sort((a, b2) => a.quartier - b2.quartier);
    const taxesTotal = taxes.reduce((s, q) => s + (q.annees[annee]?.taxes ?? 0), 0);
    // Les barres du budget de Montréal sur DQ : le nom et le montant sur une ligne, la barre
    // pleine largeur dessous, la plus grosse ligne à 100 %.
    const barres = (lignes, cle, total) => {
      const max = Math.max(...lignes.map((x) => x.total));
      return `<div class="barres-service">${lignes.map((x) => `<div class="barre-service"><div class="tete"><strong>${echapper(selonLangue(x[`${cle}En`], x[`${cle}Fr`]))}</strong><span>${abrege(x.total * 1000)}${total ? ` · ${nb((x.total / total) * 100, 1)} %` : ''}</span></div><div class="piste"><div class="rempli" style="width:${Math.max(1, Math.round((x.total / max) * 100))}%"></div></div></div>`).join('')}</div>`;
    };
    // Un nom de comité court dans les barres : « Comité des services communautaires » → « Services communautaires ».
    const court = (t) => {
      const c = String(t ?? '').replace(/^(Comité|Commission|Conseil d’administration|Conseil d'administration|Conseil|C\.A\.) (de la |des |du |de l’|de l'|d’|d'|de |d'administration de la |d’administration de la )?/i, '').replace(/ (Committee|Board)$/i, '').replace(/^Ottawa (Police Services|Public Library|Board of Health)$/i, '$1');
      return c.charAt(0).toUpperCase() + c.slice(1);
    };
    // Les N plus grosses lignes, puis « Autres » pour le reste.
    const resserrer = (lignes, cle, n) => {
      if (lignes.length <= n + 1) return lignes;
      const reste = lignes.slice(n).reduce((s, x) => s + x.total, 0);
      return [...lignes.slice(0, n), { [`${cle}En`]: mot('ottawa.autres'), [`${cle}Fr`]: mot('ottawa.autres'), total: reste, autres: true }];
    };
    const barresCourtes = (lignes, cle, total, n) => {
      const l = resserrer(lignes, cle, n);
      const max = Math.max(...l.map((x) => x.total));
      return `<div class="barres-service">${l.map((x) => `<div class="barre-service${x.autres ? ' barre-autres' : ''}"><div class="tete"><strong>${echapper(x.autres ? x[`${cle}En`] : court(selonLangue(x[`${cle}En`], x[`${cle}Fr`])))}</strong><span>${abrege(x.total * 1000)}${total ? ` · ${nb((x.total / total) * 100, 1)} %` : ''}</span></div><div class="piste"><div class="rempli" style="width:${Math.max(1, Math.round((x.total / max) * 100))}%"></div></div></div>`).join('')}</div>`;
    };
    let rechercheFrais = '', rechercheProjets = '', quartierChoisi = taxes[0]?.quartier;
    const dessiner = () => {
      const rf = rechercheFrais.trim().toLowerCase();
      const frais = rf ? b.frais.filter((f) => `${f.descriptionEn} ${f.descriptionFr} ${f.serviceEn} ${f.serviceFr}`.toLowerCase().includes(rf)).slice(0, 40) : [];
      const rp = rechercheProjets.trim().toLowerCase();
      const projets = rp ? b.projetsImmobilisations.filter((p) => `${p.projetEn} ${p.projetFr} ${p.serviceEn} ${p.serviceFr} ${p.secteurEn} ${p.secteurFr}`.toLowerCase().includes(rp)).sort((a, b2) => b2.total - a.total).slice(0, 40) : [];
      const q = taxes.find((x) => x.quartier === quartierChoisi) ?? taxes[0];
      const qa = q?.annees[annee], qz = q?.annees[2022];
      const ev = qz?.taxes && qa?.taxes ? ((qa.taxes - qz.taxes) / qz.taxes) * 100 : null;
      const immoTotal = immoCat.reduce((s, x) => s + x.total, 0);
      cible.innerHTML = `
        <div class="chiffres">
          <div class="chiffre"><b>${abrege(depTotal * 1000)}</b><span>${mot('ottawa.chFonctionnement')}</span></div>
          <div class="chiffre"><b>${abrege(immoTotal * 1000)}</b><span>${mot('ottawa.chImmobilisations')}</span></div>
          <div class="chiffre"><b>${abrege(taxesTotal)}</b><span>${mot('ottawa.chTaxes')}</span></div>
          <div class="chiffre"><b>${echapper(derniereHausse?.hausse ?? '—')}</b><span>${mot('ottawa.chHausse')} ${derniereHausse?.annee ?? ''}</span></div>
        </div>
        <div class="encadre">${mot('ottawa.budgetIntro')} <span class="legende">${mot('ottawa.budgetNote')}</span></div>

        <h2 class="grand-titre">${mot('ottawa.taxesTitre')}</h2>
        <div class="calcul">
          <label for="choix-quartier">${mot('ottawa.votreQuartierTaxes')}</label>
          <select id="choix-quartier" class="champ" data-role="quartier">${taxes.map((x) => `<option value="${x.quartier}" ${x.quartier === q.quartier ? 'selected' : ''}>${x.quartier} · ${echapper(selonLangue(x.nomEn, x.nomFr))}</option>`).join('')}</select>
          <p class="legende">${mot('ottawa.quartierAide')}</p>
          <table class="tableau-volet calcul-table"><tbody>
            <tr><td>${mot('ottawa.evalCourt', annee)}</td><td class="n">${abrege(qa?.evaluation)}</td></tr>
            <tr><td>${mot('ottawa.taxesCourt', annee)}</td><td class="n">${abrege(qa?.taxes)}</td></tr>
            <tr><td>${mot('ottawa.hausseCourt', annee)}</td><td class="n">${qa?.part != null ? `${nb(qa.part, 2)} %` : '—'}</td></tr>
            <tr class="total"><td>${mot('ottawa.depuis2022')}</td><td class="n">${ev != null ? `${ev > 0 ? '+' : ''}${nb(ev, 1)} %` : '—'}</td></tr>
          </tbody></table>
        </div>

        <h2 class="grand-titre">${mot('ottawa.ouVa', annee)}</h2>
        <p class="legende">${mot('ottawa.ouVaAide', abrege(depTotal * 1000))}</p>
        ${barresCourtes(dep, 'comite', depTotal, 7)}

        <h2 class="grand-titre">${mot('ottawa.dOuVient', annee)}</h2>
        <p class="legende">${mot('ottawa.dOuVientAide', abrege(revTotal * 1000))}</p>
        ${barresCourtes(rev, 'source', revTotal, 5)}

        <h2 class="grand-titre">${mot('ottawa.immoTitre', annee)}</h2>
        <p class="legende">${mot('ottawa.immoAide', abrege(immoTotal * 1000))}</p>
        ${barresCourtes(immoCat, 'categorie', immoTotal, 5)}
        <details class="plus-loin"><summary>${mot('ottawa.detail')}</summary>
          <h3 class="sous-titre">${mot('ottawa.parFinancement')}</h3>${barresCourtes(immoFin, 'source', immoFin.reduce((s, x) => s + x.total, 0), 5)}
          <h3 class="sous-titre">${mot('ottawa.parComite')}</h3>${barresCourtes(immoCom, 'comite', immoCom.reduce((s, x) => s + x.total, 0), 6)}
        </details>

        <details class="plus-loin"><summary>${mot('ottawa.plusLoin')}</summary>
          <h3 class="sous-titre">${mot('ottawa.projetsTitre', b.projetsImmobilisations.length)}</h3>
          <input class="champ" type="search" data-role="projets" value="${echapper(rechercheProjets)}" placeholder="${mot('ottawa.rechercheProjets')}" aria-label="${mot('ottawa.rechercheProjets')}">
          ${projets.length ? `<table class="tableau-volet"><tbody>${projets.map((p) => `<tr><td>${echapper(selonLangue(p.projetEn, p.projetFr))}<span class="legende"> · ${echapper(selonLangue(p.serviceEn, p.serviceFr))}</span></td><td class="n">${argentK(p.total)}</td></tr>`).join('')}</tbody></table>` : rp ? `<p class="legende">${mot('ottawa.rien')}</p>` : ''}

          <h3 class="sous-titre">${mot('ottawa.reservesTitre', annee)}</h3>
          <div style="overflow:auto"><table class="tableau-volet"><thead><tr><th>${mot('ottawa.reserve')}</th><th class="n">${mot('ottawa.ouverture')}</th><th class="n">${mot('ottawa.fermeture')}</th></tr></thead>
            <tbody>${reserves.slice(0, 15).map((r) => `<tr><td>${echapper(selonLangue(r.nomEn, r.nomFr))}<span class="legende"> · ${echapper(selonLangue(r.typeEn, r.typeFr))}</span></td><td class="n">${argentK(r.ouverture)}</td><td class="n">${argentK(r.fermeture)}</td></tr>`).join('')}</tbody></table></div>
          <p class="legende">${mot('ottawa.reservesNote', reserves.length)}</p>

          <h3 class="sous-titre">${mot('ottawa.fraisTitre', b.frais.length)}</h3>
          <p class="legende">${mot('ottawa.fraisAide')}</p>
          <input class="champ" type="search" data-role="frais" value="${echapper(rechercheFrais)}" placeholder="${mot('ottawa.rechercheFrais')}" aria-label="${mot('ottawa.rechercheFrais')}">
          ${frais.length ? `<div style="overflow:auto"><table class="tableau-volet"><thead><tr><th>${mot('ottawa.fraisQuoi')}</th><th class="n">2025</th><th class="n">2026</th><th class="n">${mot('ottawa.variation')}</th></tr></thead><tbody>${frais.map((f) => `<tr><td>${echapper(selonLangue(f.descriptionEn, f.descriptionFr))}<span class="legende"> · ${echapper(selonLangue(f.serviceEn, f.serviceFr))}</span></td><td class="n">${echapper((f.frais2025 ?? '').trim())}</td><td class="n">${echapper((f.frais2026 ?? '').trim())}</td><td class="n">${echapper((f.augmentation ?? '').trim())}</td></tr>`).join('')}</tbody></table></div>` : rf ? `<p class="legende">${mot('ottawa.rien')}</p>` : ''}

          <h3 class="sous-titre">${mot('ottawa.comparaisonTitre')}</h3>
          <div style="overflow:auto"><table class="tableau-volet"><thead><tr><th>${mot('ottawa.annee')}</th>${[...new Set(comp.map((x) => x.ville ?? x.province))].map((v) => `<th class="n">${echapper(v)}</th>`).join('')}</tr></thead>
            <tbody>${[...new Set(comp.map((x) => x.annee))].sort().map((a) => `<tr><td>${a}</td>${[...new Set(comp.map((x) => x.ville ?? x.province))].map((v) => `<td class="n">${echapper(comp.find((x) => x.annee === a && (x.ville ?? x.province) === v)?.hausse ?? '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        </details>
        <p class="legende" style="margin-top:22px">${mot('ottawa.sourceDonnees')} <a class="lien-source" href="${echapper(d.licence.url)}" target="_blank" rel="noopener">${echapper(d.licence.nom)}</a> · ${mot('pied.maj')} ${date(d.lus.slice(0, 10))}</p>`;
      cible.querySelector('[data-role="quartier"]').addEventListener('change', (e) => { quartierChoisi = Number(e.target.value); const y = window.scrollY; dessiner(); window.scrollTo(0, y); });
      for (const [role, set] of [['frais', (v) => { rechercheFrais = v; }], ['projets', (v) => { rechercheProjets = v; }]]) {
        const champ = cible.querySelector(`[data-role="${role}"]`);
        champ.addEventListener('input', () => { set(champ.value); const pos = champ.selectionStart; const y = window.scrollY; const ouverts = [...cible.querySelectorAll('details.plus-loin')].map((x) => x.open); dessiner(); cible.querySelectorAll('details.plus-loin').forEach((x, i) => { x.open = ouverts[i]; }); const c2 = cible.querySelector(`[data-role="${role}"]`); c2.focus(); c2.setSelectionRange(pos, pos); window.scrollTo(0, y); });
      }
    };
    dessiner();
  };

  // ---------------------------------------------------------------- Près de chez moi
  // Tout se passe dans le navigateur : la rue tapée charge /data/site/ottawa-adresses/<lettre>.json
  // (plages de numéros par quartier), le code postal charge cp-<RTA>.json. Rien n'est envoyé.
  VUES.ottawaPres = () => {
    sousNav();
    const cible = document.querySelector('section[data-vue="ottawaPres"]');
    const c = DONNEES['ottawa-conseil'], geo = DONNEES['ottawa-quartiers'], tot = DONNEES['ottawa-pres'];
    if (!cible || !c) return;
    const quartiers = new Map(c.quartiers.map((q) => [q.numero, q]));
    const elus = elusParQuartier(c);
    const cacheLettres = {}, cacheCp = {}, cacheQuartier = {};
    let quartier = null, rue = '', numero = '', cp = '', suggestions = [], onglet = 'travaux', message = '';
    const normaliser = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const lettre = async (l) => {
      if (cacheLettres[l] !== undefined) return cacheLettres[l];
      try { const r = await fetch(`/data/site/ottawa-adresses/${l}.json`); cacheLettres[l] = r.ok ? await r.json() : null; } catch { cacheLettres[l] = null; }
      return cacheLettres[l];
    };
    const codes = async (fsa) => {
      if (cacheCp[fsa] !== undefined) return cacheCp[fsa];
      try { const r = await fetch(`/data/site/ottawa-adresses/cp-${fsa}.json`); cacheCp[fsa] = r.ok ? await r.json() : null; } catch { cacheCp[fsa] = null; }
      return cacheCp[fsa];
    };
    const donneesQuartier = async (n) => {
      if (cacheQuartier[n]) return cacheQuartier[n];
      try { const r = await fetch(`/data/site/ottawa-quartier/${n}.json`); cacheQuartier[n] = r.ok ? await r.json() : null; } catch { cacheQuartier[n] = null; }
      return cacheQuartier[n];
    };
    const chercherRue = async () => {
      const n = normaliser(rue);
      if (n.length < 2) { suggestions = []; return; }
      const rues = await lettre(n[0]);
      if (!rues) { suggestions = []; message = mot('ottawa.adressesAbsentes'); return; }
      message = '';
      suggestions = Object.entries(rues).filter(([nom, v]) => normaliser(nom).includes(n) || (v[0] && normaliser(v[0]).includes(n))).slice(0, 12).map(([nom, v]) => ({ nom, fr: v[0], plages: v[1] }));
    };
    const trouverParRue = async (choix) => {
      const num = parseInt(numero, 10);
      // plages : [de, à, quartier, n]
      const plages = choix.plages;
      let q = null;
      if (!Number.isNaN(num)) q = plages.find((p) => num >= p[0] && num <= p[1])?.[2] ?? null;
      if (q == null) {
        const compte = {};
        for (const p of plages) compte[p[2]] = (compte[p[2]] ?? 0) + p[3];
        const tri = Object.entries(compte).sort((a, b) => b[1] - a[1]);
        q = Number(tri[0][0]);
        message = tri.length > 1 ? mot('ottawa.rueDansPlusieurs', tri.map(([k]) => k).join(', ')) : '';
      } else message = '';
      quartier = q; rue = selonLangue(choix.nom, choix.fr); suggestions = [];
      await dessiner();
    };
    const trouverParCp = async () => {
      const code = cp.toUpperCase().replace(/\s+/g, '');
      if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(code)) { message = mot('ottawa.cpInvalide'); return dessiner(); }
      const liste = await codes(code.slice(0, 3));
      if (!liste) { message = mot('ottawa.adressesAbsentes'); return dessiner(); }
      const q = liste[code];
      if (!q) { message = mot('ottawa.cpInconnu'); return dessiner(); }
      quartier = Number(q); message = ''; await dessiner();
    };
    const dessiner = async () => {
      const q = quartier ? quartiers.get(quartier) : null;
      const detail = quartier ? await donneesQuartier(quartier) : null;
      const tri = quartier ? tot?.parQuartier?.find((x) => x.numero === quartier) : null;
      const listeTravaux = (detail?.travaux ?? []).sort((a, b) => (a[5] ?? '').localeCompare(b[5] ?? ''));
      const typesTravaux = new Map();
      for (const t of listeTravaux) { const k = selonLangue(t[1], t[2]); typesTravaux.set(k, (typesTravaux.get(k) ?? 0) + 1); }
      const contenuOnglet = () => {
        if (!detail) return '';
        if (onglet === 'travaux') return `<p class="courant">${mot('ottawa.travauxAide')}</p>
          <ul class="liste-sobre">${[...typesTravaux].sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li>${echapper(k)}<span class="compte-badge">${n}</span></li>`).join('')}</ul>
          <h3 class="sous-titre" style="margin-top:16px">${mot('ottawa.travauxQuand')}</h3>
          <ul class="liste-sobre">${[...new Set(listeTravaux.map((t) => selonLangue(t[5], t[6]) ?? '—'))].map((k) => `<li>${echapper(k)}<span class="compte-badge">${listeTravaux.filter((t) => (selonLangue(t[5], t[6]) ?? '—') === k).length}</span></li>`).join('')}</ul>`;
        if (onglet === 'parcs') return `<ul class="liste-sobre">${detail.parcs.sort((a, b) => a[0].localeCompare(b[0])).map((p) => `<li><b>${echapper(selonLangue(p[0], p[1]))}</b><span class="legende">${echapper(selonLangue(p[2], p[3]) ?? '')} · ${echapper(selonLangue(p[4], p[5]) ?? '')}${p[7] && /yes|oui/i.test(p[7]) ? ` · ${mot('ottawa.accessible')}` : ''}</span></li>`).join('')}</ul>`;
        if (onglet === 'permis') {
          const valeur = detail.permis.reduce((s, p) => s + (p[5] ?? 0), 0), logements = detail.permis.reduce((s, p) => s + (p[4] ?? 0), 0);
          return `<p class="courant">${mot('ottawa.permisResume', nb(detail.permis.length), abrege(valeur), nb(logements))}</p>
          <ul class="liste-sobre">${detail.permis.slice(0, 30).map((p) => `<li><b>${echapper(p[1])}</b> <span class="legende">${date(p[0])} · ${echapper(p[2] ?? '')}${p[5] ? ` · ${abrege(p[5])}` : ''}${p[4] ? ` · ${mot('ottawa.logements', p[4])}` : ''}</span><span class="legende">${echapper(p[3] ?? '')}</span></li>`).join('')}</ul>
          ${detail.permis.length > 30 ? `<p class="legende">${mot('ottawa.permisPlus', detail.permis.length - 30)}</p>` : ''}`;
        }
        return '';
      };
      cible.innerHTML = `
        <div class="encadre">${mot('ottawa.presIntro')}</div>
        <div class="pres-formulaire">
          <div>
            <label class="legende" for="pres-rue">${mot('ottawa.rue')}</label>
            <div style="display:flex; gap:8px"><input class="champ" id="pres-rue" type="search" autocomplete="off" data-role="rue" value="${echapper(rue)}" placeholder="${mot('ottawa.ruePlaceholder')}"><input class="champ" style="max-width:110px" type="text" inputmode="numeric" data-role="numero" value="${echapper(numero)}" placeholder="${mot('ottawa.numero')}"></div>
            ${suggestions.length ? `<ul class="pres-suggestions">${suggestions.map((s, i) => `<li data-i="${i}">${echapper(selonLangue(s.nom, s.fr))}${s.fr && langue === 'fr' && s.fr !== s.nom ? ` <span class="legende">(${echapper(s.nom)})</span>` : ''}</li>`).join('')}</ul>` : ''}
          </div>
          <div>
            <label class="legende" for="pres-cp">${mot('ottawa.codePostal')}</label>
            <div style="display:flex; gap:8px"><input class="champ" id="pres-cp" type="text" autocomplete="postal-code" data-role="cp" value="${echapper(cp)}" placeholder="K1A 0A6" style="max-width:130px"><button class="filtre" data-role="cp-ok">${mot('ottawa.chercher')}</button></div>
          </div>
        </div>
        <p class="legende">${mot('ottawa.ouQuartier')} <select class="champ" data-role="quartier" style="display:inline-block; width:auto"><option value="">—</option>${c.quartiers.map((x) => `<option value="${x.numero}" ${x.numero === quartier ? 'selected' : ''}>${x.numero} · ${echapper(selonLangue(x.nomEn, x.nomFr))}</option>`).join('')}</select></p>
        ${message ? `<p class="encadre">${echapper(message)}</p>` : ''}
        ${q ? `<div class="pres-resultat">
          <p class="sur-titre">${mot('ottawa.votreQuartier')}</p>
          <h2>${echapper(selonLangue(q.nomEn, q.nomFr))} <span class="legende">· ${mot('ottawa.quartierNo', q.numero)} · ${echapper(selonLangue(q.secteurEn, q.secteurFr))}</span></h2>
          <div class="grille-elus">${(elus.get(q.numero) ?? []).map((e) => carteElu(e, q)).join('')}${c.elus.filter((e) => e.role === 'Mayor').map((e) => carteElu(e, null)).join('')}</div>
          <div class="onglets-pres">
            <button class="filtre ${onglet === 'travaux' ? 'actif' : ''}" data-onglet="travaux">${mot('ottawa.travaux')}<span class="compte-badge">${tri?.travaux ?? detail?.travaux.length ?? 0}</span></button>
            <button class="filtre ${onglet === 'parcs' ? 'actif' : ''}" data-onglet="parcs">${mot('ottawa.parcs')}<span class="compte-badge">${tri?.parcs ?? detail?.parcs.length ?? 0}</span></button>
            <button class="filtre ${onglet === 'permis' ? 'actif' : ''}" data-onglet="permis">${mot('ottawa.permis')}<span class="compte-badge">${tri?.permis ?? detail?.permis.length ?? 0}</span></button>
          </div>
          ${detail ? contenuOnglet() : `<p class="legende">${mot('ottawa.chargement')}</p>`}
          <p class="legende" style="margin-top:14px"><a href="/ottawa/decisions">${mot('ottawa.decisionsQuartier')} →</a></p>
        </div>
        ${carteQuartiers(geo, quartier)}` : `${carteQuartiers(geo, null)}<p class="legende">${mot('ottawa.carteAide')}</p>`}
        ${tot ? `<p class="legende" style="margin-top:18px">${mot('ottawa.presTotaux', nb(tot.totaux.travaux), nb(tot.totaux.parcs), nb(tot.totaux.permis), abrege(tot.totaux.permisValeur))}</p>` : ''}
        <p class="legende">${mot('ottawa.sourceDonnees')} <a class="lien-source" href="${echapper(c.licence.url)}" target="_blank" rel="noopener">${echapper(c.licence.nom)}</a> · ${mot('ottawa.presVie')}</p>`;
      const champRue = cible.querySelector('[data-role="rue"]');
      let minuterie;
      champRue.addEventListener('input', () => { rue = champRue.value; clearTimeout(minuterie); minuterie = setTimeout(async () => { await chercherRue(); const pos = champRue.selectionStart; await dessiner(); const c2 = cible.querySelector('[data-role="rue"]'); c2.focus(); c2.setSelectionRange(pos, pos); }, 180); });
      cible.querySelector('[data-role="numero"]').addEventListener('input', (e) => { numero = e.target.value; });
      cible.querySelectorAll('.pres-suggestions li').forEach((li) => li.addEventListener('mousedown', (e) => { e.preventDefault(); trouverParRue(suggestions[Number(li.dataset.i)]); }));
      const champCp = cible.querySelector('[data-role="cp"]');
      champCp.addEventListener('input', () => { cp = champCp.value; });
      champCp.addEventListener('keydown', (e) => { if (e.key === 'Enter') trouverParCp(); });
      cible.querySelector('[data-role="cp-ok"]').addEventListener('click', trouverParCp);
      cible.querySelector('[data-role="quartier"]').addEventListener('change', (e) => { quartier = Number(e.target.value) || null; message = ''; dessiner(); });
      cible.querySelectorAll('[data-onglet]').forEach((b) => b.addEventListener('click', () => { onglet = b.dataset.onglet; dessiner(); }));
      cible.querySelectorAll('.carte-quartiers g').forEach((g) => g.addEventListener('click', () => { quartier = Number(g.dataset.quartier); message = ''; dessiner().then(() => cible.querySelector('.pres-resultat')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }));
    };
    dessiner();
  };

  // ---------------------------------------------------------------- Lexique municipal
  VUES.ottawaLexique = () => {
    sousNav();
    const cible = document.querySelector('section[data-vue="ottawaLexique"]');
    const lex = DONNEES['ottawa-lexique'];
    if (!cible || !lex) return;
    const ancre = (i) => `groupe-${i + 1}`;
    cible.innerHTML = `<nav class="raccourcis" aria-label="${mot('ottawa.ongletLexique')}">${lex.groupes.map((g, i) => `<a href="#${ancre(i)}" class="teinte-${i % 5}"><b>${i + 1}</b> ${echapper(selonLangue(g.titre.en, g.titre.fr))}</a>`).join('')}</nav>` +
      lex.groupes.map((g, i) => `<section class="groupe-lex teinte-${i % 5}">
        <h2 class="titre-lex" id="${ancre(i)}"><span class="num-lex">${i + 1}</span>${echapper(selonLangue(g.titre.en, g.titre.fr))}<span class="compte">${g.entrees.length}</span></h2>
        <div class="grille">${g.entrees.map((e) => `<article class="carte carte-lex"><h3 class="carte-titre">${echapper(selonLangue(e.terme.en, e.terme.fr))}</h3><p class="courant">${echapper(selonLangue(e.texte.en, e.texte.fr))}</p></article>`).join('')}</div>
      </section>`).join('') +
      `<p class="legende" style="margin-top:22px"><a class="lien-source" href="${echapper(selonLangue(lex.source.en, lex.source.fr))}" target="_blank" rel="noopener">${mot('ottawa.lexiqueOfficiel')}</a></p>`;
  };

  // ---------------------------------------------------------------- Sources et limites
  VUES.ottawaSources = () => {
    sousNav();
    const cible = document.querySelector('section[data-vue="ottawaSources"]');
    const d = DONNEES.ottawa, c = DONNEES['ottawa-conseil'], journal = DONNEES.journal;
    if (!cible) return;
    const sources = c?.sources ?? {};
    const ligne = (titre, quoi, url) => `<tr><td><b>${echapper(titre)}</b><span class="legende">${quoi}</span></td><td><a class="lien-source" href="${echapper(url)}" target="_blank" rel="noopener">${echapper(new URL(url).hostname)} →</a></td></tr>`;
    const entrees = (journal?.entrees ?? []).filter((e) => /ottawa/i.test(`${e.en ?? ''} ${e.fr ?? ''}`));
    cible.innerHTML = `
      <div class="encadre">${mot('ottawa.sourcesIntro')}</div>
      <h2 class="grand-titre">${mot('ottawa.sourcesTitre')}</h2>
      <div style="overflow:auto"><table class="tableau-volet"><tbody>
        ${d ? ligne(mot('ottawa.srcPv'), mot('ottawa.srcPvQuoi'), d.source) : ''}
        ${Object.entries(sources).map(([k, s]) => ligne(s.titre, mot(`ottawa.src_${k}`) === `ottawa.src_${k}` ? '' : mot(`ottawa.src_${k}`), s.page)).join('')}
      </tbody></table></div>
      <p class="courant">${mot('ottawa.licenceTexte')} ${c ? `<a class="lien-source" href="${echapper(c.licence.url)}" target="_blank" rel="noopener">${echapper(c.licence.nom)}</a>.` : ''}</p>
      <h2 class="grand-titre">${mot('ottawa.conditionsTitre')}</h2>
      <p class="courant">${mot('ottawa.conditionsTexte')} ${d ? `<a class="lien-source" href="${echapper(d.conditions)}" target="_blank" rel="noopener">ottawa.ca</a>.` : ''}</p>
      <h2 class="grand-titre">${mot('ottawa.limitesTitre')}</h2>
      <ul class="courant">${mot('ottawa.limites').map((l) => `<li>${l}</li>`).join('')}</ul>
      <h2 class="grand-titre">${mot('ottawa.commentTitre')}</h2>
      <ul class="courant">${mot('ottawa.comment').map((l) => `<li>${l}</li>`).join('')}</ul>
      ${entrees.length ? `<h2 class="grand-titre">${mot('ottawa.journalTitre')}</h2><ul class="liste-sobre">${entrees.map((e) => `<li><b>${date(e.date)}</b> — ${echapper(selonLangue(e.en, e.fr))}</li>`).join('')}</ul>` : ''}
      <p class="legende" style="margin-top:22px">${d ? `${mot('pied.maj')} ${date(d.lus.slice(0, 10))}` : ''}</p>`;
  };

  VUES.apropos = () => {
    const liste = document.querySelector('[data-role="journal"]');
    const j = DONNEES.journal;
    if (!liste || !j) return;
    liste.innerHTML = j.entrees
      .map((e) => `<li><time>${date(e.date)}</time> ${echapper(selonLangue(e.en, e.fr))}</li>`)
      .join('');
  };

  VUES.deputes = () => {
    const cible = document.querySelector('section[data-vue="deputes"]');
    const d = DONNEES.members;
    if (!cible || !d) return;

    const etat = (d.etatPartis ?? [])
      .map((p, i) => {
        const nom = langue === 'fr' && d.etatPartisFr?.[i] ? d.etatPartisFr[i].parti : p.parti;
        return `<div class="chiffre"><b>${p.sieges}</b><span>${echapper(nom)}</span></div>`;
      })
      .join('');

    // Présence aux votes, lue comme sur DQ : vert à partir de la médiane de l'Assemblée, jaune
    // à partir de la médiane de celles et ceux qui sont sous cette première médiane.
    const mediane = (t) => (t.length ? t[Math.floor((t.length - 1) / 2)] : 0);
    const taux = (m) => (m.votesTenus ? Math.round((100 * m.votesExprimes) / m.votesTenus) : null);
    const tous = d.deputes.map(taux).filter((t) => t !== null).sort((x, y) => y - x);
    const seuilVert = mediane(tous);
    const seuilJaune = mediane(tous.filter((t) => t < seuilVert));
    const classe = (t) => (t === null ? '' : t >= seuilVert ? 'taux-vert' : t >= seuilJaune ? 'taux-jaune' : '');
    const nVert = tous.filter((t) => t >= seuilVert).length;
    const nJaune = tous.filter((t) => t < seuilVert && t >= seuilJaune).length;
    const exemple = tous[Math.floor(tous.length / 3)] ?? 0;
    const encadrePresence = `<div class="encadre presence">
      <h3 class="presence-titre">${mot('presence.titre')}</h3>
      <p><span class="taux taux-exemple">${exemple} %</span>${mot('presence.pour100', exemple)}</p>
      <div class="presence-barre" aria-hidden="true">
        <span class="zone-jaune" style="left:${seuilJaune}%;width:${seuilVert - seuilJaune}%"></span>
        <span class="zone-vert" style="left:${seuilVert}%;width:${100 - seuilVert}%"></span>
        <span class="repere-mediane" style="left:${seuilVert}%">${mot('presence.mediane')} ${seuilVert} %</span>
      </div>
      <div class="presence-bornes"><span>0 %</span><span>100 %</span></div>
      <p><span class="taux taux-vert">${mot('presence.vert')} (${nVert})</span> ${mot('presence.vertTxt', seuilVert)}</p>
      <p><span class="taux taux-jaune">${mot('presence.jaune')} (${nJaune})</span> ${mot('presence.jauneTxt', seuilJaune, seuilVert)}</p>
      <p><span class="taux">${mot('presence.sans')} (${tous.length - nVert - nJaune})</span> ${mot('presence.sansTxt', seuilJaune)}</p>
      <p>${mot('presence.etendue', tous.length, tous[tous.length - 1], tous[0], seuilVert)}</p>
      <p class="presence-note">${mot('deputes.votesNote')}</p>
    </div>`;

    // Partager une fiche (30 oct. 2026, comme sur DossierCanada) : un clic copie un court résumé
    // (rôle, circonscription, parti, présence aux votes, projets parrainés et devenus lois) et un
    // lien lisible, qui rouvre la page avec ce nom dans la recherche. ✓ le confirme.
    const ICONE_PARTAGE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><circle cx="18" cy="5" r="3.2"/><circle cx="6" cy="12" r="3.2"/><circle cx="18" cy="19" r="3.2"/><path d="M8.6 10.7l6.8-3.9 1 1.7-6.8 3.9zM8.6 13.3l1-1.7 6.8 3.9-1 1.7z"/></svg>';
    // « Hon. Doug Ford » → « doug-ford »
    const slugMp = (n) => String(n || '').replace(/^Hon\.\s+/i, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const resumeDepute = (m) => {
      const en = langue !== 'fr';
      const nom = m.nom.replace(/^Hon\.\s+/i, '');
      const role = m.ministreEn ? selonLangue(m.ministreEn, m.ministreFr) + ', ' : '';
      const tete = `${nom} (${selonLangue(m.parti, m.partiFr)}), ${role}${en ? 'MPP for' : 'député·e de'} ${selonLangue(m.circonscription, m.circonscriptionFr)}`;
      const t = taux(m);
      const faits = [
        t !== null ? (en ? `Recorded-vote attendance: ${t}%` : `Présence aux votes : ${t} %`) : '',
        en ? `Bills sponsored: ${m.projetsParraines}${m.projetsLois ? `, ${m.projetsLois} became law` : ''}`
          : `Projets de loi parrainés : ${m.projetsParraines}${m.projetsLois ? `, dont ${m.projetsLois} devenus lois` : ''}`,
      ].filter(Boolean).join(' · ');
      return `${tete}. ${faits}.`;
    };
    window.partageDepute = (bouton, id) => {
      const m = d.deputes.find((x) => x.identifiant === id);
      if (!m) return;
      // Une seule page pour les deux langues : la langue vient du réglage du lecteur.
      const texte = `${resumeDepute(m)} https://dossierontario.ca/mpps?mp=${slugMp(m.nom)}`;
      const fait = () => {
        const avant = bouton.innerHTML;
        bouton.textContent = '✓';
        setTimeout(() => { bouton.innerHTML = avant; }, 1500);
      };
      (navigator.clipboard ? navigator.clipboard.writeText(texte) : Promise.reject()).then(fait).catch(() => window.prompt(langue === 'fr' ? 'Copiez :' : 'Copy:', texte));
    };
    // Le bouton W : la page anglaise sur le site anglais, la française sur le site français, l'autre à défaut.
    const actions = (m) => {
      const w = m.wiki && (langue === 'fr' ? (m.wiki.fr || m.wiki.en) : (m.wiki.en || m.wiki.fr));
      const nom = echapper(m.nom.replace(/^Hon\.\s+/i, ''));
      return `<span class="mp-actions"><button class="part-btn" type="button" title="${langue === 'fr' ? 'Partager' : 'Share'}" aria-label="${langue === 'fr' ? 'Partager la fiche de' : 'Share the profile of'} ${nom}" onclick="event.stopPropagation(); partageDepute(this, '${echapper(m.identifiant)}')">${ICONE_PARTAGE}</button>${w ? `<a class="wiki-btn" href="${echapper(w)}" target="_blank" rel="noopener" onclick="event.stopPropagation()" title="Wikipédia" aria-label="${langue === 'fr' ? 'Page Wikipédia de' : 'Wikipedia page of'} ${nom}">W</a>` : ''}</span>`;
    };

    // Une colonne par législature (30 oct. 2026, comme DossierQuébec) : présence aux votes et
    // projets parrainés. La courante en noir, les précédentes en gris (build-site-data.js les
    // garde dans data/historique-legislatures.json). Deux visibles ; au-delà, ‹ › les font circuler.
    const fr = () => langue === 'fr';
    const ordinal = (n) => (fr() ? `${n}e` : n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'));
    const nomLeg = (n) => (fr() ? `${ordinal(n)} législature` : `${ordinal(n)} Parliament`);
    const pctTxt = (t) => (fr() ? `${t} %` : `${t}%`);
    const plTxt = (m, pl, lois, courante, archive = null) => {
      const t = fr()
        ? `${pl} ${pl > 1 ? 'projets parrainés' : 'projet parrainé'}${lois ? ` · ${lois} ${lois > 1 ? 'devenus lois' : 'devenu loi'}` : ''}`
        : `${pl} ${pl === 1 ? 'bill sponsored' : 'bills sponsored'}${lois ? ` · ${lois} became law` : ''}`;
      // Une législature terminée mène à son archive (?archives=N), si elle existe.
      const sponsor = `sponsor=${encodeURIComponent(m.nom.replace(/^Hon\.\s+/i, ''))}`;
      const href = courante ? `/bills?${sponsor}` : archive ? `/bills?archives=${archive}&${sponsor}` : null;
      return pl && href ? `<a class="leg-lien" href="${href}" onclick="event.stopPropagation()">${t}</a>` : t;
    };
    const legislatures = (m) => {
      const blocs = [{
        leg: d.legislature ?? 44,
        pres: m.votesTenus ? `<span class="taux ${classe(taux(m))}">${pctTxt(taux(m))}</span> <span class="taux-detail">${m.votesExprimes} / ${m.votesTenus}</span>` : 'n/d',
        pl: plTxt(m, m.projetsParraines, m.projetsLois, true),
      }];
      for (const h of m.legislatures ?? []) {
        blocs.push({
          leg: h.leg,
          pres: h.tenus ? `${pctTxt(Math.round((100 * h.exprimes) / h.tenus))} <span class="taux-detail">${h.exprimes} / ${h.tenus}</span>` : 'n/d',
          pl: plTxt(m, h.pl, h.lois, false, h.archive ? h.leg : null),
          passe: true,
        });
      }
      const fleches = blocs.length > 2;
      const fleche = (sens, txt, aria) =>
        `<button class="leg-fleche" type="button" aria-label="${aria}" onclick="event.stopPropagation(); defilerLeg(this, ${sens})">${txt}</button>`;
      return `<div class="leg-ruban" data-debut="0" title="${fr() ? 'Présence : part des votes nominatifs où la personne a voté.' : 'Attendance: share of recorded votes the member took part in.'}">${
        fleches ? fleche(-1, '‹', fr() ? 'Plus récente' : 'More recent') : ''
      }${blocs
        .map((b, i) => `<div class="leg-bloc${b.passe ? ' leg-passe' : ''}${i > 1 ? ' leg-cache' : ''}">
          <div class="leg-num">${nomLeg(b.leg)}</div>
          <div class="leg-pres">${fr() ? 'présence' : 'attendance'} ${b.pres}</div>
          <div class="leg-pl">${b.pl}</div></div>`)
        .join('')}${fleches ? fleche(1, '›', fr() ? 'Plus ancienne' : 'Earlier') : ''}</div>`;
    };
    window.defilerLeg = (bouton, sens) => {
      const ruban = bouton.closest('.leg-ruban');
      const blocs = [...ruban.querySelectorAll('.leg-bloc')];
      const debut = Math.max(0, Math.min(blocs.length - 2, Number(ruban.dataset.debut) + sens));
      ruban.dataset.debut = debut;
      blocs.forEach((b, i) => b.classList.toggle('leg-cache', i < debut || i > debut + 1));
    };

    // La carte suit celle des ministres de DQ : parti, NOM, rôle en couleur, puis trois faits
    // alignés (circonscription, votes, projets parrainés) et le courriel en pied.
    const carte = (m) => {
      const parti = selonLangue(m.parti, m.partiFr) ?? '';
      return `<article class="carte carte-depute">
        <div class="depute-tete"><span class="pastille pastille-parti" title="${echapper(parti)}" style="background:${echapper(m.couleurParti ?? '#8B8578')};
          border-color:${echapper(m.couleurParti ?? '#8B8578')}; color:${texteSurParti(m.couleurParti)}">${echapper(sigleParti(parti))}</span>${actions(m)}</div>
        <h3 class="depute-nom">${CHEFS.includes(m.identifiant) ? `<a href="/leader/${echapper(m.identifiant)}">${echapper(m.nom)}</a>` : m.ministreEn ? `<a href="/minister/${echapper(m.identifiant)}">${echapper(m.nom)}</a>` : `<a href="/mpp/${echapper(m.identifiant)}">${echapper(m.nom)}</a>`}</h3>
        ${m.ministreEn ? `<p class="depute-role">${echapper(selonLangue(m.ministreEn, m.ministreFr))}</p>` : ''}
        ${m.adjointEn ? `<p class="depute-role depute-adjoint">${echapper(selonLangue(m.adjointEn, m.adjointFr))}</p>` : ''}
        <dl class="depute-faits">
          <div><dt>${mot('deputes.circo')}</dt><dd>${echapper(selonLangue(m.circonscription, m.circonscriptionFr) ?? '')}</dd></div>
        </dl>
        ${legislatures(m)}
        ${m.courriel ? `<a class="depute-courriel" href="mailto:${echapper(m.courriel)}">✉ ${echapper(m.courriel)}</a>` : ''}
      </article>`;
    };

    cible.innerHTML = `
      <div class="chiffres">${etat}</div>
      ${d.avisEn ? `<div class="encadre">${echapper(selonLangue(d.avisEn, d.avisFr))}</div>` : ''}
      <div class="encadre">${mot('intro.cabinet')} ${mot('deputes.secretaire')}</div>
      ${encadrePresence}
      <div class="barre-filtres">
        <input class="champ" type="search" data-role="recherche" placeholder="${mot('deputes.recherche')}" aria-label="${mot('deputes.recherche')}">
        <p class="legende aide-recherche">${mot('deputes.aide')}</p>
        <button class="filtre tri-presence" data-tri="asc" title="${mot('deputes.triAsc')}" aria-label="${mot('deputes.triAsc')}">↑</button>
        <button class="filtre tri-presence" data-tri="desc" title="${mot('deputes.triDesc')}" aria-label="${mot('deputes.triDesc')}">↓</button>
      </div>
      <div data-role="liste"></div>`;

    // ↑ / ↓ : chaque groupe trié par présence aux votes, croissante ou décroissante ; un second
    // clic sur la même flèche revient à l'ordre habituel.
    let tri = null;
    let derniereRecherche = '';
    // Sans vote (n/d) : toujours à la fin, dans les deux sens.
    // Les chef·fe·s des partis d'opposition en tête, comme sur DossierQuébec (opposition officielle d'abord).
    const CHEFS = ['marit-stiles', 'john-fraser', 'mike-schreiner'];
    const rangChef = (m) => (CHEFS.indexOf(m.identifiant) + 1) || 99;
    const trier = (l) => (tri ? [...l].sort((x, y) => (taux(x) === null) - (taux(y) === null) || (taux(x) - taux(y)) * (tri === 'asc' ? 1 : -1)) : [...l].sort((x, y) => rangChef(x) - rangChef(y)));
    const dessiner = (q = '') => {
      derniereRecherche = q;
      // « 90+ » : présence aux votes de 90 % et plus ; « 60- » : 60 % et moins.
      const seuil = /^(\d{1,3})\s*%?\s*([+-])$/.exec(q);
      const correspond = (m) =>
        !q ||
        (seuil ? taux(m) !== null && (seuil[2] === '+' ? taux(m) >= +seuil[1] : taux(m) <= +seuil[1]) :
        `${m.nom} ${m.circonscription} ${m.circonscriptionFr ?? ''} ${m.parti} ${m.ministreEn ?? ''} ${m.ministreFr ?? ''} ${m.adjointEn ?? ''} ${m.adjointFr ?? ''}`
          .toLowerCase()
          .includes(q));
      const ministres = d.deputes.filter((m) => m.ministreEn && correspond(m)).sort((x, y) => x.ordreCabinet - y.ordreCabinet);
      const autres = d.deputes.filter((m) => !m.ministreEn && correspond(m));

      // Chaque groupe se replie derrière son titre (demande de Martin) : le Conseil, le reste
      // de l'Assemblée, puis un bouton par parti avec TOUS ses député·e·s, ministres compris,
      // du plus grand caucus au plus petit. Le Conseil s'ouvre de lui-même en arrivant par
      // /cabinet. Pendant une recherche, les groupes qui ont un résultat s'ouvrent, et les
      // boutons de partis s'effacent : ils répéteraient les mêmes cartes une seconde fois.
      const section = ({ id, titre, compte, liste, ouvert, couleur }) =>
        liste.length
          ? `<details class="section-pli ${couleur ? 'pli-parti' : ''}" ${id ? `id="${id}"` : ''} ${ouvert ? 'open' : ''}>
              <summary class="tete-section" ${couleur ? `style="border-left:10px solid ${echapper(couleur)}"` : ''}>
                <h2 class="grand-titre">${echapper(titre)}</h2><span class="legende">${compte}</span>
              </summary>
              <div class="grille">${trier(liste).map(carte).join('')}</div>
            </details>`
          : '';

      const partis = [];
      if (!q) {
        const parParti = new Map();
        for (const m of d.deputes) {
          if (!parParti.has(m.parti)) parParti.set(m.parti, []);
          parParti.get(m.parti).push(m);
        }
        for (const [, membres] of [...parParti].sort((x, y) => y[1].length - x[1].length)) {
          membres.sort((x, y) => (x.ordreCabinet ?? 999) - (y.ordreCabinet ?? 999) || x.nom.localeCompare(y.nom));
          partis.push(
            section({
              titre: selonLangue(membres[0].parti, membres[0].partiFr) ?? '—',
              compte: mot('deputes.compteDeputes', membres.length),
              liste: membres,
              couleur: membres[0].couleurParti,
            })
          );
        }
      }

      // Une flèche active : TOUS les élu·e·s dans une seule liste, triée (demande de Martin),
      // au lieu des groupes.
      if (tri) {
        const tous = trier(d.deputes.filter(correspond));
        cible.querySelector('[data-role="liste"]').innerHTML = tous.length
          ? `<div class="grille grille-triee">${tous.map(carte).join('')}</div>`
          : `<p class="courant">${mot('deputes.aucun')}</p>`;
        return;
      }

      cible.querySelector('[data-role="liste"]').innerHTML =
        [
          section({ id: 'cabinet', titre: mot('cabinet.titre'), compte: mot('deputes.compteMinistres', ministres.length), liste: ministres, ouvert: !!q || location.hash === '#cabinet' }),
          section({ titre: mot('deputes.autres'), compte: mot('deputes.compteDeputes', autres.length), liste: autres, ouvert: !!q }),
          partis.length ? `<h2 class="titre-groupe titre-partis">${mot('deputes.parPartis')}</h2>${partis.join('')}` : '',
        ].join('') || `<p class="courant">${mot('deputes.aucun')}</p>`;
    };
    dessiner();
    cible.querySelector('[data-role="recherche"]').addEventListener('input', (e) => dessiner(e.target.value.trim().toLowerCase()));
    cible.querySelectorAll('[data-tri]').forEach((b) =>
      b.addEventListener('click', () => {
        tri = tri === b.dataset.tri ? null : b.dataset.tri;
        cible.querySelectorAll('[data-tri]').forEach((x) => x.classList.toggle('actif', x.dataset.tri === tri));
        dessiner(derniereRecherche);
      })
    );
    // Le lien partagé (?mp=doug-ford) remplit la recherche ; un ancien lien avec le nom complet marche encore.
    const demande = new URLSearchParams(location.search).get('mp');
    if (demande) {
      const champ = cible.querySelector('[data-role="recherche"]');
      const vrai = d.deputes.find((x) => slugMp(x.nom) === slugMp(demande));
      champ.value = vrai ? vrai.nom.replace(/^Hon\.\s+/i, '') : demande;
      champ.dispatchEvent(new Event('input', { bubbles: true }));
      champ.scrollIntoView({ block: 'center' });
    }
    // /cabinet renvoie ici, sur #cabinet : l'ancienne page n'existe plus.
    if (location.hash === '#cabinet') document.getElementById('cabinet')?.scrollIntoView({ block: 'start' });
  };

  /** La bande jaune ne s'affiche que s'il y a vraiment relâche, et dit jusqu'à quand. */
  function poserRelache() {
    const bande = document.querySelector('[data-role="relache"]');
    const cal = DONNEES.apercu?.calendrier;
    if (!bande) return;
    if (!cal?.enRelache || !cal.derniereSeance) {
      bande.hidden = true;
      return;
    }
    bande.hidden = false;
    bande.querySelector('[data-role="relache-titre"]').textContent = mot('relache.titre');
    bande.querySelector('[data-role="relache-texte"]').textContent = cal.prochaineSeance
      ? mot('relache.texte', date(cal.derniereSeance), date(cal.prochaineSeance))
      : mot('relache.texteSansRetour', date(cal.derniereSeance));
  }

  // La bande noire : législature, votes, projets, sièges, puis la devise. Sans apercu.json,
  // elle se tait plutôt que d'afficher un faux zéro (même règle que DQ).
  function remplirTicker() {
    const piste = document.querySelector('[data-role="ticker"]');
    const a = DONNEES.apercu;
    if (!piste) return;
    const c = a?.chiffres;
    const items = [
      [mot('ticker.legislature', a?.legislature ?? 44, a?.session ?? 1), 'var(--yellow)'],
      ...(c ? [
        [mot('ticker.votes', c.votes), 'var(--t-rose)'],
        [mot('ticker.projets', c.projets), 'var(--t-cyan)'],
        [mot('ticker.lois', c.sanctionnes), 'var(--t-lime)'],
        [mot('ticker.sieges', c.sieges), 'var(--t-rose)'],
      ] : []),
      [mot('ticker.defis'), 'var(--t-lime)'],
      [mot('ticker.devise'), 'var(--yellow)'],
    ];
    const ligne = `<span>&nbsp;${items
      .map(([txt, coul]) => `<span style="color:${coul}">●</span> ${echapper(txt)}`)
      .join('&nbsp;&nbsp;&nbsp;')}&nbsp;&nbsp;&nbsp;</span>`;
    piste.innerHTML = ligne + ligne;
  }

  // La page /archives : une ligne d'attente tant qu'aucune législature n'est terminée, puis une
  // carte par législature terminée (data/archives/index.json).
  VUES.archives = () => {
    const cible = document.querySelector('section[data-vue="archives"]');
    const idx = DONNEES.archives;
    if (!cible) return;
    const enDirect = idx?.enDirect ?? DONNEES.apercu?.legislature ?? 44;
    const finies = (idx?.legislatures ?? []).filter((n) => n !== enDirect).sort((a, b) => b - a);
    cible.innerHTML = `<p class="encadre">${echapper(mot('archives.intro'))}</p>${
      finies.length
        ? `<div class="archives-grille">${finies.map((n) => `<article class="case archive-carte">
            <h2 class="titre-case">${echapper(mot('archives.carte', n))}</h2>
            <a class="lien-source" href="/bills?archives=${n}">${echapper(mot('archives.projets', n))}</a>
            <a class="lien-source" href="/votes?archives=${n}">${echapper(mot('archives.votes', n))}</a>
          </article>`).join('')}</div>`
        : ''
    }<p class="legende archives-attente">${echapper(mot('archives.attente', enDirect))}</p>`;
  };

  // Le bandeau des pages archivées (?archives=N sur /bills et /votes).
  function poserBandeauArchive(vue) {
    if (!ARCHIVE || (vue !== 'projets' && vue !== 'votes')) return;
    const section = document.querySelector(`section[data-vue="${vue}"]`);
    if (!section) return;
    let b = document.querySelector('[data-role="bandeau-archive"]');
    if (!b) {
      b = document.createElement('div');
      b.className = 'encadre bandeau-archive';
      b.dataset.role = 'bandeau-archive';
      section.parentNode.insertBefore(b, section);
      // L'encadré d'introduction parle de la législature en cours : il cède la place.
      document.querySelectorAll('.colonne > .encadre:not(.bandeau-archive), main .encadre:not(.bandeau-archive)').forEach((e) => {
        if (e.nextElementSibling === b || e.nextElementSibling === section) e.hidden = true;
      });
    }
    const projets = vue === 'projets';
    b.innerHTML = `${mot(projets ? 'archives.bandeau' : 'archives.bandeauVotes', ARCHIVE)} <a href="/${projets ? 'bills' : 'votes'}">${echapper(mot(projets ? 'archives.retourProjets' : 'archives.retourVotes'))}</a>`;
  }

  function rendre() {
    appliquerLangue();
    remplirTicker();
    const vue = document.body.dataset.vue;
    poserBandeauArchive(vue);
    if (VUES[vue]) VUES[vue]();
    poserRelache();
    const maj = DONNEES.apercu?.maj ?? DONNEES.bills?.maj ?? null;
    const pied = document.querySelector('[data-role="maj"]');
    if (pied && maj) pied.textContent = `${mot('pied.maj')} ${date(maj.slice(0, 10))}`;
  }

  // La flèche « haut de page », sur toutes les pages comme sur DQ : cachée en haut, elle
  // apparaît quand on a descendu d'un écran et ramène en haut d'un clic.
  function poserHautDePage() {
    const b = document.querySelector('[data-role="haut"]');
    if (!b) return;
    const suivre = () => { b.hidden = window.scrollY < window.innerHeight * 0.8; };
    window.addEventListener('scroll', suivre, { passive: true });
    b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    suivre();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    poserEntete();
    poserHautDePage();
    appliquerLangue();
    await charger();
    rendre();
    document.body.classList.add('pret');
    // Un seul projet ouvert à la fois : en ouvrir un referme celui qui l'était. Ouvert d'un clic,
    // la page défile pour amener son titre en haut de l'écran (scrollTo direct, comme DQ).
    let dernierClic = 0;
    document.addEventListener('click', () => { dernierClic = Date.now(); }, true);
    document.addEventListener('toggle', (e) => {
      const d = e.target;
      if (!d.matches?.('.projet-detail') || !d.open) return;
      document.querySelectorAll('.projet-detail[open]').forEach((x) => { if (x !== d) x.open = false; });
      const carte = d.closest('.carte-projet');
      if (carte && Date.now() - dernierClic < 600) {
        const haut = document.querySelector('.entete')?.offsetHeight ?? 0;
        window.scrollTo({ top: carte.getBoundingClientRect().top + scrollY - haut - 12, behavior: 'smooth' });
      }
    }, true);
  });
})();

// La mesure maison commune à tous les sites Dossier (16 nov. 2026) : pages vues et clics, sans donnée
// personnelle, lus dans dossierquebec.ca/admin. Un seul fichier, servi par DQ.
(function () {
  if (window.__dqMesure) return; window.__dqMesure = true;
  var s = document.createElement("script"); s.src = "https://dossierquebec.ca/commun/mesure.js"; s.defer = true;
  document.head.appendChild(s);
})();
