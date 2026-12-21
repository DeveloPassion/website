# Terms: English copy

Page: `/terms/`. Mockup: `documentation/design/mockups/src/terms.html`. Same labels as `terms.fr.md`.

> Notes for the developer
> 1. The two PDF files stay at the root, byte for byte: `/ConditionsGeneralesDeveloPassionV2.pdf` (current) and `/ConditionsGeneralesDeveloPassionV1.pdf` (previous). Both links carry `hreflang="fr"` and `type="application/pdf"`.
> 2. "Conditions générales" is French inside an English page: mark it `lang="fr"`, as in the mockup.
> 3. The two buttons have different text, so that a screen reader user can tell the two links apart.

## meta

- meta.title: Terms and conditions

## page-head

- head.eyebrow: Terms and conditions
- head.title: Terms and conditions (Conditions générales)
- head.lead: The binding text is in French.

## current

- current.title: Conditions générales, version 2
- current.tag: Current
- current.text: Since 29 September 2023. In French, as a PDF and as a web page.
- current.link.label: Open version 2 (PDF)
- current.page: Read version 2 as a web page (in French) (link to `/fr/conditions-generales/#version-2`, `hreflang="fr"`)

## previous

- previous.title: Conditions générales, version 1
- previous.tag: Previous
- previous.text: The previous version. PDF, in French.
- previous.link.label: Open version 1 (PDF)

## text

> Not shown. Only the French page shows this section. The labels are here so that the two dictionaries have the same labels.

- text.title: Text of version 2
- text.lead: This text is the PDF of version 2, word for word. The French text is the binding one.
- text.body: the sections of `src/legal/terms-v2.ts` (file), word for word from the PDF of version 2.
