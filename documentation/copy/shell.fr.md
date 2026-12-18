# Shell (French)

Shared parts of every French page: header, phone menu, footer, command palette. Source: `documentation/design/mockups/build.mjs` (object `L.fr`) and the hard-coded strings of its `shell()` function. The labels are the same in `shell.en.md`.

Conventions: a line marked "(not in the mockup)" is a string that the build needs but the mockup does not show. A line marked "(data)" comes from a data file at build time; the value here is the one of the mockup. The French values use a non-breaking space before : ; ? ! and inside numbers.

## Document

- page.title-suffix: | DeveloPassion
- skip-link: Aller au contenu

## Header

- header.brand.name: DeveloPassion
- header.nav.aria-label: Navigation principale
- header.nav.work: Travailler avec moi
- header.nav.services: Services
- header.nav.make: Ce que je crée
- header.nav.about: À propos
- header.nav.contact: Contact
- header.support-link: Assistance
- header.lang.aria-label: Langue
- header.lang.en: EN
- header.lang.fr: FR
- header.theme.label: Thème
- header.theme.option-aurora: Aurora
- header.theme.option-signal: Signal
- header.mode.to-light: Passer en mode clair
- header.mode.to-dark: Passer en mode sombre
- header.search.label: Rechercher
- header.search.kbd: Ctrl K
- header.search.kbd-apple: ⌘ K (not in the mockup: shown on Apple devices)
- header.menu.aria-label: Menu

## Phone menu

- menu.aria-label: Menu
- menu.items: same strings as `header.nav.*`, then `header.support-link`

## Footer

- footer.logo.alt: DeveloPassion. Passion makes all the difference. (stays in English, with `lang="en"`)
- footer.line: DeveloPassion est mon entreprise : adoption de l'IA, gestion des connaissances, et Knowii, ma famille de produits.
- footer.newsletter.label: Recevoir ma newsletter (en anglais)
- footer.newsletter.placeholder: vous@exemple.com
- footer.newsletter.button: S'abonner
- footer.newsletter.hint: Plus de 2 000 personnes la reçoivent par e-mail. Pas de spam.
- footer.newsletter.sending: Envoi en cours… (not in the mockup)
- footer.newsletter.sent: Presque fini : confirmez dans votre boîte mail. (not in the mockup)
- footer.newsletter.already: Vous la recevez déjà. Merci ! (not in the mockup)
- footer.newsletter.invalid: Saisissez une adresse e-mail valide. (not in the mockup)
- footer.newsletter.error: L'envoi n'a pas abouti. Réessayez dans un instant. (not in the mockup)
- footer.profiles.github.aria-label: GitHub
- footer.profiles.linkedin.aria-label: LinkedIn
- footer.profiles.youtube.aria-label: YouTube
- footer.profiles.x.aria-label: X
- footer.profiles.bluesky.aria-label: Bluesky
- footer.profiles.mastodon.aria-label: Mastodon
- footer.profiles.threads.aria-label: Threads
- footer.profiles.obsidian.aria-label: Obsidian
- footer.nav.aria-label: Pied de page
- footer.group-1.title: Ce site
- footer.group-1.work: Travailler avec moi
- footer.group-1.services: Services
- footer.group-1.make: Ce que je crée
- footer.group-1.about: À propos
- footer.group-1.media-kit: Kit presse
- footer.group-1.contact: Contact
- footer.group-2.title: Clients
- footer.group-2.support: Assistance
- footer.group-2.terms: Conditions générales
- footer.group-2.learn: Parcours d'apprentissage
- footer.group-2.store: Boutique
- footer.group-3.title: Entreprise
- footer.group-3.legal: Mentions légales
- footer.group-3.privacy: Politique de confidentialité
- footer.group-3.accessibility: Accessibilité
- footer.group-3.agents: Pour les agents IA
- footer.group-4.title: Ailleurs
- footer.group-4.main-site: dsebastien.net
- footer.group-4.now: Ce que je fais en ce moment
- footer.group-4.sponsors: Soutenir mon travail open source
- footer.bottom.company: © 2026 DeveloPassion SRL · BE 0717 561 755 · Binche, Belgique
- footer.bottom.email: sebastien@developassion.be

## Command palette

- palette.aria-label: Rechercher
- palette.input.placeholder: Rechercher des pages, des produits et des liens
- palette.input.aria-label: Rechercher des pages, des produits et des liens
- palette.list.aria-label: Rechercher
- palette.status.result: résultat (not in the mockup: one result)
- palette.status.results: résultats
- palette.empty: Aucun résultat. Essayez un autre mot. (not in the mockup)
- palette.keys.move-key: ↑↓
- palette.keys.move: pour se déplacer
- palette.keys.open-key: Entrée
- palette.keys.open: pour ouvrir
- palette.keys.close-key: Échap
- palette.keys.close: pour fermer
- palette.group.pages: Pages
- palette.group.work: Travailler avec moi
- palette.group.services: Services (not in the mockup: the services that are switched on)
- palette.group.make: Ce que je crée
- palette.group.profiles: Profils (not in the mockup: the official profiles)
- palette.group.actions: Actions
- palette.pages: the strings of `header.nav.*`, then `footer.group-1.media-kit`, `header.support-link`, `footer.group-3.legal`, `footer.group-3.privacy`, `footer.group-3.accessibility`, `footer.group-2.terms`, and the name of the home page
- palette.door-1: M'inviter
- palette.door-2: Me sponsoriser ou proposer un partenariat
- palette.door-3: Collaborer avec moi
- palette.family-1: Produits
- palette.family-2: Ressources gratuites
- palette.family-3: Cours
- palette.family-4: Livres
- palette.family-5: Sites
- palette.family-6: Newsletter
- palette.family-7: Communauté
- palette.family-8: Plugins
- palette.family-9: Open source
- palette.action-write: M'écrire
- palette.action-write.hint: sebastien@developassion.be
- palette.action-book: Réserver un appel
- palette.action-book.hint: 60 minutes
- palette.action-language: Read this site in English
- palette.action-language.hint: EN
- palette.action-theme: Changer de thème (not in the mockup)
- palette.action-theme.hint: Aurora ou Signal (not in the mockup)
- palette.action-mode: `header.mode.to-light` or `header.mode.to-dark`, the one that applies (not in the mockup)
