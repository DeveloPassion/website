// The analytics of the page (`src/analytics/track.ts`): the page view and the
// events. It does nothing on a page without the analytics tag.

import { startAnalytics } from '../analytics/track.ts'

startAnalytics(document, window)
