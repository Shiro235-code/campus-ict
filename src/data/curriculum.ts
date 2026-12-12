// Plan du cursus ICT4D L2 : 9 UE communes, 3 spécialités (2 UE chacune), 1 projet final.
// Les titres de chapitres viennent de la spécification (155 chapitres + 4 livrables de projet).
// Le contenu détaillé de chaque chapitre est ajouté UE par UE.

export type Lang = 'fr' | 'en'
export interface Loc {
  fr: string
  en: string
}
export type SpecialtyId = 'security' | 'networks' | 'swmobile'
export type Section = 'francophone' | 'anglophone'

export interface UE {
  slug: string
  code: string
  kind: 'common' | 'specialty' | 'project'
  specialty?: SpecialtyId
  weight: number // part de la barre globale (en %)
  title: Loc
  blurb: Loc
  tech: string
  chapters: Loc[]
}

const l = (fr: string, en: string): Loc => ({ fr, en })
const list = (...pairs: [string, string][]): Loc[] => pairs.map(([fr, en]) => l(fr, en))

export const COMMON: UE[] = [
  {
    slug: 'ict201',
    code: 'ICT 201',
    kind: 'common',
    weight: 50 / 9,
    title: l('Méthodologies de conception des systèmes d’information', 'Information systems design methodologies'),
    blurb: l(
      'Concevoir un système d’information : besoins, modèles, normalisation, transactions, tests.',
      'Design an information system: needs, models, normalization, transactions, testing.',
    ),
    tech: 'Merise · UML · SQL',
    chapters: list(
      ['Systèmes d’information et cycle de vie', 'Information systems and life cycle'],
      ['Analyse des besoins et cahier des charges', 'Requirements analysis and specification'],
      ['Modèle conceptuel des données (MCD)', 'Conceptual data model (ERD)'],
      ['Modèle logique et modèle relationnel', 'Logical and relational model'],
      ['Normalisation', 'Normalization'],
      ['Du logique au physique, et UML', 'From logical to physical, and UML'],
      ['Concurrence d’accès et transactions', 'Concurrent access and transactions'],
      ['Test et validation du logiciel', 'Software testing and validation'],
      ['Atelier de synthèse', 'Capstone workshop'],
    ),
  },
  {
    slug: 'ict202',
    code: 'ICT 202',
    kind: 'common',
    weight: 50 / 9,
    title: l('Développement mobile avec React Native', 'Mobile development with React Native'),
    blurb: l('Créer une application mobile avec React Native et Expo.', 'Build a mobile app with React Native and Expo.'),
    tech: 'JavaScript · React Native',
    chapters: list(
      ['JavaScript moderne', 'Modern JavaScript'],
      ['React, JSX et composants', 'React, JSX and components'],
      ['Composants natifs et styles', 'Native components and styling'],
      ['État et hooks', 'State and hooks'],
      ['Navigation', 'Navigation'],
      ['Listes et formulaires', 'Lists and forms'],
      ['Réseau et API', 'Networking and APIs'],
      ['Stockage local et hors ligne', 'Local storage and offline'],
      ['État global', 'Global state'],
      ['Fonctions de l’appareil avec Expo', 'Device features with Expo'],
      ['Animations et performance', 'Animations and performance'],
      ['Tests, débogage, publication', 'Testing, debugging, publishing'],
    ),
  },
  {
    slug: 'ict203',
    code: 'ICT 203',
    kind: 'common',
    weight: 50 / 9,
    title: l('Bases de données', 'Database systems'),
    blurb: l('Interroger, programmer et fiabiliser une base relationnelle.', 'Query, program and secure a relational database.'),
    tech: 'SQL · PL/SQL',
    chapters: list(
      ['Modèle relationnel et algèbre relationnelle', 'Relational model and relational algebra'],
      ['SQL : définition et manipulation des données', 'SQL: defining and manipulating data'],
      ['SQL : interrogation', 'SQL: querying'],
      ['Intégrité', 'Integrity'],
      ['Normalisation et dépendances fonctionnelles', 'Normalization and functional dependencies'],
      ['PL/SQL', 'PL/SQL'],
      ['Transactions', 'Transactions'],
      ['Contrôle de concurrence', 'Concurrency control'],
      ['Administration et sécurité de base', 'Administration and basic security'],
    ),
  },
  {
    slug: 'ict203eng',
    code: 'ICT 203ENG',
    kind: 'common',
    weight: 50 / 9,
    // Le titre réel dépend de la section de l’étudiant : voir ueTitle().
    title: l('Langue seconde de l’ICT', 'Second language for ICT'),
    blurb: l(
      'Lire, écrire et présenter en langue seconde, avec le vocabulaire de l’ICT.',
      'Read, write and present in a second language, using ICT vocabulary.',
    ),
    tech: 'English · Français',
    chapters: list(
      ['Grammaire fondamentale et présentation de soi', 'Grammar foundations and self-introduction'],
      ['Construction de phrases et matériel informatique', 'Sentence building and computer hardware'],
      ['Temps verbaux, logiciels et consignes', 'Verb tenses, software and instructions'],
      ['Internet, réseaux et étude de textes techniques', 'Internet, networks and technical text study'],
      ['Essay writing et programmation', 'Essay writing and programming'],
      ['Bases de données et analyse des données', 'Databases and data analysis'],
      ['Cybersécurité et conseils de sécurité', 'Cybersecurity and security advice'],
      ['Correspondance et rédaction professionnelles', 'Professional correspondence and writing'],
      ['Communication orale et présentation de projet', 'Oral communication and project presentation'],
    ),
  },
  {
    slug: 'ict205',
    code: 'ICT 205',
    kind: 'common',
    weight: 50 / 9,
    title: l('Python, de la première ligne au déploiement', 'Python, from the first line to deployment'),
    blurb: l('Python, des bases au déploiement, avec la trace d’exécution.', 'Python from the basics to deployment, with execution tracing.'),
    tech: 'Python',
    chapters: list(
      ['Premiers pas', 'First steps'],
      ['Variables, types et opérateurs', 'Variables, types and operators'],
      ['Conditions', 'Conditions'],
      ['Boucles', 'Loops'],
      ['Chaînes de caractères', 'Strings'],
      ['Structures de données', 'Data structures'],
      ['Fonctions', 'Functions'],
      ['Algorithmique', 'Algorithms'],
      ['Fichiers et exceptions', 'Files and exceptions'],
      ['Programmation orientée objet', 'Object-oriented programming'],
      ['Modules et bibliothèques', 'Modules and libraries'],
      ['Qualité : débogage, tests, bonnes pratiques', 'Quality: debugging, testing, best practices'],
      ['Projets et mise en production', 'Projects and deployment'],
    ),
  },
  {
    slug: 'ict206',
    code: 'ICT 206',
    kind: 'common',
    weight: 50 / 9,
    title: l('Réseaux fondamentaux', 'Network fundamentals'),
    blurb: l('Du câble à l’application : adresser, router et analyser un réseau.', 'From cable to application: address, route and analyze a network.'),
    tech: 'IPv4 · IPv6 · Wireshark',
    chapters: list(
      ['Introduction aux réseaux', 'Introduction to networks'],
      ['Modèles en couches', 'Layered models'],
      ['Couche physique et câblage', 'Physical layer and cabling'],
      ['Couche liaison et Ethernet', 'Data link layer and Ethernet'],
      ['Adressage IPv4', 'IPv4 addressing'],
      ['Sous-réseautage et VLSM', 'Subnetting and VLSM'],
      ['IPv6', 'IPv6'],
      ['Couche réseau, graphes et routage', 'Network layer, graphs and routing'],
      ['Couche transport', 'Transport layer'],
      ['Couche application', 'Application layer'],
      ['Conception d’un réseau simple', 'Designing a simple network'],
      ['Outils d’analyse et dépannage', 'Analysis tools and troubleshooting'],
      ['Notions de sécurité réseau', 'Network security basics'],
    ),
  },
  {
    slug: 'ict207',
    code: 'ICT 207',
    kind: 'common',
    weight: 50 / 9,
    title: l('Java et programmation orientée objet', 'Java and object-oriented programming'),
    blurb: l('Java et programmation orientée objet, de Hello World à JDBC.', 'Java and object-oriented programming, from Hello World to JDBC.'),
    tech: 'Java · JUnit',
    chapters: list(
      ['Introduction à Java', 'Introduction to Java'],
      ['Variables, types et opérateurs', 'Variables, types and operators'],
      ['Structures conditionnelles', 'Conditional statements'],
      ['Boucles et tableaux', 'Loops and arrays'],
      ['Méthodes', 'Methods'],
      ['Classes et objets', 'Classes and objects'],
      ['Héritage, polymorphisme, abstraction', 'Inheritance, polymorphism, abstraction'],
      ['Exceptions', 'Exceptions'],
      ['Collections, génériques, flux', 'Collections, generics, streams'],
      ['Persistance des données', 'Data persistence'],
      ['Aller plus loin', 'Going further'],
      ['Outils et qualité', 'Tools and quality'],
    ),
  },
  {
    slug: 'ict208',
    code: 'ICT 208',
    kind: 'common',
    weight: 50 / 9,
    title: l('Architecture et organisation des ordinateurs', 'Computer architecture and organization'),
    blurb: l(
      'Comment un ordinateur fonctionne de l’intérieur : nombres, circuits, processeur, mémoire.',
      'How a computer works inside: numbers, circuits, processor, memory.',
    ),
    tech: 'Binaire · Assembleur',
    chapters: list(
      ['Vue d’ensemble', 'Overview'],
      ['Représentation de l’information', 'Information representation'],
      ['Algèbre de Boole et portes logiques', 'Boolean algebra and logic gates'],
      ['Circuits combinatoires', 'Combinational circuits'],
      ['Circuits séquentiels', 'Sequential circuits'],
      ['Le processeur', 'The processor'],
      ['Jeux d’instructions et assembleur', 'Instruction sets and assembly'],
      ['Pipeline et parallélisme', 'Pipelining and parallelism'],
      ['Hiérarchie mémoire et cache', 'Memory hierarchy and cache'],
      ['Mémoire virtuelle', 'Virtual memory'],
      ['Entrées-sorties et bus', 'I/O and buses'],
      ['Architectures matérielles et logicielles', 'Hardware and software architectures'],
    ),
  },
  {
    slug: 'ict210',
    code: 'ICT 210',
    kind: 'common',
    weight: 50 / 9,
    title: l('Bases de données avancées', 'Advanced databases'),
    blurb: l(
      'SQL analytique, optimisation, bases réparties, entrepôts de données et NoSQL.',
      'Analytical SQL, optimization, distributed databases, data warehouses and NoSQL.',
    ),
    tech: 'SQL · MongoDB',
    chapters: list(
      ['SQL avancé', 'Advanced SQL'],
      ['PL/SQL avancé', 'Advanced PL/SQL'],
      ['Organisation physique et index', 'Physical organization and indexes'],
      ['Traitement et optimisation des requêtes', 'Query processing and optimization'],
      ['Modélisation avancée', 'Advanced modeling'],
      ['Transactions avancées et reprise sur panne', 'Advanced transactions and crash recovery'],
      ['Bases de données réparties', 'Distributed databases'],
      ['Entrepôts de données et analytique', 'Data warehouses and analytics'],
      ['Bases NoSQL', 'NoSQL databases'],
      ['Administration, sécurité, performance', 'Administration, security, performance'],
      ['Projet d’intégration', 'Integration project'],
    ),
  },
]

export const SPECIALTY_UES: UE[] = [
  {
    slug: 'ue213',
    code: 'UE-213',
    kind: 'specialty',
    specialty: 'security',
    weight: 15,
    title: l('Gestion des risques informatiques', 'IT risk management'),
    blurb: l('Identifier, évaluer et traiter les risques d’un système d’information.', 'Identify, assess and treat the risks of an information system.'),
    tech: 'ISO 27005 · PMBOK',
    chapters: list(
      ['Fondements du risque', 'Risk fundamentals'],
      ['Méthodes et référentiels', 'Methods and frameworks'],
      ['Analyse et évaluation', 'Analysis and assessment'],
      ['Traitement du risque', 'Risk treatment'],
      ['Continuité d’activité', 'Business continuity'],
      ['Gestion des risques en projet (PMBOK)', 'Project risk management (PMBOK)'],
      ['Gouvernance et conformité', 'Governance and compliance'],
    ),
  },
  {
    slug: 'ue214',
    code: 'UE-214',
    kind: 'specialty',
    specialty: 'security',
    weight: 15,
    title: l('Sécurité des systèmes', 'Systems security'),
    blurb: l('Protéger les systèmes : cryptographie, accès, réseaux, applications, incidents.', 'Protect systems: cryptography, access, networks, applications, incidents.'),
    tech: 'AES · RSA · OWASP',
    chapters: list(
      ['Principes de base', 'Core principles'],
      ['Menaces et attaques', 'Threats and attacks'],
      ['Cryptographie', 'Cryptography'],
      ['Contrôle d’accès et authentification', 'Access control and authentication'],
      ['Sécurité des réseaux', 'Network security'],
      ['Sécurité des applications', 'Application security'],
      ['Vulnérabilités et tests d’intrusion', 'Vulnerabilities and penetration testing'],
      ['Incidents et investigation numérique', 'Incidents and digital forensics'],
    ),
  },
  {
    slug: 'ue215',
    code: 'UE-215',
    kind: 'specialty',
    specialty: 'networks',
    weight: 15,
    title: l('Commutation, services et protocoles avancés', 'Switching, services and advanced protocols'),
    blurb: l('Commutation, VLAN, DHCP, DNS et services d’un réseau d’entreprise.', 'Switching, VLANs, DHCP, DNS and services of an enterprise network.'),
    tech: 'VLAN · STP · IPv6',
    chapters: list(
      ['Commutation avancée', 'Advanced switching'],
      ['Protocole Spanning Tree', 'Spanning Tree Protocol'],
      ['Routage entre VLAN', 'Inter-VLAN routing'],
      ['DHCP en entreprise', 'DHCP in the enterprise'],
      ['DNS en entreprise', 'DNS in the enterprise'],
      ['Services applicatifs', 'Application services'],
      ['IPv6 en profondeur', 'IPv6 in depth'],
    ),
  },
  {
    slug: 'ue216',
    code: 'UE-216',
    kind: 'specialty',
    specialty: 'networks',
    weight: 15,
    title: l('Routage, interconnexion et conception de réseaux', 'Routing, interconnection and network design'),
    blurb: l('Routage, NAT, WAN, ACL, Wi-Fi et conception d’un réseau d’établissement.', 'Routing, NAT, WAN, ACLs, Wi-Fi and campus network design.'),
    tech: 'OSPF · NAT · ACL',
    chapters: list(
      ['Routage statique', 'Static routing'],
      ['Routage dynamique', 'Dynamic routing'],
      ['NAT, PAT et accès Internet', 'NAT, PAT and Internet access'],
      ['Réseaux étendus (WAN)', 'Wide area networks (WAN)'],
      ['Listes de contrôle d’accès et sécurité de couche 2', 'Access control lists and Layer 2 security'],
      ['Réseaux sans fil', 'Wireless networks'],
      ['Virtualisation et réseaux programmables', 'Virtualization and programmable networks'],
      ['Conception d’un réseau d’établissement', 'Campus network design'],
    ),
  },
  {
    slug: 'ue217',
    code: 'UE-217',
    kind: 'specialty',
    specialty: 'swmobile',
    weight: 15,
    title: l('Introduction au génie logiciel', 'Introduction to software engineering'),
    blurb: l('Cycles de vie, agile, UML, patrons de conception, tests, Git et CI/CD.', 'Life cycles, agile, UML, design patterns, testing, Git and CI/CD.'),
    tech: 'UML · Git · Scrum',
    chapters: list(
      ['Le génie logiciel et ses cycles de vie', 'Software engineering and life cycles'],
      ['Méthodes agiles', 'Agile methods'],
      ['Ingénierie des exigences', 'Requirements engineering'],
      ['Modélisation avec UML', 'Modeling with UML'],
      ['Conception orientée objet', 'Object-oriented design'],
      ['Architecture logicielle', 'Software architecture'],
      ['Qualité et tests', 'Quality and testing'],
      ['Gestion de configuration et collaboration', 'Configuration management and collaboration'],
      ['Intégration continue, livraison continue, DevOps', 'Continuous integration, delivery and DevOps'],
      ['Documentation, maintenance, gestion de projet', 'Documentation, maintenance, project management'],
    ),
  },
  {
    slug: 'ict218',
    code: 'ICT 218',
    kind: 'specialty',
    specialty: 'swmobile',
    weight: 15,
    title: l('Développement mobile avec Flutter et Dart', 'Mobile development with Flutter and Dart'),
    blurb: l('Une application mobile complète avec Flutter et Dart.', 'A complete mobile app with Flutter and Dart.'),
    tech: 'Dart · Flutter',
    chapters: list(
      ['Le langage Dart, bases', 'The Dart language, basics'],
      ['Dart avancé', 'Advanced Dart'],
      ['Fondamentaux de Flutter', 'Flutter fundamentals'],
      ['Mise en page', 'Layout'],
      ['Composants Material, Cupertino et thèmes', 'Material and Cupertino components, and themes'],
      ['Navigation', 'Navigation'],
      ['Formulaires et saisie', 'Forms and input'],
      ['Gestion d’état', 'State management'],
      ['Réseau et API REST', 'Networking and REST APIs'],
      ['Stockage local', 'Local storage'],
      ['Authentification et sécurité', 'Authentication and security'],
      ['Fonctions de l’appareil', 'Device features'],
      ['Animations et performance', 'Animations and performance'],
      ['Architecture, tests et débogage', 'Architecture, testing and debugging'],
      ['Publication', 'Publishing'],
    ),
  },
]

export const PROJECT: UE = {
  slug: 'projet',
  code: 'PROJET',
  kind: 'project',
  weight: 20,
  title: l('Projet final', 'Final project'),
  blurb: l('Un livrable réel qui relie trois UE.', 'A real deliverable that connects three courses.'),
  tech: 'Git · Rapport',
  chapters: list(
    ['Dossier de cadrage', 'Project brief'],
    ['Réalisation et dépôt Git', 'Build and Git repository'],
    ['Rapport de conception', 'Design report'],
    ['Démonstration et évaluation par les pairs', 'Demo and peer review'],
  ),
}

export interface Specialty {
  id: SpecialtyId
  name: Loc
  tagline: Loc
  color: string // variable CSS
  ues: string[]
}

export const SPECIALTIES: Specialty[] = [
  {
    id: 'security',
    name: l('Sécurité', 'Security'),
    tagline: l('Repérer les risques, protéger le système.', 'Spot the risks, protect the system.'),
    color: 'var(--red)',
    ues: ['ue213', 'ue214'],
  },
  {
    id: 'networks',
    name: l('Réseaux', 'Networks'),
    tagline: l('Configurer, interconnecter, concevoir.', 'Configure, interconnect, design.'),
    color: 'var(--gold)',
    ues: ['ue215', 'ue216'],
  },
  {
    id: 'swmobile',
    name: l('GL / Mobile', 'Software / Mobile'),
    tagline: l('Construire des logiciels, livrer une application mobile.', 'Build software, ship a mobile app.'),
    color: 'var(--mint)',
    ues: ['ue217', 'ict218'],
  },
]

export const ALL: UE[] = [...COMMON, ...SPECIALTY_UES, PROJECT]
export const BY_SLUG: Record<string, UE> = Object.fromEntries(ALL.map((u) => [u.slug, u]))

/** Ordre conseillé (jamais imposé) des UE communes. */
export const RECOMMENDED_ORDER = ['ict205', 'ict207', 'ict202', 'ict203', 'ict201', 'ict206', 'ict208', 'ict210', 'ict203eng']

export const SPECIALTY_UNLOCK = 7 // UE communes validées requises pour choisir une spécialité
export const THRESHOLD = 80 // % de chapitres validés pour valider une UE

export function chapterId(slug: string, index: number): string {
  return `${slug}-${String(index + 1).padStart(2, '0')}`
}

export const UE_BY_CHAPTER: Record<string, { ue: UE; index: number }> = {}
for (const ue of ALL) ue.chapters.forEach((_, i) => (UE_BY_CHAPTER[chapterId(ue.slug, i)] = { ue, index: i }))

export const TOTAL_CHAPTERS = [...COMMON, ...SPECIALTY_UES].reduce((n, u) => n + u.chapters.length, 0)

/** Titre affiché d'une UE. L'UE 203ENG change de langue selon la section de l'étudiant. */
export function ueTitle(ue: UE, lang: Lang, section: Section | null | undefined): string {
  if (ue.slug === 'ict203eng') {
    if (section === 'francophone') return 'English for ICT'
    if (section === 'anglophone') return 'Français pour l’ICT'
  }
  return ue.title[lang]
}
