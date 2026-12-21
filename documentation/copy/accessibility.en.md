# Accessibility statement: English copy

Page: `/accessibility/`. Mockup: `documentation/design/mockups/src/accessibility.html`. Same labels as `accessibility.fr.md`.

> Notes for the developer
> 1. No `[NEED: ...]` marker is left. The new strings are paragraphs in the section of the marker that they replace.
> 2. `{statementDate}` and `{checkDate}` come from the data of the site (today, both are 18 December 2026). They show with the full month: "18 December 2026" in English, "18 décembre 2026" in French ("1er décembre 2026" on the first day of a month).
> 3. The page states a target. It must not state that the site conforms.

## meta

- meta.title: Accessibility statement

## page-head

- head.eyebrow: Accessibility statement
- head.title: This site must work for everyone
- head.lead: If a page does not work with your keyboard, your screen reader or your settings, I want to know.

## target

- target.title: The target
- target.p1: The target is level AA of the Web Content Accessibility Guidelines (WCAG) 2.2.
- target.p2: In practice, the target asks for this:
- target.item-1: Every page works with a keyboard alone, the menu and the search included
- target.item-2: Text has enough contrast in both themes, in light and in dark mode
- target.item-3: The focus is always visible
- target.item-4: Motion stops when your system asks for less motion
- target.item-5: Controls are large enough for a finger

## scope

- scope.title: What it covers
- scope.p1: All the pages of developassion.be, in English and in French.
- scope.p2: It does not cover the other sites that this site links to.
- scope.p3: The two PDF files of the terms and conditions (older documents, in French) do not meet the target. They hold real text, but they have no structure tags and do not declare their language. A screen reader can read the words, but it can get the order or the voice wrong. Version 2 is also a web page, in French, with the same text. That page aims at the same target as the other pages of the site. Version 1 is only a PDF file.
- scope.p4: Do you need the terms in another format? Write to [sebastien@developassion.be](mailto:sebastien@developassion.be).

## gaps

- gaps.title: Known gaps
- gaps.p1: Before the launch, every page of the site and the two "not found" pages were checked in English and in French, in light and in dark mode, on a wide screen and on a phone screen.
- gaps.p2: The checks used an automatic checker (axe-core 4.14.1, with the rules of WCAG 2.0, 2.1 and 2.2 at levels A and AA), Lighthouse, and scripts that test the keyboard, the size of the touch targets, a screen 320 px wide and reduced motion.
- gaps.p3: These checks found four failures, and I fixed them. After the fixes, the automatic checker finds no violation on any page.
- gaps.p4: No test with a screen reader was done yet. And an automatic check does not prove that a site fully conforms.

## report

- report.title: Report a problem
- report.p1: Something does not work for you? Write to [sebastien@developassion.be](mailto:sebastien@developassion.be). Tell me the page, what you tried to do, and the browser or the assistive technology that you use.

## statement

- statement.title: About this statement
- statement.p1: I wrote this statement on {statementDate}. The last check of the site was on {checkDate}.
