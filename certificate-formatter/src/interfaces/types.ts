export type PayloadField = "certificate" | "privateKey" | "certificateChain";

export interface CliOptions {
  inputPath: string | null;
  useStdin: boolean;
  outDir: string;
}

export interface CertificatePayload {
  certificate: string;
  privateKey: string;
  certificateChain?: string;
}
