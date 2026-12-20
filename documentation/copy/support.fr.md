# Support (French)

Copy for `/fr/assistance/`. Source: `documentation/design/mockups/src/support.html` (English draft; the French is written from the brief). The labels are the same in `support.en.md`.

Conventions: a line marked "(not confirmed yet)" stays as in the draft until Sébastien confirms it. A line marked "(not in the mockup)" is a string that the build needs but the mockup does not show. The French values use a non-breaking space before : ; ? ! and inside numbers.

## Page

- meta.title: Assistance
- meta.description: Vous avez acheté un de mes produits ? Retrouvez vos fichiers, vos premiers pas, la Knowii Community, ou écrivez-moi. (not in the mockup)

## Page head

- head.eyebrow: Assistance client
- head.title: Vous êtes client. Voici où aller.
- head.lead: Quatre entrées. Choisissez celle qui correspond à votre question.

## Entry 1: my files

- files.tag: Mes fichiers
- files.title: Où sont mes fichiers ?
- files.text: Vos fichiers arrivent par e-mail juste après l'achat et restent dans votre bibliothèque Gumroad, où vous pouvez les télécharger à nouveau. Si vous ne trouvez pas l'e-mail, écrivez-moi en indiquant l'adresse e-mail utilisée pour l'achat. Vos guides et vos cours en ligne sont sur Knowii Learning Paths.
- files.link: Ouvrir votre bibliothèque Gumroad
- files.link-2: learn.knowii.net

## Entry 2: first steps

- start.tag: Premiers pas
- start.title: Par où commencer ?
- start.text: Knowii Learning Paths vous indique dans quel ordre parcourir ce que vous avez acheté. Sa page d'aide répond aux questions fréquentes.
- start.link-1: learn.knowii.net
- start.link-2: La page d'aide

## Entry 3: Knowii members

- member.tag: Membres
- member.title: Je suis membre de Knowii
- member.text: Posez vos questions dans la Knowii Community. J'y réponds, et les autres membres aussi.
- member.link: Aller dans la communauté

## Entry 4: a person

- person.tag: Une personne
- person.title: Je veux parler à quelqu'un
- person.text: Écrivez-moi. Dites-moi ce que vous avez acheté, ce qui ne va pas, et l'adresse e-mail utilisée pour l'achat.
- person.link: sebastien@developassion.be

## Customer portal

Note for developers: no text while the portal is closed. The block comes back, as a link, when my.knowii.net opens (`live` of `PORTAL` in `src/data/support.ts`).

## Invoices

- invoices.text: Une question sur une facture ? Les conditions générales et les informations sur l'entreprise sont ici.
- invoices.button-terms: Conditions générales
- invoices.button-legal: Mentions légales
