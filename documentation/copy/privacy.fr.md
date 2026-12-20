# Politique de confidentialité : texte français

Page : `/fr/confidentialite/`. Maquette : `documentation/design/mockups/src/privacy.html`. Mêmes libellés que `privacy.en.md`.

> Notes for the developer
> 1. No `[NEED: ...]` marker is left. The new strings are paragraphs or list items in the section of the marker that they replace.
> 2. `{updated}` is the date of the last update of the policy. It comes from the data of the site and changes only when the text of the policy changes, not at a rebuild. It shows with the full month: "20 December 2026" in English, "20 décembre 2026" in French ("1er décembre 2026" on the first day of a month).
> 3. A `*.link` line holds the text of the link in the line above it.
> 4. The mockup line "Draft structure. The text waits for the review of the real data flows. Each [NEED: ...] marker is a fact to fill in before the launch." is a review note, not page copy. It stays off the live page.
> 5. The text uses plain spaces. The build applies French typography (narrow no-break space before `: ; ? !`).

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
- collected.newsletter.p2: Le formulaire transmet votre adresse à Ghost(Pro), le service qui héberge dsebastien.net. Vous recevez d'abord un e-mail pour confirmer votre inscription. Ensuite, Ghost(Pro) vous envoie chaque numéro.
- collected.analytics.title: Les statistiques de visite
- collected.analytics.p1: Je compte les pages vues et quelques clics avec Plausible, via un proxy sur mon propre domaine. Plausible ne dépose aucun cookie et ne crée aucun profil des visiteurs : ce site n'a donc pas de bandeau de cookies.
- collected.logs.title: Les journaux du serveur
- collected.logs.p1: Cloudflare héberge ce site. Comme tout hébergeur, il garde des journaux techniques des requêtes.
- collected.logs.p2: Pour chaque requête, Cloudflare traite votre adresse IP, l'heure, l'adresse de la page et le type de votre navigateur. Il en a besoin pour afficher le site et bloquer les abus. Je ne garde aucune copie de ces journaux.
- collected.not.title: Ce que ce site ne fait pas
- collected.not.item-1: Pas de compte, pas de connexion
- collected.not.item-2: Pas de publicité, pas de suivi d'un site à l'autre
- collected.not.item-3: Pas de vente de vos données

## purposes

- purposes.title: Pourquoi je les collecte
- purposes.item-1: Votre adresse e-mail : vous envoyer la newsletter que vous avez demandée
- purposes.item-2: Les statistiques : savoir quelles pages et quels liens servent
- purposes.item-3: Les journaux du serveur : garder le site sûr et en marche
- purposes.basis.p1: La base légale de la newsletter est votre consentement. Vous le donnez avec le formulaire et l'e-mail de confirmation, et vous le retirez avec le lien de désinscription.
- purposes.basis.p2: La base légale des statistiques et des journaux du serveur est mon intérêt légitime, pour les deux raisons ci-dessus. Les statistiques ne conservent aucune adresse IP.

## processors

- processors.title: Qui les traite
- processors.item-1: Cloudflare (États-Unis) : l'hébergement de ce site
- processors.item-2: Ghost Foundation (Singapour) : Ghost(Pro), pour la newsletter
- processors.item-3: Plausible Insights (Estonie) : les statistiques, avec des données conservées dans l'Union européenne
- processors.p1: Les données confiées à Cloudflare et à Ghost peuvent sortir de l'Union européenne. Ces transferts reposent sur les clauses contractuelles types (un modèle de contrat approuvé par la Commission européenne).
- processors.p2: Ce site renvoie aussi vers d'autres services, par exemple Calendly pour réserver un appel ou Gumroad pour acheter un produit. Quand vous suivez un de ces liens, c'est la politique de confidentialité de ce service qui s'applique.

## retention

- retention.title: Combien de temps je les garde
- retention.item-1: Votre adresse e-mail : tant que votre inscription est active
- retention.item-2: Les statistiques : elles restent, car ce sont des totaux sans aucune donnée personnelle
- retention.item-3: Les journaux du serveur : pendant la durée fixée par Cloudflare, dans la [politique de confidentialité de Cloudflare](https://www.cloudflare.com/privacypolicy/)
- retention.item-3.link: politique de confidentialité de Cloudflare
- retention.p1: Quand vous vous désinscrivez, les numéros s'arrêtent. Votre adresse reste sur la liste, marquée comme désinscrite, jusqu'à ce que vous me demandiez de la supprimer. Je la supprime alors.

## rights

- rights.title: Vos droits
- rights.p1: La loi européenne sur la protection des données (RGPD) vous donne ces droits sur vos données :
- rights.item-1: Voir les données que je détiens sur vous
- rights.item-2: Les corriger
- rights.item-3: Les supprimer
- rights.item-4: En limiter l'utilisation
- rights.item-5: Vous opposer à leur utilisation
- rights.item-6: Les recevoir dans un format courant
- rights.item-7: Retirer votre consentement à tout moment
- rights.p2: Pour exercer un de ces droits, écrivez à [sebastien@developassion.be](mailto:sebastien@developassion.be). Je réponds dans un délai d'un mois.
- rights.p3: Pour déposer une plainte, adressez-vous à l'[Autorité de protection des données](https://www.autoriteprotectiondonnees.be/), en Belgique. Si vous vivez dans un autre pays de l'Union européenne, vous pouvez vous adresser à l'autorité de ce pays.
- rights.p3.link: Autorité de protection des données

## changes

- changes.title: Modifications de cette page
- changes.p1: Dernière mise à jour : {updated}.
- changes.p2: Quand cette politique change, cette date change aussi.
