import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import test from "node:test";

import {
  buildFullchain,
  normalizePem,
  normalizePayload,
  parseArgs,
  parseJson,
  readPayloadAsIs,
  writeOutputFiles,
} from "./src/certificate-formatter";

function makeTempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "certificate-formatter-"));
}

test("normalizePem converte sequencias literais de newline", () => {
  const value = "-----BEGIN CERTIFICATE-----\\nABC\\r\\n-----END CERTIFICATE-----";
  assert.equal(
    normalizePem(value),
    "-----BEGIN CERTIFICATE-----\nABC\n-----END CERTIFICATE-----\n",
  );
});

test("normalizePayload valida campos obrigatorios", () => {
  const normalized = normalizePayload({
    certificate: "-----BEGIN CERTIFICATE-----\\nA\\n-----END CERTIFICATE-----",
    privateKey: "-----BEGIN ENCRYPTED PRIVATE KEY-----\\nB\\n-----END ENCRYPTED PRIVATE KEY-----",
  });
  assert.equal(normalized.certificate, "-----BEGIN CERTIFICATE-----\nA\n-----END CERTIFICATE-----\n");
  assert.equal(
    normalized.privateKey,
    "-----BEGIN ENCRYPTED PRIVATE KEY-----\nB\n-----END ENCRYPTED PRIVATE KEY-----\n",
  );
  assert.equal(normalized.certificateChain, undefined);
});

test("normalizePayload rejeita campo vazio", () => {
  assert.throws(
    () =>
      normalizePayload({
        certificate: "-----BEGIN CERTIFICATE-----\\nA",
        privateKey: "",
        certificateChain: "-----BEGIN CERTIFICATE-----\\nB",
      }),
    /Campo vazio: privateKey\./,
  );
});

test("parseJson rejeita json invalido", () => {
  assert.throws(() => parseJson("{invalido"), /JSON invalido\./);
});

test("parseArgs aceita input file e out-dir", () => {
  const options = parseArgs(["--input", "certificado.json", "--out-dir", "saida"]);
  assert.equal(options.useStdin, false);
  assert.equal(options.inputPath, path.resolve("certificado.json"));
  assert.equal(options.outDir, path.resolve("saida"));
});

test("parseArgs aceita stdin", () => {
  const options = parseArgs(["--stdin"]);
  assert.equal(options.useStdin, true);
  assert.equal(options.inputPath, null);
});

test("parseArgs usa caminho padrao dentro da pasta certificate", () => {
  const options = parseArgs([]);
  assert.equal(options.useStdin, false);
  assert.equal(options.inputPath, path.resolve("certificate", "certificate.json"));
  assert.equal(options.outDir, path.resolve("certificate"));
});

test("parseArgs rejeita input duplicado", () => {
  assert.throws(
    () => parseArgs(["--stdin", "--input", "certificado.json"]),
    /Use apenas uma fonte de entrada/,
  );
});



test("readPayloadAsIs preserva as strings exatamente como vieram no json", () => {
  const payload = readPayloadAsIs({
    certificate: "-----BEGIN CERTIFICATE-----\\nCERT\\n-----END CERTIFICATE-----\\n",
    privateKey: "-----BEGIN ENCRYPTED PRIVATE KEY-----\\r\\nKEY\\r\\n-----END ENCRYPTED PRIVATE KEY-----\\r\\n",
    certificateChain: "-----BEGIN CERTIFICATE-----\\nCHAIN\\n-----END CERTIFICATE-----\\n",
  });

  assert.equal(payload.certificate, "-----BEGIN CERTIFICATE-----\\nCERT\\n-----END CERTIFICATE-----\\n");
  assert.equal(
    payload.privateKey,
    "-----BEGIN ENCRYPTED PRIVATE KEY-----\\r\\nKEY\\r\\n-----END ENCRYPTED PRIVATE KEY-----\\r\\n",
  );
  assert.equal(payload.certificateChain, "-----BEGIN CERTIFICATE-----\\nCHAIN\\n-----END CERTIFICATE-----\\n");
});

test("writeOutputFiles grava os tres artefatos esperados", () => {
  const outDir = makeTempDir();
  const normalized = normalizePayload({
    certificate: "-----BEGIN CERTIFICATE-----\\nCERT\\n-----END CERTIFICATE-----",
    privateKey: "-----BEGIN ENCRYPTED PRIVATE KEY-----\\nKEY\\n-----END ENCRYPTED PRIVATE KEY-----",
    certificateChain: "-----BEGIN CERTIFICATE-----\\nCHAIN\\n-----END CERTIFICATE-----",
  });

  writeOutputFiles(normalized, outDir);

  assert.equal(
    fs.readFileSync(path.join(outDir, "certificate.crt"), "utf8"),
    "-----BEGIN CERTIFICATE-----\nCERT\n-----END CERTIFICATE-----\n",
  );
  assert.equal(
    fs.readFileSync(path.join(outDir, "private.key"), "utf8"),
    "-----BEGIN ENCRYPTED PRIVATE KEY-----\nKEY\n-----END ENCRYPTED PRIVATE KEY-----\n",
  );
  assert.equal(
    fs.readFileSync(path.join(outDir, "chain.crt"), "utf8"),
    "-----BEGIN CERTIFICATE-----\nCHAIN\n-----END CERTIFICATE-----\n",
  );
  assert.equal(
    fs.readFileSync(path.join(outDir, "fullchain.crt"), "utf8"),
    "-----BEGIN CERTIFICATE-----\nCERT\n-----END CERTIFICATE-----\n-----BEGIN CERTIFICATE-----\nCHAIN\n-----END CERTIFICATE-----\n",
  );
});

test("buildFullchain concatena certificate e chain em um unico arquivo", () => {
  const normalized = normalizePayload({
    certificate: "-----BEGIN CERTIFICATE-----\\nCERT\\n-----END CERTIFICATE-----",
    privateKey: "-----BEGIN ENCRYPTED PRIVATE KEY-----\\nKEY\\n-----END ENCRYPTED PRIVATE KEY-----",
    certificateChain: "-----BEGIN CERTIFICATE-----\\nCHAIN\\n-----END CERTIFICATE-----",
  });

  assert.equal(
    buildFullchain(normalized),
    "-----BEGIN CERTIFICATE-----\nCERT\n-----END CERTIFICATE-----\n-----BEGIN CERTIFICATE-----\nCHAIN\n-----END CERTIFICATE-----\n",
  );
});
