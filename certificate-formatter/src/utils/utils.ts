import type { CertificatePayload } from "../interfaces/types";

export function normalizePem(value: string): string {
  return value
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim()
    .concat("\n");
}

export function buildFullchain(normalized: CertificatePayload): string {
  if (normalized.certificateChain) {
    return `${normalized.certificate.trim()}\n${normalized.certificateChain.trim()}\n`;
  }

  return `${normalized.certificate.trim()}\n`;
}
