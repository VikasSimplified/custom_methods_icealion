import type { WalnutBaseContext } from './walnut';

/** @walnut_method
 * name: Split and Store
 * description: Split string ${inputString} by ${delimiter} and store index ${index} in $[outputVar]
 * actionType: custom_split_and_store1
 * context: shared
 * needsLocator: false
 * category: Data Processing
 */
export async function splitAndStore(ctx: WalnutBaseContext) {
  const inputString = ctx.args[0] ?? '';
  const delimiter = ctx.args[1] ?? '';
  const indexStr = ctx.args[2];
  const outputVar = ctx.args[3];

  if (!outputVar) {
    throw new Error('Missing output variable name. Ensure $[outputVar] is specified in the step description.');
  }

  const index = parseInt(String(indexStr).trim(), 10);
  if (isNaN(index)) {
    throw new Error(`Invalid index "${indexStr}". Expected an integer.`);
  }

  const parts = inputString.split(delimiter);

  if (index < 0 || index >= parts.length) {
    throw new Error(
      `Index ${index} is out of bounds for split result (total parts: ${parts.length}). Parts: ${JSON.stringify(parts)}`
    );
  }

  const selectedPart = parts[index];
  ctx.log(`Storing split part at index ${index} ("${selectedPart}") into variable $[${outputVar}]`);
  ctx.setVariable(outputVar, selectedPart);
}
