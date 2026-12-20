// The marks of the copy that the data files fill, so that no dictionary
// repeats a count or a value by hand: `{formatCount}` is the number of
// formats, in words ("four", "Quatre"); `{contactEmail}` is the address;
// `{publicNotes}` and `{publicNotesPlain}` are the rounded count of public
// notes (`NUMBER_MARKS` of `numbers.ts`).
// Each dictionary goes through `fillCopy()` once, where it is exported.

import type { Lang } from '../i18n/lang.ts'
import { FAMILIES, itemById } from '../data/catalog.ts'
import { CONTACT } from '../data/contact.ts'
import { NUMBER_MARKS, numberById } from '../data/numbers.ts'
import { FORMATS } from '../data/services.ts'
import { SUPPORT } from '../data/support.ts'
import { DOORS } from '../data/topics.ts'
import { VALUES } from '../data/values.ts'
import { fillDictionary, type DataMarks } from '../lib/counts.ts'

export const DATA_MARKS: DataMarks = {
    counts: {
        formatCount: FORMATS.length,
        familyCount: FAMILIES.length,
        valueCount: VALUES.length,
        doorCount: DOORS.length,
        supportCount: SUPPORT.length,
        bookCount: numberById('books').value,
        devConceptsVolumes: itemById('dev-concepts').units ?? 1
    },
    values: {
        contactEmail: CONTACT.email,
        bookingMinutes: CONTACT.booking.minutes,
        ...NUMBER_MARKS
    }
}

/** A dictionary with its data marks filled. */
export function fillCopy<T>(dictionary: Readonly<Record<Lang, T>>): Readonly<Record<Lang, T>> {
    return fillDictionary(dictionary, DATA_MARKS)
}
