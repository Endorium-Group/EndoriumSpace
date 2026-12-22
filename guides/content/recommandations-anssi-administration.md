# Administration sécurisée : ce que l'ANSSI attend d'un bastion

L'ANSSI publie un guide de référence sur le sujet : les **Recommandations relatives à l'administration sécurisée des systèmes d'information** (référence ANSSI-PA-022). C'est le texte que citent les auditeurs, les RSSI et les appels d'offres publics quand il est question de bastion. Ce guide en résume les grands principes, montre où un bastion d'administration intervient, et surtout ce qu'il **ne** couvre **pas**.

> Ce résumé ne remplace pas le guide de l'ANSSI, disponible gratuitement sur [cyber.gouv.fr](https://cyber.gouv.fr/). Reportez-vous à sa dernière version pour le détail des recommandations et de leurs niveaux.

## Pourquoi l'administration est une cible

L'administration d'un système d'information concentre les droits les plus élevés : créer des comptes, modifier des configurations, lire toutes les données. Un attaquant qui prend la main sur un poste ou un compte d'administrateur obtient d'un coup ce qu'il aurait mis des semaines à conquérir. Le guide de l'ANSSI part de ce constat : **l'administration doit être isolée, maîtrisée et tracée**.

## Les grands principes

### 1. Un système d'information d'administration distinct

L'administration ne doit pas transiter par le même environnement que la bureautique et internet. L'ANSSI recommande de dédier des moyens à l'administration : réseau, ressources et outils réservés à cet usage, séparés du reste du SI.

**Rôle du bastion :** il devient le point d'entrée unique de cette zone d'administration. Les cibles ne sont joignables que depuis lui ; les règles de pare-feu interdisent les chemins directs.

### 2. Un poste d'administration dédié

Le guide insiste sur le **poste** depuis lequel on administre : il ne doit pas servir à la messagerie ni à la navigation sur internet, et doit être maîtrisé par l'organisation.

**Ce que le bastion ne fait pas :** il ne remplace pas un poste d'administration sain. Un poste compromis peut voler une session ouverte, même derrière un bastion. Un **navigateur isolé** côté serveur, une **machine de rebond** jetable ou un rendu « en pixels » des sessions réduisent l'exposition, sans dispenser du durcissement du poste. Voir [Navigateur isolé](../docs/#/proxy-rbi) et [Machine de rebond](../docs/#/machine-de-rebond).

### 3. Des comptes d'administration dédiés et nominatifs

Un administrateur utilise un compte **distinct** de son compte bureautique, et chaque action doit pouvoir être **imputée** à une personne. Les comptes génériques (`root`, `Administrateur`) ne doivent plus être utilisés directement par des humains.

**Rôle du bastion :** l'utilisateur s'authentifie sur le bastion avec son compte nominatif ; le bastion se connecte à la cible avec le compte technique gardé au coffre. Le journal relie chaque session à une personne. Voir [Utilisateurs et rôles](../docs/#/utilisateurs) et [Coffre-fort](../docs/#/coffre).

### 4. Une authentification forte

L'accès aux ressources d'administration doit reposer sur une authentification multifacteur, et les secrets d'authentification doivent être protégés.

**Rôle du bastion :** la MFA s'applique au point d'entrée, quelle que soit la cible, y compris des équipements qui ne savent pas la gérer eux-mêmes. Dans EndoriumFort, TOTP et passkeys sont imposables à toute l'organisation. Voir [MFA](../docs/#/mfa).

### 5. Le moindre privilège

Chaque administrateur ne doit disposer que des droits nécessaires à sa mission, pour la durée nécessaire.

**Rôle du bastion :** périmètre par ressource, règles d'accès (motif, ticket, niveau de risque), et en Pro/Enterprise accès juste-à-temps avec double approbation. Voir [Règles d'accès](../docs/#/regles-acces).

### 6. La traçabilité

Les actions d'administration doivent être journalisées, les journaux protégés et conservés, et exploitables en cas d'incident.

**Rôle du bastion :** journal de chaque session, observation en direct, enregistrement et rejeu. EndoriumFort chaîne son journal par HMAC : modifier ou supprimer une ligne casse la chaîne, ce que la console détecte. Voir [Journal d'audit](../docs/#/audit). Pensez aussi à exporter les événements vers votre SIEM.

### 7. La protection du bastion lui-même

Le bastion devient l'équipement le plus sensible du SI. Il doit être durci, mis à jour, sauvegardé, et son administration elle-même tracée.

**À faire :** TLS, MFA obligatoire pour les administrateurs du bastion, sauvegarde séparée de la clé du coffre, mises à jour régulières. Voir [Durcissement](../docs/#/durcissement), [Sauvegarde](../docs/#/sauvegarde) et [Mise à jour](../docs/#/mise-a-jour).

## Tableau de correspondance

| Principe | Couvert par le bastion | Reste à votre charge |
|---|---|---|
| SI d'administration distinct | Point d'entrée unique | Cloisonnement réseau, règles de pare-feu |
| Poste d'administration dédié | En partie (navigateur isolé, rendu en pixels) | Poste maîtrisé et durci |
| Comptes dédiés et nominatifs | Oui | Retrait des usages directs des comptes génériques |
| Authentification forte | Oui, au point d'entrée | Protection des facteurs |
| Moindre privilège | Oui (périmètre, règles, JIT) | Revue périodique des droits |
| Traçabilité | Oui (journal, enregistrements) | Conservation, export SIEM, exploitation |
| Protection du bastion | Fonctions de durcissement | Exploitation, mises à jour, sauvegardes |

## Et la certification ?

Pour un produit de sécurité, l'ANSSI délivre la **certification de sécurité de premier niveau (CSPN)** et des **qualifications**. Certains contextes l'exigent (opérateurs d'importance vitale, secteur public, défense). EndoriumFort ne détient **aucune certification** à ce jour ; la CSPN du socle bastion est la première visée. Si votre contexte l'exige dès maintenant, voir [Alternative à Wallix](../guides/#/alternative-wallix) pour une solution certifiée.

Pour les autres, ces recommandations décrivent une architecture qu'un bastion comme EndoriumFort permet de mettre en place rapidement. Commencez par l'[installation](../docs/#/installation), ou parcourez la [démo](../demo/).
