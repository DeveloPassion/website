# Politique de confidentialité : texte français

Page : `/fr/confidentialite/`. Maquette : `documentation/design/mockups/src/privacy.html`. Mêmes libellés que `privacy.en.md`.

> Notes for the developer
> 1. Keep each `[NEED: ...]` marker until the owner gives the fact. Each marker is its own paragraph, as in the mockup. The markers stay in English.
> 2. The mockup line "Draft structure. The text waits for the review of the real data flows. Each [NEED: ...] marker is a fact to fill in before the launch." is a review note, not page copy. It stays off the live page.
> 3. The text uses plain spaces. The build applies French typography (narrow no-break space before `: ; ? !`).

## meta

- meta.title: Politique de confidentialité

## page-head

- head.eyebrow: Politique de confidentialité
- head.title: Ce que ce site collecte, et pourquoi
- head.lead: Ce site collecte très peu de données. Cette page liste chacune d'elles, où elle va et combien de temps elle est conservée.

## responsible

- responsible.title: Qui est responsable
- responsible.p1: DeveloPassion SRL, mon entreprise, à Binche (Belgique). Toutes ses données sont sur la page [Mentions légales](/fr/mentions-legales/).
- responsible.p1.link: Mentions légales
- responsible.p2: Pour toute question sur vos données, écrivez à [sebastien@developassion.be](mailto:sebastien@developassion.be).

## collected

- collected.title: Ce que ce site collecte
- collected.newsletter.title: Le formulaire de la newsletter
- collected.newsletter.p1: Quand vous vous inscrivez à ma newsletter, je reçois votre adresse e-mail. Je l'utilise pour la newsletter, et rien d'autre. Chaque numéro contient un lien de désinscription.
- collected.newsletter.need: [NEED: the service that receives the address and sends the newsletter]
- collected.analytics.title: Les statistiques de visite
- collected.analytics.p1: Je compte les pages vues et quelques clics avec Plausible, via un proxy sur mon propre domaine. Plausible ne dépose aucun cookie et ne crée aucun profil des visiteurs : ce site n'a donc pas de bandeau de cookies.
- collected.logs.title: Les journaux du serveur
- collected.logs.p1: Cloudflare héberge ce site. Comme tout hébergeur, il garde des journaux techniques des requêtes.
- collected.logs.need: [NEED: what the logs hold and how long they stay]
- collected.not.title: Ce que ce site ne fait pas
- collected.not.item-1: Pas de compte, pas de connexion
- collected.not.item-2: Pas de publicité, pas de suivi d'un site à l'autre
- collected.not.item-3: Pas de vente de vos données

## purposes

- purposes.title: Pourquoi je les collecte
- purposes.item-1: Votre adresse e-mail : vous envoyer la newsletter que vous avez demandée
- purposes.item-2: Les statistiques : savoir quelles pages et quels liens servent
- purposes.item-3: Les journaux du serveur : garder le site sûr et en marche
- purposes.need: [NEED: the legal basis of each purpose]

## processors

- processors.title: Qui les traite
- processors.need: [NEED: the list of processors (hosting, newsletter, analytics), each with its country]

## retention

- retention.title: Combien de temps je les garde
- retention.need: [NEED: the retention period of each kind of data]

## rights

- rights.title: Vos droits
- rights.p1: Vous pouvez me demander quelles données je détiens sur vous, me demander de les corriger ou de les supprimer, et vous désinscrire à tout moment. Écrivez à [sebastien@developassion.be](mailto:sebastien@developassion.be).
- rights.need: [NEED: the full list of rights and the authority for complaints, after the legal review]

## changes

- changes.title: Modifications de cette page
- changes.need: [NEED: date of the last update]
