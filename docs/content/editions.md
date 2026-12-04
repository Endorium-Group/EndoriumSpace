# Éditions (CE / EE)

EndoriumFort suit un modèle **open-core** : un socle au code public et auditable, l'édition Community, et une édition Enterprise sous licence commerciale.

## Community Edition (CE)

- **Code public**, lisible et auditable : [Endorium-Group/EndoriumFort-CE](https://github.com/Endorium-Group/EndoriumFort-CE).
- Se construit et fonctionne **seule**, sans licence ni connexion à un service tiers.
- Couvre tout ce que décrit cette documentation, hors pages et sections marquées *Enterprise* : terminal SSH et transfert de fichiers, navigateur isolé, machine de rebond, accès direct aux applications, partage de fichiers, Workspace et appareils connus, coffre-fort, MFA, rôles et périmètre, règles d'accès, garde-fou de commandes, sessions en direct et observation, journal d'audit chaîné, rapports, API.
- Un nœud, en Docker, en paquet Debian ou sur Kubernetes.

### Ce que la licence CE autorise

La CE est publiée sous la **licence source-available EndoriumFort Community Edition**. Ce n'est **pas** une licence open source au sens de l'OSI.

| | |
|---|---|
| **Gratuit** | usage personnel, pédagogique, recherche, évaluation, test, et usage interne **hors production** |
| **Licence Enterprise requise** | tout **usage commercial ou en production**, y compris la revente en service hébergé ou managé |
| **Redistribution** | copies conformes autorisées, avec attribution |
| **Modifications** | permises pour votre usage autorisé ; leur redistribution passe par une contribution au dépôt d'origine |

Le texte qui fait foi est le fichier `LICENSE` du dépôt. Faites-le relire avant de fonder un usage commercial dessus.

## Enterprise Edition (EE)

L'édition Enterprise s'adresse aux organisations qui exploitent un bastion en production. Elle ajoute notamment :

- des **protocoles** supplémentaires, dont les accès graphiques : RDP dans le navigateur, applications publiées (RemoteApp), VNC ;
- la **connexion automatique** aux applications web, leurs **règles de transfert** et les certificats automatiques ;
- l'**intégration à l'annuaire** et l'authentification unique de l'organisation ;
- la **gouvernance des accès** : validations, accès temporaires, politiques centralisées ;
- l'**enregistrement des sessions** et la production de preuves ;
- l'**exploitation à grande échelle** : sites distants reliés par des [relais](#/relais), haute disponibilité, intégration au SOC ;
- le **support** de l'éditeur.

La licence se décline en plusieurs offres, toutes sur devis, sans coût par serveur et avec des relais illimités :

| Offre | Pour qui | En plus de la Community |
|---|---|---|
| **Pro** | PME | RDP et VNC, Kubernetes, agent, enregistrement des sessions, gouvernance juste-à-temps, relais, SIEM et ITSM |
| **Enterprise** | ETI | tout Pro, plus SSO et annuaire, haute disponibilité, détection ITDR, preuves signées, proxy PostgreSQL, secrets dynamiques, fonctions avancées des lecteurs et des applications web, version à support long |
| **Enterprise Illimité** | industrie, télémaintenance | tout Enterprise, sans limite d'utilisateurs |
| **Workspace Cabinet** | cabinets de 5 à 50 personnes | le portail Workspace avec postes et applications Windows, lecteur sur le poste, versions et bouclier anti-rançongiciel, connexion automatique, relais et SSO ; aussi en option sur Pro et Enterprise |

Le détail capacité par capacité est sur la [page d'accueil](../#editions).

**Versions maintenues** : toutes les offres reçoivent la dernière version et ses correctifs de sécurité ; en Enterprise, une version à support long est désignée chaque année et reçoit des correctifs de sécurité pendant 5 ans. État des services : [status.endorium.space](https://status.endorium.space).

Elle se déploie hors-ligne, sans serveur de licence ni appel extérieur : elle convient aux environnements isolés. Arrivée à expiration, sa licence désactive les fonctions Enterprise sans toucher au socle.

Dans la console CE, les sections Enterprise apparaissent avec un cadenas : elles indiquent ce qu'elles apportent, sans rien débloquer.

> Besoin de l'EE, d'une évaluation ou d'un devis ? Écrivez à **contact@endorium.space**, ou passez par le [site](../index.html#contact).
