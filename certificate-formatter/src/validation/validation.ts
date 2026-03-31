import type { PayloadField, CertificatePayload } from "../interfaces/types";
import { normalizePem } from "../utils/utils";

export function parseJson(rawInput: string): unknown {
  try {
    return JSON.parse(rawInput);
  } catch {
    throw new Error("JSON invalido.");
  }
}

export function validatePayloadShape(payload: unknown): Record<string, unknown> {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("O JSON deve ser um objeto com os campos esperados.");
  }
  const input = payload as Record<string, unknown>;

  const requiredFields: PayloadField[] = ["certificate", "privateKey"];
  for (const field of requiredFields) {
    if (!(field in input)) {
      throw new Error(`Campo ausente: ${field}.`);
    }

    const rawValue = input[field];
    if (typeof rawValue !== "string") {
      throw new Error(`Campo invalido: ${field} deve ser uma string.`);
    }
  }

  if ("certificateChain" in input) {
    const rawValue = input["certificateChain"];
    if (typeof rawValue !== "string") {
      throw new Error("Campo invalido: certificateChain deve ser uma string.");
    }
  }

  return input;
}

export function normalizePayload(payload: unknown): CertificatePayload {
  const input = validatePayloadShape(payload);
  const normalized = {} as CertificatePayload;

  const requiredFields: PayloadField[] = ["certificate", "privateKey"];
  for (const field of requiredFields) {
    const rawValue = input[field] as string;
    const value = normalizePem(rawValue);
    if (!value.trim()) {
      throw new Error(`Campo vazio: ${field}.`);
    }

    normalized[field] = value;
  }

  if ("certificateChain" in input) {
    const rawValue = input["certificateChain"] as string;
    const value = normalizePem(rawValue);
    if (!value.trim()) {
      throw new Error("Campo vazio: certificateChain.");
    }
    normalized.certificateChain = value;
  }

  return normalized;
}

export function readPayloadAsIs(payload: unknown): CertificatePayload {
  const input = validatePayloadShape(payload);
  const rawPayload = {} as CertificatePayload;

  const requiredFields: PayloadField[] = ["certificate", "privateKey"];
  for (const field of requiredFields) {
    const rawValue = input[field] as string;
    if (!rawValue.trim()) {
      throw new Error(`Campo vazio: ${field}.`);
    }
    rawPayload[field] = rawValue;
  }

  if ("certificateChain" in input) {
    const rawValue = input["certificateChain"] as string;
    if (!rawValue.trim()) {
      throw new Error("Campo vazio: certificateChain.");
    }
    rawPayload.certificateChain = rawValue;
  }

  return rawPayload;
}
