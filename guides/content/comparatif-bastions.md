# Comparatif des bastions : solutions PAM open source et souveraines

Choisir un bastion d'administration, c'est d'abord trier entre des produits qui ne jouent pas dans la même catégorie : passerelles de bureau à distance, proxys d'accès pensés pour le cloud, bastions PAM complets. Ce comparatif passe en revue les solutions qui reviennent le plus souvent dans les recherches « bastion open source » et « alternative à Wallix », avec les critères qui départagent vraiment.

> Informations publiques relevées en décembre 2026, sur les sites et dépôts des éditeurs. Les licences et les périmètres fonctionnels évoluent : vérifiez-les sur la version que vous évaluez. Ce guide est publié par l'éditeur d'EndoriumFort ; il le présente avec ses limites.

## Les critères qui départagent

1. **Licence réelle.** « Open source » au sens strict (licence approuvée par l'OSI : Apache 2.0, GPL, AGPL), *source-available* (code public mais usage restreint), ou propriétaire. Pour un usage en entreprise, c'est la licence **des binaires que vous installez** qui compte.
2. **Hébergement.** Auto-hébergé, SaaS, et capacité à fonctionner sans aucune connexion sortante (air-gap).
3. **Protocoles.** SSH, RDP, VNC, web, Kubernetes, bases de données.
4. **Coffre et injection des secrets.** L'utilisateur ne doit jamais connaître le mot de passe de la cible.
5. **Preuves.** Journal vérifiable, enregistrement des sessions, export pour l'audit.
6. **Gouvernance.** Juste-à-temps, approbation, justification, ticket.
7. **Effort de mise en service** et besoin d'un intégrateur.
8. **Certification** (CSPN, qualification ANSSI) si votre contexte l'exige.

## Vue d'ensemble

| Solution | Type | Licence | Points forts | Points d'attention |
|---|---|---|---|---|
| **Teleport** | Plateforme d'accès (SSH, Kubernetes, bases, web, RDP) | Code AGPL-3.0 ; binaires Community sous licence commerciale depuis la v16, gratuite sous 100 salariés et 10 M$ de CA | Très complet pour les équipes cloud et DevOps, certificats éphémères | Usage gratuit limité aux petites structures ; logique d'agents et de certificats à adopter |
| **JumpServer** | Bastion PAM | GPL-3.0 (édition communautaire), édition entreprise payante | Large couverture : SSH, RDP, VNC, bases de données | Éditeur et communauté majoritairement chinois ; certaines fonctions réservées à l'édition entreprise |
| **Warpgate** | Bastion « transparent » | Apache 2.0 | Léger, un seul binaire Rust, clients standard (ssh, psql…), SSO OIDC, enregistrement | Projet communautaire ; peu de gouvernance (JIT, approbation) et pas de coffre avec rotation |
| **Apache Guacamole** | Passerelle de bureau à distance dans le navigateur | Apache 2.0 | RDP, VNC et SSH sans client, éprouvé, très répandu | Passerelle, pas un PAM : pas de coffre avec rotation ni de workflow d'approbation natif |
| **HashiCorp Boundary** | Proxy d'accès basé sur l'identité | BSL 1.1 depuis 2023 (*source-available*) | Accès dynamique aux cibles d'infrastructure, intégration Vault | Licence non open source ; s'adresse surtout aux équipes déjà outillées HashiCorp |
| **Wallix (Wallix PAM, ex-Bastion)** | Bastion PAM commercial | Propriétaire | Éditeur français, références grands comptes, certifications de sécurité reconnues par l'ANSSI | Projet de déploiement souvent accompagné d'un intégrateur ; coût adapté aux grandes organisations |
| **EndoriumFort** | Bastion PAM | Community *source-available* : gratuite pour l'évaluation et hors production ; licence annuelle Pro ou Enterprise en production | Une image Docker, auto-hébergé, air-gap, coffre, audit chaîné, navigateur isolé, machine de rebond, Workspace sans VPN | Aucune certification à ce jour ; RDP, VNC et Kubernetes réservés aux éditions Pro et Enterprise |

## Solution par solution

### Teleport

Teleport est une plateforme d'accès complète, très appréciée des équipes qui gèrent du Kubernetes et du cloud. Elle repose sur des certificats de courte durée plutôt que sur un coffre de mots de passe. Depuis la version 16, les binaires de la Community Edition sont distribués sous une licence commerciale : gratuite pour les organisations de moins de 100 salariés et moins de 10 millions de dollars de chiffre d'affaires, payante au-delà. Le code source reste publié sous AGPL-3.0.

**À retenir :** un excellent outil pour les équipes cloud-native ; vérifiez votre éligibilité à l'usage gratuit.

### JumpServer

JumpServer, développé par FIT2CLOUD, est l'un des bastions open source les plus utilisés au monde. Il couvre SSH, RDP, VNC et plusieurs bases de données, avec une interface web complète. Certaines fonctions avancées relèvent de l'édition entreprise.

**À retenir :** très riche fonctionnellement ; la documentation et la communauté sont d'abord en chinois, un point à peser pour un outil de cette sensibilité.

### Warpgate

Warpgate est un bastion écrit en Rust, distribué en un seul binaire, qui laisse les utilisateurs se servir de leurs clients habituels (ssh, client MySQL ou PostgreSQL, navigateur). Il propose TOTP, SSO OIDC et l'enregistrement des sessions, et son périmètre de protocoles s'est élargi au fil des versions.

**À retenir :** idéal pour un besoin ciblé et une équipe technique ; la gouvernance des accès reste légère.

### Apache Guacamole

Guacamole ouvre des sessions RDP, VNC et SSH dans le navigateur, sans client. C'est une brique solide, souvent intégrée dans d'autres produits. Mais une passerelle n'est pas un PAM : il faut lui ajouter le coffre, la gouvernance et une traçabilité exploitable.

**À retenir :** le bon choix pour « du RDP dans le navigateur », pas pour un projet PAM.

### HashiCorp Boundary

Boundary donne un accès aux cibles d'infrastructure en fonction de l'identité, et s'intègre naturellement à Vault pour les secrets. Depuis 2023, il est publié sous Business Source License : le code est lisible, mais ce n'est plus une licence open source.

**À retenir :** cohérent dans un écosystème HashiCorp déjà en place.

### Wallix

Éditeur français historique du marché, Wallix vise les grandes organisations et les opérateurs soumis à des exigences de conformité. Sa solution a obtenu une certification CSPN de l'ANSSI (version 6, en 2019), puis une certification BSZ allemande que l'ANSSI reconnaît comme équivalente. Voir notre guide [Alternative à Wallix](../guides/#/alternative-wallix) pour les cas où un autre choix se justifie, et ceux où il ne se justifie pas.

**À retenir :** la référence quand une certification est exigée.

### EndoriumFort

EndoriumFort est un bastion PAM auto-hébergé, livré en une image Docker (ou en paquet Debian, chart Helm, archive signée pour l'air-gap). Il réunit dans le même produit le bastion, le coffre-fort AES-256-GCM, la MFA TOTP et passkeys, un journal d'audit chaîné par HMAC, un navigateur isolé et une machine de rebond native. Le même bastion sert aussi le portail [Endorium Workspace](../docs/#/workspace), qui remplace le VPN pour les équipes non techniques.

Soyons précis sur ses limites :

- l'édition **Community** a un **code public**, mais sa licence est *source-available* : gratuite pour l'évaluation, les tests et l'usage hors production, **pas open source au sens de l'OSI** ; la production demande une licence Pro ou Enterprise ;
- **RDP, VNC, Kubernetes**, l'enregistrement des sessions et la gouvernance JIT sont réservés aux éditions **Pro** et **Enterprise** ;
- EndoriumFort ne détient **aucune certification** à ce jour ; la CSPN du socle bastion est la première visée.

**À retenir :** un PAM complet, souverain et hors ligne, en service en une journée, pour les PME, les ETI et les environnements sensibles qui n'ont pas besoin d'une certification immédiate. Le détail des éditions est sur [la page d'accueil](../index.html#editions).

## Quelle solution pour quel besoin ?

| Votre situation | Piste à regarder en premier |
|---|---|
| Certification CSPN ou qualification exigée | Wallix |
| Équipe cloud-native, Kubernetes partout, moins de 100 salariés | Teleport |
| Besoin ciblé, sans budget de licence, équipe à l'aise avec l'outillage | Warpgate |
| Juste du RDP/VNC dans le navigateur | Apache Guacamole |
| Écosystème HashiCorp déjà en place | Boundary |
| PME ou ETI qui veut un PAM complet, auto-hébergé, sans projet d'un an | EndoriumFort |
| Environnement déconnecté (air-gap) ou souveraineté stricte | EndoriumFort, Wallix |

## Tester avant de choisir

Un bastion se juge en conditions réelles : déclarez trois ressources de votre parc, ouvrez une session de bout en bout, puis montrez le journal à la personne qui vous auditera. Pour EndoriumFort, l'[installation Docker](../docs/#/installation) prend quelques minutes, et la [démo interactive](../demo/) montre la console Enterprise sans rien installer. Pour comprendre les bases, voir [Bastion d'administration](../guides/#/bastion-administration) et [PAM : la gestion des accès à privilèges](../guides/#/pam-gestion-acces-privilegies).
