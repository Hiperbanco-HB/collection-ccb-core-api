import path from "node:path";
import type { PayloadField } from "../interfaces/types";

export const OUTPUT_FILES: Record<PayloadField, string> = {
  certificate: "certificate.crt",
  privateKey: "private.key",
  certificateChain: "chain.crt",
};

export const FULLCHAIN_FILE = "fullchain.crt";
export const DEFAULT_INPUT_DIR = path.resolve(process.cwd(), "certificate");
