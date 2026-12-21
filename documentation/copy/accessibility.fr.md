# Déclaration d'accessibilité : texte français

Page : `/fr/accessibilite/`. Maquette : `documentation/design/mockups/src/accessibility.html`. Mêmes libellés que `accessibility.en.md`.

> Notes for the developer
> 1. No `[NEED: ...]` marker is left. The new strings are paragraphs in the section of the marker that they replace.
> 2. `{statementDate}` and `{checkDate}` come from the data of the site (today, both are 18 December 2026). They show with the full month: "18 December 2026" in English, "18 décembre 2026" in French ("1er décembre 2026" on the first day of a month).
> 3. The page states a target. It must not state that the site conforms.
> 4. The text uses plain spaces. The build applies French typography (narrow no-break space before `: ; ? !`).

## meta

- meta.title: Déclaration d'accessibilité

## page-head

- head.eyebrow: Déclaration d'accessibilité
- head.title: Ce site doit fonctionner pour tout le monde
- head.lead: Si une page ne fonctionne pas avec votre clavier, votre lecteur d'écran ou vos réglages, je veux le savoir.

## target

- target.title: L'objectif
- target.p1: L'objectif est le niveau AA des Règles pour l'accessibilité des contenus Web (WCAG) 2.2.
- target.p2: Concrètement, l'objectif demande ceci :
- target.item-1: Chaque page fonctionne au clavier seul, menu et recherche compris
- target.item-2: Le texte est assez contrasté dans les deux thèmes, en mode clair comme en sombre
- target.item-3: Le focus est toujours visible
- target.item-4: Les animations s'arrêtent si votre système réduit les animations
- target.item-5: Les boutons et les liens sont assez grands pour un doigt

## scope

- scope.title: Ce qu'elle couvre
- scope.p1: Toutes les pages de developassion.be, en anglais et en français.
- scope.p2: Elle ne couvre pas les autres sites vers lesquels ce site renvoie.
- scope.p3: Les deux fichiers PDF des conditions générales (des documents plus anciens, en français) n'atteignent pas l'objectif. Ils contiennent du vrai texte, mais ils n'ont pas de balises de structure et ne déclarent pas leur langue. Un lecteur d'écran peut lire les mots, mais il peut se tromper d'ordre ou de voix. La version 2 existe aussi en page web, en français, avec le même texte. Cette page vise le même objectif que les autres pages du site. La version 1 existe seulement en PDF.
- scope.p4: Vous avez besoin des conditions générales dans un autre format ? Écrivez à [sebastien@developassion.be](mailto:sebastien@developassion.be).

## gaps

- gaps.title: Problèmes connus
- gaps.p1: Avant le lancement, toutes les pages du site et les deux pages « introuvable » ont été vérifiées en anglais et en français, en mode clair et en mode sombre, sur un grand écran et sur un écran de téléphone.
- gaps.p2: Les vérifications ont utilisé un outil automatique (axe-core 4.14.1, avec les règles des WCAG 2.0, 2.1 et 2.2 aux niveaux A et AA), Lighthouse, et des scripts qui testent le clavier, la taille des zones tactiles, un écran de 320 px de large et la réduction des animations.
- gaps.p3: Ces vérifications ont trouvé quatre erreurs, et je les ai corrigées. Depuis, l'outil automatique ne trouve plus aucune erreur, sur aucune page.
- gaps.p4: Aucun test avec un lecteur d'écran n'a encore été fait. Et une vérification automatique ne prouve pas qu'un site est entièrement conforme.

## report

- report.title: Signaler un problème
- report.p1: Quelque chose ne fonctionne pas pour vous ? Écrivez à [sebastien@developassion.be](mailto:sebastien@developassion.be). Indiquez-moi la page, ce que vous avez essayé de faire, et le navigateur ou la technologie d'assistance que vous utilisez.

## statement

- statement.title: À propos de cette déclaration
- statement.p1: J'ai rédigé cette déclaration le {statementDate}. La dernière vérification du site date du {checkDate}.
