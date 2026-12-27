/* ThermoScanAI — registre technique de la rénovation énergétique et du BTP.
   Référentiel de mission : appareils, méthodes, logiciels, outils IA et liaisons avec les 25 agents.
   Les appareils listés ne sont pas fournis par le service. Les seuls traitements exécutés ici sont les 25 agents déterministes. */

const RAW = [
["camera-thermique","Caméra thermique infrarouge","Mesure thermique","Appareil","Visite","Repérer les contrastes de température, ponts thermiques, défauts d'isolant et entrées d'air.","base,enveloppe,murs,toiture,menuiserie","murs"],
["thermometre-ir","Thermomètre infrarouge","Mesure thermique","Appareil","Visite","Mesurer rapidement une température de surface pour orienter l'inspection.","base,menuiserie,chauffage","menuiseries"],
["sonde-contact","Sondes de température à contact","Mesure thermique","Appareil","Visite","Confirmer une température de paroi, de départ ou de retour par mesure au contact.","base,enveloppe,chauffage","chauffage"],
["fluxmetre","Fluxmètre thermique","Mesure thermique","Appareil","Visite","Mesurer un flux de chaleur traversant une paroi dans des conditions de mesure maîtrisées.","enveloppe,murs,toiture","murs"],
["enregistreur-th","Enregistreur température et humidité","Mesure thermique","Appareil","Visite","Suivre l'évolution de la température et de l'humidité pendant plusieurs heures ou jours.","base,humidite,air,exploitation","ventilation"],
["thermo-differentiel","Thermomètre différentiel","Mesure thermique","Appareil","Visite","Comparer deux points de mesure, notamment intérieur et extérieur.","base,enveloppe","murs"],
["hygrometre","Hygromètre","Mesure thermique","Appareil","Visite","Lire l'humidité relative de l'air et repérer les situations propices à la condensation.","humidite,air","ventilation"],
["anemo-fil-chaud","Anémomètre à fil chaud","Mesure thermique","Appareil","Visite","Mesurer de faibles vitesses d'air aux bouches et dans les passages.","ventilation,air","ventilation"],
["anemo-helice","Anémomètre à hélice","Mesure thermique","Appareil","Visite","Mesurer un débit d'air sur une section ou une bouche de forte dimension.","ventilation,air","ventilation"],
["manometre-diff","Manomètre différentiel","Mesure thermique","Appareil","Visite","Mesurer une différence de pression entre deux zones ou de part et d'autre d'un ventilateur.","ventilation,air,enveloppe","ventilation"],
["blower-door","Porte soufflante (test d'étanchéité à l'air)","Mesure thermique","Appareil","Visite","Quantifier les fuites d'air globales du bâtiment selon un protocole documenté.","ancien,enveloppe,ventilation,air","etancheite"],
["fumigene","Générateur de fumée et crayon fumigène","Mesure thermique","Appareil","Visite","Rendre visibles les fuites d'air localisées autour des menuiseries, gaines et percements.","enveloppe,menuiserie,ventilation","etancheite"],
["endoscope","Caméra endoscopique","Mesure thermique","Appareil","Visite","Inspecter une cavité, une gaine, un faux plafond ou un percement inaccessible.","base,enveloppe,humidite,structure","risques"],
["luxmetre","Luxmètre","Mesure thermique","Appareil","Visite","Mesurer l'éclairement réel et comparer aux besoins visuels des locaux.","eclairage,exploitation","eclairage"],
["debitmetre-ultrasons","Débitmètre à ultrasons","Mesure thermique","Appareil","Visite","Mesurer un débit hydraulique sans couper la canalisation.","base,chauffage,ecs","chauffage"],
["debitmetre-air","Débitmètre d'air et balomètre","Mesure thermique","Appareil","Visite","Mesurer le débit délivré ou extrait par une bouche de ventilation.","ventilation,air","ventilation"],
["pince-amp","Pince ampèremétrique","Mesure thermique","Appareil","Visite","Mesurer l'intensité absorbée par un équipement sans l'ouvrir.","base,elec,pv,chauffage","chauffage"],
["multimetre","Multimètre électrique","Mesure thermique","Appareil","Visite","Contrôler tension, résistance et continuité dans le respect des règles de sécurité.","elec,pv","enr"],
["wattmetre","Wattmètre et analyseur de consommation","Mesure thermique","Appareil","Exploitation","Mesurer la puissance et la consommation d'un appareil ou d'un circuit.","elec,exploitation,gtb","eclairage"],
["drone-thermique","Drone à caméra thermique","Mesure thermique","Appareil","Visite","Inspecter une toiture ou une façade difficile d'accès avec un opérateur autorisé.","toiture,grand,securite","toiture"],
["camera-acoustique","Caméra acoustique à ultrasons","Mesure thermique","Appareil","Visite","Localiser une fuite d'air ou un défaut d'étanchéité par signature acoustique.","ancien,ventilation,air","etancheite"],
["sonde-co2","Sonde de dioxyde de carbone intérieur","Mesure thermique","Appareil","Exploitation","Qualifier le renouvellement d'air d'un local occupé à partir de la concentration en CO₂.","air,ventilation,exploitation","ventilation"],

["metre-laser","Télémètre laser","Enveloppe & isolation","Appareil","Visite","Mesurer longueurs, hauteurs et surfaces pour reconstituer les métrés.","base,enveloppe,murs,toiture,plancher","geometre"],
["metre-ruban","Mètre ruban","Enveloppe & isolation","Appareil","Visite","Contrôler les petites dimensions et les recouvrements sur site.","base,enveloppe,menuiserie","geometre"],
["niveau-laser","Niveau laser","Enveloppe & isolation","Appareil","Travaux","Tracer et contrôler les niveaux, aplombs et horizontales.","structure,travaux","risques"],
["humidimetre","Humidimètre","Enveloppe & isolation","Appareil","Visite","Repérer les zones plus humides dans les murs et planchers.","ancien,humidite,enveloppe,murs,plancher","risques"],
["ferroscanner","Détecteur d'armatures (ferroscanner)","Enveloppe & isolation","Appareil","Visite","Localiser les armatures avant un carottage ou une fixation.","structure,ancien,travaux","risques"],
["detecteur-reseaux","Détecteur de câbles et canalisations","Enveloppe & isolation","Appareil","Visite","Repérer les réseaux enterrés ou encastrés avant intervention.","structure,elec,travaux,securite","risques"],
["carottier","Carottier","Enveloppe & isolation","Équipement","Visite","Prélever un échantillon de paroi pour vérifier une composition ou une épaisseur.","ancien,enveloppe,murs,toiture,plancher","murs"],
["scie-cloche","Scie cloche","Enveloppe & isolation","Équipement","Travaux","Réaliser un percement calibré dans une paroi ou un panneau.","travaux,ventilation","ventilation"],
["projecteur-isolant","Projecteur d'isolant","Enveloppe & isolation","Équipement","Travaux","Mettre en œuvre un isolant projeté selon la fiche du produit et la préparation prescrite.","travaux,enveloppe","murs"],
["insuffleuse","Insuffleuse d'isolant","Enveloppe & isolation","Équipement","Travaux","Insuffler un isolant en vrac dans une cavité ou des combles.","travaux,toiture,enveloppe","toiture"],
["test-adherence","Test d'adhérence de revêtement","Enveloppe & isolation","Appareil","Travaux","Contrôler l'adhérence d'un enduit ou d'un système d'isolation avant réception.","travaux,enveloppe","risques"],
["releve-methode","Relevé métré et plan de repérage","Enveloppe & isolation","Méthode","Visite","Documenter les dimensions, matériaux visibles et limites de zone pour éviter les doubles comptes.","base,enveloppe,plancher","geometre"],
["calcul-paroi","Calcul U par composition de paroi","Enveloppe & isolation","Logiciel","Calcul","Additionner les résistances thermiques des couches et vérifier la cohérence avec la valeur saisie.","enveloppe,murs,toiture,plancher","murs"],
["calcul-ponts","Calcul forfaitaire des ponts thermiques","Enveloppe & isolation","Agent logiciel","Calcul","Estimer la déperdition linéique à partir d'une longueur et d'un coefficient Psi.","ancien,enveloppe,ponts","ponts"],

["detecteur-vitrage","Détecteur de double vitrage","Menuiseries & vitrage","Appareil","Visite","Vérifier de manière indicative la présence d'un vitrage multiple ou d'un traitement spécifique.","menuiserie","menuiseries"],
["comparateur-epaisseur","Comparateur d'épaisseur de vitrage","Menuiseries & vitrage","Appareil","Visite","Apprécier l'épaisseur d'un vitrage pour préparer une vérification par fiche technique.","menuiserie","menuiseries"],
["ventouse-vitrage","Ventouse de manutention","Menuiseries & vitrage","Équipement","Travaux","Manutentionner un vitrage ou un panneau avec un dispositif adapté et vérifié.","menuiserie,travaux,securite","risques"],
["pistolet-mousse","Pistolet à mousse expansive","Menuiseries & vitrage","Équipement","Travaux","Traiter les joints périphériques selon le produit, sans surcharge de la menuiserie.","menuiserie,travaux","menuiseries"],
["visseuse-couple","Visseuse à couple contrôlé","Menuiseries & vitrage","Équipement","Travaux","Serrer les fixations selon la prescription du fabricant.","menuiserie,travaux,structure","menuiseries"],
["cle-dynamo","Clé dynamométrique","Menuiseries & vitrage","Équipement","Travaux","Appliquer un couple de serrage défini sur les fixations et raccords.","menuiserie,travaux,chauffage","risques"],
["niveau-bulle","Niveau à bulle","Menuiseries & vitrage","Appareil","Travaux","Contrôler l'aplomb, le niveau et l'équerrage lors de la pose.","menuiserie,travaux","menuiseries"],
["test-menuiserie","Contrôle de perméabilité d'une menuiserie","Menuiseries & vitrage","Méthode","Visite","Vérifier joints, seuils et étanchéité visible ; ne remplace pas un essai en laboratoire.","menuiserie,ancien,air","menuiseries"],
["calcul-uw","Calcul Uw, Sw et facteur solaire","Menuiseries & vitrage","Logiciel","Calcul","Recalculer les performances d'une fenêtre à partir de sa composition et de ses données fournisseur.","menuiserie","menuiseries"],
["calepinage-vitrage","Calepinage des menuiseries","Menuiseries & vitrage","Méthode","Conception","Repérer chaque baie, son orientation, ses dimensions et son état avant remplacement.","menuiserie,conception","menuiseries"],

["balometre-hotte","Balomètre à hotte","Ventilation & air intérieur","Appareil","Visite","Mesurer le débit à une bouche d'extraction ou de soufflage.","ventilation,air","ventilation"],
["tube-fumee","Test de fumée sur réseau aéraulique","Ventilation & air intérieur","Appareil","Visite","Vérifier visuellement l'absence de fuite sur une gaine ou un réseau accessible.","ventilation,air","ventilation"],
["tachymetre","Tachymètre optique","Ventilation & air intérieur","Appareil","Visite","Mesurer la vitesse de rotation d'un ventilateur ou d'un moteur.","ventilation,chauffage","ventilation"],
["micro-manometre","Micro-manomètre de gaine","Ventilation & air intérieur","Appareil","Visite","Mesurer une pression statique dans un réseau aéraulique.","ventilation,air","ventilation"],
["camera-gaine","Caméra d'inspection de gaines","Ventilation & air intérieur","Appareil","Visite","Observer l'état intérieur d'une gaine, d'un conduit ou d'une bouche.","ventilation,air","ventilation"],
["sonde-cov","Capteur de composés organiques volatils","Ventilation & air intérieur","Appareil","Exploitation","Suivre un indice de qualité d'air intérieur ; la mesure ne remplace pas une analyse réglementaire.","air,ventilation,exploitation","ventilation"],
["calcul-debits-air","Calcul des débits de renouvellement d'air","Ventilation & air intérieur","Agent logiciel","Calcul","Estimer le débit d'air à partir du volume, du taux de renouvellement et du rendement de récupération.","ventilation,air","ventilation"],
["equilibrage-aeraulique","Équilibrage aéraulique des réseaux","Ventilation & air intérieur","Méthode","Travaux","Régler les bouches et registres pour obtenir les débits de conception.","ventilation,air,travaux","ventilation"],
["controle-filtres","Contrôle des filtres et pertes de charge","Ventilation & air intérieur","Méthode","Exploitation","Comparer l'état des filtres et la pression aux valeurs d'entretien.","ventilation,exploitation","ventilation"],
["test-etancheite-gaines","Test d'étanchéité des réseaux aérauliques","Ventilation & air intérieur","Méthode","Réception","Mettre en pression un réseau et comparer les fuites à la classe visée.","ventilation,air,reception","etancheite"],
["entree-air","Contrôle des entrées d'air et transferts","Ventilation & air intérieur","Méthode","Visite","Vérifier la présence, l'état et le fonctionnement des entrées d'air et passages de porte.","ventilation,air,menuiserie","ventilation"],
["extraction-sanitaire","Contrôle des extractions sanitaires","Ventilation & air intérieur","Méthode","Visite","Vérifier le fonctionnement des bouches de cuisine et sanitaires et leur commande.","ventilation,air","ventilation"],

["analyseur-combustion","Analyseur de combustion","Chauffage, ECS & froid","Appareil","Visite","Mesurer gaz de combustion, température et rendement d'un générateur à combustion.","gaz,fioul,chauffage,ancien","chauffage"],
["manometre-circuit","Manomètre de pression de circuit","Chauffage, ECS & froid","Appareil","Visite","Lire la pression d'un circuit hydraulique de chauffage ou d'eau chaude sanitaire.","chauffage,ecs","chauffage"],
["vacuometre","Vacuomètre","Chauffage, ECS & froid","Appareil","Travaux","Contrôler le vide d'une installation frigorifique avant mise en service.","pac,froid,travaux","chauffage"],
["station-recuperation","Station de récupération de fluide frigorigène","Chauffage, ECS & froid","Équipement","Travaux","Récupérer le fluide frigorigène avant intervention sur un circuit.","pac,froid,travaux","chauffage"],
["detecteur-fuite-frigo","Détecteur de fuite de fluide frigorigène","Chauffage, ECS & froid","Appareil","Visite","Rechercher une fuite sur un circuit frigorifique avec un appareil adapté au fluide.","pac,froid","chauffage"],
["dudgeonniere","Dudgeonnière et coupe-tubes","Chauffage, ECS & froid","Équipement","Travaux","Préparer les raccords cuivre d'une installation frigorifique ou hydraulique.","pac,froid,travaux","chauffage"],
["purgeur-air","Purgeur et désaérateur de circuit","Chauffage, ECS & froid","Équipement","Exploitation","Purger l'air d'un circuit pour préserver la circulation et l'échange thermique.","chauffage,exploitation","chauffage"],
["compteur-chaleur","Compteur de chaleur","Chauffage, ECS & froid","Appareil","Exploitation","Mesurer l'énergie thermique délivrée à un bâtiment ou à un logement.","chauffage,ecs,exploitation,gtb","chauffage"],
["calcul-chauffage-ecs","Calcul des besoins de chauffage et d'eau chaude sanitaire","Chauffage, ECS & froid","Agent logiciel","Calcul","Estimer le besoin annuel à partir des déperditions, du volume chauffé et de l'occupation.","chauffage,ecs","chauffage"],
["dimensionnement-pac","Sélection d'une pompe à chaleur et des émetteurs","Chauffage, ECS & froid","Logiciel","Conception","Comparer les puissances et températures de départ aux besoins calculés et aux émetteurs existants.","pac,chauffage,conception","chauffage"],
["courbe-chauffe","Réglage de la courbe de chauffe","Chauffage, ECS & froid","Méthode","Exploitation","Ajuster température de départ et pente selon la charge réelle du bâtiment.","chauffage,exploitation","chauffage"],
["entretien-generateur","Entretien du générateur de chauffage","Chauffage, ECS & froid","Méthode","Exploitation","Appliquer les opérations d'entretien prévues au manuel et par la réglementation applicable.","chauffage,exploitation,securite","chauffage"],
["regulation-ecs","Réglage de la température et de la production ECS","Chauffage, ECS & froid","Méthode","Exploitation","Vérifier consigne, puisage et pertes de stockage sans compromettre la prévention des risques sanitaires.","ecs,exploitation","ecs"],
["calorifugeage","Calorifugeage des réseaux","Chauffage, ECS & froid","Équipement","Travaux","Isoler les tuyaux et accessoires accessibles pour limiter les pertes.","chauffage,ecs,travaux","ecs"],

["pyranometre","Pyranomètre et solarimètre","Énergies renouvelables","Appareil","Visite","Mesurer l'éclairement solaire ou l'irradiation pour vérifier une hypothèse de production.","pv,solaire","enr"],
["inclinometre","Inclinomètre numérique","Énergies renouvelables","Appareil","Visite","Mesurer la pente d'une toiture ou l'inclinaison d'un capteur.","pv,solaire,toiture","enr"],
["analyseur-chaine-pv","Analyseur de chaîne photovoltaïque","Énergies renouvelables","Appareil","Visite","Contrôler tension, courant et allure de courbe I-V d'une chaîne PV.","pv,elec","enr"],
["pince-dc","Pince ampèremétrique courant continu","Énergies renouvelables","Appareil","Visite","Mesurer le courant continu d'une chaîne ou d'une batterie.","pv,elec","enr"],
["thermo-module","Sonde de température de module PV","Énergies renouvelables","Appareil","Visite","Documenter la température de fonctionnement d'un module lors d'un contrôle.","pv,solaire","enr"],
["testeur-isolement-pv","Testeur d'isolement photovoltaïque","Énergies renouvelables","Appareil","Réception","Vérifier l'isolement des conducteurs actifs et de la terre selon la procédure du fabricant.","pv,elec,reception","enr"],
["dimensionnement-pv","Dimensionnement photovoltaïque et autoconsommation","Énergies renouvelables","Logiciel","Calcul","Estimer la puissance crête, la production et la part autoconsommée à partir de surfaces et d'hypothèses.","pv,solaire","enr"],
["etude-masques","Étude d'ombrage et d'orientation","Énergies renouvelables","Logiciel","Conception","Repérer ombres proches, orientation et pente avant de figer un calepinage.","pv,solaire,conception","enr"],
["onduleur","Onduleur photovoltaïque","Énergies renouvelables","Équipement","Exploitation","Convertir le courant continu en courant alternatif et remonter les données de production.","pv,elec,exploitation","enr"],
["batterie-bms","Batterie et système de gestion de batterie","Énergies renouvelables","Équipement","Exploitation","Stocker l'énergie et surveiller tensions, températures et état de charge.","pv,elec,exploitation","enr"],
["pac","Pompe à chaleur","Énergies renouvelables","Équipement","Conception","Produire de la chaleur à partir de l'air, de l'eau ou du sol ; performance à vérifier aux conditions réelles.","pac,chauffage,conception","chauffage"],
["chauffe-eau-solaire","Chauffe-eau solaire thermique","Énergies renouvelables","Équipement","Conception","Préparer l'eau chaude avec des capteurs thermiques et un stockage.","solaire,ecs,conception","ecs"],
["poele-biomasse","Poêle ou chaudière biomasse","Énergies renouvelables","Équipement","Conception","Assurer le chauffage au bois ; rendement, combustible et évacuation à vérifier.","bois,chauffage,conception","chauffage"],
["recuperateur-chaleur","Récupérateur de chaleur sur air extrait","Énergies renouvelables","Équipement","Conception","Préchauffer l'air neuf avec l'air extrait d'une ventilation.","ventilation,air,conception","ventilation"],
["calorimetre-solaire","Calorimètre pour installation solaire thermique","Énergies renouvelables","Appareil","Exploitation","Mesurer l'énergie thermique produite par une installation solaire.","solaire,ecs,exploitation","ecs"],

["testeur-installation","Testeur d'installation électrique","Électricité & pilotage","Appareil","Visite","Réaliser les mesures normalisées de tension, continuité et protections adaptées à l'installation.","elec,base","enr"],
["megohmmètre","Mégohmmètre","Électricité & pilotage","Appareil","Visite","Mesurer la résistance d'isolement après mise hors tension et consignation.","elec,securite","enr"],
["testeur-terre","Testeur de résistance de terre","Électricité & pilotage","Appareil","Visite","Mesurer la prise de terre selon la méthode adaptée au site.","elec,securite","enr"],
["testeur-differentiel","Testeur de dispositif différentiel","Électricité & pilotage","Appareil","Visite","Vérifier le temps et le courant de déclenchement d'un différentiel.","elec,securite","enr"],
["compteur-communicant","Compteur communicant","Électricité & pilotage","Appareil","Exploitation","Collecter les courbes de consommation électrique pour analyser les usages.","elec,gtb,exploitation","eclairage"],
["passerelle-iot","Passerelle IoT et acquisition de données","Électricité & pilotage","Équipement","Exploitation","Rassembler les mesures de capteurs et les transmettre à une supervision.","gtb,exploitation,conception","eclairage"],
["capteurs-ambiance","Capteurs de présence, température et ouverture","Électricité & pilotage","Appareil","Exploitation","Piloter l'éclairage, le chauffage ou la ventilation sur l'occupation réelle.","gtb,elec,eclairage,exploitation","eclairage"],
["thermostat","Thermostat programmable","Électricité & pilotage","Équipement","Exploitation","Adapter la consigne de chauffage aux horaires et à l'occupation.","chauffage,gtb,exploitation","chauffage"],
["robinet-thermostatique","Robinet thermostatique de radiateur","Électricité & pilotage","Équipement","Exploitation","Réguler localement la température d'une pièce.","chauffage,gtb,exploitation","chauffage"],
["vanne-melangeuse","Vanne trois voies et mélangeuse","Électricité & pilotage","Équipement","Exploitation","Adapter la température de départ aux besoins réels du réseau.","chauffage,gtb,exploitation","chauffage"],
["automate-gtb","Automate et API de gestion technique du bâtiment","Électricité & pilotage","Logiciel","Exploitation","Coordonner les équipements via scénarios et horloges ; les accès doivent être contrôlés.","gtb,exploitation,grand","eclairage"],
["supervision-energie","Supervision et détection de dérives","Électricité & pilotage","Logiciel","Exploitation","Comparer les consommations aux plages de référence et signaler les écarts.","gtb,exploitation,elec","eclairage"],
["scenarios-automatisation","Scénarios d'automatisation des équipements","Électricité & pilotage","Logiciel","Exploitation","Programmer horaires, consignes et arrêts sans dégrader le confort ni la sécurité.","gtb,exploitation,chauffage","eclairage"],
["calcul-eclairage","Calcul de puissance et de besoin d'éclairage","Électricité & pilotage","Agent logiciel","Calcul","Estimer la consommation à partir de la surface, de la densité de puissance et de la durée d'usage.","eclairage","eclairage"],
["relamping-led","Remplacement par luminaires LED","Électricité & pilotage","Équipement","Travaux","Substituer des sources énergivores par des luminaires adaptés à chaque usage.","eclairage,travaux","eclairage"],
["pilotage-eclairage","Pilotage de l'éclairage","Électricité & pilotage","Équipement","Exploitation","Détection de présence, gradation et éclairage naturel pour limiter la durée de fonctionnement.","eclairage,gtb,exploitation","eclairage"],

["station-totale","Station totale topographique","Structure & BTP","Appareil","Visite","Relever des coordonnées, niveaux et géométries d'ouvrages.","structure,grand","geometre"],
["scanner-3d","Scanner 3D laser","Structure & BTP","Appareil","Visite","Relever un bâtiment ou une pièce en nuage de points.","structure,grand,numerique","geometre"],
["drone-photogrammetrique","Drone photogrammétrique","Structure & BTP","Appareil","Visite","Relever une toiture ou une façade et produire un modèle photogrammétrique.","toiture,grand,securite,numerique","toiture"],
["fissurometre","Fissuromètre","Structure & BTP","Appareil","Visite","Mesurer l'ouverture d'une fissure et suivre son évolution.","structure,ancien,humidite,risques","risques"],
["sclerometre","Scléromètre à béton","Structure & BTP","Appareil","Visite","Obtenir un indice de résistance superficielle du béton, à interpréter avec prudence.","structure,ancien","risques"],
["ultrason-beton","Ausculteur à ultrasons du béton","Structure & BTP","Appareil","Visite","Détecter des variations internes ou estimer la qualité d'un béton.","structure,ancien","risques"],
["perforateur","Perforateur et burineur","Structure & BTP","Équipement","Travaux","Réaliser percements et démolitions localisées après vérification des réseaux et de la structure.","structure,travaux,securite","risques"],
["scie-beton","Scie à béton","Structure & BTP","Équipement","Travaux","Découper une structure avec protection adaptée à la poussière et aux vibrations.","structure,travaux,securite","risques"],
["meuleuse","Meuleuse d'angle","Structure & BTP","Équipement","Travaux","Meuler ou tronçonner avec carter, protection respiratoire et oculaire.","structure,travaux,securite","risques"],
["scie-circulaire","Scie circulaire","Structure & BTP","Équipement","Travaux","Découper bois et panneaux avec un guide et les protections prévues.","structure,travaux,securite","risques"],
["visseuse-choc","Visseuse à chocs","Structure & BTP","Équipement","Travaux","Fixer les supports avec un couple adapté au matériau.","structure,travaux","risques"],
["marteau-demolition","Marteau pneumatique de démolition","Structure & BTP","Équipement","Travaux","Démolir un élément maçonné après analyse de la stabilité et des réseaux.","structure,travaux,securite","risques"],
["mini-pelle","Mini-pelle","Structure & BTP","Équipement","Travaux","Réaliser terrassements et fouilles localisées avec conducteur habilité.","structure,travaux,securite","risques"],
["betonniere","Bétonnière","Structure & BTP","Équipement","Travaux","Préparer un mortier ou béton selon la formulation prescrite.","structure,travaux","risques"],
["niveau-optique","Niveau optique","Structure & BTP","Appareil","Travaux","Contrôler des niveaux et dénivelés sur plusieurs points.","structure,travaux","risques"],
["controle-structurel","Inspection visuelle structurelle","Structure & BTP","Méthode","Visite","Repérer fissures, traces d'eau, déformations et défauts d'appui ; orienter vers un expert si nécessaire.","structure,ancien,humidite,risques","risques"],
["essai-etancheite-eau","Essai d'étanchéité à l'eau","Structure & BTP","Méthode","Réception","Mettre une zone en eau ou en pluie simulée selon protocole pour vérifier l'absence de fuite.","reception,humidite,toiture","etancheite"],
["calcul-charges","Calcul de descente de charges","Structure & BTP","Logiciel","Conception","Vérifier l'incidence d'une réparation ou d'un équipement sur les charges et appuis.","structure,conception","risques"],

["maquette-ifc","Maquette BIM au format IFC","Numérique, BIM & IA","Logiciel","Conception","Échanger et contrôler un modèle numérique interopérable du bâtiment.","numerique,bim,conception","geometre"],
["visionneuse-ifc","Visionneuse IFC","Numérique, BIM & IA","Logiciel","Conception","Ouvrir une maquette, naviguer par étages et lire les propriétés des objets.","numerique,bim,conception","geometre"],
["modeleur-bim","Modeleur BIM","Numérique, BIM & IA","Logiciel","Conception","Créer murs, planchers, toitures, ouvrants et équipements dans un modèle coordonné.","numerique,bim,conception","geometre"],
["scan-to-bim","Scan-to-BIM","Numérique, BIM & IA","Logiciel","Conception","Transformer un nuage de points en géométrie exploitable, avec contrôle d'écart.","numerique,bim,ancien,conception","geometre"],
["detection-conflits","Détection de conflits de maquettes","Numérique, BIM & IA","Logiciel","Conception","Repérer les intersections entre lots avant travaux.","numerique,bim,conception","risques"],
["coordination-bim","Coordination BIM et revue de maquette","Numérique, BIM & IA","Méthode","Conception","Organiser les échanges entre intervenants et tracer les décisions.","numerique,bim,conception","planificateur"],
["simulation-thermique","Simulation thermique dynamique","Numérique, BIM & IA","Logiciel","Calcul","Simuler le comportement horaire d'un bâtiment ; les résultats restent dépendants des scénarios.","numerique,ancien,conception","chauffage"],
["analyse-cycle-vie","Analyse du cycle de vie (ACV)","Numérique, BIM & IA","Logiciel","Conception","Comparer des variantes sur la base de données environnementales et d'hypothèses explicitées.","numerique,carbone,conception","carbone"],
["metre-5d","Métré et estimation 5D","Numérique, BIM & IA","Logiciel","Conception","Extraire des quantités et associer des prix unitaires pour estimer un coût.","numerique,bim,conception,economie","couts"],
["planning-4d","Planification 4D","Numérique, BIM & IA","Logiciel","Travaux","Relier les objets du modèle aux phases de chantier.","numerique,bim,conception,travaux","planificateur"],
["ged","Gestion électronique des documents (GED)","Numérique, BIM & IA","Logiciel","Exploitation","Stocker plans, devis, photos, rapports et versions avec droits d'accès.","numerique,exploitation","redacteur"],
["jumeau-numerique","Jumeau numérique du bâtiment","Numérique, BIM & IA","Logiciel","Exploitation","Relier le modèle, les mesures et l'historique d'exploitation.","numerique,bim,exploitation,gtb","planificateur"],
["moteur-25-agents","Moteur ThermoScanAI à 25 agents","Numérique, BIM & IA","Agent logiciel","Calcul","Exécuter le pré-audit thermique déterministe : enveloppe, ventilation, chauffage, ECS, éclairage, ENR, coûts, carbone et contrôle qualité.","base,numerique,enveloppe,chauffage","controle"],
["export-json","Export JSON structuré du rapport","Numérique, BIM & IA","Agent logiciel","Calcul","Télécharger les hypothèses, métriques et résultats pour archivage ou intégration.","base,numerique,economie","redacteur"],
["rapport-imprimable","Rapport imprimable et PDF navigateur","Numérique, BIM & IA","Agent logiciel","Calcul","Mettre en forme la synthèse et les 25 résultats pour revue humaine.","base,numerique,economie","redacteur"],
["recommandeur-outils","Recommandeur d'outils de mission","Numérique, BIM & IA","Agent logiciel","Calcul","Classer les appareils et méthodes selon l'ancienneté, l'enveloppe, le chauffage et le scénario.","base,numerique","qualificateur"],
["ia-thermogramme","Analyse assistée de thermogrammes","Numérique, BIM & IA","IA externe","Visite","Pré-repérer des zones d'intérêt sur des images thermiques ; validation humaine et consentement requis.","numerique,enveloppe,toiture","murs"],
["ia-plans","Lecture assistée de plans et de métrés","Numérique, BIM & IA","IA externe","Préparation","Aider à extraire surfaces et libellés ; toute quantité doit être revérifiée sur le document source.","numerique,enveloppe,conception","geometre"],
["ia-devis","Assistance de rédaction de devis descriptif","Numérique, BIM & IA","IA externe","Conception","Préparer un brouillon de descriptif à partir de données vérifiées ; chiffres et engagements sous contrôle humain.","numerique,economie,conception","couts"],
["ia-documentaire","Recherche documentaire réglementaire assistée","Numérique, BIM & IA","IA externe","Préparation","Retrouver des références à vérifier à la source ; ne constitue pas un avis juridique.","numerique,conception","reglementation"],
["ia-anomalies","Détection assistée d'anomalies de consommation","Numérique, BIM & IA","IA externe","Exploitation","Repérer des écarts dans une série de mesures ; l'origine doit être confirmée par un technicien.","numerique,gtb,exploitation","eclairage"],
["ia-photo-chantier","Classement assisté de photos de chantier","Numérique, BIM & IA","IA externe","Travaux","Trier et décrire des photos ; vérifier les légendes avant archivage.","numerique,travaux","redacteur"],
["ia-assistant-exploitation","Assistant conversationnel d'exploitation","Numérique, BIM & IA","IA externe","Exploitation","Aider à interroger une base documentaire ; aucune commande d'équipement sans validation.","numerique,gtb,exploitation","redacteur"],

["tableau-cout-global","Tableau de coût global et scénarios","Économie, gestion & conformité","Logiciel","Calcul","Comparer plusieurs scénarios sur les coûts d'investissement et d'usage explicités.","economie,conception","couts"],
["calculateur-aides","Calculateur d'aides et de reste à charge","Économie, gestion & conformité","Logiciel","Calcul","Appliquer des règles et plafonds datés ; toute aide doit être confirmée auprès de l'organisme.","economie,aides","aides"],
["logiciel-devis","Logiciel de devis et métrés","Économie, gestion & conformité","Logiciel","Conception","Produire un devis détaillé avec quantités, prix unitaires et hypothèses.","economie,travaux","couts"],
["crm-prospects","CRM de suivi des prospects","Économie, gestion & conformité","Logiciel","Exploitation","Tracer demandes, échanges, devis et consentements.","economie,exploitation","collecteur"],
["planning-gantt","Planning de chantier (Gantt)","Économie, gestion & conformité","Logiciel","Travaux","Ordonner les tâches, dépendances et jalons.","economie,travaux,conception","planificateur"],
["suivi-budget","Suivi budgétaire de chantier","Économie, gestion & conformité","Logiciel","Travaux","Comparer devisé, engagé et facturé.","economie,travaux","couts"],
["gmao","Gestion de maintenance assistée par ordinateur","Économie, gestion & conformité","Logiciel","Exploitation","Planifier entretiens, interventions et historiques d'équipements.","economie,exploitation,gtb","planificateur"],
["carnet-entretien","Carnet d'entretien numérique","Économie, gestion & conformité","Logiciel","Exploitation","Conserver les opérations, dates, mesures et réserves.","economie,exploitation","planificateur"],
["signature-electronique","Signature électronique","Économie, gestion & conformité","Logiciel","Travaux","Recueillir un accord traçable sur devis, réception ou changement.","economie,travaux","collecteur"],
["gestion-documents","Gestion documentaire de mission","Économie, gestion & conformité","Logiciel","Exploitation","Classer pièces, photos, plans, factures et versions.","economie,exploitation","collecteur"],
["tableau-kpi","Tableau de bord d'indicateurs","Économie, gestion & conformité","Logiciel","Exploitation","Suivre consommation, coûts et qualité de service sans confondre corrélation et causalité.","economie,exploitation,gtb","couts"],
["calcul-couts","Calcul des coûts et du ratio coût par kWh évité","Économie, gestion & conformité","Agent logiciel","Calcul","Diviser le coût déclaré d'une action par son gain annuel estimé et classer les actions.","economie,conception","couts"],
["calcul-aides","Estimation indicative des aides","Économie, gestion & conformité","Agent logiciel","Calcul","Présenter les montants saisis ou simulés comme des hypothèses à valider, sans promesse d'éligibilité.","economie,aides","aides"],
["calcul-carbone","Estimation des émissions de CO₂","Économie, gestion & conformité","Agent logiciel","Calcul","Appliquer des facteurs indicatifs aux énergies consommées et comparer au scénario.","economie,carbone","carbone"],
["cadre-reglementaire","Cadre de mission et exclusions réglementaires","Économie, gestion & conformité","Agent logiciel","Préparation","Rappeler qu'un pré-audit n'est ni un DPE ni un audit réglementaire.","base,numerique,conception","reglementation"],
["assistant-reglementation","Veille et check-list réglementaire","Économie, gestion & conformité","Logiciel","Conception","Organiser les textes et versions applicables ; vérification humaine et source officielle obligatoires.","conception,reglementation","reglementation"],
["priorisation-actions","Priorisation coût-gain des actions","Économie, gestion & conformité","Agent logiciel","Calcul","Classer des gestes selon le seul ratio coût/gain saisi, avec limites explicitées.","economie,conception","priorisateur"],
["synthese-rapport","Rédaction de synthèse qualité","Économie, gestion & conformité","Agent logiciel","Calcul","Assembler une conclusion à partir des métriques et signaler les données manquantes.","base,numerique","redacteur"],

["epi","Équipements de protection individuelle","Sécurité & chantier","Sécurité","Travaux","Casque, lunettes, gants, chaussures, protection auditive et respiratoire selon l'évaluation des risques.","securite,travaux","risques"],
["harnais","Harnais antichute et ligne de vie","Sécurité & chantier","Sécurité","Travaux","Prévenir les chutes en hauteur avec ancrage et matériel contrôlés.","securite,travaux,toiture","risques"],
["echafaudage","Échafaudage et garde-corps","Sécurité & chantier","Sécurité","Travaux","Accéder aux façades avec un dispositif monté et vérifié par une personne compétente.","securite,travaux,toiture","risques"],
["nacelle","Nacelle élévatrice","Sécurité & chantier","Équipement","Travaux","Travailler en hauteur avec opérateur habilité et vérification du sol.","securite,travaux","risques"],
["consignation-electrique","Consignation électrique (LOTO)","Sécurité & chantier","Sécurité","Travaux","Séparer, condamner, identifier et vérifier l'absence de tension avant intervention.","securite,elec,travaux","enr"],
["detecteur-gaz","Détecteur de gaz combustible","Sécurité & chantier","Sécurité","Visite","Alerter en présence d'un gaz inflammable et imposer l'évacuation selon le protocole.","securite,gaz,chauffage","risques"],
["detecteur-co","Détecteur de monoxyde de carbone","Sécurité & chantier","Sécurité","Exploitation","Surveiller le CO dans les locaux desservis par un appareil à combustion.","securite,gaz,bois,fioul,chauffage","risques"],
["analyseur-atmosphere","Analyseur d'atmosphère","Sécurité & chantier","Sécurité","Travaux","Contrôler l'atmosphère avant et pendant l'intervention en espace confiné.","securite,travaux","risques"],
["ventilation-chantier","Ventilation temporaire de chantier","Sécurité & chantier","Équipement","Travaux","Renouveler l'air et évacuer poussières ou polluants pendant les travaux.","securite,travaux,air","risques"],
["balisage","Balisage et signalisation de zone","Sécurité & chantier","Sécurité","Travaux","Délimiter les zones de risque et les cheminements.","securite,travaux","risques"],
["extincteur","Extincteur adapté au risque","Sécurité & chantier","Sécurité","Travaux","Prévoir un moyen de première intervention adapté aux matières présentes.","securite,travaux","risques"],
["trousse-secours","Trousse de secours","Sécurité & chantier","Sécurité","Travaux","Disposer d'un moyen de premiers soins vérifié et accessible.","securite,travaux","risques"],
["plan-prevention","Plan de prévention et analyse de risques","Sécurité & chantier","Gestion","Préparation","Évaluer les risques avant intervention et coordonner les entreprises.","securite,conception,travaux","risques"],
["reperage-amiante-plomb","Repérage amiante et plomb avant travaux","Sécurité & chantier","Méthode","Préparation","Confier le repérage à un intervenant qualifié avant toute dépose en zone concernée.","securite,ancien,travaux","reglementation"],
["permis-feu","Permis de feu","Sécurité & chantier","Gestion","Travaux","Encadrer les travaux par point chaud et surveiller la zone après intervention.","securite,travaux","risques"],
["controle-acces","Contrôle d'accès et registre de chantier","Sécurité & chantier","Gestion","Travaux","Tracer les présences et limiter l'accès aux zones autorisées.","securite,travaux","collecteur"],
["reception-reserves","Réception et lever de réserves","Sécurité & chantier","Gestion","Réception","Consigner les écarts, échéances et preuves de correction.","reception,travaux","controle"]
];

const TYPE_LABEL = { "Agent logiciel":"Intégré au cockpit", "IA externe":"IA externe — non branchée", "Appareil":"Appareil à mobiliser", "Équipement":"Équipement de chantier", "Logiciel":"Logiciel / méthode numérique", "Méthode":"Méthode de mission", "Sécurité":"Sécurité / prévention", "Gestion":"Gestion / organisation" };

export const TOOLS = RAW.map((r,i)=>({ id:r[0], name:r[1], family:r[2], type:r[3], phase:r[4], usage:r[5], tags:r[6].split(','), agent:r[7], rank:i, integration:TYPE_LABEL[r[3]] || r[3], integrated:r[3]==='Agent logiciel' }));
export const TOOL_FAMILIES = [...new Set(TOOLS.map(t=>t.family))];
export const TOOL_PHASES = ["Préparation","Visite","Calcul","Conception","Travaux","Réception","Exploitation"];
export const TOOL_TYPES = [...new Set(TOOLS.map(t=>t.type))];
export const TOOL_COUNTS = { total:TOOLS.length, integrated:TOOLS.filter(t=>t.integrated).length, externalAI:TOOLS.filter(t=>t.type==='IA externe').length, families:TOOL_FAMILIES.length };

const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

export function filterTools({q='',family='',phase='',type='',limit=999}={}){
  const nq = norm(q).trim();
  return TOOLS.filter(t=>(!family||t.family===family)&&(!phase||t.phase===phase)&&(!type||t.type===type)&&(!nq||norm([t.name,t.family,t.type,t.phase,t.usage,t.tags.join(' '),t.agent].join(' ')).includes(nq))).slice(0,limit);
}

const WHY = { base:"socle de mesures", ancien:"bâtiment antérieur à 1990", enveloppe:"étude de l'enveloppe", murs:"murs", toiture:"toiture", menuiserie:"menuiseries", plancher:"plancher bas", ponts:"ponts thermiques", humidite:"risque d'humidité", ventilation:"ventilation", air:"qualité de l'air intérieur", chauffage:"système de chauffage", ecs:"eau chaude sanitaire", eclairage:"éclairage", pv:"scénario photovoltaïque", solaire:"potentiel solaire", elec:"installations électriques", pac:"pompe à chaleur ou froid", gtb:"pilotage et exploitation", grand:"bâtiment de grande surface", structure:"structure et sécurité", economie:"économie du projet", aides:"aides et reste à charge", carbone:"empreinte carbone", numerique:"numérisation du dossier", bim:"maquette BIM", conception:"phase de conception", travaux:"exécution des travaux", exploitation:"exploitation et suivi", securite:"prévention des risques", gaz:"combustion gaz", fioul:"combustion fioul", bois:"combustion bois", reception:"réception des ouvrages" };

export function recommendationContext(input={}, limit=12){
  const i = input || {};
  const w = { base:20 };
  const add=(k,v)=>{ w[k]=Math.max(w[k]||0,v); };
  const year=Number(i.year)||2000, surface=Number(i.surface)||0;
  if(year<=1990){ add('ancien',12); add('enveloppe',6); add('humidite',5); add('structure',4); add('securite',2); }
  if(year<=1975){ add('structure',6); add('humidite',6); }
  if(surface>=200){ add('grand',8); add('gtb',4); }
  if(surface>0){ add('numerique',3); add('bim',3); add('economie',4); }
  const energy=norm(i.energy||'');
  if(energy.includes('gaz')){ add('gaz',10); add('chauffage',7); }
  if(energy.includes('fioul')){ add('fioul',10); add('chauffage',7); }
  if(energy.includes('bois')){ add('bois',9); add('chauffage',5); }
  if(energy.includes('pac')){ add('pac',10); add('chauffage',7); }
  if(energy.includes('electricite')){ add('elec',5); add('eclairage',5); }
  if(Number(i.pvArea)>0){ add('pv',12); add('solaire',10); add('elec',4); add('toiture',4); }
  if(Number(i.bridgeLength)>0){ add('ponts',9); add('enveloppe',4); }
  if(Number(i.ach)>=1 || !(Number(i.recovery)>0)){ add('ventilation',7); add('air',6); }
  if(Number(i.occupants)>0){ add('ecs',5); add('ventilation',3); }
  if(Number(i.lightingPower)>0){ add('eclairage',7); }
  if(Number(i.surface)>0){ add('enveloppe',4); }
  for(const e of (i.env||[])){
    const id=norm(e.id), a=Number(e.area)||0;
    if(a<=0) continue;
    if(id.includes('wall')) add('murs',8);
    if(id.includes('roof')) add('toiture',8);
    if(id.includes('window')) add('menuiserie',9);
    if(id.includes('floor')) add('plancher',6);
  }
  const scored = TOOLS.map(t=>{
    const matched=t.tags.filter(k=>w[k]);
    const score=matched.reduce((s,k)=>s+w[k],0);
    return {...t,score,matched};
  }).filter(t=>t.score>0).sort((a,b)=>b.score-a.score||a.rank-b.rank);
  return scored.slice(0,Math.max(1,Math.min(30,Number(limit)||12))).map((t,n)=>({...t,priority:n+1,reason:t.matched.sort((a,b)=>w[b]-w[a]).slice(0,3).map(k=>WHY[k]||k).join(' · ')}));
}
