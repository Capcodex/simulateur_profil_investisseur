// main.ts — Quel investisseur en art êtes-vous ? (Compat ES5/ES2015)
// - Scoring par profils (4 archétypes)
// - Résultat éditorialisé + recommandations
// - ⚙️ Remplacement de Object.entries par utilitaires compatibles

// Types & profils

type ProfilKey = 'explorateur' | 'stratege' | 'prudent' | 'heriter';

type Profil = {
  nom: string;
  description: string;
  recos: string[];
};

const PROFILS: Record<ProfilKey, Profil> = {
  explorateur: {
    nom: 'Explorateur Curateur',
    description:
      "Vous aimez découvrir, soutenir des artistes émergents et suivre des trajectoires. Votre approche est sensible et curieuse, avec un goût pour l'exploration et l'accompagnement. Vous acceptez une part de volatilité en échange d'un potentiel de découverte et d'upside culturel.",
    recos: [
      'Parcours galeries & foires locales, rencontres atelier',
      'Éditions limitées / œuvres sur papier pour diversifier',
      'Tenir un dossier d’œuvre (provenance, photos, factures)',
      'Suivre 5–7 artistes sur 18–24 mois (discipline d’achat)'
    ]
  },
  stratege: {
    nom: 'Stratège Collectionneur',
    description:
      "Vision de long terme, budget structuré, cohérence curatoriale. Vous arbitrerez entre artistes établis et opportunités ciblées, avec une attention forte à la documentation, à l'assurance et à la conservation.",
    recos: [
      'Définir une ligne (période, médium, thème) et s’y tenir',
      'Plan pluriannuel + carnet d’œuvres (provenance, état, prix)',
      'Assurance, stockage, encadrement muséal',
      'Accompagnement par un conseil indépendant'
    ]
  },
  prudent: {
    nom: 'Investisseur Prudent',
    description:
      "Vous cherchez d’abord à diversifier votre patrimoine avec mesure. Tickets d’entrée raisonnables, artistes reconnus accessibles, et besoin d’un cadre pour éviter les pièges du marché.",
    recos: [
      'Œuvres sur papier / photographie d’auteur (tickets maîtrisés)',
      'Achats étalés (DCA) et due diligence systématique',
      'Certificat, état, provenance : check-list stricte',
      'Galéries reconnues, ventes publiques transparentes'
    ]
  },
  heriter: {
    nom: 'Héritier / Conservateur',
    description:
      "Vous visez la préservation et la transmission d’un patrimoine artistique. Gestion documentaire, conservation préventive et stratégie d’arbitrage raisonné sont clés.",
    recos: [
      'Audit & inventaire assuré, photos et références croisées',
      'Conservation/restauration, conditions de stockage',
      'Prêts à des musées, valorisation culturelle',
      'Anticiper fiscalité & transmission (cadre juridique)'
    ]
  }
};

// Grille de scoring (points par réponse)
// Chaque question renvoie un vecteur de points par profil

type Scores = Record<ProfilKey, number>;

function S(a=0,b=0,c=0,d=0): Scores { return { explorateur:a, stratege:b, prudent:c, heriter:d }; }

const GRILLE = {
  objectif: {
    diversifier: S(0,5,10,5),
    collection:  S(5,12,4,8),
    soutenir:    S(12,4,2,6),
    transmission: S(2,6,4,12),
  },
  horizon: {
    '1-3': S(6,4,10,2),
    '3-7': S(8,10,6,8),
    '>7':  S(6,12,4,12),
  },
  budget: {
    '<5k':     S(10,2,8,2),
    '5-20k':   S(10,6,8,4),
    '20-100k': S(6,12,4,8),
    '>100k':   S(4,12,2,12),
  },
  risque: {
    faible:   S(2,6,12,8),
    moderee:  S(8,10,8,8),
    elevee:   S(12,8,2,4),
  },
  canal: {
    emergents: S(12,4,2,4),
    ventes:    S(6,10,6,8),
    etablis:   S(6,10,8,8),
    mix:       S(6,10,6,10),
  },
  implication: {
    guide:   S(4,8,12,8),
    mixte:   S(8,10,8,8),
    autonome: S(12,8,4,6),
  },
  sensibilite: {
    esthetique: S(12,6,4,6),
    historique: S(4,8,6,12),
    engagement: S(10,6,6,6),
  },
  situation: {
    debutant:      S(10,4,10,2),
    intermediaire: S(8,10,8,6),
    avance:        S(4,10,4,12),
  }
} as const;

// ✅ Compat utilitaires (évite Object.entries)
const PROFILE_KEYS: ProfilKey[] = ['explorateur','stratege','prudent','heriter'];
function entriesScores(obj: Scores): [ProfilKey, number][] {
  return PROFILE_KEYS.map(function(k){ return [k, obj[k]]; });
}

// Utilitaires
function sumScores(a: Scores, b: Scores): Scores {
  return {
    explorateur: a.explorateur + b.explorateur,
    stratege: a.stratege + b.stratege,
    prudent: a.prudent + b.prudent,
    heriter: a.heriter + b.heriter,
  };
}

function getOptionScore(question: keyof typeof GRILLE, value: string): Scores {
  // @ts-ignore
  return (GRILLE[question][value] || S());
}

// Tie-breaker: Sensibilité > Horizon > Budget
function sortProfiles(total: Scores, tie: { sensibilite: string; horizon: string; budget: string }) {
  var entries: [ProfilKey, number][] = entriesScores(total);
  entries.sort(function(a,b){ return b[1] - a[1]; });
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
    var boost = tb.reduce(function(acc, cur){ return sumScores(acc, cur); }, S());
    var boosted: Scores = {
      explorateur: total.explorateur + boost.explorateur,
      stratege: total.stratege + boost.stratege,
      prudent: total.prudent + boost.prudent,
      heriter: total.heriter + boost.heriter,
    };
    var boostedEntries = entriesScores(boosted);
    return boostedEntries.sort(function(a,b){ return b[1] - a[1]; }) as [ProfilKey, number][];
  }
  return entries as [ProfilKey, number][];
}

function computeProfile(): { cle: ProfilKey; second?: ProfilKey; ratio?: number } {
  var val = function(id: string){ return (document.getElementById(id) as HTMLSelectElement).value; };
  type Answers = { [K in keyof typeof GRILLE]: string };
  var answers: Answers = {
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
  for (var k in answers) { if (!answers[k as keyof Answers]) throw new Error('Merci de répondre à toutes les questions.'); }

  // Somme des scores (sans Object.entries)
  var total = S();
  var order: (keyof typeof GRILLE)[] = ['objectif','horizon','budget','risque','canal','implication','sensibilite','situation'];
  for (var i=0; i<order.length; i++) {
    var q = order[i];
    var v = answers[q];
    total = sumScores(total, getOptionScore(q, v));
  }

  var ordered = sortProfiles(total, { sensibilite: answers.sensibilite, horizon: answers.horizon, budget: answers.budget });
  var first = ordered[0];
  var second = ordered[1];
  var ratio = second ? second[1] / first[1] : 0;
  var secondKey = ratio >= 0.8 ? (second && (second[0] as ProfilKey)) : undefined;
  return { cle: first[0] as ProfilKey, second: secondKey, ratio: ratio };
}

function renderResult(res: { cle: ProfilKey; second?: ProfilKey }) {
  var titreEl = document.getElementById('profil-titre')!;
  var descEl = document.getElementById('profil-desc')!;
  var ul = document.getElementById('profil-recos')! as HTMLUListElement;

  var p = PROFILS[res.cle];
  titreEl.textContent = 'Votre profil : ' + p.nom;
  descEl.textContent = p.description + (res.second ? ' (Nuance secondaire : ' + PROFILS[res.second].nom + ')' : '');
  ul.innerHTML = '';
  for (var i=0; i<p.recos.length; i++) { var li = document.createElement('li'); li.textContent = p.recos[i]; ul.appendChild(li); }

  var bloc = document.getElementById('resultat') as HTMLDivElement;
  bloc.hidden = false;
  bloc.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Main

document.addEventListener('DOMContentLoaded', () => {
  var form = document.getElementById('profil-art-form') as HTMLFormElement;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      var res = computeProfile();
      renderResult(res);
    } catch (err: any) {
      alert(err.message || 'Merci de compléter le formulaire.');
    }
  });

  // Lead form (demo)
  var leadForm = document.getElementById('lead-form') as HTMLFormElement;
  leadForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    var email = (document.getElementById('lead-email') as HTMLInputElement).value;
    var region = (document.getElementById('lead-region') as HTMLSelectElement).value;
    var achat = (document.getElementById('lead-achat') as HTMLSelectElement).value;
    var rgpd = (document.getElementById('lead-rgpd') as HTMLInputElement).checked;
    if (!email || !region || !achat || !rgpd) return;
    alert('Merci ! Un expert vous recontactera rapidement.');
  });
});
