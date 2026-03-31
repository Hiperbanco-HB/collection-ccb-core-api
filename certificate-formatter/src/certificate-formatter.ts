#!/usr/bin/env node

import { parseArgs } from "./cli/cli";
import { readInput, ensureOutputDirectory, writeOutputFiles, printSuccess } from "./io/io";
import { parseJson, normalizePayload, readPayloadAsIs } from "./validation/validation";
import { normalizePem, buildFullchain } from "./utils/utils";

export { buildFullchain, normalizePem, normalizePayload, parseJson, readPayloadAsIs, parseArgs, writeOutputFiles };

export async function main(): Promise<void> {
  try {
    const options = parseArgs(process.argv.slice(2));
    const rawInput = await readInput(options);
    const payload = parseJson(rawInput);
    const certificatePayload = normalizePayload(payload);

    ensureOutputDirectory(options.outDir);
    writeOutputFiles(certificatePayload, options.outDir);
    printSuccess(options.outDir);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro inesperado.";
    console.error(`Erro: ${message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  void main();
}
