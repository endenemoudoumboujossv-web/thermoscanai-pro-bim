# ThermoScanAI PRO BIM

Micro-SaaS de pré-audit thermique pour professionnels : 25 agents logiciels déterministes, frontend et backend Node testés.

## Fonctions

- Cockpit : données bâtiment, enveloppe, scénarios, KPI, cartes des 25 agents, synthèse, export JSON, impression PDF.
- Appareils et métré : parc de 25 types d'appareils, mesures avec preuve (mesuré, déclaré, image, manquant), calibrations, import CSV/JSON/NDJSON, points topographiques, distances, surface, volume et incertitudes.
- Temps réel : les 25 agents sont relancés automatiquement à chaque modification du cockpit ou des appareils/mesures, avec debounce de 250 ms. Une mesure non étiquetée « mesuré » passe le résultat concerné en « À vérifier ».
- Registre technique : 179 outils dans 11 familles (mesure thermique, enveloppe, menuiseries, ventilation, chauffage/ECS, ENR, électricité/GTB, structure/BTP, BIM/IA, économie, sécurité).
- Recommandeur : classe 10 outils selon l'année, la surface, l'énergie, l'enveloppe et le photovoltaïque saisis.
- Backend : santé, agents, outils, appareils, mesures, calibrations, import, métré, adaptateurs, exécution, historique persistant, rapport texte.
- Logo officiel ThermoScanAI et icônes PWA.

## Backend

Lancer : node server.mjs

Adresse locale : http://127.0.0.1:8787

Routes : GET /api/health, GET /api/agents, GET /api/tools, GET /api/adapters, GET/POST /api/devices, GET/PATCH/PUT/DELETE /api/devices/:id, GET/POST /api/measurements, DELETE /api/measurements/:id, GET/POST /api/calibrations, POST /api/import, POST /api/metre, POST /api/run, GET /api/runs, POST /api/report?format=text.

Le frontend appelle /api/run quand le backend est joint. Sur GitHub Pages, il calcule localement avec le même moteur et l'indique.

## Adaptateurs

Contrat commun : probe(), connect(), read(), calibrate(), disconnect().

- simulation : valeurs déterministes, toujours marquées « déclaré » ou « image » et simulated=true, jamais « mesuré ».
- file : lecture d'un contenu CSV, JSON ou NDJSON local.

Aucune compatibilité Bluetooth, Wi-Fi, WebSerial ou SDK fabricant n'est prétendue. Aucun appareil physique n'est fourni ni piloté.

## Tests

node test-backend.mjs

Résultat mesuré le 27 décembre 2026 : 62 tests réussis, 0 échoué.

## Limites

Estimations indicatives. Ce n'est ni un DPE ni un audit énergétique réglementaire. Les appareils listés sont des moyens de mission à mobiliser sur site, non fournis. Les 7 IA externes sont référencées mais non branchées. Les systèmes de coordonnées sont déclaratifs : aucune conversion géodésique n'est masquée.
