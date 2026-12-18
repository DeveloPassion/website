# What I make (French)

Copy for `/fr/ce-que-je-cree/`. Source: `documentation/design/mockups/src/what-i-make.html`. The labels and the item ids are the same in `what-i-make.en.md`.

Conventions: a line marked "(data)" comes from a data file or a source at build time; the value here is the one of the mockup. A line marked "(not in the mockup)" is a string that the build needs but the mockup does not show. `{n}` is a number and `{date}` is the date of its last check, both from data. Item names and URLs come from the catalog data and the store feed: they are not repeated here, and product names stay in English. An item id is its store id when it has one, otherwise a short id. Items on hold (the podcast, Substack, the subreddit, PKM Journal, PKM Daily, the YouTube channel, Dev Concepts) have no number and no word about rhythm. The French values use a non-breaking space before : ; ? ! and inside numbers.

## Page

- meta.title: Ce que je crée
- meta.description: Tout ce que je crée, sur une seule page : produits, ressources gratuites, cours, livres, sites, newsletter, la Knowii Community, plugins Obsidian et open source. (not in the mockup)

## Page head

- head.eyebrow: Ce que je crée
- head.title: Tout ce que je crée, sur une seule page
- head.lead: Neuf familles. Chaque élément a une ligne qui dit ce qu'il est, et un lien vers l'endroit où il se trouve. La plupart sont en anglais.

## Family navigation

- nav.aria-label: Familles
- nav.family-1: Produits
- nav.family-2: Ressources gratuites
- nav.family-3: Cours
- nav.family-4: Livres
- nav.family-5: Sites
- nav.family-6: Newsletter
- nav.family-7: Communauté
- nav.family-8: Plugins
- nav.family-9: Open source
- nav.count: {n} (data: the same number as the count of each family)

## Family 1: Products

- family-1.title: Produits
- family-1.count.value: 7 (data)
- family-1.count.label: produits dans ma boutique
- family-1.intro: Ce que je vends, pour ceux qui veulent un système de connaissances qui fonctionne, avec l'IA intégrée. Knowii est ma famille de produits, et la Knowii Community est au centre.
- item.knowii-community: La Knowii Community, avec des formations et des outils pour maîtriser l'information et l'IA.
- item.obsidian-starter-kit: Un coffre Obsidian prêt à l'emploi, avec des modèles, des automatisations et un assistant IA.
- item.knowii-voice-ai: Une application de bureau qui transforme la voix en texte. L'IA tourne sur votre propre machine.
- item.knowledge-worker-kit: Tout ce que je sais du travail intellectuel, sous forme de guide, avec une communauté privée.
- item.ai-ghostwriter-guide: Un guide pour apprendre à une IA à écrire avec votre voix.
- item.it-concepts-wall: Ma collection personnelle de recherches en informatique, pour les informaticiens.
- item.everything-knowledge-bundle: La plupart de mes produits de gestion des connaissances, dans un seul pack.
- family-1.link: Ouvrir la boutique

## Family 2: Free resources

- family-2.title: Ressources gratuites
- family-2.count.value: 10 (data)
- family-2.count.label: ressources gratuites
- family-2.intro: Des guides, des checklists et des outils que je donne, pour tous ceux qui débutent avec Obsidian, la gestion des connaissances ou l'IA.
- item.pkm-library: Près de 2 000 ressources sur la gestion des connaissances personnelles, dans mes notes publiques.
- item.pkm-library-vault: La même bibliothèque, sous forme d'un petit coffre Obsidian.
- item.ai-ready-starter: Un guide d'installation et quatre skills, pour que votre IA suive les règles de votre coffre.
- item.beginners-guide-obsidian: Un guide PDF pour bien démarrer avec Obsidian.
- item.obsidian-automation-guide: Un guide PDF pour automatiser Obsidian, des modèles aux agents d'IA.
- item.obsidian-search-cheat-sheet: Quel outil de recherche d'Obsidian utiliser, et dans quel ordre. Le compagnon gratuit de The Obsidian Search Handbook.
- item.knowledge-system-checklist: Une checklist pour construire votre propre système de connaissances.
- item.km-101-workshop: Un atelier enregistré pour les débutants, sur YouTube.
- item.free-ai-skills: Des skills open source pour les agents d'IA : Garmin, arXiv, Scholar, documentation technique, et d'autres.
- item.atelier-ia-ecole: Les supports de mon atelier IA pour les directions d'école.
- item.atelier-ia-ecole.tag: En français
- family-2.link: Toutes les ressources gratuites sur dsebastien.net

## Family 3: Courses

- family-3.title: Cours
- family-3.count.value: 8 (data)
- family-3.count.label: cours et ateliers
- family-3.intro: Des cours vidéo et des enregistrements d'ateliers, pour apprendre Obsidian, la gestion des connaissances ou l'IA pas à pas.
- item.obsidian-starter-course: Un cours vidéo sur Obsidian et la gestion des connaissances personnelles, pour les débutants.
- item.knowledge-management-for-beginners: Un cours vidéo en neuf modules, des problèmes de départ à votre propre système.
- item.ai-master-prompt: L'enregistrement d'un atelier : arrêter de repartir de zéro à chaque fois que vous ouvrez ChatGPT ou Claude.
- item.model-context-protocol: L'enregistrement d'un atelier, pour connecter l'IA à vos propres données et outils.
- item.clarity-101: L'enregistrement d'un atelier, pour arrêter de dériver et commencer à concevoir votre vie.
- item.personal-organization-101: L'enregistrement d'un atelier pour débutants, pour reprendre la main sur vos tâches.
- item.journaling-deep-dive: L'enregistrement d'un atelier sur le journal comme système d'exploitation de votre vie.
- item.learn-knowii: L'ordre dans lequel suivre ce que vous possédez. Pour les clients et les membres.

## Family 4: Books

- family-4.title: Livres
- family-4.count.value: 4 (data)
- family-4.count.label: livres publiés
- family-4.intro: Pour les développeurs, et pour ceux qui utilisent Obsidian.
- item.obsidian-search-handbook: Comment retrouver n'importe quelle note dans Obsidian, au moment où vous en avez besoin. PDF et EPUB.
- item.learn-typescript: Pour les développeurs qui veulent apprendre TypeScript. Publié par Packt en 2019.
- item.dev-concepts: Des e-books sur l'informatique et le développement logiciel, pour les développeurs juniors.
- item.dev-concepts.volume-1: Volume 1
- item.dev-concepts.volume-2: Volume 2
- family-4.link: Mes livres sur dsebastien.net

## Family 5: Sites

- family-5.title: Sites
- family-5.count.value: 9 (data)
- family-5.count.label: sites
- family-5.intro: Là où mon travail vit sur le web. L'essentiel se lit gratuitement.
- item.dsebastien-net: Mon site principal : articles, newsletter et actualités.
- item.notes-site: Mes notes publiques, publiées depuis mon coffre Obsidian.
- item.notes-site.asof: {publicNotes} notes · {date} (data: computed at each build)
- item.concepts-site: Des concepts, des modèles mentaux et des frameworks, une fiche pour chacun.
- item.concepts-site.asof: {n} concepts · {date} (data)
- item.tools-site: Les outils, plugins et utilitaires que j'ai construits.
- item.store-site: Ma boutique. Elle vend et livre tous mes produits.
- item.obsidianstarterkit-com: La page d'accueil de l'Obsidian Starter Kit.
- item.kmfb-site: La page d'accueil de la formation Knowledge Management for Beginners.
- item.voice-ai-site: La page d'accueil et la documentation de Knowii Voice AI.
- item.pkm-wiki: Un wiki sur la gestion des connaissances personnelles, pour les humains et pour les agents d'IA.

## Family 6: Newsletter

- family-6.title: Newsletter
- family-6.count.value: 2 000+ (data)
- family-6.count.label: lecteurs par e-mail
- family-6.count.date: · 16 déc. 2026 (data)
- family-6.intro: J'y écris sur la gestion des connaissances, le travail intellectuel, l'IA et l'organisation personnelle. En anglais, et gratuitement.
- item.newsletter: Lisez-la et abonnez-vous sur mon site principal, ou avec le formulaire en bas de cette page.
- item.newsletter-linkedin: Les mêmes numéros, pour les lecteurs de LinkedIn.
- item.pkm-journal: Ma publication Medium sur la gestion des connaissances personnelles.
- item.substack: Ma newsletter, pour les lecteurs de Substack.
- family-6.sub.title: Audio et vidéo
- item.podcast: Mes articles les plus lus, en audio.
- item.youtube: Mes vidéos sur la gestion des connaissances et Obsidian.
- item.pkm-daily: Des nouvelles de la gestion des connaissances personnelles, sur X.

## Family 7: Community

- family-7.title: Communauté
- family-7.count.value: 570+ (data, not confirmed yet)
- family-7.count.label: membres
- family-7.count.date: · 18 déc. 2026 (data)
- family-7.intro: Pour les travailleurs du savoir et les créateurs qui veulent apprendre avec d'autres.
- item.knowii-community-space: Une communauté de pratique autour du travail intellectuel et de l'IA. Elle est au centre de tout ce que je fais.
- item.subreddit: Un subreddit sur la gestion des connaissances personnelles.

## Family 8: Plugins

- family-8.title: Plugins
- family-8.count.value: 22 (data)
- family-8.count.label: sur le site de la communauté Obsidian
- family-8.count.date: · 17 déc. 2026 (data)
- family-8.intro: Des plugins gratuits et open source pour les utilisateurs d'Obsidian. J'en ai construit d'autres, en code fermé, pour moi-même et pour mes clients.
- item.obsidian-dataview-serializer: Écrit les résultats des requêtes Dataview en Markdown.
- item.obsidian-update-time: Garde la date de création et de mise à jour de chaque note.
- item.obsidian-journal-base: Des vues Bases pour le journal et les revues périodiques.
- item.obsidian-life-tracker-base-view: Capturer et visualiser les données de votre vie dans Bases.
- item.obsidian-kanban-action-planner: Des tableaux Kanban et des calendriers dans Bases.
- item.obsidian-graph-explorer-base-view: Un graphe interactif sous forme de vue Bases.
- item.obsidian-bookshelf: Une vue bibliothèque pour Bases, avec les vraies couvertures.
- item.obsidian-time-machine: Parcourir, comparer et restaurer les versions d'une note.
- item.obsidian-hidden-folders-access: Indexer les dossiers cachés à la racine, comme .claude.
- item.obsidian-expander: Remplacer des variables dans tout le coffre.
- item.obsidian-cli-rest: Les commandes de l'Obsidian CLI comme API HTTP locale et serveur MCP.
- item.obsidian-agentic-resource-discovery-server: Met des skills et des outils d'IA à disposition des agents.
- item.obsidian-ai-editor: Des éditeurs et des panneaux IA pour relire et rédiger vos notes.
- item.obsidian-transcriber: Des images en Markdown, avec des modèles de vision locaux.
- item.obsidian-replicate: La génération d'images par IA avec Replicate.
- item.obsidian-typefully: Vos publications sur les réseaux sociaux avec Typefully.
- item.obsidian-ghost-publish: Publier vos notes sur un blog Ghost.
- item.obsidian-book-exporter: Exporter des livres en EPUB et en PDF.
- item.obsidian-remarkable-sync: Synchroniser les pages de vos carnets reMarkable en images.
- item.obsidian-music-practice: Un journal de pratique et des plans de séance pour les musiciens.
- item.obsidian-note-village: Un village en pixel art où vos notes deviennent des villageois.
- item.obsidian-knowii-community: La Knowii Community, dans votre coffre.
- family-8.link: Mon profil sur le site de la communauté Obsidian

## Family 9: Open source

- family-9.title: Open source
- family-9.count.value: 211 (data)
- family-9.count.label: dépôts publics sur GitHub
- family-9.count.date: · 17 déc. 2026 (data)
- family-9.intro: Une sélection de mes projets publics, pour les développeurs et pour ceux qui travaillent avec des agents d'IA.
- item.typedmark: Une spécification ouverte pour les systèmes de notes Markdown typées.
- item.ai-wiki-template: Un modèle de site statique pour des wikis Markdown liés entre eux.
- item.claude-code-clean-commits: Un plugin Claude Code qui regroupe les changements en commits propres.
- item.claude-epic-status-line: Une ligne de statut pour Claude Code.
- item.ai-session-replay: Une application pour indexer et relire les sessions de code avec l'IA.
- item.github-radar: Garder un œil sur les issues et les pull requests ouvertes.
- item.music-notation: Des diagrammes d'accords et des tablatures en SVG, à partir de texte.
- item.dsebastien-website: Le code source de mon site de notes publiques.
- family-9.action-sponsor: Soutenir mon travail open source
- family-9.link-profile: Mon profil GitHub
- family-9.link-repositories: Tous mes dépôts
- family-9.link-developassion: DeveloPassion sur GitHub
- family-9.link-knowii-oss: knowii-oss sur GitHub

## Closing call to action

- cta.text: Vous voulez m'inviter, sponsoriser ou construire sur l'un de ces projets ?
- cta.action-primary: Travailler avec moi
- cta.action-secondary: Écrivez-moi

## Store items not shown as a line on this page

The store feed holds these ids too. The page does not show them as items, but the command palette, the Markdown form and `/mcp` read the catalog, so each one has a line. (not in the mockup)

- item.pkm-coaching: Une heure de coaching en tête-à-tête sur votre système de gestion des connaissances. (shown on the Services page)
- item.dev-concepts-volume-01: Le premier e-book de la série, sur l'état d'esprit de l'artisan logiciel, pour les développeurs juniors. (linked as "Volume 1" under Dev Concepts)
- item.dev-concepts-volume-02: Le deuxième e-book de la série, sur ce dont les clients ont besoin, pour les développeurs juniors. (linked as "Volume 2" under Dev Concepts)
- item.dev-concepts-starter-bundle: Les deux premiers e-books de Dev Concepts, ensemble.
