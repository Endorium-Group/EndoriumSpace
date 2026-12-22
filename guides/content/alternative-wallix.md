# Alternative à Wallix Bastion : quand et comment choisir

Wallix est l'éditeur français de référence du bastion d'administration et du PAM. Beaucoup d'organisations le découvrent dans un appel d'offres, un audit ou une recommandation d'intégrateur, puis cherchent une **alternative à Wallix** : parce que le budget ne suit pas, parce que le projet de déploiement paraît lourd pour leur taille, ou parce qu'elles veulent un produit qu'elles installent et exploitent elles-mêmes.

Ce guide aide à poser la question honnêtement : dans quels cas une alternative se justifie, dans quels cas elle ne se justifie pas, et quelles options regarder.

> Guide publié par l'éditeur d'EndoriumFort. Les informations sur les autres solutions sont publiques et relevées en décembre 2026 : vérifiez-les auprès des éditeurs.

## Ce que Wallix fait bien

Il faut commencer par là. Wallix (aujourd'hui commercialisé sous le nom Wallix PAM, anciennement Wallix Bastion) est :

- **un éditeur français**, présent depuis longtemps sur le marché, avec un réseau d'intégrateurs ;
- **certifié** : sa solution a obtenu une certification CSPN de l'ANSSI (version 6, en 2019), puis une certification BSZ allemande que l'ANSSI reconnaît comme équivalente ;
- **adapté aux grands comptes** : nombreuses références, déploiements complexes, environnements industriels (OT).

**Si un texte, un client ou un régulateur vous impose un produit certifié CSPN ou qualifié, Wallix fait partie des choix évidents**, et aucune alternative non certifiée ne répondra à cette exigence.

## Les raisons de chercher une alternative

Dans les autres cas, plusieurs motifs reviennent :

1. **La taille de l'organisation.** Une PME ou une ETI de quelques dizaines d'administrateurs n'a pas toujours besoin de la puissance, ni du coût, d'une solution pensée pour les grands comptes.
2. **Le projet de déploiement.** Un PAM qui demande plusieurs mois et un intégrateur repousse la mise en sécurité. Un bastion en service en une journée protège tout de suite.
3. **L'autonomie.** Certaines équipes veulent installer, mettre à jour et sauvegarder elles-mêmes leur bastion, comme n'importe quel service Docker ou Kubernetes.
4. **Le modèle de licence.** Une licence au nombre de serveurs ou de cibles pénalise un parc qui grandit ; une licence par palier d'utilisateurs, serveurs inclus, est plus prévisible.
5. **Le hors-ligne.** Les environnements déconnectés exigent une licence vérifiée sans aucun appel réseau.
6. **Le périmètre fonctionnel.** Accès des collaborateurs métiers sans VPN, navigateur isolé, machine de rebond jetable : des besoins voisins du PAM que l'on préfère couvrir avec le même outil.

## Les options

| Option | Pour qui | À savoir |
|---|---|---|
| **EndoriumFort** | PME, ETI, secteur public, environnements sensibles ou air-gap | Bastion PAM auto-hébergé, une image Docker ; pas de certification à ce jour |
| **Teleport** | Équipes cloud-native, Kubernetes | Gratuit sous 100 salariés et 10 M$ de CA, payant au-delà |
| **JumpServer** | Équipes prêtes à exploiter un projet open source riche | GPL-3.0 ; communauté et documentation surtout en chinois |
| **Warpgate** | Besoin ciblé, équipe technique | Apache 2.0, léger ; gouvernance des accès limitée |
| **Apache Guacamole** | Accès RDP/VNC/SSH dans le navigateur | Passerelle, pas un PAM complet |

Le [comparatif des bastions](../guides/#/comparatif-bastions) détaille chacune de ces solutions.

## EndoriumFort comme alternative à Wallix

EndoriumFort vise précisément les organisations qui veulent les fonctions d'un PAM d'entreprise sans le projet qui va avec.

| Besoin | Ce qu'apporte EndoriumFort |
|---|---|
| Souveraineté | Auto-hébergé, aucune télémétrie imposée, licence vérifiée 100 % hors ligne (signature hybride Ed25519 + ML-DSA-65). |
| Mise en service | Une image Docker, un paquet Debian, un chart Helm ou une archive signée ; en service en une journée. Voir [Installation](../docs/#/installation). |
| Protocoles | SSH, interfaces web, navigateur isolé, machine de rebond ; RDP, VNC, Kubernetes et PostgreSQL en Pro et Enterprise. |
| Secrets | Coffre AES-256-GCM, secrets injectés sans être montrés ; rotation et comptes éphémères en Enterprise. Voir [Coffre-fort](../docs/#/coffre). |
| Preuves | Journal d'audit chaîné par HMAC, enregistrements rejouables, packs de preuve signés par session en Enterprise. Voir [Journal d'audit](../docs/#/audit). |
| Gouvernance | Motif et ticket exigibles, double approbation et accès juste-à-temps (Pro/Enterprise). |
| Identités | MFA TOTP et passkeys ; SSO OIDC/SAML, LDAP/AD et SCIM en Enterprise. |
| Coût | Licence annuelle par palier d'utilisateurs : serveurs, relais de site et mises à jour inclus. |
| Au-delà du PAM | Le portail [Endorium Workspace](../docs/#/workspace) donne aux équipes métiers leurs dossiers et applications sans VPN. |

### Quand EndoriumFort n'est pas le bon choix

- Vous devez présenter un produit **certifié CSPN ou qualifié** dès maintenant : EndoriumFort ne l'est pas encore.
- Vous cherchez un logiciel **open source au sens de l'OSI** : la Community est *source-available*, gratuite pour l'évaluation et hors production ; la production demande une licence.
- Vous voulez un service **entièrement géré en SaaS** : EndoriumFort s'installe chez vous, par conception.

## Migrer progressivement

Changer de bastion ne se fait pas en un week-end, et ce n'est pas nécessaire. Une bascule ressource par ressource fonctionne bien :

1. installer EndoriumFort à côté du bastion existant ;
2. déclarer les ressources d'un premier périmètre, par exemple les accès d'un prestataire ([Déclarer une ressource](../docs/#/ressources)) ;
3. ranger leurs identifiants dans le coffre, ouvrir les premières sessions, valider le journal avec l'équipe sécurité ;
4. élargir périmètre par périmètre, puis retirer les anciens chemins d'accès.

Pour voir la console avant de rien installer, ouvrez la [démo interactive](../demo/). Pour un échange sur votre contexte, [contactez l'équipe](../index.html#contact).
