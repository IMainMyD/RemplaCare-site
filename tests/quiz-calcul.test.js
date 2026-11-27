const { test } = require('node:test');
const assert = require('node:assert/strict');
const Q = require('../src/assets/js/quiz-calcul.js');

test('CA annuel : jours × tarif × (1 − rétro) × 11 mois', () => {
  assert.equal(Q.caAnnuel(16, 300, 10), 47520);
  assert.equal(Q.caAnnuel(12, 250, 0), 33000);
});

test('à te verser : haut = net, bas = net − impôt mensuel', () => {
  assert.deepEqual(Q.fourchetteVerser({ netMensuel: 2500, impotAnnuel: 2400 }), { forme: 'fourchette', min: 2300, max: 2500 });
});
test('à te verser : impôt nul → un seul montant', () => {
  assert.deepEqual(Q.fourchetteVerser({ netMensuel: 2500, impotAnnuel: 0 }), { forme: 'montant', min: 2500, max: 2500 });
});
test('à te verser : impôt inconnu → plafond seul', () => {
  assert.deepEqual(Q.fourchetteVerser({ netMensuel: 2500, impotAnnuel: null }), { forme: 'plafond', min: null, max: 2500 });
});

test('provision : fourchette, montant, plancher, invalide', () => {
  assert.deepEqual(Q.fourchetteProvision({ min: 900, max: 1100 }), { forme: 'fourchette', min: 900, max: 1100 });
  assert.deepEqual(Q.fourchetteProvision({ min: 900, max: 900 }), { forme: 'montant', min: 900, max: 900 });
  assert.deepEqual(Q.fourchetteProvision({ min: 900, max: null }), { forme: 'plancher', min: 900, max: null });
  assert.equal(Q.fourchetteProvision(null), null);
});

test('euros : espaces insécables', () => {
  assert.equal(Q.euros(2450), '2 450 €');
  assert.equal(Q.euros(980), '980 €');
});

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/131 Mobile';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131';

const APP_STORE = 'https://apps.apple.com/fr/app/remplacare/id6778571454';
const APK = 'https://github.com/IMainMyD/RemplaCare-site/releases/latest/download/Remplacare.apk';
test('liens : iPhone → App Store seul', () => {
  assert.deepEqual(Q.liensTelechargement(IPHONE), { ios: APP_STORE, android: null });
});
test('liens : Android → APK seul', () => {
  assert.deepEqual(Q.liensTelechargement(ANDROID), { ios: null, android: APK });
});
test('liens : ordinateur → les deux', () => {
  assert.deepEqual(Q.liensTelechargement(WINDOWS), { ios: APP_STORE, android: APK });
});

test('propriétés utm : seulement celles présentes', () => {
  assert.deepEqual(Q.proprietesUtm(''), {});
  assert.deepEqual(Q.proprietesUtm('?utm_source=meta&utm_content=histoire&x=1'), { utm_source: 'meta', utm_content: 'histoire' });
});

test('lireNombre : virgule acceptée, vide ou texte refusé', () => {
  assert.equal(Q.lireNombre('12,5'), 12.5);
  assert.equal(Q.lireNombre(' 300 '), 300);
  assert.equal(Q.lireNombre(''), null);
  assert.equal(Q.lireNombre('abc'), null);
});

test('à te verser : net absent → null, jamais NaN', () => {
  assert.equal(Q.fourchetteVerser({ netMensuel: null, impotAnnuel: 100 }), null);
  assert.equal(Q.fourchetteVerser({}), null);
});

test('à te verser : bas négatif → plafond (jamais « 0 € à X € »)', () => {
  assert.deepEqual(Q.fourchetteVerser({ netMensuel: 100, impotAnnuel: 2400 }), { forme: 'plafond', min: null, max: 100 });
});

test('micro-BNC applicable jusqu’à 77 700 € de CA', () => {
  assert.equal(Q.microApplicable(77700), true);
  assert.equal(Q.microApplicable(77701), false);
});

test('meilleur régime : le plus haut « à te verser », égalité → aucun', () => {
  assert.equal(Q.meilleurRegime({ max: 2500 }, { max: 2700 }), 'reel');
  assert.equal(Q.meilleurRegime({ max: 2900 }, { max: 2700 }), 'micro');
  assert.equal(Q.meilleurRegime({ max: 2700 }, { max: 2700 }), null);
});

test('meilleur régime : un seul calculable → celui-là', () => {
  assert.equal(Q.meilleurRegime(null, { max: 2700 }), 'reel');
  assert.equal(Q.meilleurRegime({ max: 2500 }, null), 'micro');
  assert.equal(Q.meilleurRegime(null, null), null);
});
