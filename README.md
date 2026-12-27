# ThermoScanAI PRO BIM

Micro-SaaS de pré-audit thermique pour professionnels : 25 agents logiciels déterministes, frontend et backend Node testés.

## Fonctions

- Cockpit : données bâtiment, enveloppe, scénarios, KPI, cartes des 25 agents, synthèse, export JSON, impression PDF.
- Registre technique : 179 outils dans 11 familles (mesure thermique, enveloppe, menuiseries, ventilation, chauffage/ECS, ENR, électricité/GTB, structure/BTP, BIM/IA, économie, sécurité).
- Recommandeur : classe 10 outils selon l'année, la surface, l'énergie, l'enveloppe et le photovoltaïque saisis.
- Backend : santé, agents, outils, exécution, historique persistant, rapport texte.
- Logo officiel ThermoScanAI et icônes PWA.

## Backend

Lancer : node server.mjs

Adresse locale : http://127.0.0.1:8787

Routes : GET /api/health, GET /api/agents, GET /api/tools, POST /api/run, GET /api/runs, POST /api/report?format=text.

Le frontend appelle /api/run quand le backend est joint. Sur GitHub Pages, il calcule localement avec le même moteur et l'indique.

## Tests

node test-backend.mjs

Résultat mesuré le 27 décembre 2026 : 29 tests réussis, 0 échoué.

## Limites

Estimations indicatives. Ce n'est ni un DPE ni un audit énergétique réglementaire. Les appareils listés sont des moyens de mission à mobiliser sur site, non fournis. Les 7 IA externes sont référencées mais non branchées.
