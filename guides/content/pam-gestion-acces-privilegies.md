# PAM : la gestion des accès à privilèges expliquée

Le **PAM**, pour *Privileged Access Management* ou **gestion des accès à privilèges**, regroupe les outils et les pratiques qui encadrent les comptes capables de modifier un système d'information : administrateurs, comptes de service, accès des prestataires, comptes `root` et `Administrateur`. Ces comptes sont peu nombreux, mais ils ouvrent tout. Ce sont eux que visent en priorité les attaquants, et eux qu'on retrouve au cœur de la plupart des rançongiciels.

## Pourquoi les accès à privilèges sont-ils si sensibles ?

Une fois un compte administrateur compromis, un attaquant n'a plus besoin de vulnérabilité : il utilise les outils légitimes de l'entreprise. Les situations qui le permettent sont presque toujours les mêmes :

- des **mots de passe partagés** entre plusieurs personnes, rarement changés, parfois stockés dans un tableur ;
- des **comptes génériques** (`admin`, `root`) qui empêchent de savoir qui a fait quoi ;
- des **accès permanents** accordés « pour le projet » et jamais retirés ;
- des **prestataires** connectés par VPN avec un accès bien plus large que leur mission ;
- **aucune trace exploitable** des actions menées : impossible de reconstituer un incident.

Le PAM répond à chacune de ces situations.

## Les briques d'une solution PAM

| Brique | Ce qu'elle fait | Dans EndoriumFort |
|---|---|---|
| **Bastion** | Point de passage obligé : authentifie, autorise, ouvre la session à la place de l'utilisateur. | Console web, SSH, web, navigateur isolé ; RDP, VNC, Kubernetes, PostgreSQL en Pro/Enterprise. Voir [Bastion d'administration](../guides/#/bastion-administration). |
| **Coffre-fort de secrets** | Garde les mots de passe et clés des cibles, chiffrés, et les injecte sans les montrer. | AES-256-GCM, [Coffre-fort](../docs/#/coffre). Rotation et secrets dynamiques en Enterprise. |
| **Authentification forte** | Exige un second facteur sur le point d'entrée. | TOTP et passkeys imposables à toute l'organisation, [MFA](../docs/#/mfa). |
| **Moindre privilège** | Chaque compte ne voit que ses ressources, à des conditions précises. | Rôles, périmètre par ressource, [règles d'accès](../docs/#/regles-acces) : motif, ticket, niveau de risque. |
| **Juste-à-temps (JIT)** | L'accès n'existe que le temps nécessaire, après approbation. | Demandes, double approbation, élévation tracée (Pro/Enterprise). |
| **Traçabilité** | Journal, enregistrements, observation en direct. | [Journal d'audit](../docs/#/audit) chaîné par HMAC, observation en direct, enregistrements rejouables (Pro/Enterprise). |
| **Détection** | Repère les comportements anormaux sur les comptes à privilèges. | ITDR : heure inhabituelle, nouveau réseau, compte dormant (Enterprise). |

Toutes les solutions du marché ne couvrent pas toutes ces briques. Une passerelle de bureau à distance fait le bastion sans le coffre ; un gestionnaire de mots de passe fait le coffre sans le bastion. Un PAM complet relie les deux par l'authentification et l'audit.

## PAM, IAM, gestionnaire de mots de passe : ne pas confondre

- L'**IAM** (*Identity and Access Management*) gère les identités de **tous** les utilisateurs et leurs accès aux applications : annuaire, SSO, provisioning. Le PAM s'appuie dessus (LDAP, SSO, SCIM) mais se concentre sur les accès qui peuvent tout casser.
- Un **gestionnaire de mots de passe** stocke des secrets, puis les **montre** à l'utilisateur. Le PAM, lui, s'en sert **à la place** de l'utilisateur : le secret ne quitte pas le bastion.
- Un **VPN** donne un accès réseau, pas un accès à une ressource précise. Il ne trace rien de ce qui est fait. Voir [Accès des prestataires sans VPN](../guides/#/acces-prestataires-sans-vpn).

## Déployer un PAM en PME : une méthode en cinq étapes

Les projets PAM ont la réputation d'être longs. Ils le sont quand on cherche à tout couvrir dès le premier jour. Une approche progressive fonctionne mieux.

1. **Inventorier les accès à privilèges.** Quels comptes, sur quelles cibles, utilisés par qui (interne, prestataire), avec quel protocole. Une feuille suffit pour commencer.
2. **Installer le bastion et le durcir.** MFA obligatoire, TLS, sauvegarde de la clé du coffre. Voir [Durcissement](../docs/#/durcissement).
3. **Commencer par les prestataires.** C'est le gain le plus rapide : un accès borné, tracé, sans VPN, souvent bien accueilli par le prestataire lui-même.
4. **Basculer les administrateurs internes**, ressource par ressource, en rangeant les secrets au coffre et en retirant les chemins directs (règles de pare-feu).
5. **Ajouter la gouvernance** : justification et ticket sur les ressources critiques, revue périodique des affectations, rapports d'activité pour la direction ou l'auditeur ([Rapports](../docs/#/rapports)).

À chaque étape, la règle est la même : un accès qui ne passe pas par le bastion doit devenir impossible, pas seulement déconseillé.

## Ce qu'il faut regarder avant de choisir

- **Hébergement** : SaaS ou auto-hébergé, et possibilité de fonctionner hors ligne.
- **Couverture** des protocoles de votre parc réel.
- **Délai de mise en service** et besoin, ou non, d'un intégrateur.
- **Modèle de coût** : par serveur, par utilisateur, par session.
- **Preuves** : intégrité du journal, export pour l'audit, enregistrements.
- **Certifications** exigées par votre secteur.

Le [comparatif des bastions](../guides/#/comparatif-bastions) applique ces critères aux principales solutions, et le guide [NIS 2 et accès à privilèges](../guides/#/bastion-nis2) relie le PAM aux obligations réglementaires.

## Essayer EndoriumFort

EndoriumFort réunit bastion, coffre, MFA et audit chaîné dans une image Docker auto-hébergée, sans télémétrie imposée et avec une licence vérifiée hors ligne. La Community se teste gratuitement ([Installation](../docs/#/installation)), et la [démo](../demo/) présente l'interface Enterprise dans le navigateur.
