import { describe, expect, test } from 'bun:test'
import { CONTACT_COPY } from '../copy/contact.ts'
import { HOME_COPY } from '../copy/home.ts'
import { SERVICES_COPY } from '../copy/services.ts'
import { WORK_WITH_ME_COPY } from '../copy/work-with-me.ts'
import { enabledService, enabledServices, FORMATS, leadService, SERVICES } from './services.ts'

const switchedOff = (id: string) => SERVICES.map((service) => (service.id === id ? { ...service, enabled: false } : service))

describe('services', () => {
    test('a service whose switch is off is not read', () => {
        const services = switchedOff('ai-adoption')
        expect(leadService(services)).toBeUndefined()
        expect(enabledService('ai-adoption', services)).toBeUndefined()
        expect(enabledServices(services).map((service) => service.id)).not.toContain('ai-adoption')
        expect(enabledService('pkm-coaching', switchedOff('pkm-coaching'))).toBeUndefined()
        expect(enabledService('pkm-coaching')?.id).toBe('pkm-coaching')
    })

    test('no price anywhere: no currency in the services, the formats and the pages that sell', () => {
        const texts = JSON.stringify([SERVICES, FORMATS, SERVICES_COPY, HOME_COPY, WORK_WITH_ME_COPY, CONTACT_COPY])
        expect(texts).not.toMatch(/[€$£]|\b(?:EUR|USD|GBP|euros?|dollars?)\b|\bprice:/iu)
    })
})
