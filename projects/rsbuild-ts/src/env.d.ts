// Types of the Rsbuild client, including the declaration of the CSS files.
// Required since TypeScript 6 checks that the modules imported for their side effects exist (noUncheckedSideEffectImports),
// otherwise the CSS import of index.ts fails with "Cannot find module or type declarations for side-effect import".
/// <reference types="@rsbuild/core/types" />
