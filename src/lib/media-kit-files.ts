// Reads the text files of the media kit (`public/media-kit/`) at build time,
// so that the page shows the bios and the topics as the files hold them.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Lang } from '../i18n/lang.ts'
import { frenchTypography } from './typography.ts'

const FOLDER = join(process.cwd(), 'public', 'media-kit')

function read(file: string): string {
    return readFileSync(join(FOLDER, file), 'utf8').replace(/\r\n/gu, '\n').trim()
}

/** The paragraphs of a text file, with the French typography on a French file. */
export function paragraphs(file: string, lang: Lang): string[] {
    return read(file)
        .split(/\n\s*\n/u)
        .map((paragraph) => paragraph.replace(/\s*\n\s*/gu, ' ').trim())
        .filter((paragraph) => paragraph !== '')
        .map((paragraph) => (lang === 'fr' ? frenchTypography(paragraph) : paragraph))
}

/** The items of a Markdown list file ("- item" on each line). */
export function listItems(file: string, lang: Lang): string[] {
    return read(file)
        .split('\n')
        .map((line) => line.replace(/^\s*[-*]\s+/u, '').trim())
        .filter((line) => line !== '')
        .map((line) => (lang === 'fr' ? frenchTypography(line) : line))
}
