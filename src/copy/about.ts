// The copy of the About page, in each language (`documentation/copy/about.*.md`).
// The nine values come from `src/data/values.ts`, the numbers and their dates
// from `src/data/numbers.ts`, the links from `src/data/profile.ts`. `{name}`
// marks a value or a piece of markup that the page puts in: a number, its
// date, a book title, a link.

import type { Lang } from '../i18n/lang.ts'
import { fillCopy } from './data-marks.ts'

const en = {
    head: {
        eyebrow: 'About',
        title: 'About me',
        lead: "I'm Sébastien Dubois, an AI expert, knowledge management expert and software architect from Belgium. I've worked in IT for {years} years, and since 2020 I've helped people get out of information overload with systems that work. Today, most of my work is about AI and knowledge management, through my company, DeveloPassion, and Knowii, my family of products."
    },
    facts: {
        label: 'Facts',
        company: { term: 'Company', value: '{company}, since {month}' },
        books: { term: 'Books', value: '{n} published' },
        plugins: { term: 'Obsidian plugins', value: '{n} on the community site' },
        newsletter: { term: 'Newsletter', value: 'More than {n} readers' }
    },
    story: {
        title: 'My story',
        p1: "I've been writing code for more than 30 years. In {years} years in IT, I wore many hats: developer, technical lead, software, solution and infrastructure architect, team leader, IT security expert and DevSecOps architect.",
        p2: "I started DeveloPassion in {month}. The same year, the startup I worked on failed miserably. In 2020, I focused entirely on knowledge management. Since then, I've written hundreds of articles and newsletters, and more than {readers} people read my newsletter {readersDate}. In 2022, I released the Obsidian Starter Kit, a 1:1 copy of my own Obsidian system, bought by more than {owners} people {ownersDate}. I also coach people one to one. In 2025, I put the Knowii Community at the center of my business, and it has more than {members} members {membersDate}.",
        p3: "I've published {bookCount} books: {typescript}, {devConceptsVolumes} volumes of {devConcepts}, and {searchHandbook}. I also build tools: the Obsidian community site lists {plugins} of my plugins {pluginsDate}, and I built more, closed source, for myself and my customers.",
        p4: 'Today, I work half time on DeveloPassion, my company (a Belgian SRL), and half time as an IT solution architect for a large financial organization in Belgium.'
    },
    strengths: {
        title: "What I'm good at",
        items: [
            'Explaining and teaching ideas clearly',
            'Learning fast, from first principles and from domain experts',
            'Connecting the dots across domains, and between people from different fields',
            'Organizing information and knowledge at scale',
            'IT and software development, from architecture to security',
            'Entrepreneurship'
        ],
        p1: "I have a stable mind and (almost) infinite patience. And I'm grounded in practical reality; I'm not a theorist."
    },
    ai: {
        title: 'How I work with AI',
        p1: 'My company runs on AI. Agents draft my content, watch my sales, maintain my notes and help me ship software. It works because they can read my knowledge base: what I know, how I work, and what I want to do next. I also build with AI: AI skills, AI agents and agent memory for the Obsidian Starter Kit, the AI Ghostwriter Guide, and Knowii Voice AI, a privacy-focused voice-to-text app.',
        p2: 'And I write a LOT about AI and knowledge management: AI agents, AI assistants, AI ghostwriting, and what I learn about using AI in knowledge work.'
    },
    values: {
        eyebrow: 'What I care about',
        title: '{valueCount} things I hold to'
    },
    outside: {
        title: 'Outside work',
        p1: "I live in Binche, Belgium, a city with almost a thousand years of traditions. My life is BUSY, but I'm (almost) always calm. Outside work, I play board games and music (guitar and piano), and I take photos.",
        p2: 'The full story is on {about}. What I do these days is on {now}.',
        about: 'dsebastien.net/about',
        now: 'my now page'
    },
    cta: {
        text: 'Want to work with me?',
        write: 'Write to me',
        book: 'Book a call'
    }
}

export type AboutCopy = typeof en

const fr: AboutCopy = {
    head: {
        eyebrow: 'À propos',
        title: 'À propos de moi',
        lead: "Je suis Sébastien Dubois, expert en IA, expert en gestion des connaissances et architecte logiciel. Je vis en Belgique et je travaille dans l'informatique depuis {years} ans. Depuis 2020, j'aide les gens à sortir de la surcharge d'information avec des systèmes qui fonctionnent. Aujourd'hui, je travaille surtout sur l'IA et la gestion des connaissances, avec mon entreprise, DeveloPassion, et Knowii, ma famille de produits."
    },
    facts: {
        label: 'En bref',
        company: { term: 'Entreprise', value: '{company}, depuis {month}' },
        books: { term: 'Livres', value: '{n} publiés' },
        plugins: { term: 'Plugins Obsidian', value: '{n} sur le site de la communauté' },
        newsletter: { term: 'Newsletter', value: 'Plus de {n} lecteurs' }
    },
    story: {
        title: 'Mon parcours',
        p1: "J'écris du code depuis plus de 30 ans. En {years} ans d'informatique, j'ai porté beaucoup de casquettes\u202F: développeur, responsable technique, architecte logiciel, de solutions et d'infrastructure, chef d'équipe, expert en sécurité informatique, architecte DevSecOps.",
        p2: "J'ai fondé DeveloPassion en {month}. La même année, la startup sur laquelle je travaillais a échoué lamentablement. En 2020, je me suis consacré entièrement à la gestion des connaissances. Depuis, j'ai écrit des centaines d'articles et de newsletters, et plus de {readers} personnes lisent ma newsletter {readersDate}. En 2022, j'ai sorti l'Obsidian Starter Kit, la copie conforme de mon propre système Obsidian\u202F; plus de {owners} personnes l'ont acheté {ownersDate}. J'accompagne aussi des personnes en coaching individuel. En 2025, j'ai placé la Knowii Community au centre de mon activité, et elle compte plus de {members} membres {membersDate}.",
        p3: "J'ai publié {bookCount} livres\u202F: {typescript}, {devConceptsVolumes} volumes de {devConcepts} et {searchHandbook}. Je construis aussi des outils\u202F: le site de la communauté Obsidian liste {plugins} de mes plugins {pluginsDate}, et j'en ai créé d'autres, en code fermé, pour moi et pour mes clients.",
        p4: "Aujourd'hui, je travaille à mi-temps pour DeveloPassion, mon entreprise (une SRL belge), et à mi-temps comme architecte de solutions informatiques dans une grande organisation financière belge."
    },
    strengths: {
        title: 'Mes points forts',
        items: [
            'Expliquer et enseigner des idées clairement',
            "Apprendre vite, par les principes fondamentaux et auprès d'experts",
            "Faire des liens entre les domaines, et entre des personnes venues d'horizons différents",
            'Organiser information et connaissances à grande échelle',
            "L'informatique et le logiciel, de l'architecture à la sécurité",
            "L'entrepreneuriat"
        ],
        p1: "J'ai un tempérament stable et une patience (presque) infinie. Et j'ai les pieds sur terre\u202F: je ne suis pas un théoricien."
    },
    ai: {
        title: "Comment je travaille avec l'IA",
        p1: "L'IA fait tourner mon entreprise. Des agents préparent mes contenus, suivent mes ventes, entretiennent mes notes et m'aident à livrer des logiciels. Ça marche parce qu'ils peuvent lire ma base de connaissances\u202F: ce que je sais, ma façon de travailler et ce que je veux faire ensuite. Je construis aussi avec l'IA\u202F: des skills et des agents, avec leur mémoire, pour l'Obsidian Starter Kit, l'AI Ghostwriter Guide, et Knowii Voice AI, une app de dictée vocale respectueuse de la vie privée.",
        p2: "Et j'écris BEAUCOUP sur l'IA et la gestion des connaissances\u202F: agents et assistants d'IA, IA prête-plume, et ce que j'apprends de l'IA dans le travail intellectuel."
    },
    values: {
        eyebrow: 'Ce qui compte pour moi',
        title: '{valueCount} choses auxquelles je tiens'
    },
    outside: {
        title: 'En dehors du travail',
        p1: 'Je vis à Binche, en Belgique, une ville aux traditions vieilles de près de mille ans. Ma vie est CHARGÉE, mais je suis (presque) toujours calme. Hors du travail, je joue à des jeux de société et de la musique (guitare et piano), et je fais de la photo.',
        p2: "Toute mon histoire est sur {about}, et ce qui m'occupe en ce moment, sur {now} (en anglais).",
        about: 'dsebastien.net/about',
        now: 'ma page Now'
    },
    cta: {
        text: 'Envie de travailler avec moi\u202F?',
        write: 'Écrivez-moi',
        book: 'Réserver un appel'
    }
}

export const ABOUT_COPY: Readonly<Record<Lang, AboutCopy>> = fillCopy({ en, fr })
