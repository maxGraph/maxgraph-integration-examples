// webpack bundles the CSS files imported for their side effects (css-loader), but provides no type declaration for them.
// Required since TypeScript 6 checks that the modules imported for their side effects exist (noUncheckedSideEffectImports).
declare module '*.css';
