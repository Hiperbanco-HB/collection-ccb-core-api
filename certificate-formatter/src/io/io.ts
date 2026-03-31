import fs from "node:fs";
import path from "node:path";
import type { CliOptions, CertificatePayload } from "../interfaces/types";
import { OUTPUT_FILES, FULLCHAIN_FILE } from "../constants/constants";
import { buildFullchain } from "../utils/utils";

export async function readInput(options: CliOptions): Promise<string> {
  if (options.inputPath) {
    try {
      return fs.readFileSync(options.inputPath, "utf8");
    } catch {
      throw new Error(`Nao foi possivel ler o arquivo de entrada: ${options.inputPath}`);
    }
  }

  return readStdin();
}

export function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = "";

    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk: string) => {
      data += chunk;
    });
    process.stdin.on("end", () => {
      if (!data.trim()) {
        reject(new Error("Nenhum conteudo foi recebido via stdin."));
        return;
      }
      resolve(data);
    });
    process.stdin.on("error", () => {
      reject(new Error("Falha ao ler o conteudo via stdin."));
    });
  });
}

export function ensureOutputDirectory(outDir: string): void {
  let stats: fs.Stats;
  try {
    stats = fs.statSync(outDir);
  } catch {
    throw new Error(`Diretorio de saida inexistente ou inacessivel: ${outDir}`);
  }

  if (!stats.isDirectory()) {
    throw new Error(`O caminho de saida nao e um diretorio: ${outDir}`);
  }
}

export function writeOutputFiles(normalized: CertificatePayload, outDir: string): void {
  const pendingWrites: Array<{ filePath: string; content: string }> = [];
  pendingWrites.push({
    filePath: path.join(outDir, OUTPUT_FILES.certificate),
    content: normalized.certificate,
  });
  pendingWrites.push({
    filePath: path.join(outDir, OUTPUT_FILES.privateKey),
    content: normalized.privateKey,
  });

  if (normalized.certificateChain) {
    pendingWrites.push({
      filePath: path.join(outDir, OUTPUT_FILES.certificateChain),
      content: normalized.certificateChain,
    });
    pendingWrites.push({
      filePath: path.join(outDir, FULLCHAIN_FILE),
      content: buildFullchain(normalized),
    });
  }

  try {
    for (const entry of pendingWrites) {
      fs.writeFileSync(entry.filePath, entry.content, "utf8");
    }
  } catch {
    throw new Error(`Nao foi possivel gravar os arquivos no diretorio de saida: ${outDir}`);
  }
}

export function printSuccess(outDir: string): void {
  console.log("Arquivos gerados com sucesso:");
  for (const fileName of [...Object.values(OUTPUT_FILES), FULLCHAIN_FILE]) {
    const filePath = path.join(outDir, fileName);
    if (fs.existsSync(filePath)) {
      console.log(`- ${filePath}`);
    }
  }
}
