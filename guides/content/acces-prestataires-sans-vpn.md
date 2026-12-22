# Accès des prestataires et télémaintenance sans VPN

Infogérant, éditeur de logiciel métier, mainteneur d'automates, intégrateur : presque toutes les organisations ouvrent leur système d'information à des intervenants extérieurs. Le plus souvent par un **VPN**, avec un compte partagé et un mot de passe envoyé par e-mail. C'est l'un des chemins d'intrusion les plus courants, et l'un des plus simples à fermer.

## Pourquoi le VPN est un mauvais outil pour les prestataires

Un VPN fait une chose : il place le poste distant **dans** votre réseau. Pour un prestataire, cela signifie :

- **un accès réseau, pas un accès à une ressource** : une fois connecté, le poste voit bien plus que le serveur dont il a besoin ;
- **un poste que vous ne maîtrisez pas** branché sur votre réseau, avec ses propres vulnérabilités et ses propres logiciels ;
- **des comptes souvent partagés** au sein de l'équipe du prestataire, donc aucune imputabilité ;
- **des accès permanents** : le VPN reste ouvert entre deux interventions, parfois des années après la fin du contrat ;
- **aucune trace** de ce qui a été fait sur les serveurs.

## Le modèle bastion : un accès par ressource, borné et tracé

Avec un bastion d'administration, le prestataire n'entre plus dans le réseau. Il se connecte au bastion avec **son propre compte** et un second facteur, et n'y voit que les ressources de sa mission.

| | VPN partagé | Bastion |
|---|---|---|
| Ce qui est accessible | Le réseau | Les ressources affectées, une par une |
| Identité | Compte partagé | Compte nominatif + MFA |
| Secret de la cible | Communiqué au prestataire | Injecté par le bastion, jamais montré |
| Durée | Permanente | Bornée, ou juste-à-temps après approbation (Pro/Enterprise) |
| Poste du prestataire | Dans votre réseau | Ne reçoit que des pixels ou un flux de session |
| Trace | Connexion au VPN, au mieux | Session, motif, ticket, commandes, enregistrement (Pro/Enterprise) |
| Fin du contrat | Penser à tout révoquer | Désactiver un compte |

Voir [Bastion d'administration](../guides/#/bastion-administration) pour le fonctionnement détaillé.

## Rien à installer chez le prestataire

Un prestataire n'accepte pas toujours d'installer un client sur son poste, et vous n'avez pas à le lui imposer. Avec EndoriumFort, tout passe par le navigateur :

- **terminal SSH web** pour les serveurs Linux et les équipements réseau ([Session SSH](../docs/#/session-ssh)) ;
- **RDP et VNC dans le navigateur** pour les postes et serveurs Windows, en Pro et Enterprise ([RDP navigateur](../docs/#/rdp-navigateur)) ;
- **navigateur isolé** pour les interfaces web d'administration : la page s'exécute côté serveur, le poste ne reçoit que l'image ([Navigateur isolé](../docs/#/proxy-rbi)) ;
- **machine de rebond** jetable, avec navigateur confiné à une liste blanche et terminaux, quand il faut un bureau complet ([Machine de rebond](../docs/#/machine-de-rebond)).

## Les garde-fous à poser

- **Motif et numéro de ticket** exigés à l'ouverture de chaque session sur les ressources critiques ([Règles d'accès](../docs/#/regles-acces)).
- **Garde-fou de commandes SSH** : les commandes dangereuses sont refusées côté serveur ([Garde-fou SSH](../docs/#/garde-fou-ssh)).
- **Transferts de fichiers** désactivés par défaut, autorisés ressource par ressource.
- **Observation en direct** : un administrateur interne peut suivre une intervention et la couper.
- **Appareils connus** : un nouveau navigateur doit passer une vérification MFA avant d'ouvrir une ressource « bureau ».

## Les sites distants, sans port à ouvrir

Pour la télémaintenance d'un site industriel, d'une agence ou d'un laboratoire, le bastion n'a pas besoin d'être sur place. En Pro et Enterprise, un **relais de site**, un mini PC, un NAS Synology ou un conteneur Docker, appelle le bastion par une liaison sortante chiffrée. Aucun port n'est ouvert sur le site, même derrière un NAT, et le relais ne joint que les cibles autorisées. Voir [Relais de site](../docs/#/relais).

## Et pour les collaborateurs ?

Le même raisonnement s'applique aux équipes internes qui travaillent à distance. Le portail [Endorium Workspace](../docs/#/workspace) donne aux collaborateurs non techniques leurs dossiers, leur logiciel métier et leur poste depuis un navigateur, sans VPN, avec la même authentification et le même journal.

## Mettre en place en une journée

1. [Installer le bastion](../docs/#/installation) et imposer la MFA.
2. [Déclarer les ressources](../docs/#/ressources) du premier prestataire et ranger leurs identifiants au coffre.
3. Créer un compte par intervenant et lui affecter ces ressources.
4. Exiger motif et ticket, activer le garde-fou SSH.
5. Couper l'accès VPN du prestataire.

Ce chantier répond aussi aux exigences de sécurité de la chaîne d'approvisionnement de NIS 2 : voir [NIS 2 et accès à privilèges](../guides/#/bastion-nis2). Pour voir l'expérience côté utilisateur, ouvrez la [démo interactive](../demo/).
