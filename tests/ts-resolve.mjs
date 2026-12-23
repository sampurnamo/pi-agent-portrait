// The sources are TypeScript, but they import each other as "./x.js" (jiti, pi's loader, resolves that; node does not).
// This hook retries such a specifier as "./x.ts" so `node --test` can load the same sources pi runs.
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (err) {
    if (err?.code === "ERR_MODULE_NOT_FOUND" && specifier.endsWith(".js")) return next(`${specifier.slice(0, -3)}.ts`, context);
    throw err;
  }
}
