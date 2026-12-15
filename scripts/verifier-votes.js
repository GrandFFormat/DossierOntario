// Contrôle : avons-nous VRAIMENT tous les votes nominatifs ?
//
// Les pages de vote sont trouvées par les liens des projets de loi et des trois pages de
// motions (scrapers/votes.js). Rien ne garantit à priori qu'aucun vote ne nous échappe.
// Ce script compare notre récolte au compte rendu officiel de la Chambre : les
// procès-verbaux (Votes and Proceedings), publiés pour chaque jour de séance, qui
// annoncent chaque vote par « Carried on the following division » ou « Lost on the
// following division ».
//
// Il ne corrige rien et n'écrit aucune donnée : il compte, il compare, il dit où ça cloche.
//
// Usage : node scripts/verifier-votes.js

import { readFileSync, existsSync } from 'node:fs';
import { procesVerbaux } from '../scrapers/proces-verbaux.js';

const VOTES_PATH = 'data/votes.json';
const SANS_NOMS_PATH = 'data/votes-sans-noms.json';

async function main() {
  if (!existsSync(VOTES_PATH)) throw new Error(`${VOTES_PATH} manquant — lancer « npm run scrape:votes ».`);
  const recolte = [
    ...(JSON.parse(readFileSync(VOTES_PATH, 'utf-8')).votes ?? []),
    // Les votes dont l'Assemblée ne publie que le compte comptent, eux aussi : ils sont
    // dans le compte rendu, et sur le site.
    ...(existsSync(SANS_NOMS_PATH) ? JSON.parse(readFileSync(SANS_NOMS_PATH, 'utf-8')).votes ?? [] : []),
  ];

  // Les procès-verbaux sont lus par scrapers/proces-verbaux.js et gardés d'une semaine à
  // l'autre : seuls les jours nouveaux (et ceux des 14 derniers jours) sont téléchargés.
  const { parJour, sansProcesVerbal } = await procesVerbaux();
  console.log(`${parJour.size} jours de séance avec procès-verbal.`);

  const parJourOfficiel = new Map();
  let total = 0;
  for (const [jour, f] of parJour) {
    parJourOfficiel.set(jour, f.annonces);
    total += f.annonces;
    if (f.annonces) console.log(`  ${jour} : ${f.annonces} vote(s) annoncé(s)`);
  }

  const parJourRecolte = new Map();
  for (const vote of recolte) {
    if (!vote.date) continue;
    parJourRecolte.set(vote.date, (parJourRecolte.get(vote.date) ?? 0) + 1);
  }

  if (sansProcesVerbal.length) {
    console.log(`\n${sansProcesVerbal.length} jour(s) sans procès-verbal (séance à venir) : ${sansProcesVerbal.join(', ')}`);
  }
  console.log(`\nProcès-verbaux officiels : ${total} votes nominatifs`);
  console.log(`Notre récolte            : ${recolte.length} votes`);

  const ecarts = [];
  for (const jour of new Set([...parJourOfficiel.keys(), ...parJourRecolte.keys()])) {
    const officiel = parJourOfficiel.get(jour) ?? 0;
    const chezNous = parJourRecolte.get(jour) ?? 0;
    if (officiel !== chezNous) ecarts.push({ jour, officiel, chezNous });
  }

  if (!ecarts.length) {
    console.log('\n✓ Aucun écart : chaque vote annoncé par la Chambre est chez nous, et aucun de plus.');
    return;
  }

  console.log(`\n⚠ ${ecarts.length} jour(s) en écart :`);
  for (const e of ecarts.sort((a, b) => a.jour.localeCompare(b.jour))) {
    console.log(`  ${e.jour} : ${e.officiel} au procès-verbal, ${e.chezNous} chez nous`);
  }
  console.log(
    '\nUn écart ne veut pas dire « donnée fausse » : il veut dire qu\'un vote existe sans que\n' +
      'nos deux chemins (projets de loi, motions) y mènent. Il faut alors regarder le\n' +
      'procès-verbal du jour et trouver par où le site y renvoie.'
  );
  process.exitCode = 1;
}

main().catch((err) => {
  console.error('Échec de la vérification :', err.message);
  process.exitCode = 1;
});
