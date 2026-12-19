/** Lets Node load the app's TypeScript: handles "@/" and extensionless imports. */
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    const local = specifier.startsWith("@/") || specifier.startsWith(".");
    if (local && !/\.(m?js|ts)$/.test(specifier)) {
      const base = specifier.startsWith("@/")
        ? new URL(specifier.slice(2), root)
        : new URL(specifier, context.parentURL);
      return nextResolve(`${base.href}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
