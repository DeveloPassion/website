// The entries of the palette of one language, made at build time by
// `src/integrations/palette-data.ts`.
declare module 'virtual:palette-data/*' {
    const data: import('./entries.ts').PaletteData
    export default data
}
