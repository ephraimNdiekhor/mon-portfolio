import photo from './assets/ephraim.jpeg';

/**
 * Tout le contenu du portfolio (repris mot pour mot du CV).
 * Modifier ce fichier suffit pour mettre à jour le site.
 */

export interface Project {
  title: string;
  description: string;
  stack: string[];
  badge?: 'SOLO' | 'CO-OP';
}

export interface SkillGroup {
  cat: string;
  items: string[];
}

export interface ContactLink {
  label: string;
  value: string;
  href: string;
}

export const profile = {
  firstName: 'Ephraim',
  lastName: 'Borseta',
  eyebrow: 'PLAYER 1 · DAKAR, SÉNÉGAL',
  subtitle: 'Développeur back-end Java · Spring Boot, Jakarta EE',
  summary:
    "Étudiant en Master 2 Génie logiciel, développeur back-end Java (Spring Boot, Jakarta EE). J'ai mené des projets académiques, personnels et en équipe : API REST, intégration d'IA, sécurité, Docker et intégration continue.",
  github: 'https://github.com/epraimNdiekhorISI',
  email: 'borsetaephraim@gmail.com',
  photo,
  cv: './CV-Ephraim-Borseta.pdf',
};

/** Nom de chaque étape (HUD + nav à points). */
export const levelNames = ['START', 'LICENCE', 'WENAKLABS', 'MASTER 1', 'MASTER 2', 'INVENTAIRE', 'ANNEXES', 'CONTACT'];

/** Libellés des panneaux 3D au-dessus des checkpoints. */
export const checkpointLabels = ['START', 'LVL 01', 'LVL 02', 'LVL 03', 'LVL 04', 'ITEMS', 'BONUS', 'NEXT?'];

export const licence = {
  tag: 'LVL 01 · 2025',
  title: 'Licence en Informatique',
  place: "Université de N'Djamena, Tchad",
  body: 'Bases solides en algorithmique et en programmation C et C++.',
  itemsLabel: 'OBJETS OBTENUS',
  items: ['C', 'C++', 'Algorithmique', 'POO'],
};

export const internship = {
  tag: 'LVL 02 · STAGE',
  title: 'WenakLabs',
  place: "N'Djamena, Tchad · Hub de formation et d'incubation technologique",
  body: "Développement d'un prototype de séchoir solaire intelligent piloté par Arduino. Conception 3D (SolidEdge), impression 3D et réalisation de maquettes pour découpe laser.",
  items: ['Arduino', 'SolidEdge', 'Impression 3D'],
};

export const master1 = {
  tag: 'LVL 03 · 2025 – 2026',
  title: 'Master 1 en Informatique',
  place: "Institut Supérieur d'Informatique (ISI), Dakar",
  projectsLabel: '3 PROJETS DÉBLOQUÉS',
  projects: [
    {
      title: 'Détection de port du casque en temps réel',
      description: 'Suivi vidéo des motocyclistes en direct ; tests pytest, documentation ISTQB, CI GitHub Actions.',
      stack: ['YOLOv8', 'ByteTrack', 'FastAPI', 'PostgreSQL', 'React'],
    },
    {
      title: "Chatbot RAG de l'ISI",
      description: "Assistant sur l'école : ingestion de PDF, recherche vectorielle et génération de réponses par LLM.",
      stack: ['Python', 'FastAPI', 'PgVector', 'Docker', 'Ollama / Groq'],
    },
    {
      title: 'Application de gestion de produits',
      description: 'Application multi-modules (EJB, Web, EAR) avec persistance via une datasource WildFly.',
      stack: ['Jakarta EE', 'WildFly', 'PostgreSQL', 'Docker', 'Maven'],
    },
  ] satisfies Project[],
};

export const master2 = {
  tag: 'LVL 04 · 2026 – 2027 · EN COURS',
  title: 'Master 2 en Génie logiciel',
  place: "Institut Supérieur d'Informatique (ISI), Dakar",
  projectsLabel: 'QUÊTES ACTIVES',
  projects: [
    {
      title: 'RAG agentique Enterprise',
      description:
        'Plateforme documentaire (ingestion de PDF, agent ReAct) : rédaction du cahier des charges et modélisation.',
      stack: ['MERISE', 'RAG', 'agent ReAct'],
    },
    {
      title: "Plateforme d'examens sécurisée et observable",
      description: 'Authentification JWT via Keycloak, traçage et métriques, scénario de test de charge.',
      stack: ['ASP.NET Core', 'Keycloak', 'OpenTelemetry', 'Jaeger', 'Prometheus'],
    },
  ] satisfies Project[],
};

export const skills: SkillGroup[] = [
  { cat: 'LANGAGES', items: ['Java', 'C', 'C++', 'JavaScript', 'TypeScript', 'Python'] },
  { cat: 'BACK-END', items: ['Spring Boot', 'Jakarta EE', 'FastAPI', 'Node.js / Express', 'ASP.NET Core'] },
  { cat: 'FRONT-END', items: ['React', 'HTML', 'CSS'] },
  { cat: 'DONNÉES', items: ['PostgreSQL', 'MySQL', 'PgVector'] },
  { cat: 'DEVOPS', items: ['Git', 'Docker', 'GitHub Actions', 'GitLab CI', 'Postman / Newman', 'pytest'] },
  { cat: 'CONCEPTION', items: ['UML', 'MERISE', 'Microservices', 'SOLID', 'Design patterns'] },
];

export const sideQuests = {
  tag: 'QUÊTES ANNEXES',
  title: 'Projets perso & en équipe',
  projects: [
    {
      title: 'Para-Exp — gestion de colis Tchad – Sénégal',
      badge: 'SOLO',
      description:
        'Plateforme SaaS multi-entreprises : schéma de données, architecture, paiement en ligne, reçus avec QR code.',
      stack: ['React', 'TypeScript', 'Node.js / Express', 'PostgreSQL'],
    },
    {
      title: 'AFI — Assistant Financier Intelligent',
      badge: 'CO-OP',
      description: 'Développeur front-end sur une API TypeScript / Express, travail en sprints au sein de plusieurs équipes.',
      stack: ['Front-end', 'TypeScript', 'Express', 'méthode agile'],
    },
  ] satisfies Project[],
};

export const contact = {
  tag: 'NEXT LEVEL ?',
  title: 'Rejoindre la partie',
  pitch: "Motivé à contribuer à des projets innovants au sein d'une organisation internationale.",
  links: [
    { label: 'E-mail', value: 'borsetaephraim@gmail.com', href: 'mailto:borsetaephraim@gmail.com' },
    { label: 'LinkedIn', value: 'ephraïm-borseta ↗', href: 'https://linkedin.com/in/ephraïm-borseta-328118293' },
    { label: 'GitHub', value: 'epraimNdiekhorISI ↗', href: 'https://github.com/epraimNdiekhorISI' },
  ] satisfies ContactLink[],
  cta: 'INSERT COIN ▶',
  languages: 'Français (courant) · Anglais (intermédiaire)',
};
