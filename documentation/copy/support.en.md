# Support (English)

Copy for `/support/`. Source: `documentation/design/mockups/src/support.html`. The labels are the same in `support.fr.md`.

Conventions: a line marked "(not confirmed yet)" stays as in the draft until Sébastien confirms it. A line marked "(not in the mockup)" is a string that the build needs but the mockup does not show.

## Page

- meta.title: Support
- meta.description: Bought something from me? Find your files, your first steps, the Knowii Community, or write to me. (not in the mockup)

## Page head

- head.eyebrow: Customer support
- head.title: You bought something from me. Here is where to go.
- head.lead: Four entries. Pick the one that matches your question.

## Entry 1: my files

- files.tag: My files
- files.title: Where are my files?
- files.text: Your files come by email right after the purchase and stay in your Gumroad library, where you can download them again. If you can't find the email, write to me with the email address you used for the purchase. Your online guides and courses are on Knowii Learning Paths.
- files.link: Open your Gumroad library
- files.link-2: learn.knowii.net

## Entry 2: first steps

- start.tag: First steps
- start.title: How do I start?
- start.text: Knowii Learning Paths shows you in which order to go through what you bought. Its help page answers the common questions.
- start.link-1: learn.knowii.net
- start.link-2: The help page

## Entry 3: Knowii members

- member.tag: Members
- member.title: I'm a Knowii member
- member.text: Ask your questions in the Knowii Community. I answer there, and so do the other members.
- member.link: Go to the community

## Entry 4: a person

- person.tag: A person
- person.title: I need a person
- person.text: Write to me. Tell me what you bought, what goes wrong, and the email address you used for the purchase.
- person.link: sebastien@developassion.be

## Customer portal

Note for developers: no text while the portal is closed. The block comes back, as a link, when my.knowii.net opens (`live` of `PORTAL` in `src/data/support.ts`).

## Invoices

- invoices.text: An invoice question? The terms and the company details are here.
- invoices.button-terms: Terms
- invoices.button-legal: Legal
