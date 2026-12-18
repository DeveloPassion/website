// My official profiles. `footer: true`: in the footer and in the data for
// agents. `footer: false`: in the catalog and the data for agents only.
// Source of the links: my profile note and my process for social accounts
// (decision of 2026-12-17). The links of the old site are not a source.

export type ProfileIcon =
    | 'github'
    | 'linkedin'
    | 'youtube'
    | 'x'
    | 'bluesky'
    | 'mastodon'
    | 'threads'
    | 'obsidian'

export interface SocialProfile {
    readonly id: string
    readonly name: string
    readonly href: string
    readonly footer: boolean
    readonly icon?: ProfileIcon
}

export const PROFILES: readonly SocialProfile[] = [
    { id: 'github', name: 'GitHub', href: 'https://github.com/dsebastien', footer: true, icon: 'github' },
    {
        id: 'linkedin',
        name: 'LinkedIn',
        href: 'https://www.linkedin.com/in/sebastiend',
        footer: true,
        icon: 'linkedin'
    },
    {
        id: 'youtube',
        name: 'YouTube',
        href: 'https://www.youtube.com/@dsebastien',
        footer: true,
        icon: 'youtube'
    },
    { id: 'x', name: 'X', href: 'https://x.com/dsebastien', footer: true, icon: 'x' },
    {
        id: 'bluesky',
        name: 'Bluesky',
        href: 'https://bsky.app/profile/dsebastien.net',
        footer: true,
        icon: 'bluesky'
    },
    {
        id: 'mastodon',
        name: 'Mastodon',
        href: 'https://pkm.social/@dsebastien',
        footer: true,
        icon: 'mastodon'
    },
    {
        id: 'threads',
        name: 'Threads',
        href: 'https://www.threads.net/@sebastienduboisbe',
        footer: true,
        icon: 'threads'
    },
    {
        id: 'obsidian',
        name: 'Obsidian',
        href: 'https://community.obsidian.md/users/dsebastien',
        footer: true,
        icon: 'obsidian'
    },
    {
        id: 'github-sponsors',
        name: 'GitHub Sponsors',
        href: 'https://github.com/sponsors/dsebastien',
        footer: false
    },
    { id: 'substack', name: 'Substack', href: 'https://developassion.substack.com', footer: false },
    { id: 'pkm-journal', name: 'PKM Journal', href: 'https://pkmjournal.com', footer: false },
    {
        id: 'subreddit',
        name: 'r/PersonalKnowledgeMgmt',
        href: 'https://www.reddit.com/r/PersonalKnowledgeMgmt/',
        footer: false
    }
]

/** A profile by its id. */
export function profileById(id: string): SocialProfile {
    const profile = PROFILES.find((entry) => entry.id === id)
    if (profile === undefined) {
        throw new Error(`No profile "${id}"`)
    }
    return profile
}
