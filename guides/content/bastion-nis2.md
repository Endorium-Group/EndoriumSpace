# NIS 2 et accès à privilèges : le rôle du bastion

La directive européenne **NIS 2** (directive (UE) 2022/2555) étend les obligations de cybersécurité à des milliers d'organisations, entités « essentielles » et « importantes », dans de nombreux secteurs. Parmi les mesures qu'elle impose, plusieurs touchent directement les **accès à privilèges** : contrôle des accès, authentification multifacteur, traçabilité. C'est le terrain d'un bastion PAM.

> Ce guide n'est pas un avis juridique. En France, la transposition de NIS 2 (loi Résilience) a été adoptée par l'Assemblée nationale le 17 novembre 2026 et n'est pas encore promulguée : vérifiez le texte en vigueur et les précisions de l'ANSSI sur [monespacenis2.cyber.gouv.fr](https://monespacenis2.cyber.gouv.fr/).

## Ce que NIS 2 demande

L'**article 21** de la directive impose aux entités concernées des « mesures techniques, opérationnelles et organisationnelles appropriées et proportionnées » pour gérer les risques. La liste comprend notamment :

- des **politiques de contrôle d'accès** et de gestion des actifs ;
- l'utilisation de **solutions d'authentification multifacteur** ou d'authentification continue ;
- la **sécurité de la chaîne d'approvisionnement**, y compris les relations avec les fournisseurs et prestataires ;
- la **gestion des incidents** et la capacité à les analyser ;
- des politiques relatives à la **cryptographie** et au chiffrement ;
- l'**évaluation de l'efficacité** des mesures prises.

L'article 20 rend en outre les **organes de direction** responsables de l'approbation et du suivi de ces mesures.

## Aucun produit ne « rend conforme »

NIS 2 s'impose à des organisations, pas à des logiciels. Un bastion ne rend pas une entité conforme : il apporte des mesures techniques, et surtout **des preuves** que ces mesures fonctionnent. Méfiez-vous des solutions vendues comme « conformes NIS 2 ».

## Ce qu'un bastion PAM couvre

| Exigence de l'article 21 | Mesure apportée par le bastion | Preuve à présenter |
|---|---|---|
| Contrôle des accès | Point de passage unique, périmètre par ressource, règles d'accès, accès juste-à-temps (Pro/Enterprise) | Liste des affectations, règles par ressource, demandes approuvées |
| Authentification multifacteur | MFA TOTP ou passkeys imposée au point d'entrée, pour toutes les cibles | Politique MFA de l'organisation, taux d'enrôlement |
| Chaîne d'approvisionnement | Accès des prestataires bornés, tracés, sans VPN ni mot de passe communiqué | Sessions des prestataires, motifs et tickets associés |
| Gestion des incidents | Journal d'audit, enregistrements rejouables, observation et coupure de session en direct | Extrait du journal, intégrité vérifiée, rejeu d'une session |
| Cryptographie | Secrets chiffrés AES-256-GCM, TLS 1.2/1.3, journal chaîné par HMAC | Configuration du coffre et du TLS |
| Évaluation de l'efficacité | Rapports d'activité sur la période, comparés à la précédente | Rapport trimestriel exporté |

Les liens vers la documentation : [Règles d'accès](../docs/#/regles-acces), [MFA](../docs/#/mfa), [Coffre-fort](../docs/#/coffre), [Journal d'audit](../docs/#/audit), [Rapports](../docs/#/rapports).

## Les prestataires, angle mort fréquent

NIS 2 met l'accent sur la **sécurité de la chaîne d'approvisionnement**. Or les prestataires sont souvent connectés par un VPN partagé, avec des droits larges et sans trace de ce qu'ils font. C'est un des chantiers les plus rapides à traiter avec un bastion : un accès par ressource, borné dans le temps, avec motif et ticket, et le poste du prestataire qui n'entre jamais dans le réseau. Voir [Accès des prestataires sans VPN](../guides/#/acces-prestataires-sans-vpn).

## Préparer l'audit : une liste de contrôle

- [ ] Tous les accès d'administration passent par le bastion ; les chemins directs sont fermés au pare-feu.
- [ ] La MFA est obligatoire pour tous les comptes du bastion.
- [ ] Les comptes génériques ne sont plus utilisés directement ; leurs secrets sont au coffre.
- [ ] Chaque prestataire a un compte nominatif et un périmètre limité.
- [ ] Les ressources critiques exigent un motif et un numéro de ticket.
- [ ] L'intégrité du journal d'audit est vérifiée et le journal est exporté vers le SIEM.
- [ ] Un rapport d'activité est produit chaque trimestre et présenté à la direction.
- [ ] La sauvegarde du bastion et de la clé du coffre est testée.

## Avec EndoriumFort

EndoriumFort apporte ces mesures dans un bastion auto-hébergé, déployable en une journée, sans que vos données d'accès quittent votre infrastructure. Il ne détient pas de certification à ce jour, et ne remplace ni votre analyse de risques ni votre politique de sécurité. Pour aller plus loin : [PAM, la gestion des accès à privilèges](../guides/#/pam-gestion-acces-privilegies), [Recommandations de l'ANSSI](../guides/#/recommandations-anssi-administration), ou la [démo interactive](../demo/).
