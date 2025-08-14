"use strict";
// main.ts — Quel investisseur en art êtes-vous ? (Compat ES5/ES2015)
// - Scoring par profils (4 archétypes)
// - Résultat éditorialisé + recommandations
// - ⚙️ Remplacement de Object.entries par utilitaires compatibles
const PROFILS = {
    explorateur: {
        nom: 'Explorateur Curateur',
        description: "Vous aimez découvrir, soutenir des artistes émergents et suivre des trajectoires. Votre approche est sensible et curieuse, avec un goût pour l'exploration et l'accompagnement. Vous acceptez une part de volatilité en échange d'un potentiel de découverte et d'upside culturel.",
        recos: [
            'Parcours galeries & foires locales, rencontres atelier',
            'Éditions limitées / œuvres sur papier pour diversifier',
            'Tenir un dossier d’œuvre (provenance, photos, factures)',
            'Suivre 5–7 artistes sur 18–24 mois (discipline d’achat)'
        ]
    },
    stratege: {
        nom: 'Stratège Collectionneur',
        description: "Vision de long terme, budget structuré, cohérence curatoriale. Vous arbitrerez entre artistes établis et opportunités ciblées, avec une attention forte à la documentation, à l'assurance et à la conservation.",
        recos: [
            'Définir une ligne (période, médium, thème) et s’y tenir',
            'Plan pluriannuel + carnet d’œuvres (provenance, état, prix)',
            'Assurance, stockage, encadrement muséal',
            'Accompagnement par un conseil indépendant'
        ]
    },
    prudent: {
        nom: 'Investisseur Prudent',
        description: "Vous cherchez d’abord à diversifier votre patrimoine avec mesure. Tickets d’entrée raisonnables, artistes reconnus accessibles, et besoin d’un cadre pour éviter les pièges du marché.",
        recos: [
            'Œuvres sur papier / photographie d’auteur (tickets maîtrisés)',
            'Achats étalés (DCA) et due diligence systématique',
            'Certificat, état, provenance : check-list stricte',
            'Galéries reconnues, ventes publiques transparentes'
        ]
    },
    heriter: {
        nom: 'Héritier / Conservateur',
        description: "Vous visez la préservation et la transmission d’un patrimoine artistique. Gestion documentaire, conservation préventive et stratégie d’arbitrage raisonné sont clés.",
        recos: [
            'Audit & inventaire assuré, photos et références croisées',
            'Conservation/restauration, conditions de stockage',
            'Prêts à des musées, valorisation culturelle',
            'Anticiper fiscalité & transmission (cadre juridique)'
        ]
    }
};
function S(a = 0, b = 0, c = 0, d = 0) { return { explorateur: a, stratege: b, prudent: c, heriter: d }; }
const GRILLE = {
    objectif: {
        diversifier: S(0, 5, 10, 5),
        collection: S(5, 12, 4, 8),
        soutenir: S(12, 4, 2, 6),
        transmission: S(2, 6, 4, 12),
    },
    horizon: {
        '1-3': S(6, 4, 10, 2),
        '3-7': S(8, 10, 6, 8),
        '>7': S(6, 12, 4, 12),
    },
    budget: {
        '<5k': S(10, 2, 8, 2),
        '5-20k': S(10, 6, 8, 4),
        '20-100k': S(6, 12, 4, 8),
        '>100k': S(4, 12, 2, 12),
    },
    risque: {
        faible: S(2, 6, 12, 8),
        moderee: S(8, 10, 8, 8),
        elevee: S(12, 8, 2, 4),
    },
    canal: {
        emergents: S(12, 4, 2, 4),
        ventes: S(6, 10, 6, 8),
        etablis: S(6, 10, 8, 8),
        mix: S(6, 10, 6, 10),
    },
    implication: {
        guide: S(4, 8, 12, 8),
        mixte: S(8, 10, 8, 8),
        autonome: S(12, 8, 4, 6),
    },
    sensibilite: {
        esthetique: S(12, 6, 4, 6),
        historique: S(4, 8, 6, 12),
        engagement: S(10, 6, 6, 6),
    },
    situation: {
        debutant: S(10, 4, 10, 2),
        intermediaire: S(8, 10, 8, 6),
        avance: S(4, 10, 4, 12),
    }
};
// ✅ Compat utilitaires (évite Object.entries)
const PROFILE_KEYS = ['explorateur', 'stratege', 'prudent', 'heriter'];
function entriesScores(obj) {
    return PROFILE_KEYS.map(function (k) { return [k, obj[k]]; });
}
// Utilitaires
function sumScores(a, b) {
    return {
        explorateur: a.explorateur + b.explorateur,
        stratege: a.stratege + b.stratege,
        prudent: a.prudent + b.prudent,
        heriter: a.heriter + b.heriter,
    };
}
function getOptionScore(question, value) {
    // @ts-ignore
    return (GRILLE[question][value] || S());
}
// Tie-breaker: Sensibilité > Horizon > Budget
function sortProfiles(total, tie) {
    var entries = entriesScores(total);
    entries.sort(function (a, b) { return b[1] - a[1]; });
    var first = entries[0];
    var second = entries[1];
    // égalité stricte → applique tie-break
    if (first && second && first[1] === second[1]) {
        var tb = [
            getOptionScore('sensibilite', tie.sensibilite),
            getOptionScore('horizon', tie.horizon),
            getOptionScore('budget', tie.budget),
        ];
        // addition ciblée
        var boost = tb.reduce(function (acc, cur) { return sumScores(acc, cur); }, S());
        var boosted = {
            explorateur: total.explorateur + boost.explorateur,
            stratege: total.stratege + boost.stratege,
            prudent: total.prudent + boost.prudent,
            heriter: total.heriter + boost.heriter,
        };
        var boostedEntries = entriesScores(boosted);
        return boostedEntries.sort(function (a, b) { return b[1] - a[1]; });
    }
    return entries;
}
function computeProfile() {
    var val = function (id) { return document.getElementById(id).value; };
    var answers = {
        objectif: val('objectif'),
        horizon: val('horizon'),
        budget: val('budget'),
        risque: val('risque'),
        canal: val('canal'),
        implication: val('implication'),
        sensibilite: val('sensibilite'),
        situation: val('situation'),
    };
    // Validation simple
    for (var k in answers) {
        if (!answers[k])
            throw new Error('Merci de répondre à toutes les questions.');
    }
    // Somme des scores (sans Object.entries)
    var total = S();
    var order = ['objectif', 'horizon', 'budget', 'risque', 'canal', 'implication', 'sensibilite', 'situation'];
    for (var i = 0; i < order.length; i++) {
        var q = order[i];
        var v = answers[q];
        total = sumScores(total, getOptionScore(q, v));
    }
    var ordered = sortProfiles(total, { sensibilite: answers.sensibilite, horizon: answers.horizon, budget: answers.budget });
    var first = ordered[0];
    var second = ordered[1];
    var ratio = second ? second[1] / first[1] : 0;
    var secondKey = ratio >= 0.8 ? (second && second[0]) : undefined;
    return { cle: first[0], second: secondKey, ratio: ratio };
}
function renderResult(res) {
    var titreEl = document.getElementById('profil-titre');
    var descEl = document.getElementById('profil-desc');
    var ul = document.getElementById('profil-recos');
    var p = PROFILS[res.cle];
    titreEl.textContent = 'Votre profil : ' + p.nom;
    descEl.textContent = p.description + (res.second ? ' (Nuance secondaire : ' + PROFILS[res.second].nom + ')' : '');
    ul.innerHTML = '';
    for (var i = 0; i < p.recos.length; i++) {
        var li = document.createElement('li');
        li.textContent = p.recos[i];
        ul.appendChild(li);
    }
    var bloc = document.getElementById('resultat');
    bloc.hidden = false;
    bloc.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
// Main
document.addEventListener('DOMContentLoaded', () => {
    var form = document.getElementById('profil-art-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        try {
            var res = computeProfile();
            renderResult(res);
        }
        catch (err) {
            alert(err.message || 'Merci de compléter le formulaire.');
        }
    });
    // Lead form (demo)
    var leadForm = document.getElementById('lead-form');
    leadForm === null || leadForm === void 0 ? void 0 : leadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        var email = document.getElementById('lead-email').value;
        var region = document.getElementById('lead-region').value;
        var achat = document.getElementById('lead-achat').value;
        var rgpd = document.getElementById('lead-rgpd').checked;
        if (!email || !region || !achat || !rgpd)
            return;
        alert('Merci ! Un expert vous recontactera rapidement.');
    });
});
