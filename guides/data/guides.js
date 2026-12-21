// EndoriumSpace — guides : pages de fond sur le bastion et le PAM, pensées pour
// les recherches des équipes qui évaluent une solution (« bastion d'administration »,
// « solution PAM », « alternative à Wallix », « recommandations ANSSI », « NIS 2 »…).
//
// Pour ajouter un guide : le Markdown dans guides/content/, un bloc ici avec un
// `slug` unique, un `seoTitle` de 60 caractères au plus (balise <title>), une
// `description` de 120 à 155 caractères (meta description), la `date` de
// publication et la date `updated` de dernière révision (sitemap, JSON-LD).
// `keywords` sert d'aide à la rédaction : la requête visée et ses variantes.
// `related` liste les slugs des guides proposés en fin de page.
// Puis : node scripts/build.mjs
window.EFGUIDES = [
  {
    slug: "bastion-administration",
    file: "bastion-administration.md",
    title: "Bastion d'administration : définition et fonctionnement",
    seoTitle: "Bastion d'administration : définition, rôle et choix",
    description: "Qu'est-ce qu'un bastion d'administration ? Rôle, fonctionnement (SSH, RDP, web), différence avec un serveur de rebond et critères pour bien le choisir.",
    keywords: ["bastion d'administration", "bastion informatique", "bastion ssh", "bastion de sécurité", "qu'est-ce qu'un bastion"],
    date: "2026-12-21", updated: "2026-12-21",
    related: ["pam-gestion-acces-privilegies", "comparatif-bastions", "recommandations-anssi-administration"]
  },
  {
    slug: "pam-gestion-acces-privilegies",
    file: "pam-gestion-acces-privilegies.md",
    title: "PAM : la gestion des accès à privilèges expliquée",
    seoTitle: "PAM : gestion des accès à privilèges, le guide complet",
    description: "PAM (Privileged Access Management) : définition, briques d'une solution (bastion, coffre, JIT, audit), risques couverts et étapes pour la déployer en PME.",
    keywords: ["PAM", "privileged access management", "gestion des accès à privilèges", "solution PAM", "logiciel PAM"],
    date: "2026-12-21", updated: "2026-12-21",
    related: ["bastion-administration", "comparatif-bastions", "bastion-nis2"]
  },
  {
    slug: "comparatif-bastions",
    file: "comparatif-bastions.md",
    title: "Comparatif des bastions et solutions PAM open source et souveraines",
    seoTitle: "Comparatif bastion : solutions PAM open source et souveraines",
    description: "Comparatif 2026 des bastions d'administration : Teleport, JumpServer, Warpgate, Apache Guacamole, Boundary, Wallix et EndoriumFort, licence par licence.",
    keywords: ["comparatif bastion", "bastion open source", "PAM open source", "alternative teleport", "bastion ssh open source"],
    date: "2026-12-21", updated: "2026-12-21",
    related: ["alternative-wallix", "bastion-administration", "pam-gestion-acces-privilegies"]
  },
  {
    slug: "alternative-wallix",
    file: "alternative-wallix.md",
    title: "Alternative à Wallix Bastion : quand et comment choisir",
    seoTitle: "Alternative à Wallix : bastion souverain et auto-hébergé",
    description: "Chercher une alternative à Wallix Bastion : critères (certification, coût, déploiement, RDP, air-gap), options du marché et cas où EndoriumFort convient, ou pas.",
    keywords: ["alternative wallix", "wallix bastion alternative", "concurrent wallix", "bastion français", "PAM souverain"],
    date: "2026-12-21", updated: "2026-12-21",
    related: ["comparatif-bastions", "recommandations-anssi-administration", "pam-gestion-acces-privilegies"]
  },
  {
    slug: "recommandations-anssi-administration",
    file: "recommandations-anssi-administration.md",
    title: "Administration sécurisée : ce que l'ANSSI attend d'un bastion",
    seoTitle: "Recommandations ANSSI : administration sécurisée et bastion",
    description: "Le guide ANSSI d'administration sécurisée du SI, principe par principe : comptes dédiés, authentification forte, bastion, traçabilité, et ce qu'un bastion ne couvre pas.",
    keywords: ["recommandations anssi administration sécurisée", "anssi bastion", "administration sécurisée", "poste d'administration", "guide anssi bastion"],
    date: "2026-12-21", updated: "2026-12-21",
    related: ["bastion-administration", "bastion-nis2", "alternative-wallix"]
  },
  {
    slug: "bastion-nis2",
    file: "bastion-nis2.md",
    title: "NIS 2 et accès à privilèges : le rôle du bastion",
    seoTitle: "NIS 2 : contrôle des accès à privilèges et bastion",
    description: "NIS 2 et accès à privilèges : mesures de l'article 21 (contrôle d'accès, MFA, traçabilité), ce qu'un bastion PAM couvre et les preuves à préparer pour l'audit.",
    keywords: ["nis 2 bastion", "nis 2 pam", "nis2 contrôle d'accès", "nis 2 article 21", "loi résilience"],
    date: "2026-12-21", updated: "2026-12-21",
    related: ["pam-gestion-acces-privilegies", "recommandations-anssi-administration", "acces-prestataires-sans-vpn"]
  },
  {
    slug: "acces-prestataires-sans-vpn",
    file: "acces-prestataires-sans-vpn.md",
    title: "Accès des prestataires et télémaintenance sans VPN",
    seoTitle: "Accès prestataires et télémaintenance sécurisés sans VPN",
    description: "Donner un accès distant à un prestataire sans VPN : risques du VPN partagé, accès borné et tracé par un bastion, navigateur isolé, relais de site, mise en place.",
    keywords: ["accès prestataire sécurisé", "télémaintenance sécurisée", "alternative vpn", "accès distant prestataire", "remplacer vpn"],
    date: "2026-12-21", updated: "2026-12-21",
    related: ["bastion-administration", "bastion-nis2", "comparatif-bastions"]
  }
];
