// Scraper — les votes dont l'Assemblée ne publie PAS les noms
//
// Pourquoi ce fichier existe : le contrôle (scripts/verifier-votes.js) a montré un écart.
// Les procès-verbaux annoncent 115 votes nominatifs, mais seulement 111 ont une page de
// vote avec la liste des noms. Les quatre autres sont des motions d'ajournement de
// l'Assemblée : le procès-verbal les annonce sous la forme
//
//     « Carried on the following division – Ayes 69, Nays 25 »
//
// c'est-à-dire avec le compte, et sans la liste des noms. Ces votes ne sont pas cachés :
// ils sont publiés autrement. Les taire donnerait un site qui compte 111 votes là où la
// Chambre en a tenu 115.
//
// On les lit donc ici, tels quels, et le site les affiche en disant ce qui manque :
// le compte vient du procès-verbal, les noms n'existent nulle part publiquement.
//
// Usage : node scrapers/votes-sans-noms.js

import { writeFileSync, mkdirSync } from 'node:fs';
import { LEGISLATURE, SESSION } from './ola.js';
import { procesVerbaux, pv } from './proces-verbaux.js';

const OUT_PATH = 'data/votes-sans-noms.json';

// La lecture des procès-verbaux, et ce qu'on y relève (qui propose, quelle motion, le
// compte), est dans scrapers/proces-verbaux.js : partagée avec scripts/verifier-votes.js
// et gardée d'une semaine à l'autre (15 déc. 2026).
async function main() {
  // parJour ne contient que les jours qui ont un procès-verbal (les séances à venir n'en ont pas).
  const { parJour } = await procesVerbaux();
  const jours = [...parJour.keys()];
  const jourSansPv = 0;

  const votes = [];
  for (const [jour, f] of parJour) {
    for (const v of f.sansNoms) {
      votes.push({
        date: jour,
        proposePar: v.proposePar,
        motion: v.motion,
        resultatEn: v.resultatEn,
        resultatFr: v.resultatEn === 'Carried' ? 'Adoptée' : 'Rejetée',
        pour: v.pour,
        contre: v.contre,
        // Ce qui manque, et pourquoi : à dire tel quel sur le site.
        sansNoms: true,
        source: pv(jour),
      });
    }
  }

  mkdirSync('data', { recursive: true });
  writeFileSync(
    OUT_PATH,
    JSON.stringify(
      {
        source: 'https://www.ola.org — procès-verbaux (Votes and Proceedings) de chaque jour de séance',
        explication:
          "Votes annoncés par la Chambre avec leur compte seulement : l'Assemblée ne publie pas " +
          'la liste des noms pour ces motions (des motions d\'ajournement, en pratique).',
        legislature: LEGISLATURE,
        session: SESSION,
        lus: new Date().toISOString(),
        joursLus: jours.length - jourSansPv,
        nombre: votes.length,
        votes,
      },
      null,
      2
    )
  );

  console.log(`${votes.length} votes sans liste de noms, sur ${jours.length - jourSansPv} jours de séance.`);
  for (const v of votes) console.log(`  ${v.date} : ${v.pour}-${v.contre} ${v.resultatEn} — ${v.motion ?? 'motion non reconnue'}, ${v.proposePar ?? '?'}`);
}

main().catch((err) => {
  console.error('Échec du scraper votes-sans-noms.js :', err.message);
  process.exitCode = 1;
});
