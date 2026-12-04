import type { WalnutBaseContext } from './walnut';

/** @walnut_method
 * name: Compare Two Strings
 * description: Compare string ${firstString} with ${secondString}
 * actionType: custom_compare_strings
 * context: shared
 * needsLocator: false
 * category: Assertions
 */
export async function compareStrings(ctx: WalnutBaseContext) {
  if (ctx.args.length < 2) {
    throw new Error(
      `Two strings are required for comparison, but received ${ctx.args.length} argument(s). Ensure \${firstString} and \${secondString} are provided.`
    );
  }

  const str1 = String(ctx.args[0] ?? '');
  const str2 = String(ctx.args[1] ?? '');

  ctx.log(`Comparing strings: "${str1}" and "${str2}"`);

  if (str1 === str2) {
    ctx.log(`Assertion passed: Both strings are equal ("${str1}").`);
    return;
  }

  throw new Error(
    `Assertion failed: Strings are not equal.\nExpected: "${str2}"\nActual:   "${str1}"`
  );
}
