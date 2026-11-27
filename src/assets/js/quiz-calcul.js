// Logique pure du quiz « Combien tu peux te verser ? ». Script classique, sans build :
// window.QuizCalcul dans la page, module.exports pour les tests (node --test tests/quiz-calcul.test.js).
(function (racine) {
  'use strict';

  var MOIS_TRAVAILLES = 11;
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

  var PLAFOND_MICRO = 77700;

  function microApplicable(ca) { return ca <= PLAFOND_MICRO; }

  // Compare deux fourchettes « à te verser » (fourchetteVerser) : le haut le plus élevé l'emporte.
  function meilleurRegime(micro, reel) {
    if (!micro && !reel) return null;
    if (!micro) return 'reel';
    if (!reel) return 'micro';
    if (micro.max === reel.max) return null;
    return micro.max > reel.max ? 'micro' : 'reel';
  }

  function caAnnuel(jours, tarif, retroPct) {
    return Math.round(jours * tarif * (1 - retroPct / 100) * MOIS_TRAVAILLES);
  }

  // Ce que tu peux te verser : le haut est le net après cotisations et frais, le bas retire l'impôt.
  // null si le moteur n'a pas renvoyé de net exploitable (jamais « NaN € »).
  // Bas négatif (impôt plus grand que le net) : on n'annonce que le plafond.
  function fourchetteVerser(r) {
    if (!r || typeof r.netMensuel !== 'number' || !isFinite(r.netMensuel)) return null;
    var max = Math.round(r.netMensuel);
    if (typeof r.impotAnnuel !== 'number' || !isFinite(r.impotAnnuel)) return { forme: 'plafond', min: null, max: max };
    var min = Math.round(r.netMensuel - r.impotAnnuel / 12);
    if (min < 0) return { forme: 'plafond', min: null, max: max };
    return { forme: min === max ? 'montant' : 'fourchette', min: min, max: max };
  }

  // Même logique que formatProvision de l'app (lib/services/provision.ts) : plancher certain, plafond avec l'impôt.
  function fourchetteProvision(p) {
    if (!p || typeof p.min !== 'number' || !isFinite(p.min)) return null;
    var min = Math.max(0, Math.round(p.min));
    if (typeof p.max !== 'number' || !isFinite(p.max)) return { forme: 'plancher', min: min, max: null };
    var max = Math.max(min, Math.round(p.max));
    return { forme: max === min ? 'montant' : 'fourchette', min: min, max: max };
  }

  // Lit une saisie (« 12,5 », « 300 ») ; null si vide ou non numérique.
  function lireNombre(texte) {
    var t = String(texte == null ? '' : texte).trim().replace(',', '.');
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    return Number(t);
  }

  function euros(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  }

  function utmDe(search) {
    var p = new URLSearchParams(search || '');
    var garde = new URLSearchParams();
    UTM.forEach(function (k) { var v = p.get(k); if (v) garde.set(k, v); });
    return garde;
  }

  // Mêmes destinations que la fenêtre « Télécharger » du site (download.js).
  var APP_STORE = 'https://apps.apple.com/fr/app/remplacare/id6778571454';
  var APK = 'https://github.com/IMainMyD/RemplaCare-site/releases/latest/download/Remplacare.apk';

  function liensTelechargement(userAgent) {
    var ua = userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua);
    var android = /Android/.test(ua);
    return { ios: android ? null : APP_STORE, android: ios ? null : APK };
  }

  function proprietesUtm(search) {
    var o = {};
    utmDe(search).forEach(function (v, k) { o[k] = v; });
    return o;
  }

  var api = { caAnnuel: caAnnuel, microApplicable: microApplicable, meilleurRegime: meilleurRegime, PLAFOND_MICRO: PLAFOND_MICRO, fourchetteVerser: fourchetteVerser, fourchetteProvision: fourchetteProvision,
    euros: euros, lireNombre: lireNombre, liensTelechargement: liensTelechargement, proprietesUtm: proprietesUtm, MOIS_TRAVAILLES: MOIS_TRAVAILLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else racine.QuizCalcul = api;
})(this);
