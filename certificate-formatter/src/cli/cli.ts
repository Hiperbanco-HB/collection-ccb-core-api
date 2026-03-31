import path from "node:path";
import { DEFAULT_INPUT_DIR } from "../constants/constants";
import type { CliOptions } from "../interfaces/types";

export function parseArgs(args: string[]): CliOptions {
  const options: CliOptions = {
    inputPath: null,
    useStdin: false,
    outDir: DEFAULT_INPUT_DIR,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--input") {
      const value = args[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("Forneca um caminho apos --input.");
      }
      options.inputPath = value;
      index += 1;
      continue;
    }

    if (arg === "--stdin") {
      options.useStdin = true;
      continue;
    }

    if (arg === "--out-dir") {
      const value = args[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("Forneca um caminho apos --out-dir.");
      }
      options.outDir = path.resolve(value);
      index += 1;
      continue;
    }

    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }

    throw new Error(`Argumento desconhecido: ${arg}`);
  }

  if (options.inputPath && options.useStdin) {
    throw new Error("Use apenas uma fonte de entrada: --input ou --stdin.");
  }

  if (!options.inputPath && !options.useStdin) {
    options.inputPath = path.join(DEFAULT_INPUT_DIR, "certificate.json");
  }

  if (options.inputPath) {
    options.inputPath = path.resolve(options.inputPath);
  }

  return options;
}

export function printHelp(): void {
  console.log("Uso:");
  console.log("  npm run format-cert");
  console.log("  npm run format-cert -- --input .\\certificate\\meu-certificado.json");
  console.log("  npm run format-cert -- --out-dir .\\certificate\\saida");
  console.log("Padrao:");
  console.log("  Entrada: .\\certificate\\certificate.json");
  console.log("  Saida: .\\certificate");
}
