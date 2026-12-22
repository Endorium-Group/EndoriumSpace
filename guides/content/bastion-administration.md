# Bastion d'administration : définition, rôle et fonctionnement

Un **bastion d'administration** est le point de passage obligé de tous les accès à privilèges d'un système d'information. Administrateurs, développeurs, prestataires : personne ne se connecte plus directement à un serveur, un poste ou une interface d'administration. Tout le monde passe par le bastion, qui authentifie la personne, vérifie qu'elle a le droit d'ouvrir cette cible à ce moment-là, se connecte à sa place et enregistre ce qui se passe.

On parle aussi de **bastion informatique**, de **bastion de sécurité**, de **jump server** ou, quand il ne sert qu'à SSH, de **bastion SSH**. C'est la brique centrale d'une démarche **PAM** (*Privileged Access Management*, voir [le guide PAM](../guides/#/pam-gestion-acces-privilegies)).

## À quoi sert un bastion ?

Sans bastion, chaque administrateur a un chemin direct vers chaque serveur : un VPN, une clé SSH copiée sur son poste, un mot de passe partagé dans un tableur. Ce modèle pose trois problèmes.

1. **On ne sait pas qui a fait quoi.** Un compte `root` ou `Administrateur` partagé ne dit rien de la personne derrière le clavier.
2. **On ne maîtrise pas les secrets.** Un mot de passe vu une fois peut resservir hors de tout contrôle, y compris après le départ de la personne.
3. **La surface d'attaque est immense.** Chaque poste d'administrateur et chaque accès VPN devient une porte vers les systèmes les plus sensibles.

Le bastion inverse la logique : un seul point d'entrée, durci et surveillé, derrière lequel les cibles ne sont plus joignables directement.

## Comment fonctionne un bastion ?

Le parcours d'une connexion suit toujours les mêmes étapes.

```
Utilisateur ──► authentification forte (MFA)
            ──► contrôle des droits : périmètre, horaires, motif, ticket
            ──► le bastion récupère le secret dans son coffre
            ──► il ouvre la session vers la cible (SSH, RDP, VNC, web…)
            ──► la session est journalisée, enregistrée, observable
```

### 1. Authentification

L'utilisateur s'authentifie **sur le bastion**, pas sur la cible. C'est là que s'applique l'authentification multifacteur : code TOTP, passkey ou clé de sécurité FIDO2/WebAuthn. Les comptes peuvent venir d'un annuaire (LDAP, Active Directory) ou d'un fournisseur d'identité (SSO OIDC ou SAML).

### 2. Autorisation

Le bastion décide si cette personne peut ouvrir **cette** ressource. Un bon bastion raisonne en trois couches : le **rôle** (ce que le compte peut faire), le **périmètre** (les ressources qui lui sont affectées) et les **règles d'accès** (à quelles conditions : motif obligatoire, numéro de ticket, approbation par un pair, plage horaire). Voir [Concepts](../docs/#/concepts) et [Règles d'accès](../docs/#/regles-acces).

### 3. Injection du secret

L'utilisateur ne connaît pas le mot de passe ni la clé de la cible : le bastion les garde dans un **coffre-fort chiffré** et les injecte au moment de la connexion. Le secret ne peut donc pas être réutilisé hors du bastion, et le départ d'un collaborateur n'oblige plus à changer tous les mots de passe. Voir [Coffre-fort de secrets](../docs/#/coffre).

### 4. Session tracée

Chaque session a un propriétaire, un début, une fin et une justification. Selon les produits, elle peut être **observée en direct**, **terminée** par un administrateur, **enregistrée** pour être rejouée, et filtrée : commandes SSH dangereuses refusées, transferts de fichiers bornés. Le tout alimente un **journal d'audit** dont l'intégrité doit pouvoir être prouvée. Voir [Journal d'audit](../docs/#/audit).

## Bastion, serveur de rebond, VPN : quelles différences ?

| | Rôle | Ce qui manque |
|---|---|---|
| **VPN** | Met le poste distant *dans* le réseau. | Aucune granularité par cible, aucune trace de ce qui est fait, le poste devient une extension du réseau. |
| **Serveur de rebond** (*jump host*) | Une machine intermédiaire sur laquelle on se connecte avant de rebondir. | Souvent un compte partagé, des secrets copiés sur la machine, peu ou pas d'enregistrement, une machine de plus à maintenir. |
| **Bastion d'administration** | Authentifie, autorise, injecte le secret, trace. | Rien de tout cela, à condition d'en faire le passage **obligé** (les cibles ne doivent plus être joignables autrement). |

Un serveur de rebond n'est pas un bastion : il déplace le problème sans le résoudre. Certains bastions intègrent d'ailleurs une [machine de rebond](../docs/#/machine-de-rebond) jetable, ouverte dans le navigateur et confinée à une liste blanche, pour les cas où il faut un bureau complet.

## Les protocoles qu'un bastion doit couvrir

Le parc réel d'une organisation dépasse largement SSH :

- **SSH** pour les serveurs Linux et les équipements réseau ([Session SSH](../docs/#/session-ssh)) ;
- **RDP** pour les serveurs et postes Windows ([RDP navigateur](../docs/#/rdp-navigateur)) ;
- **VNC** pour certains postes et équipements industriels ;
- **les interfaces web d'administration** : hyperviseurs, pare-feu, consoles de sauvegarde, souvent mieux protégées par un **navigateur isolé** côté serveur ([Navigateur isolé](../docs/#/proxy-rbi)) ;
- **Kubernetes** et **bases de données**, de plus en plus.

Un bastion qui ne couvre qu'une partie du parc laisse des chemins directs ouverts. C'est la première question à poser lors d'un choix.

## Bien choisir son bastion

Les critères qui comptent vraiment, dans l'ordre où ils éliminent des candidats :

1. **Où tourne-t-il ?** SaaS chez l'éditeur, ou **auto-hébergé** sur votre infrastructure. Pour un point de passage qui voit tous vos secrets, l'auto-hébergement et la capacité à fonctionner **hors ligne (air-gap)** sont souvent décisifs.
2. **Couvre-t-il vos protocoles ?** SSH, RDP, web, Kubernetes, bases de données.
3. **Les preuves tiennent-elles ?** Journal infalsifiable ou au moins vérifiable, enregistrements rejouables, export pour un auditeur.
4. **Combien de temps pour le mettre en service ?** Certaines solutions demandent un projet de plusieurs mois et un intégrateur ; d'autres se déploient en une image Docker.
5. **Quel modèle de licence ?** Par serveur, par utilisateur, par session ; code public ou non ; licence vérifiée en ligne ou hors ligne.
6. **Certifications.** Certains contextes (OIV, secteur public, défense) exigent une certification ANSSI (CSPN) ou une qualification. Vérifiez-le avant toute autre chose.

Le [comparatif des bastions](../guides/#/comparatif-bastions) passe ces critères en revue pour les principales solutions du marché.

## EndoriumFort, un bastion souverain et auto-hébergé

EndoriumFort est un bastion PAM conçu pour les organisations qui veulent ces garanties sans le projet d'un an :

- **une image Docker** (ou un paquet Debian, un chart Helm, une archive signée pour l'air-gap), en service en une journée ([Installation](../docs/#/installation)) ;
- SSH, interfaces web, navigateur isolé et machine de rebond dès la Community ; RDP, VNC, Kubernetes et PostgreSQL dans les éditions Pro et Enterprise ([Éditions](../index.html#editions)) ;
- **MFA** TOTP et passkeys imposable, **coffre** AES-256-GCM, **journal d'audit chaîné par HMAC** dont toute altération est détectable ;
- aucune télémétrie imposée, licence vérifiée **100 % hors ligne**.

L'édition Community a un code public et se teste gratuitement ; la [démo interactive](../demo/) montre la console Enterprise sans rien installer.
