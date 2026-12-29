// Prépare les fichiers que le site charge (data/site/*.json) à partir de ce que les
// scrapers ont lu (data/*.json).
//
// Le site n'ouvre jamais les fichiers bruts : ils contiennent le détail complet (toutes
// les étapes, les notes explicatives entières, les bureaux de circonscription), utile
// pour vérifier et pour les résumés IA plus tard, mais lourd à télécharger.
//
// Une seule transformation mérite une explication : l'ÉTAPE en cinq cases.
// ola.org ne publie pas de « numéro d'étape » ; il publie un tableau d'événements datés.
// On en déduit la case la plus avancée, et seulement à partir de ce que le tableau dit :
//   1 première lecture   — le projet a été déposé (toujours vrai)
//   2 deuxième lecture   — il y a au moins une ligne à l'étape « Second Reading »
//   3 comité             — une ligne nomme un comité
//   4 troisième lecture  — il y a au moins une ligne « Third Reading »
//   5 sanction royale    — il y a une ligne « Royal Assent »
// Rien n'est supposé : un projet sans ligne de deuxième lecture reste à l'étape 1.
//
// Usage : node scripts/build-site-data.js

import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import { cleNom } from '../scrapers/ola.js';

const SORTIE = 'data/site';

const lireJson = (chemin) => (existsSync(chemin) ? JSON.parse(readFileSync(chemin, 'utf-8')) : null);

/** Les puces d'un projet dans une langue, ou null s'il n'y en a pas (ou pas d'utiles). */
const puces = (resumes, numero, langue) => {
  const r = resumes?.resumes?.[numero]?.[langue];
  return r && !r.sansContenu && (r.puces?.length || r.annexes?.length) ? r.puces ?? [] : null;
};

function etapeDe(fiche) {
  if (!fiche || !fiche.etapes?.length) return 1;
  const etapes = fiche.etapes;
  const aUneEtape = (motif) => etapes.some((e) => motif.test(e.etape ?? ''));
  if (aUneEtape(/Royal Assent/i)) return 5;
  if (aUneEtape(/Third Reading/i)) return 4;
  if (etapes.some((e) => e.comite)) return 3;
  if (aUneEtape(/Second Reading/i)) return 2;
  return 1;
}

function main() {
  const bills = lireJson('data/bills.json');
  const details = lireJson('data/bill-details.json');
  const votes = lireJson('data/votes.json');
  const members = lireJson('data/members.json');
  const ministers = lireJson('data/ministers.json');
  const calendrier = lireJson('data/calendrier.json');
  const comites = lireJson('data/comites.json');
  const resumes = lireJson('data/resumes.json');

  // De quoi parle chaque séance de comité (scrapers/seances.js). Le français d'un sujet ne
  // vient que de l'Assemblée : quand une transcription donne un titre en anglais seulement
  // (« Estimates »), on reprend la traduction qu'elle a publiée ailleurs pour le même titre
  // (« Budget des dépenses ») ; sinon le titre reste en anglais. Rien n'est traduit par nous.
  const seancesLues = lireJson('data/seances.json')?.sujets ?? {};
  const frPublie = new Map();
  for (const liste of Object.values(seancesLues)) for (const s of liste) if (s.fr) frPublie.set(s.en, s.fr);
  const sujetsDe = (url) => (seancesLues[url] ?? []).map((s) => ({ en: s.en, fr: s.fr ?? frPublie.get(s.en) ?? null }));

  if (!bills) throw new Error('data/bills.json manquant — lancer les scrapers d\'abord.');
  mkdirSync(SORTIE, { recursive: true });

  const fiches = details?.fiches ?? {};

  // Le parti du parrain, résolu ICI plutôt que dans le navigateur : la page des projets ne
  // charge pas la liste des député·e·s, et ce serait 40 ko pour une pastille. cleNom() fait
  // le rapprochement entre « Flack, Hon. Rob » (fiche du projet) et « Rob Flack » (liste des
  // membres) — le même utilitaire qui avait fait passer les votes de 117 à 124 sur 124.
  const membreParNom = new Map((members?.deputes ?? []).map((d) => [cleNom(d.nom), d]));
  const partiDuParrain = (noms) => {
    for (const n of noms) {
      const d = membreParNom.get(cleNom(n));
      if (d) return d;
    }
    return null;   // un projet privé peut être parrainé par quelqu'un qui ne siège plus
  };

  // ------------------------------------------------------------------ projets
  // « En bref » (19 déc. 2026) : la phrase claire écrite par scrapers/on-enbref.js, indexée par
  // numéro comme data/resumes.json. La liste de champs ci-dessous est explicite : un champ
  // ajouté à bills.json n’atteindrait jamais la page sans être nommé ici.
  // Nom distinct : data/ottawa-en-bref.json, le « en bref » du volet d’Ottawa, occupe déjà enBref.
  const enBrefProjets = existsSync('data/bills-enbref.json') ? JSON.parse(readFileSync('data/bills-enbref.json', 'utf8')) : {};

  const projets = bills.projets.map((p) => {
    const f = fiches[p.numero] ?? null;
    const parrain = partiDuParrain(p.parrains.map((x) => x.nom));
    return {
      numero: p.numero,
      enBref: enBrefProjets[p.numero] ? { fr: enBrefProjets[p.numero].fr, en: enBrefProjets[p.numero].en } : null,
      type: p.type,
      typeProjet: p.typeProjet,
      titreEn: p.titreEn,
      titreFr: p.titreFr,
      parrains: p.parrains.map((x) => x.nom),
      parrainParti: parrain?.parti ?? null,
      parrainPartiFr: parrain?.partiFr ?? null,
      parrainCouleur: parrain?.couleurParti ?? null,
      statutEn: f?.statutEn ?? null,
      statutFr: f?.statutFr ?? null,
      statutDerniereEtape: f?.statutDerniereEtape ?? null,
      etape: etapeDe(f),
      premiereLecture: f?.premiereLecture ?? null,
      derniereActivite: f?.derniereActivite ?? null,
      votes: f?.votes?.length ?? 0,
      // Les plus actifs (28 déc. 2026) : jours distincts où ola.org consigne quelque chose sur le projet.
      jours: new Set((f?.etapes ?? []).map((e) => e.date).filter(Boolean)).size,
      evenements: f?.etapes?.length ?? 0,
      // Lois et règlements touchés (7 nov. 2026, comme la boîte bill-lois de DossierQuébec) : la
      // liste de la première lecture lue par scrapers/bill-details.js. Comme DQ, seulement à
      // partir de deux textes ; une seule loi touchée est déjà dans le titre.
      ...((f?.loisTouchees?.length ?? 0) >= 2 ? { le: f.loisTouchees, lf: f.loisToucheesFr?.length ? f.loisToucheesFr : null } : {}),
      // Loi omnibus : combien d'annexes, lu dans la note explicative par scrapers/resumes.js.
      omnibus: resumes?.resumes?.[p.numero]?.en?.omnibus ?? resumes?.resumes?.[p.numero]?.fr?.omnibus ?? 0,
      url: p.url,
      urlFr: p.urlFr,
    };
  });
  ecrire('bills', { maj: details?.lus ?? bills.lus, nombre: projets.length, projets });

  // Les résumés en langage clair (scrapers/resumes.js), À PART des projets : dans bills.json
  // ils faisaient passer la page de 86 à 157 ko compressés, pour du texte qui ne s'affiche
  // qu'une fois un pli ouvert. Un fichier par langue, que commun/on.js va chercher au premier
  // dépliement — le même arrangement que les résumés de DossierQuébec.
  //   p : les puces. Un résumé « sansContenu » n'est pas écrit : mieux vaut « pas encore de
  //       résumé » et le lien vers le texte officiel qu'une phrase creuse.
  //   t : le texte dépassait 60 000 signes et le résumé n'en couvre que le début — la carte
  //       doit le dire, sinon il passe pour le résumé du projet entier.
  for (const langue of ['en', 'fr']) {
    const parNumero = {};
    for (const p of projets) {
      const liste = puces(resumes, p.numero, langue);
      const r = resumes?.resumes?.[p.numero]?.[langue];
      if (liste) parNumero[p.numero] = {
        p: liste,
        ...(r.tronque ? { t: true } : {}),
        // Loi omnibus : les puces par annexe (n = numéro, t = titre de la loi touchée, p = puces).
        ...(r.annexes?.length ? { a: r.annexes.map((x) => ({ n: x.numero, t: x.titre, p: x.puces })) } : {}),
      };
    }
    ecrire(`resumes-${langue}`, parNumero);
  }

  // ------------------------------------------------------------------ votes
  let votesSite = [];
  if (votes) {
    votesSite = votes.votes.map((v) => ({
      url: v.url,
      urlFr: v.urlFr,
      date: v.date,
      sujetEn: v.sujetEn,
      sujetFr: v.sujetFr,
      typeEn: v.typeEn,
      typeFr: v.typeFr,
      resultatEn: v.resultatEn,
      resultatFr: v.resultatFr,
      pour: v.pour,
      contre: v.contre,
      projet: v.origine?.projet ?? null,
      // compact : [identifiant, 'pour'|'contre'] — les noms viennent de members.json
      votants: v.votants.map((x) => [x.identifiant, x.vote]),
    }));

    // Des député·e·s ont voté puis quitté l'Assemblée (trois avant les partielles du
    // 3 septembre 2026). Ils ne sont plus dans la liste des 124, mais ils ont bel et
    // bien voté : on garde leur nom, tiré de la page du vote, et on dit qu'ils ne
    // siègent plus. Effacer ces noms reviendrait à réécrire le compte rendu.
    const actuels = new Set((members?.deputes ?? []).map((d) => d.identifiant));
    const anciens = {};
    for (const vote of votes.votes) {
      for (const votant of vote.votants) {
        if (!votant.identifiant || actuels.has(votant.identifiant) || anciens[votant.identifiant]) continue;
        anciens[votant.identifiant] = {
          nom: votant.nom,
          parti: votant.parti,
          partiFr: votant.partiFr,
          circonscription: votant.circonscription,
          circonscriptionFr: votant.circonscriptionFr,
        };
      }
    }

    // Les votes dont l'Assemblée ne publie que le compte (motions d'ajournement) :
    // sans eux, le site afficherait 111 votes là où la Chambre en a tenu 115.
    const sansNoms = lireJson('data/votes-sans-noms.json');
    for (const v of sansNoms?.votes ?? []) {
      votesSite.push({
        url: v.source,
        urlFr: null,
        date: v.date,
        // Pas de sujet recopié : le procès-verbal énonce qui propose et quelle motion,
        // et le site écrit l'étiquette dans la langue du visiteur.
        sujetEn: null,
        sujetFr: null,
        motion: v.motion,
        proposePar: v.proposePar,
        typeEn: null,
        typeFr: null,
        resultatEn: v.resultatEn,
        resultatFr: v.resultatFr,
        pour: v.pour,
        contre: v.contre,
        projet: null,
        sansNoms: true,
        votants: [],
      });
    }
    votesSite.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

    ecrire('votes', { maj: votes.lus, nombre: votesSite.length, anciens, votes: votesSite });

    // Les votes de chaque projet (30 oct. 2026, comme DossierQuébec) : la boîte « Who voted for,
    // against or abstained » de la carte d'un projet. Un fichier à part, chargé seulement quand
    // on ouvre la boîte, avec les noms déjà résolus (n) : la page des projets ne charge ni
    // votes.json ni members.json. Le décompte du dernier vote monte dans bills.json (vr) pour
    // s'afficher dans le titre de la boîte sans clic.
    const parId = new Map((members?.deputes ?? []).map((d) => [d.identifiant, d]));
    const noms = {};
    const parProjet = {};
    for (const v of [...votesSite].reverse()) {   // du plus ancien au plus récent
      if (!v.projet || v.sansNoms) continue;
      (parProjet[v.projet] ??= []).push({
        url: v.url, urlFr: v.urlFr, date: v.date, typeEn: v.typeEn, typeFr: v.typeFr,
        resultatEn: v.resultatEn, resultatFr: v.resultatFr, pour: v.pour, contre: v.contre,
        votants: v.votants,
      });
      for (const [id] of v.votants) {
        if (noms[id]) continue;
        const d = parId.get(id);
        const a = anciens[id];
        noms[id] = d ? [d.nom, d.couleurParti ?? null, d.parti ?? null, d.partiFr ?? null]
          : [a?.nom ?? id, null, a?.parti ?? null, a?.partiFr ?? null, 1];
      }
    }
    ecrire('votes-projets', { projets: parProjet, noms });
    const resumeVotes = {};
    for (const [num, liste] of Object.entries(parProjet)) {
      const d = liste[liste.length - 1];
      resumeVotes[num] = { n: liste.length, en: d.typeEn, fr: d.typeFr, pour: d.pour, contre: d.contre };
    }
    const billsEcrit = lireJson(`${SORTIE}/bills.json`);
    for (const p of billsEcrit.projets) if (resumeVotes[p.numero]) p.vr = resumeVotes[p.numero];
    ecrire('bills', billsEcrit);
    console.log(`Boîte des votes : ${Object.keys(parProjet).length} projets`);
  }

  // ------------------------------------------------------------------ député·e·s
  if (members) {
    // Une seule page pour les député·e·s et le Conseil des ministres (24 sept. 2026, comme
    // « Ministres et député·e·s » sur DQ) : le rôle de chacun est joint ICI à sa fiche. Titre
    // de ministre par l'identifiant ola.org ; titre d'adjoint·e parlementaire par le nom
    // (cleNom), la liste ONTERM n'ayant pas d'identifiant. `ordreCabinet` garde l'ordre officiel
    // du Conseil, première ministre en tête.
    const ministreParId = new Map((ministers?.ministres ?? []).filter((m) => !m.horsAssemblee).map((m, i) => [m.identifiant, { ...m, ordre: i }]));
    const adjointParNom = new Map((ministers?.adjointsParlementaires ?? []).map((a) => [cleNom(a.nom), a]));

    // Deux faits par personne, comptés sur les données du site, comme sur les cartes de DQ :
    //  - les votes nominatifs où son nom figure, sur ceux tenus DEPUIS son premier vote (une
    //    personne élue en partielle n'est pas comptée absente des votes d'avant son arrivée).
    //    L'Ontario ne consigne que qui a voté : un vote manqué peut être une absence ou un
    //    choix, et le président de la Chambre ne vote pas. Ce n'est donc pas un taux de
    //    présence officiel, et la page le dit ;
    //  - les projets de loi qu'elle parraine (cleNom sur les parrains).
    const votesNommes = votesSite.filter((v) => Array.isArray(v.votants) && v.votants.length);
    const premierVote = new Map();
    const exprimes = new Map();
    for (const v of votesNommes) {
      for (const [id] of v.votants) {
        exprimes.set(id, (exprimes.get(id) ?? 0) + 1);
        if (!premierVote.has(id) || v.date < premierVote.get(id)) premierVote.set(id, v.date);
      }
    }
    const parraines = new Map();
    for (const p of projets) for (const n of p.parrains) parraines.set(cleNom(n), (parraines.get(cleNom(n)) ?? 0) + 1);
    // Ceux qui ont reçu la sanction royale (étape 5), pour le résumé partagé (« dont N devenus lois »).
    const devenusLois = new Map();
    for (const p of projets) if (p.etape === 5) for (const n of p.parrains) devenusLois.set(cleNom(n), (devenusLois.get(cleNom(n)) ?? 0) + 1);
    // La page Wikipédia de chacun (scrapers/wikipedia.js, lancé à la main) : { en, fr }.
    const wiki = lireJson('data/wikipedia.json')?.liens ?? {};
    // L'historique par législature (30 oct. 2026, comme DossierQuébec) : présence aux votes et
    // projets parrainés de chaque élu·e. La législature en cours s'y réécrit à chaque construction ;
    // quand bills.json passe à la 45e, la 44e reste figée telle qu'à sa dernière construction.
    const HISTORIQUE = 'data/historique-legislatures.json';
    const legCourante = Number(bills.legislature) || null;
    const historique = lireJson(HISTORIQUE) ?? {};
    if (legCourante && votesNommes.length) {
      const presences = {};
      for (const d of members.deputes) {
        if (!premierVote.has(d.identifiant)) continue;
        const tenus = votesNommes.filter((v) => v.date >= premierVote.get(d.identifiant)).length;
        presences[d.identifiant] = [exprimes.get(d.identifiant) ?? 0, tenus];
      }
      const pl = {};
      for (const [cle, n] of parraines) pl[cle] = [n, devenusLois.get(cle) ?? 0];
      historique[legCourante] = { presences, pl };
      writeFileSync(HISTORIQUE, JSON.stringify(historique) + '\n');
    }
    // Sur chaque carte, les législatures TERMINÉES seulement (la courante a ses propres champs).
    const passees = Object.keys(historique).map(Number).filter((l) => l !== legCourante).sort((a, b) => b - a);
    const historiqueDe = (d) =>
      passees
        .map((l) => {
          const p = historique[l].presences?.[d.identifiant];
          const b = historique[l].pl?.[cleNom(d.nom)];
          return p || b ? { leg: l, exprimes: p?.[0] ?? 0, tenus: p?.[1] ?? 0, pl: b?.[0] ?? 0, lois: b?.[1] ?? 0, archive: existsSync(`data/archives/${l}/bills.json`) } : null;
        })
        .filter(Boolean);
    ecrire('members', {
      legislature: legCourante,
      maj: members.lus,
      titresSource: ministers ? 'ONTERM — Ontario Data Catalogue' : null,
      titresLicence: ministers?.source?.licence ?? null,
      totalSieges: members.totalSieges,
      etatPartis: members.etatPartis,
      etatPartisFr: members.etatPartisFr,
      avisEn: members.avisEn,
      avisFr: members.avisFr,
      deputes: members.deputes.map((d) => ({
        identifiant: d.identifiant,
        nom: d.nom,
        parti: d.parti,
        partiFr: d.partiFr,
        circonscription: d.circonscription,
        circonscriptionFr: d.circonscriptionFr,
        couleurParti: d.couleurParti,
        courriel: d.courriel,
        url: d.url,
        ...(() => {
          const m = ministreParId.get(d.identifiant);
          const a = adjointParNom.get(cleNom(d.nom));
          return {
            ministreEn: m?.titreEn ?? null,
            ministreFr: m?.titreFr ?? null,
            ordreCabinet: m ? m.ordre : null,
            adjointEn: a?.titreEn ?? null,
            adjointFr: a?.titreFr ?? null,
            votesExprimes: exprimes.get(d.identifiant) ?? 0,
            votesTenus: premierVote.has(d.identifiant)
              ? votesNommes.filter((v) => v.date >= premierVote.get(d.identifiant)).length
              : 0,
            projetsParraines: parraines.get(cleNom(d.nom)) ?? 0,
            projetsLois: devenusLois.get(cleNom(d.nom)) ?? 0,
            wiki: wiki[d.identifiant] ?? null,
            legislatures: historiqueDe(d),
          };
        })(),
      })),
    });
  }

  // (Le fichier cabinet.json n'est plus produit : ministres et adjoint·e·s vivent dans
  //  members.json, sur la page commune — voir plus haut.)

  // ------------------------------------------------------------------ comités
  //
  // L'activité vient des tableaux d'étapes des projets de loi : chaque ligne qui nomme un
  // comité est une journée où ce comité s'est penché sur ce projet. On y joint les
  // transcriptions, qui sont la seule trace publique de ce qui s'y est dit.
  if (comites) {
    const parNom = new Map((members?.deputes ?? []).map((d) => [d.identifiant, d]));

    // L'activité vient des tableaux d'étapes : chaque ligne qui nomme un comité est une
    // journée où ce comité s'est penché sur ce projet. On regroupe PAR PROJET plutôt que
    // de lister chaque ligne : « Projet 105, 4 jours » se lit mieux que quatre lignes
    // identiques à un mot près.
    const activite = new Map();
    for (const projet of projets) {
      for (const etape of fiches[projet.numero]?.etapes ?? []) {
        if (!etape.comite) continue;
        if (!activite.has(etape.comite)) activite.set(etape.comite, new Map());
        const parProjet = activite.get(etape.comite);
        if (!parProjet.has(projet.numero)) {
          parProjet.set(projet.numero, {
            numero: projet.numero,
            titreEn: projet.titreEn,
            titreFr: projet.titreFr,
            jours: new Set(),
            journees: [],
            derniereDate: null,
            dernierEvenementEn: null,
            dernierEvenementFr: null,
          });
        }
        const p = parProjet.get(projet.numero);
        if (etape.date) {
          p.jours.add(etape.date);
          p.journees.push({
            date: etape.date,
            evenementEn: etape.evenement,
            evenementFr: etape.evenementFr,
          });
        }
        if (etape.date && (!p.derniereDate || etape.date > p.derniereDate)) {
          p.derniereDate = etape.date;
          p.dernierEvenementEn = etape.evenement;
          p.dernierEvenementFr = etape.evenementFr;
        }
      }
    }

    ecrire('comites', {
      maj: comites.lus,
      comites: comites.comites.map((c) => {
        // Chaque journée porte, quand elle existe, la transcription de ce jour-là : c'est
        // la seule trace publique de ce qui s'est dit. Une journée sans transcription
        // n'est pas un trou — c'est souvent une décision prise à la Chambre (« renvoyé
        // au comité »), pas une séance du comité.
        const parDate = new Map(c.transcriptions.filter((t) => t.date).map((t) => [t.date, t.url]));

        const projetsDuComite = [...(activite.get(c.nomEn) ?? new Map()).values()]
          .map((p) => ({
            ...p,
            jours: p.jours.size,
            journees: p.journees
              .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
              .map((j) => ({ ...j, transcription: parDate.get(j.date) ?? null })),
          }))
          .sort((a, b) => (b.derniereDate ?? '').localeCompare(a.derniereDate ?? ''));

        // Une séance qui ne tombe sur aucune date du parcours officiel d'un projet peut quand
        // même porter sur lui : son sujet (scrapers/seances.js) est alors le TITRE du projet.
        // Le 3 juin 2025, le comité de l'Intérieur a siégé sur le projet 5, mais la séance
        // s'affichait sous « autres séances — sur autre chose qu'un projet de loi ». On la
        // rattache à son projet, sous un libellé qui dit seulement ce qu'elle est : une séance.
        const dejaRattachees = new Set(projetsDuComite.flatMap((p) => p.journees.map((j) => j.transcription).filter(Boolean)));
        for (const t of c.transcriptions) {
          if (!t.url || dejaRattachees.has(t.url)) continue;
          const titres = new Set(sujetsDe(t.url).map((s) => s.en));
          const projet = projetsDuComite.find((p) => titres.has(p.titreEn));
          if (!projet) continue;
          projet.journees.push({
            date: t.date ?? null,
            evenementEn: 'Committee sitting on the bill',
            evenementFr: 'Séance du comité sur le projet',
            transcription: t.url,
          });
          projet.journees.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
          if ((t.date ?? '') > (projet.derniereDate ?? '')) projet.derniereDate = t.date;
          dejaRattachees.add(t.url);
        }

        return {
          cle: c.cle,
          nomEn: c.nomEn,
          nomFr: c.nomFr,
          url: c.url,
          urlFr: c.urlFr,
          // La couleur du parti vient de la fiche du ou de la député·e, jamais d'ailleurs.
          membres: c.membres.map((m) => {
            const d = parNom.get(m.identifiant);
            return {
              nom: m.nom,
              role: m.role,
              parti: d?.parti ?? null,
              partiFr: d?.partiFr ?? null,
              couleurParti: d?.couleurParti ?? null,
              url: d?.url ?? null,
            };
          }),
          projets: projetsDuComite,
          jours: new Set(projetsDuComite.flatMap((p) => p.derniereDate ?? [])).size,
          transcriptions: c.transcriptions.length,
          // Les séances qui ne se rattachent à AUCUN projet de loi étudié. Sans elles, la
          // carte annonçait « 11 transcriptions » sans en montrer une seule : les comités de
          // surveillance (Comptes publics, Règlement…) ne reçoivent pas de projets, et leurs
          // transcriptions n'étaient affichées nulle part. Les plus récentes d'abord.
          seances: (() => {
            const dejaMontrees = new Set(
              projetsDuComite.flatMap((p) => p.journees.map((j) => j.transcription).filter(Boolean))
            );
            return c.transcriptions
              .filter((t) => t.url && !dejaMontrees.has(t.url))
              .map((t) => ({ date: t.date ?? null, url: t.url, sujets: sujetsDe(t.url) }))
              .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
          })(),
        };
      }),
    });
  }

  // ------------------------------------------------------------------ aperçu
  // « What's new », comme le « Quoi de neuf » de DQ : les dernières journées où un projet a
  // bougé au compte rendu, cinq journées, six lignes au plus par journée. Chaque ligne dit
  // l'événement MOT POUR MOT (et le comité quand il y en a un : les comités siègent pendant
  // la relâche, c'est ce qui explique une date d'août).
  const parJour = new Map();
  for (const projet of projets) {
    for (const etape of fiches[projet.numero]?.etapes ?? []) {
      if (!etape.date) continue;
      if (!parJour.has(etape.date)) parJour.set(etape.date, []);
      const jour = parJour.get(etape.date);
      if (jour.some((x) => x.numero === projet.numero)) continue;   // une ligne par projet et par jour
      jour.push({
        type: 'projet',
        numero: projet.numero,
        titreEn: projet.titreEn,
        titreFr: projet.titreFr,
        evenementEn: [etape.etape, etape.evenement].filter(Boolean).join(' — '),
        evenementFr: [etape.etapeFr, etape.evenementFr].filter(Boolean).join(' — ') || null,
        comiteEn: etape.comite ?? null,
        comiteFr: etape.comiteFr ?? null,
      });
    }
  }
  // Les séances de comité qui ne portent sur aucun projet de la journée (nominations, budget
  // des dépenses, vérificatrice générale…) : sans elles, l'été n'était qu'une suite de
  // journées du seul projet 109, alors que d'autres comités siégeaient.
  for (const c of comites?.comites ?? []) {
    for (const t of c.transcriptions) {
      if (!t.date) continue;
      if (!parJour.has(t.date)) parJour.set(t.date, []);
      const jour = parJour.get(t.date);
      if (jour.some((x) => x.type === 'projet' && x.comiteEn === c.nomEn)) continue;   // déjà dit par la ligne du projet
      const sujets = sujetsDe(t.url);
      if (!sujets.length) continue;
      jour.push({
        type: 'comite',
        comiteEn: c.nomEn,
        comiteFr: c.nomFr,
        sujets,
        transcription: t.url,
      });
    }
  }
  const quoiDeNeuf = [...parJour]
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 5)
    .map(([date, lignes]) => ({ date, lignes: lignes.slice(0, 6), autres: Math.max(0, lignes.length - 6) }));

  // Les pétitions (scrapers/petitions.js) : sur papier en Ontario, présentées par un ou une
  // député·e, le gouvernement devant répondre dans les 24 jours de séance. On montre les
  // dernières présentées et combien ont reçu leur réponse — pas de signatures à compter.
  const petitionsLues = lireJson('data/petitions.json');
  let petitionsSite = null;
  if (petitionsLues) {
    const presentations = petitionsLues.petitions.flatMap((p) =>
      p.presentations.map((x) => ({ numero: p.numero, sujet: p.sujet, ...x }))
    );
    petitionsSite = {
      source: petitionsLues.source,
      lus: petitionsLues.lus,
      sujets: petitionsLues.petitions.length,
      presentations: presentations.length,
      repondues: presentations.filter((x) => x.reponse).length,
      recentes: presentations
        .filter((x) => x.depot)
        .sort((a, b) => b.depot.localeCompare(a.depot) || b.numero - a.numero)
        .slice(0, 6),
    };
  }

  const phrasesMotions = lireJson('data/motions-enbref.json')?.votes ?? {};
  const enBrefMotion = (v) => {
    const x = phrasesMotions[v.url];
    return x && x.pour === v.pour && x.contre === v.contre ? { brefEn: x.en, brefFr: x.fr } : null;
  };
  ecrire('apercu', {
    maj: details?.lus ?? bills.lus,
    quoiDeNeuf,
    // Les dernières motions mises aux voix (Martin, 19 nov. 2026) : remplacent « Quoi de neuf » à
    // l'accueil. Un vote nominatif sans projet de loi dont le type est « Vote on motion… ».
    // Le texte de la motion est sur les pages « Status of business » d'ola.org : la phrase « En bref »
    // en est tirée à la main (data/motions-enbref.json, clé = adresse du vote) et ne s'affiche que si le
    // décompte concorde. Une motion plus récente paraît sans phrase, avec son numéro et son lien.
    motions: votesSite.filter((v) => !v.projet && /^Vote on motion/i.test(v.typeEn ?? '')).slice(0, 60).map((v) => ({
      ...(enBrefMotion(v) ?? {}),
      date: v.date, sujetEn: v.sujetEn, sujetFr: v.sujetFr,
      parEn: (v.typeEn ?? '').replace(/^Vote on motion moved by\s*/i, '').replace(/^Hon\.\s*/, ''),
      parFr: (v.typeFr ?? '').replace(/^Vote de la motion proposée par\s*/i, '').replace(/^L.hon\.\s*/i, ''),
      resultatEn: v.resultatEn, resultatFr: v.resultatFr, pour: v.pour, contre: v.contre, url: v.url, urlFr: v.urlFr,
    })),
    petitions: petitionsSite,
    legislature: bills.legislature,
    session: bills.session,
    chiffres: {
      projets: projets.filter((p) => p.type === 'public').length,
      // Les projets PRIVÉS (« PR ») reçoivent presque tous la sanction royale : les
      // compter ici gonflerait le chiffre sans rien dire du travail législatif.
      sanctionnes: projets.filter((p) => p.type === 'public' && p.etape === 5).length,
      votes: votesSite.length,
      // Le lexique cite ces deux chiffres dans son explication des comités : ils doivent
      // se rafraîchir avec le reste, sinon l'explication vieillit en silence.
      projetsEnComite: projets.filter((p) => p.type === 'public' && fiches[p.numero]?.etapes?.some((e) => e.comite)).length,
      sieges: members?.totalSieges ?? null,
    },
    // L'accueil éditorial (30 sept. 2026) : les sièges par parti, où en sont les projets
    // publics, et les derniers votes — tous lus, jamais illustratifs.
    sieges: (members?.etatPartis ?? []).map((p, i) => ({
      parti: p.parti,
      partiFr: members.etatPartisFr?.[i]?.parti ?? p.parti,
      sieges: p.sieges,
      couleur: members.deputes.find((d) => d.parti === p.parti)?.couleurParti ?? null,
    })),
    prives: projets.filter((p) => p.type !== 'public').length,
    etapes: Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, projets.filter((p) => p.type === 'public' && p.etape === n).length])),
    derniersVotes: votesSite.filter((v) => v.sujetEn).slice(0, 4).map((v) => ({
      date: v.date, url: v.url, urlFr: v.urlFr,
      sujetEn: v.sujetEn, sujetFr: v.sujetFr, typeEn: v.typeEn, typeFr: v.typeFr,
      resultatEn: v.resultatEn, resultatFr: v.resultatFr, pour: v.pour, contre: v.contre,
    })),
    // De quoi dire honnêtement pourquoi rien ne bouge : la Chambre est en relâche.
    calendrier: calendrier
      ? {
          derniereSeance: calendrier.derniereSeance,
          prochaineSeance: calendrier.prochaineSeance,
          enRelache: calendrier.enRelache,
          joursDepuis: calendrier.joursDepuisDerniereSeance ?? null,
        }
      : null,
  });

  // ------------------------------------------------------------------ Ottawa : le reste du volet
  // (scrapers/ottawa-donnees.js) — un fichier par onglet, pour qu'une page ne charge que ce
  // qu'elle affiche ; les travaux, parcs et permis par quartier ; les adresses par lettre.
  const ville = lireJson('data/ottawa-ville.json');
  const enBref = lireJson('data/ottawa-en-bref.json');
  if (ville) {
    const pres = Object.fromEntries(ville.presences.map((p) => [p.nom, p]));
    ecrire('ottawa-conseil', {
      lus: ville.lus, licence: ville.licence, presencesNote: ville.presencesNote, sources: ville.sources,
      elus: ville.elus.map((e) => ({ ...e, presence: pres[`${e.prenom} ${e.nom}`.trim()] ?? null })),
      quartiers: ville.quartiers.map(({ geometrie, ...q }) => q),
    });
    ecrire('ottawa-quartiers', { type: 'FeatureCollection', features: ville.quartiers.map((q) => ({ type: 'Feature', properties: { numero: q.numero, nomEn: q.nomEn, nomFr: q.nomFr }, geometry: q.geometrie })) });
    ecrire('ottawa-budget', { lus: ville.lus, licence: ville.licence, taxes: ville.taxes, budget: ville.budget });
    ecrire('ottawa-contrats', {
      lus: ville.lus, licence: ville.licence, nombre: ville.contrats.length,
      // Tableaux positionnels (comme les contrats de DQ) : contrat, service, description, type, montant, fournisseur, motif non concurrentiel, période, consultation.
      c: ville.contrats.map((c) => [c.contrat, c.service, (c.description ?? '').slice(0, 300), c.type, c.montant, c.fournisseur, c.motifNonConcurrentiel, c.periode, c.consultation]),
    });
    mkdirSync(`${SORTIE}/ottawa-quartier`, { recursive: true });
    for (const q of ville.quartiers) {
      const n = q.numero;
      writeFileSync(`${SORTIE}/ottawa-quartier/${n}.json`, JSON.stringify({
        numero: n,
        travaux: ville.travaux.filter((x) => x.quartier === n).map((x) => [x.genre, x.typeEn, x.typeFr, x.statutEn, x.statutFr, x.departEn, x.departFr, x.page, x.pageFr, x.circulation]),
        parcs: ville.parcs.filter((x) => x.quartier === n).map((x) => [x.nomEn, x.nomFr, x.adresseEn, x.adresseFr, x.typeEn, x.typeFr, x.chiens, x.accessible]),
        permis: ville.permis.filter((x) => x.quartier === n).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).map((x) => [x.date, x.adresse, x.batiment, (x.description ?? '').slice(0, 200), x.logements, x.valeur, x.numero]),
      }));
    }
    console.log(`${SORTIE}/ottawa-quartier/ (${ville.quartiers.length} fichiers)`);
    ecrire('ottawa-pres', {
      lus: ville.lus, licence: ville.licence,
      totaux: { travaux: ville.travaux.length, parcs: ville.parcs.length, permis: ville.permis.length, permisValeur: ville.permis.reduce((s, p) => s + (p.valeur ?? 0), 0), permisLogements: ville.permis.reduce((s, p) => s + (p.logements ?? 0), 0) },
      parQuartier: ville.quartiers.map((q) => ({ numero: q.numero, travaux: ville.travaux.filter((x) => x.quartier === q.numero).length, parcs: ville.parcs.filter((x) => x.quartier === q.numero).length, permis: ville.permis.filter((x) => x.quartier === q.numero).length })),
    });
    const adresses = lireJson('data/ottawa-adresses.json');
    if (adresses) {
      mkdirSync(`${SORTIE}/ottawa-adresses`, { recursive: true });
      const parLettre = {};
      for (const [rue, v] of Object.entries(adresses.rues)) {
        const l = (rue[0] ?? '#').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const cle = /[A-Z]/.test(l) ? l : '0';
        (parLettre[cle] ??= {})[rue] = v;
      }
      for (const [l, rues] of Object.entries(parLettre)) writeFileSync(`${SORTIE}/ottawa-adresses/${l}.json`, JSON.stringify(rues));
      const parFsa = {};
      for (const [code, q] of Object.entries(adresses.codesPostaux)) (parFsa[code.slice(0, 3)] ??= {})[code] = q;
      for (const [fsa, codes] of Object.entries(parFsa)) writeFileSync(`${SORTIE}/ottawa-adresses/cp-${fsa}.json`, JSON.stringify(codes));
      console.log(`${SORTIE}/ottawa-adresses/ (${Object.keys(parLettre).length} lettres, ${Object.keys(parFsa).length} RTA)`);
    }
  }

  // ------------------------------------------------------------------ Ottawa (volet de ville)
  // Les deux derniers mois du conseil municipal d'Ottawa et de ses comités (scrapers/ottawa.js),
  // avec les résumés en clair (scrapers/ottawa-resumes.js). Seules les DÉCISIONS sortent ici :
  // les points de procédure restent dans data/ottawa.json pour qui veut tout lire.
  const ottawa = lireJson('data/ottawa.json');
  const ottawaResumes = lireJson('data/ottawa-resumes.json');
  if (ottawa) {
    const puce = (cle, langue) => {
      const r = ottawaResumes?.resumes?.[cle]?.[langue];
      return r && !r.sansContenu && r.puces?.length ? r.puces : null;
    };
    // « En bref » (comme scripts/resumes-seances.js de DQ) : les points marquants d'une séance
    // sont choisis SANS IA. Les décisions résumées d'abord, puis le montant lu dans le titre, le
    // vote divisé, le règlement. Trois au plus. Les votes nominaux de la séance, avec le décompte.
    const montantTitre = (t) => {
      const m = /\$\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?\s*(million|billion|M)?/i.exec(t ?? '');
      if (!m) return 0;
      const n = Number(m[1].replace(/,/g, ''));
      return /billion/i.test(m[2] ?? '') ? n * 1e9 : m[2] ? n * 1e6 : n;
    };
    const estDivise = (p) => Boolean(p.motions?.some((m) => m.vote)) || /\(\d+ to \d+\)|lost|rejet/i.test(p.resultatEn ?? '');
    const pointsMarquants = (s) => {
      const score = (p) => (puce(`${s.id}|${p.numero}`, 'en') ? 1000 : 0)
        + Math.log10(1 + montantTitre(p.titreEn)) * 50
        + (estDivise(p) ? 200 : 0)
        + (/by-law|règlement/i.test(p.titreEn ?? '') && !/notice of motion/i.test(p.titreEn ?? '') ? 120 : 0);
      return s.points.filter((p) => p.decision && !/^(adjournment|confirmation by-law|motion to adopt|roll call|declarations of interest|confirmation of minutes|inquiries|disposition of items|notices of motion|notices and meeting information)/i.test(p.titreEn ?? ''))
        .map((p) => ({ p, n: score(p) })).sort((a, b) => b.n - a.n).slice(0, 3)
        .map(({ p }) => {
          const m = /\$\s?\d[\d,]*(?:\.\d+)?(?:\s*(?:million|billion))?/i.exec(p.titreEn ?? '')?.[0] ?? null;
          return { numero: p.numero, titreEn: p.titreEn, titreFr: p.titreFr, montantEn: m, montantFr: m ? m.replace(/^\$\s?/, '').replace(/,/g, ' ').replace(/ million/i, ' M').replace(/ billion/i, ' G') + ' $' : null, divise: estDivise(p) };
        });
    };
    const votesSeance = (s) => s.points.filter((p) => p.decision).flatMap((p) => {
      const v = p.motions?.find((m) => m.vote)?.vote;
      return v ? [{ numero: p.numero, titreEn: p.titreEn, titreFr: p.titreFr, pour: v.pour?.length ?? 0, contre: v.contre?.length ?? 0 }] : [];
    });
    ecrire('ottawa', {
      lus: ottawa.lus,
      fenetre: ottawa.fenetre,
      source: ottawa.source,
      conditions: ottawa.conditions,
      avertissementEn: ottawaResumes?.avertissementEn ?? null,
      avertissementFr: ottawaResumes?.avertissementFr ?? null,
      nombreDecisions: ottawa.nombreDecisions,
      seances: [...ottawa.seances]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((s) => ({
          id: s.id,
          nomEn: s.nomEn,
          nomFr: s.nomFr,
          date: s.date,
          numeroSeance: s.numeroSeance,
          urlEn: s.urlEn,
          urlFr: s.urlFr,
          video: s.video,
          enBrefEn: enBref?.enBref?.[s.id]?.en?.phrase ?? null,
          enBrefFr: enBref?.enBref?.[s.id]?.fr?.phrase ?? null,
          motsClesEn: enBref?.enBref?.[s.id]?.en?.motsCles ?? [],
          motsClesFr: enBref?.enBref?.[s.id]?.fr?.motsCles ?? [],
          points: pointsMarquants(s),
          votes: votesSeance(s),
          decisions: s.points
            .filter((p) => p.decision)
            .map((p) => {
              const cle = `${s.id}|${p.numero}`;
              const vote = p.motions.find((m) => m.vote)?.vote ?? null;
              return {
                numero: p.numero,
                sectionEn: p.sectionEn,
                sectionFr: p.sectionFr,
                titreEn: p.titreEn,
                titreFr: p.titreFr,
                dossier: p.dossier ?? null,
                quartier: p.quartier ?? null,
                resultatEn: p.resultatEn,
                resultatFr: p.resultatFr,
                dissidences: p.dissidences,
                vote,
                motions: p.motions.filter((m) => m.numero || m.propose).map((m) => ({ numero: m.numero, propose: m.propose, appuye: m.appuye })),
                texteEn: (p.texteEn ?? '').slice(0, 2500),
                texteFr: (p.texteFr ?? '').slice(0, 2500),
                compteRenduEn: (p.compteRenduEn ?? '').slice(0, 1500) || null,
                compteRenduFr: (p.compteRenduFr ?? '').slice(0, 1500) || null,
                pieces: p.pieces,
                resumeEn: puce(cle, 'en'),
                resumeFr: puce(cle, 'fr'),
              };
            }),
        })),
    });
  }
}

// ------------------------------------------------------------------ archives
// Comme DossierQuébec (data/archives/<législature>/) : à chaque construction, la législature EN
// DIRECT est recopiée telle que le site l'affiche (projets, résumés FR et EN, votes avec leur
// détail). Le jour où bills.json passe à la 45e, la copie de la 44e n'est plus jamais réécrite :
// elle reste figée telle qu'à sa dernière construction. index.json dit laquelle est en direct.
function archiver(legislature) {
  const n = Number(legislature);
  if (!n) return;
  const dossier = `data/archives/${n}`;
  mkdirSync(dossier, { recursive: true });
  for (const nom of ['bills', 'resumes-en', 'resumes-fr', 'votes', 'votes-projets']) {
    if (existsSync(`${SORTIE}/${nom}.json`)) copyFileSync(`${SORTIE}/${nom}.json`, `${dossier}/${nom}.json`);
  }
  const legislatures = readdirSync('data/archives')
    .filter((d) => /^\d+$/.test(d) && existsSync(`data/archives/${d}/bills.json`))
    .map(Number)
    .sort((a, b) => a - b);
  writeFileSync('data/archives/index.json', JSON.stringify({ enDirect: n, legislatures }));
  console.log(`data/archives/${n}/ (en direct) — archives : ${legislatures.join(', ')}`);
}

function ecrire(nom, contenu) {
  const chemin = `${SORTIE}/${nom}.json`;
  writeFileSync(chemin, JSON.stringify(contenu));
  const ko = (readFileSync(chemin).length / 1024).toFixed(1);
  console.log(`${chemin} (${ko} ko)`);
}

main();
archiver(lireJson('data/bills.json')?.legislature);
