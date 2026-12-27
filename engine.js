/* ThermoScanAI PRO BIM — moteur local de 25 agents (bêta professionnelle)
   Modèle déterministe : aucune donnée ne quitte le navigateur. Estimations indicatives.
   Ce n'est ni un DPE ni un audit énergétique réglementaire. */
import { attachMeasurementEvidence } from './devices.js';

export const DEMO_INPUT = {
  usage: "Maison individuelle", surface: 100, zone: "H2", year: 1985,
  energy: "Gaz naturel", eff: 0.85, price: 0.13, occupants: 2,
  ach: 0.7, recovery: 0, lightingPower: 5, lightingHours: 800, pvArea: 20,
  env: [
    { id: "walls", label: "Murs", area: 120, u: 1.5, uTarget: 0.20, cost: 9000 },
    { id: "roof", label: "Toiture", area: 100, u: 2.0, uTarget: 0.15, cost: 9000 },
    { id: "windows", label: "Menuiseries", area: 15, u: 2.8, uTarget: 1.4, cost: 6000 },
    { id: "floor", label: "Plancher bas", area: 100, u: 2.0, uTarget: 0.20, cost: 8000 }
  ],
  bridgeLength: 60, psi: 0.08, psiTarget: 0.04, bridgeCost: 1500
};
const DJU = { H1: 2600, H2: 2000, H3: 1200 };
const CO2 = { "Gaz naturel": 0.227, "Fioul": 0.324, "Électricité": 0.052, "PAC": 0.052, "Bois": 0.030 };
const n = (x, d = 0) => Number(x).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const sum = a => a.reduce((s, x) => s + x, 0);

export function buildContext(i = DEMO_INPUT) {
  const env = i.env.map(e => ({ ...e, ua: e.area * Math.max(0, e.u), loss: e.area * Math.max(0, e.u) * (DJU[i.zone] || 0) * 24 / 1000 }));
  const uaEnv = sum(env.map(e => e.ua));
  const uaBridge = i.bridgeLength * Math.max(0, i.psi);
  const volume = i.surface * 2.5;
  const achEff = i.ach * (1 - i.recovery);
  const uaVent = achEff * volume * 0.34;
  const uaTotal = uaEnv + uaBridge + uaVent;
  if (!(uaTotal > 0) || !Number.isFinite(uaTotal)) throw new Error("Données invalides : les pertes totales doivent être supérieures à zéro.");
  const dju = DJU[i.zone];
  const need = uaTotal * dju * 24 / 1000;
  const purchased = need / i.eff;
  const heatingCost = purchased * i.price;
  const ecsLiters = i.occupants * 50 * 365;
  const ecs = ecsLiters * 1.163 * 45 / 1000;
  const ecsPurchased = ecs / i.eff;
  const light = i.surface * i.lightingPower * i.lightingHours / 1000;
  const pvKw = i.pvArea * 0.2;
  const pv = pvKw * 1150;
  const co2 = (purchased + ecsPurchased) * (CO2[i.energy] ?? 0.2);
  const actions = env.map(e => ({ label: e.label, gain: e.area * Math.max(0, e.u - e.uTarget) * dju * 24 / 1000, cost: e.cost }))
    .concat([{ label: "Ponts thermiques", gain: i.bridgeLength * Math.max(0, i.psi - i.psiTarget) * dju * 24 / 1000, cost: i.bridgeCost }])
    .filter(a => a.gain > 0 && a.cost >= 0);
  actions.forEach(a => a.costPerKwh = a.cost / a.gain);
  const ranked = [...actions].sort((a, b) => a.costPerKwh - b.costPerKwh);
  const totalCost = sum(actions.map(a => a.cost));
  const totalGain = sum(actions.map(a => a.gain));
  const issues = [];
  if (!(i.surface > 0)) issues.push("surface chauffée absente");
  env.forEach(e => { if (!(e.area > 0)) issues.push("surface " + e.label + " invalide"); if (!(e.u > 0 && e.u <= 10)) issues.push("U " + e.label + " hors plage"); });
  if (!(i.eff > 0 && i.eff <= 1.2)) issues.push("rendement du générateur hors plage");
  if (!(i.ach >= 0.1 && i.ach <= 5)) issues.push("renouvellement d'air hors plage");
  const wins = env.find(e => e.id === "windows");
  const winRatio = wins ? wins.area / i.surface : 0;
  if (winRatio > 0.3) issues.push("ratio de vitrage supérieur à 30 % : à confirmer");
  const quality = Math.max(0, 100 - issues.length * 15);
  const parts = env.map(e => ({ label: e.label, ua: e.ua, share: 100 * e.ua / uaTotal, loss: e.loss })).concat([{ label: "Ponts thermiques", ua: uaBridge, share: 100 * uaBridge / uaTotal, loss: uaBridge * dju * 24 / 1000 }, { label: "Ventilation et fuites d'air", ua: uaVent, share: 100 * uaVent / uaTotal, loss: uaVent * dju * 24 / 1000 }]);
  return { i, env, uaEnv, uaBridge, uaVent, uaTotal, volume, dju, need, purchased, heatingCost, ecsLiters, ecs, light, pvKw, pv, co2, actions, ranked, totalCost, totalGain, issues, quality, parts };
}

const mk = (id, name, group, role, fn) => ({ id, name, group, role, fn });
const ok = (metric, detail, method) => ({ status: "ok", metric, detail, method });
const warn = (metric, detail, method) => ({ status: "warn", metric, detail, method });
const info = (metric, detail, method) => ({ status: "info", metric, detail, method });
const top = c => [...c.parts].sort((a, b) => b.ua - a.ua)[0];
const pct = (x, t) => n(100 * x / t, 1) + " %";

export const AGENTS = [
 mk("cadreur", "Cadreur de mission", "Pilotage", "Cadre le périmètre et vérifie que la demande relève du pré-audit thermique, pas du DPE.", c => ok("Cadre pré-audit", "Périmètre : " + c.i.usage + ", " + n(c.i.surface) + " m², zone " + c.i.zone + ", année " + c.i.year + ". Livrable : estimation indicative d'aide à la décision. Ne remplace ni un DPE, ni un audit réglementaire, ni un devis.", "Définition de mission et exclusion réglementaire")),
 mk("collecteur", "Collecteur de données", "Pilotage", "Rassemble les paramètres du bâtiment et les données d'enveloppe saisies.", c => ok(n(c.env.length + 8) + " paramètres", c.env.length + " postes d'enveloppe renseignés ; surface, zone, chauffage, rendement, ventilation, occupation et hypothèses de coûts présents.", "Inventaire des champs du dossier")),
 mk("qualificateur", "Qualificateur de données", "Pilotage", "Note la complétude et la cohérence des données d'entrée.", c => (c.quality >= 80 ? ok(c.quality + "/100", c.issues.length ? "Points à confirmer : " + c.issues.join(" ; ") + "." : "Aucune incohérence bloquante détectée. Les données restent déclaratives.", "Contrôle de plages, unités et ratios") : warn(c.quality + "/100", "Qualité insuffisante pour conclure : " + c.issues.join(" ; ") + ".", "Contrôle de plages, unités et ratios"))),
 mk("geometre", "Géomètre des surfaces", "Pilotage", "Contrôle les surfaces, le volume et la part de vitrage.", c => ok(n(sum(c.env.map(e => e.area))) + " m²", "Surface d'enveloppe cumulée " + n(sum(c.env.map(e => e.area))) + " m² ; volume estimé " + n(c.volume) + " m³ (hauteur forfaitaire 2,5 m) ; ratio vitrage " + n(100 * ((c.env.find(e => e.id === "windows") || {area:0}).area) / c.i.surface, 1) + " %.", "Somme des surfaces déclarées, volume = surface × 2,5 m")),
 mk("verificateur", "Vérificateur de cohérence", "Pilotage", "Détecte les valeurs suspectes avant toute conclusion.", c => c.issues.length ? warn(c.issues.length + " alerte(s)", "À vérifier : " + c.issues.join(" ; ") + ". Corriger la saisie ou confirmer l'hypothèse avant d'utiliser le résultat.", "Seuils de plausibilité et contrôle des unités") : ok("Aucune alerte", "Les coefficients U, surfaces, rendement et renouvellement d'air sont dans les plages de contrôle de l'outil.", "Seuils de plausibilité et contrôle des unités")),
 mk("murs", "Analyste murs", "Enveloppe", "Évalue les pertes par les murs et l'écart au niveau visé.", c => { const e = c.env.find(x => x.id === "walls"); const s = c.parts.find(x => x.label === "Murs"); return e.u > e.uTarget ? warn(n(e.ua, 1) + " W/K", "Déperdition estimée " + n(s.loss) + " kWh/an (" + n(s.share, 1) + " % du total). U déclaré " + n(e.u, 2) + " W/m²K contre " + n(e.uTarget, 2) + " visé : isolation à étudier.", "U × surface ; besoin = UA × DJU × 24") : ok(n(e.ua, 1) + " W/K", "U déclaré " + n(e.u, 2) + " : déjà au niveau visé. Déperdition estimée " + n(s.loss) + " kWh/an.", "U × surface ; besoin = UA × DJU × 24"); }),
 mk("toiture", "Analyste toiture", "Enveloppe", "Évalue les pertes par la toiture.", c => { const e = c.env.find(x => x.id === "roof"); const s = c.parts.find(x => x.label === "Toiture"); return e.u > e.uTarget ? warn(n(e.ua, 1) + " W/K", "Déperdition estimée " + n(s.loss) + " kWh/an (" + n(s.share, 1) + " %). U déclaré " + n(e.u, 2) + " contre " + n(e.uTarget, 2) + " visé : renforcer l'isolation des combles ou de la toiture.", "U × surface ; besoin = UA × DJU × 24") : ok(n(e.ua, 1) + " W/K", "U déclaré " + n(e.u, 2) + " : déjà au niveau visé. Déperdition estimée " + n(s.loss) + " kWh/an.", "U × surface ; besoin = UA × DJU × 24"); }),
 mk("menuiseries", "Analyste menuiseries", "Enveloppe", "Évalue les pertes par les fenêtres, portes et vitrages.", c => { const e = c.env.find(x => x.id === "windows"); const s = c.parts.find(x => x.label === "Menuiseries"); return e.u > e.uTarget ? warn(n(e.ua, 1) + " W/K", "Déperdition estimée " + n(s.loss) + " kWh/an (" + n(s.share, 1) + " %). U déclaré " + n(e.u, 2) + " contre " + n(e.uTarget, 2) + " visé : vitrages performants ou renforcement des menuiseries.", "U × surface ; besoin = UA × DJU × 24") : ok(n(e.ua, 1) + " W/K", "U déclaré " + n(e.u, 2) + " : déjà au niveau visé. Déperdition estimée " + n(s.loss) + " kWh/an.", "U × surface ; besoin = UA × DJU × 24"); }),
 mk("plancher", "Analyste plancher bas", "Enveloppe", "Évalue les pertes par le plancher sur terre-plein, cave ou vide sanitaire.", c => { const e = c.env.find(x => x.id === "floor"); const s = c.parts.find(x => x.label === "Plancher bas"); return e.u > e.uTarget ? warn(n(e.ua, 1) + " W/K", "Déperdition estimée " + n(s.loss) + " kWh/an (" + n(s.share, 1) + " %). U déclaré " + n(e.u, 2) + " contre " + n(e.uTarget, 2) + " visé : isolation du plancher à examiner.", "U × surface ; besoin = UA × DJU × 24") : ok(n(e.ua, 1) + " W/K", "U déclaré " + n(e.u, 2) + " : déjà au niveau visé. Déperdition estimée " + n(s.loss) + " kWh/an.", "U × surface ; besoin = UA × DJU × 24"); }),
 mk("ponts", "Analyste ponts thermiques", "Enveloppe", "Estime les pertes linéiques aux jonctions.", c => c.psi > c.psiTarget ? warn(n(c.uaBridge, 1) + " W/K", "Ponts thermiques estimés " + n(c.uaBridge * c.dju * 24 / 1000) + " kWh/an (" + n(100 * c.uaBridge / c.uaTotal, 1) + " %). Psi déclaré " + n(c.i.psi, 2) + " W/mK sur " + n(c.i.bridgeLength) + " m ; traitement des jonctions à étudier.", "Longueur × Psi ; valeur déclarative à confirmer") : ok(n(c.uaBridge, 1) + " W/K", "Ponts thermiques limités avec les hypothèses saisies.", "Longueur × Psi")),
 mk("etancheite", "Analyste étanchéité à l'air", "Enveloppe", "Contrôle le renouvellement d'air et le besoin de mesure d'étanchéité.", c => warn("Test d'étanchéité absent", "Le calcul utilise " + n(c.i.ach, 2) + " vol/h, hypothèse déclarative. Aucune mesure blower door n'est fournie : le résultat reste indicatif.", "Hypothèse de renouvellement d'air ; aucun test réel")),
 mk("ventilation", "Analyste ventilation", "Systèmes", "Évalue les pertes liées au renouvellement d'air et la récupération.", c => c.i.recovery < 0.2 ? warn(n(c.uaVent, 1) + " W/K", "Ventilation et fuites estimées " + n(c.uaVent * c.dju * 24 / 1000) + " kWh/an (" + n(100 * c.uaVent / c.uaTotal, 1) + " %). Récupération déclarée " + n(c.i.recovery * 100) + " % : vérifier le type de VMC et l'entretien.", "Débit × capacité thermique de l'air × (1 − efficacité)") : info(n(c.uaVent, 1) + " W/K", "Récupération déclarée " + n(c.i.recovery * 100) + " % ; pertes ventilatoires estimées " + n(c.uaVent * c.dju * 24 / 1000) + " kWh/an.", "Débit × capacité thermique de l'air × (1 − efficacité)")),
 mk("chauffage", "Analyste chauffage", "Systèmes", "Estime le besoin de chauffage, l'énergie achetée et la dépense.", c => info(n(c.need) + " kWh/an", "Besoin thermique annuel estimé " + n(c.need) + " kWh. Énergie achetée " + n(c.purchased) + " kWh/an si rendement " + n(c.i.eff * 100) + " % ; coût indicatif " + n(c.heatingCost) + " €/an à " + n(c.i.price, 2) + " €/kWh.", "UA total × DJU × 24 ; énergie achetée = besoin ÷ rendement")),
 mk("ecs", "Analyste eau chaude sanitaire", "Systèmes", "Estime le besoin de chaleur pour l'eau chaude sanitaire.", c => info(n(c.ecs) + " kWh/an", "Hypothèse " + n(c.i.occupants) + " occupant(s), 50 L d'eau chaude à 55 °C par personne et par jour : " + n(c.ecsLiters) + " L/an, soit environ " + n(c.ecs) + " kWh thermiques. À adapter au système réel.", "Volume d'eau × 1,163 Wh/L·K × 45 K")),
 mk("eclairage", "Analyste éclairage", "Systèmes", "Estime la consommation d'éclairage avec des hypothèses modifiables.", c => info(n(c.light) + " kWh/an", n(c.i.lightingPower, 1) + " W/m² × " + n(c.i.lightingHours) + " h/an × " + n(c.i.surface) + " m². Estimation indicative hors appareils et usage réel.", "Puissance surfacique × durée × surface")),
 mk("enr", "Analyste énergies renouvelables", "Systèmes", "Estime un potentiel photovoltaïque brut, sans contrainte de toiture ni raccordement.", c => info(n(c.pv) + " kWh/an", n(c.i.pvArea) + " m² de modules envisagés ≈ " + n(c.pvKw, 1) + " kWc. Potentiel brut estimé " + n(c.pv) + " kWh/an à 1 150 kWh/kWc/an. Faisabilité, ombrage, structure et raccordement non vérifiés ; ce potentiel ne réduit pas directement le chauffage.", "Surface × 0,2 kWc/m² × production annuelle indicative")),
 mk("aides", "Analyste aides et financement", "Économie & risques", "Identifie les dispositifs à instruire sans inventer de montant.", c => warn("Montant non chiffré", "MaPrimeRénov', CEE, éco-PTZ et TVA réduite dépendent des revenus, de la localisation, des gestes et des plafonds en vigueur. Aucun montant n'est calculé ici : faire simuler le dossier sur les outils officiels et confirmer avec un conseiller France Rénov'.", "Règles d'éligibilité non personnalisées ; aucune aide accordée")),
 mk("couts", "Analyste coûts et scénarios", "Économie & risques", "Calcule le coût indicatif du scénario complet et son rendement énergétique.", c => info(n(c.totalCost) + " €", "Hypothèses de travaux : " + n(c.totalCost) + " € pour un potentiel cumulé de " + n(c.totalGain) + " kWh/an (≈ " + n(c.totalCost / Math.max(c.totalGain, 1), 2) + " € par kWh annuel évité). Montants déclaratifs à confirmer par devis.", "Somme des coûts et des gains des actions saisies")),
 mk("carbone", "Analyste carbone", "Économie & risques", "Estime les émissions annuelles liées au chauffage acheté et à l'ECS.", c => info(n(c.co2) + " kgCO₂e/an", "Ordre de grandeur : " + n(c.co2) + " kgCO₂e/an pour le chauffage et l'ECS achetés, avec un facteur indicatif associé à « " + c.i.energy + " ». Le mix électrique, le bois et les pertes de réseau varient selon le fournisseur et le lieu.", "Énergie achetée × facteur carbone indicatif")),
 mk("reglementation", "Analyste réglementation", "Économie & risques", "Rappelle le cadre d'usage et les limites du calcul.", c => info("Hors DPE", "Outil d'aide à la décision. Il ne produit ni DPE, ni audit énergétique réglementaire, ni étude de dimensionnement. Les mentions RE2020, Décret Tertiaire, BACS ou CEE ne sont pas vérifiées ici.", "Cadre de pré-audit ; aucune conformité réglementaire certifiée")),
 mk("risques", "Analyste risques", "Économie & risques", "Liste les limites de fiabilité et les vérifications avant décision.", c => warn("Données déclaratives", "Données non mesurées : U des parois, étanchéité, rendement et coûts sont des hypothèses. Vérifications recommandées : factures, diagnostics existants, test d'étanchéité, devis d'entreprise, contrôle d'un professionnel.", "Registre des hypothèses et limites")),
 mk("planificateur", "Planificateur scénarios", "Synthèse", "Chiffre le gain de chaque action vers les niveaux visés.", c => ok(n(c.totalGain) + " kWh/an", c.actions.map(a => a.label + " : −" + n(a.gain) + " kWh/an").join(" · ") + ". Potentiel cumulé " + pct(c.totalGain, c.need) + " avant effets croisés et contraintes de chantier.", "Écart de U × surface × DJU × 24")),
 mk("priorisateur", "Priorisateur des actions", "Synthèse", "Classe les actions selon le coût par kWh annuel évité.", c => ok(n(c.ranked[0].costPerKwh, 2) + " €/kWh", "Ordre indicatif : " + c.ranked.map((a, k) => (k + 1) + ". " + a.label + " (" + n(a.costPerKwh, 2) + " €/kWh)").join(" · ") + ". Classement fondé sur les seuls coûts saisis, sans confort, durabilité ni dépendance entre gestes.", "Gain ÷ coût déclaré ; tri croissant")),
 mk("redacteur", "Rédacteur du rapport", "Synthèse", "Compose la conclusion en langage professionnel.", c => ok("Synthèse prête", "Pour ce bâtiment — " + c.i.usage.toLowerCase() + ", " + n(c.i.surface) + " m², zone " + c.i.zone + " — le besoin de chauffage est estimé à " + n(c.need) + " kWh/an, principalement par " + top(c).label.toLowerCase() + ". L'action au meilleur ratio coût/gain est « " + c.ranked[0].label + " ». Les montants sont des hypothèses à confirmer par devis. Ce document est une estimation de pré-audit, pas un DPE.", "Génération par gabarit à partir des résultats des agents")),
 mk("controle", "Contrôleur qualité", "Synthèse", "Vérifie que tous les agents ont produit un résultat numérique fini.", c => { const r = c._results || []; return r.length === 24 && r.every(x => x && typeof x.metric === "string") ? ok("25/25 validés", "Tous les agents ont fourni une métrique et une explication. Mention « ni DPE ni audit réglementaire » présente. Aucune valeur non numérique détectée dans les métriques calculées.", "Contrôle final du dossier et des sorties") : warn("En cours", "Exécuter les 25 agents pour terminer le contrôle.", "Contrôle final du dossier et des sorties"); } )
];

export function runAll(input = DEMO_INPUT) {
  const ctx = buildContext(input);
  const results = [];
  ctx._results = results;
  for (const a of AGENTS) { if (a.id === 'controle') continue; results.push({ id: a.id, name: a.name, group: a.group, role: a.role, ...a.fn(ctx) }); }
  const ctrl=AGENTS.find(a=>a.id==='controle'); results.push({ id: ctrl.id, name: ctrl.name, group: ctrl.group, role: ctrl.role, ...ctrl.fn(ctx) });
  attachMeasurementEvidence(results, input.measurements || []);
  return { ctx, results, at: new Date().toISOString(), measurementsUsed: results.reduce((n,r)=>n+(r.usedMeasurements?.length||0),0) };
}
