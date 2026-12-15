// Les procès-verbaux (Votes and Proceedings) de la session, lus UNE fois.
//
// Deux étapes du robot en ont besoin : scrapers/votes-sans-noms.js (les votes annoncés
// avec leur compte seulement) et scripts/verifier-votes.js (le nombre de votes annoncés
// chaque jour). Avant le 15 déc. 2026, chacune relisait tous les procès-verbaux de la
// session chaque semaine : les mêmes pages deux fois, et de plus en plus de pages.
//
// Un procès-verbal publié ne change plus. On garde donc, par jour de séance, les FAITS
// qu'on en tire (pas le texte) dans data/proces-verbaux.json, et on ne télécharge que les
// jours nouveaux. Par prudence, les jours des 14 derniers jours sont relus (une version
// provisoire peut être corrigée dans les jours qui suivent).

import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { lirePage, texte, ADRESSE } from './ola.js';

export const INDEX = `${ADRESSE.base}/en/legislative-business/house-documents/parliament-44/session-1/`;
export const pv = (jour) => `${ADRESSE.base}/en/legislative-business/house-documents/parliament-44/session-1/${jour}/votes-proceedings`;
const CACHE_PATH = 'data/proces-verbaux.json';
const RELIRE_JOURS = 14;

// « Carried on the following division – Ayes 69, Nays 25 » (tiret demi-cadratin).
// Le deux-points, lui, annonce une liste de noms : ces votes-là ont leur propre page.
const SANS_NOMS = /(Carried|Lost) on the following division\s*[–-]\s*Ayes (\d+), Nays (\d+)/g;

// On n'essaie PAS de recomposer la phrase du procès-verbal : il est bilingue, ses phrases
// s'entremêlent, et « L’hon. » porte un point qui casse tout découpage. On relève donc
// les deux faits que le procès-verbal énonce noir sur blanc — QUI propose, et QUELLE
// motion — et c'est le site qui écrit l'étiquette, dans la langue du visiteur.
const MOTION = /((?:Hon\.\s+)?[A-Z][\p{L}'’\-]+(?:\s+[A-Z][\p{L}'’\-]+){0,3})\s+moved adjournment of the (House|debate)\./gu;

function motionAvant(t, position) {
  const avant = t.slice(Math.max(0, position - 500), position);
  MOTION.lastIndex = 0;
  let dernier = null;
  let trouve;
  while ((trouve = MOTION.exec(avant))) dernier = trouve;
  if (!dernier) return { proposePar: null, motion: null };
  return {
    proposePar: dernier[1].trim(),
    motion: dernier[2].toLowerCase() === 'house' ? 'ajournement-chambre' : 'ajournement-debat',
  };
}

/** Les faits d'un procès-verbal : votes annoncés (version anglaise) et votes sans noms. */
function faits(html) {
  const t = texte(html);
  // Les procès-verbaux sont bilingues : chaque annonce apparaît en anglais ET en
  // français. On ne compte que la version anglaise, sinon on double tout.
  const annonces = (t.match(/(Carried|Lost) on the following division/gi) ?? []).length;
  const sansNoms = [];
  SANS_NOMS.lastIndex = 0;
  let trouve;
  while ((trouve = SANS_NOMS.exec(t))) {
    const { proposePar, motion } = motionAvant(t, trouve.index);
    sansNoms.push({ proposePar, motion, resultatEn: trouve[1], pour: Number(trouve[2]), contre: Number(trouve[3]) });
  }
  return { annonces, sansNoms };
}

/**
 * Les jours de séance de la session et leurs faits.
 * Rend { jours: [dates], parJour: Map(date → { annonces, sansNoms }), sansProcesVerbal: [dates], telecharges }.
 */
export async function procesVerbaux() {
  const cache = existsSync(CACHE_PATH) ? JSON.parse(readFileSync(CACHE_PATH, 'utf-8')).jours ?? {} : {};
  const index = await lirePage(INDEX);
  // L'index liste chaque jour de séance, le plus souvent par son Journal des débats
  // (« /hansard »). On en tire les DATES, puis on va chercher le procès-verbal de chacune.
  const jours = [...new Set([...index.matchAll(/session-1\/(\d{4}-\d{2}-\d{2})\//g)].map((m) => m[1]))].sort();
  const seuil = new Date(Date.now() - RELIRE_JOURS * 86400000).toISOString().slice(0, 10);

  const parJour = new Map();
  const sansProcesVerbal = [];
  let telecharges = 0;
  for (const jour of jours) {
    if (cache[jour] && jour < seuil) { parJour.set(jour, cache[jour]); continue; }
    let html;
    try {
      html = await lirePage(pv(jour));
      telecharges++;
    } catch (err) {
      // Un jour de séance À VENIR a déjà son Feuilleton mais pas encore son
      // procès-verbal : ola.org répond 404, et c'est normal.
      if (/HTTP 404/.test(err.message)) { sansProcesVerbal.push(jour); continue; }
      throw err;
    }
    parJour.set(jour, faits(html));
  }

  mkdirSync('data', { recursive: true });
  writeFileSync(CACHE_PATH, JSON.stringify({
    explication: 'Faits relevés dans les procès-verbaux d’ola.org, par jour de séance : nombre de votes annoncés et votes sans liste de noms. Gardés pour ne pas relire chaque semaine les procès-verbaux déjà publiés.',
    source: INDEX,
    jours: Object.fromEntries([...parJour].sort(([a], [b]) => a.localeCompare(b))),
  }, null, 1) + '\n');

  console.log(`  procès-verbaux : ${parJour.size} jours, ${telecharges} téléchargé(s), ${parJour.size - telecharges} déjà connus`);
  return { jours, parJour, sansProcesVerbal, telecharges };
}
