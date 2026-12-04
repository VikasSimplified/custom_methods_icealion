import type { WalnutBaseContext } from './walnut';

/** @walnut_method
 * name: Split Value and Store
 * description: Split ${inputValue} by ${delimiter} and store index ${index} in $[outputVar]
 * actionType: custom_split_value_and_store
 * context: shared
 * needsLocator: false
 * category: Data Processing
 */
export async function splitValueAndStore(ctx: WalnutBaseContext) {
  const rawInput = ctx.args[0];
  const rawDelimiter = ctx.args[1] ?? '';
  const rawIndex = ctx.args[2];
  const outputVar = ctx.args[3];

  if (rawInput === undefined || rawInput === null || rawInput === '') {
    throw new Error(
      'Missing input value. Ensure ${inputValue} is provided in the step description (can be a direct value or variable name).'
    );
  }

  if (!outputVar) {
    throw new Error(
      'Missing output variable name. Ensure $[outputVar] is specified in the step description.'
    );
  }

  // 1. Resolve input: supports direct parameter value OR runtime variable name ($[var], {{var}}, or plain name)
  let resolvedInput: any = rawInput;
  let inputSource = 'direct parameter';

  if (typeof rawInput === 'string') {
    const trimmed = rawInput.trim();
    // Check if user passed variable syntax like $[varName] or {{varName}}
    const varMatch = trimmed.match(/^(\$\[|\{\{)([a-zA-Z0-9_.-]+)(\]\]|\}\}|\])$/);
    const candidateVarName = varMatch ? varMatch[2] : trimmed;

    const runtimeVal = ctx.getVariable(candidateVarName);
    if (runtimeVal !== undefined && runtimeVal !== null) {
      resolvedInput = runtimeVal;
      inputSource = `runtime variable "$[${candidateVarName}]"`;
    } else {
      // Try placeholder replacement if present
      resolvedInput = ctx.replacePlaceholders(rawInput);
    }
  }

  // 2. Format input to string irrespective of underlying type (string, number, boolean, object/array)
  let inputString: string;
  if (typeof resolvedInput === 'object' && resolvedInput !== null) {
    inputString = JSON.stringify(resolvedInput);
  } else {
    inputString = String(resolvedInput);
  }

  // 3. Resolve delimiter and index
  const delimiter = String(rawDelimiter);
  const parsedIndex = parseInt(String(rawIndex ?? '0').trim(), 10);

  if (isNaN(parsedIndex)) {
    throw new Error(`Invalid index "${rawIndex}". Expected an integer value.`);
  }

  // 4. Split
  const parts = inputString.split(delimiter);

  // 5. User-visible logging: clearly show all passed and evaluated values
  ctx.log('--- Split Value and Store ---');
  ctx.log(`[Input Source]: ${inputSource}`);
  ctx.log(`[Raw Input Passed]: ${typeof rawInput === 'object' ? JSON.stringify(rawInput) : rawInput} (type: ${typeof rawInput})`);
  ctx.log(`[Resolved Input]: "${inputString}" (type: ${typeof resolvedInput})`);
  ctx.log(`[Delimiter]: "${delimiter}"`);
  ctx.log(`[Requested Index]: ${parsedIndex}`);
  ctx.log(`[Total Parts]: ${parts.length}`);
  ctx.log(`[Split Parts]: ${JSON.stringify(parts)}`);

  if (parsedIndex < 0 || parsedIndex >= parts.length) {
    throw new Error(
      `Index ${parsedIndex} is out of bounds for split result (total parts: ${parts.length}). Available parts: ${JSON.stringify(parts)}`
    );
  }

  const selectedPart = parts[parsedIndex];

  // 6. Store result in runtime variable
  ctx.setVariable(outputVar, selectedPart);
  ctx.log(`[Stored Value]: "${selectedPart}" into runtime variable "$[${outputVar}]"`);
  ctx.log('-----------------------------');
}
