// Who I am. The pages, the media kit and the files for agents read this
// file. The bios are the ones of the media kit: every number in them is
// confirmed (2026-12-20), so `/llms.txt` and the structured data give the
// short bio.

import type { Text } from '../i18n/lang.ts'

export interface Profile {
    readonly name: string
    readonly role: Text
    readonly founderOf: Text
    readonly country: Text
    /** The month the company started (`YYYY-MM`). */
    readonly companyStart: string
    /** The year I started in IT. */
    readonly inItSince: number
    /** The slogan of the logo. It stays in English in both languages. */
    readonly slogan: string
    /** One short paragraph about my path, for the short about of the home page. */
    readonly summary: Text
    readonly bio: { readonly short: Text; readonly long: readonly Text[] }
    /** My day job: role and sector only, never the employer. */
    readonly dayJob: Text
    readonly portrait: { readonly alt: Text }
    readonly links: { readonly site: string; readonly about: string; readonly now: string }
}

export const PROFILE: Profile = {
    name: 'Sébastien Dubois',
    role: {
        en: 'AI expert, knowledge management expert and software architect',
        fr: 'Expert en IA, expert en gestion des connaissances et architecte logiciel'
    },
    founderOf: { en: 'Founder of DeveloPassion', fr: 'Fondateur de DeveloPassion' },
    country: { en: 'Belgium', fr: 'Belgique' },
    companyStart: '2019-01',
    inItSince: 2006,
    slogan: 'Passion makes all the difference.',
    summary: {
        en: "I've been a developer, an architect, a team leader and an IT security expert. Since 2020, I've helped people get out of information overload with systems that work. Today, most of my work is about AI and knowledge management.",
        fr: "J'ai été développeur, architecte, chef d'équipe et expert en sécurité informatique. Depuis 2020, j'aide les gens à sortir de la surcharge d'information avec des systèmes qui fonctionnent. Aujourd'hui, l'essentiel de mon travail porte sur l'IA et la gestion des connaissances."
    },
    bio: {
        short: {
            en: 'Sébastien Dubois is an AI expert, knowledge management expert and software architect from Belgium, with 20 years in IT. In 2019, he founded DeveloPassion. He created the Obsidian Starter Kit, bought by more than 1,000 people, and the Knowii Community. He has published four books, and his newsletter has more than 6,000 readers.',
            fr: "Sébastien Dubois est expert en IA, expert en gestion des connaissances et architecte logiciel. Belge, il travaille dans l'informatique depuis 20 ans. En 2019, il a fondé DeveloPassion. Il a créé l'Obsidian Starter Kit, acheté par plus de 1\u202F000 personnes, et la Knowii Community. Il a publié quatre livres, et sa newsletter compte plus de 6\u202F000 lecteurs."
        },
        long: [
            {
                en: 'Sébastien Dubois is an AI expert, knowledge management expert and software architect from Belgium. He has worked in IT for 20 years, as a developer, technical lead, architect, team leader and IT security expert, and he has been writing code for more than 30 years.',
                fr: "Sébastien Dubois est expert en IA, expert en gestion des connaissances et architecte logiciel. Il vit en Belgique et travaille dans l'informatique depuis 20 ans, comme développeur, responsable technique, architecte, chef d'équipe et expert en sécurité informatique. Il écrit du code depuis plus de 30 ans."
            },
            {
                en: 'In January 2019, he founded DeveloPassion. Since 2020, he has helped people get out of information overload with knowledge management systems that work. Today, his company runs on AI: agents draft his content, watch his sales, maintain his notes and help him ship software, all from his own knowledge base. He teaches others to do the same.',
                fr: "En janvier 2019, il a fondé DeveloPassion. Depuis 2020, il aide les gens à sortir de la surcharge d'information avec des systèmes de gestion des connaissances qui fonctionnent. Aujourd'hui, l'IA fait tourner son entreprise\u202F: des agents préparent ses contenus, suivent ses ventes, entretiennent ses notes et l'aident à livrer des logiciels, à partir de sa propre base de connaissances. Il apprend aux autres à faire de même."
            },
            {
                en: 'He created the Obsidian Starter Kit, bought by more than 1,000 people, and the Knowii Community. His four books include The Obsidian Search Handbook, and about 20,000 of his notes are public. He also builds tools: more than 20 Obsidian plugins on the community site, plus closed source ones for himself and his customers. His newsletter has more than 6,000 readers.',
                fr: "Il a créé l'Obsidian Starter Kit, acheté par plus de 1\u202F000 personnes, et la Knowii Community. Parmi ses quatre livres figure The Obsidian Search Handbook, et environ 20\u202F000 de ses notes sont publiques. Il construit aussi des outils\u202F: plus de 20 plugins Obsidian sur le site de la communauté Obsidian, et d'autres, en code fermé, pour lui-même et pour ses clients. Sa newsletter compte plus de 6\u202F000 lecteurs."
            },
            {
                en: 'Next to DeveloPassion, he works half time as an IT solution architect for a large financial organization in Belgium.',
                fr: 'En parallèle de DeveloPassion, il travaille à mi-temps comme architecte de solutions informatiques pour une grande organisation financière belge.'
            }
        ]
    },
    dayJob: {
        en: 'IT solution architect, half time, for a large financial organization in Belgium',
        fr: 'Architecte de solutions informatiques, à mi-temps, pour une grande organisation financière belge'
    },
    portrait: {
        alt: { en: 'Portrait of Sébastien Dubois', fr: 'Portrait de Sébastien Dubois' }
    },
    links: {
        site: 'https://www.dsebastien.net',
        about: 'https://www.dsebastien.net/about/',
        now: 'https://www.dsebastien.net/now/'
    }
}
