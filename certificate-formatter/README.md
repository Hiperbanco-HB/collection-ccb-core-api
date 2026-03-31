# Formatador de Certificado

Utilitário em Node.js para converter um JSON com `certificate`, `privateKey` e `certificateChain` em arquivos PEM no disco.

## Requisitos

- Node.js 18 ou superior
- npm para instalar dependências e compilar o projeto

## Uso

### Compilar

```powershell
npm install
npm run build
```

### Executar (comando principal)

```powershell
npm run format-cert
```

#### Entrada padrão

Por padrão o comando procura um arquivo chamado `certificate.json` dentro da pasta `certificate` (caminho: [certificate/certificate.json](certificate/certificate.json)). Se existir, esse arquivo será usado como entrada e os arquivos PEM gerados serão gravados na mesma pasta.

#### Usar outro arquivo de entrada

Se o arquivo tiver outro nome ou estiver em outro local, passe o caminho do arquivo com `--input`. Exemplos:

- Windows PowerShell:

```powershell
npm run format-cert -- --input .\certificate\meu-certificado.json
```

- POSIX / Git Bash:

```bash
npm run format-cert -- --input ./certificate/meu-certificado.json
```

Observações:
- Aceita caminhos relativos ou absolutos.
- Se o caminho contiver espaços, coloque-o entre aspas, por exemplo `--input "C:\\Meus Certs\\cert.json"`.

#### Pasta de saída

Por padrão os arquivos gerados são salvos na mesma pasta do arquivo de entrada (por exemplo, `certificate/` ao usar o arquivo padrão). Para gravar os arquivos em outra pasta, use `--out-dir`:

```powershell
npm run format-cert -- --out-dir .\certificate\saida
```

Quando `--out-dir` for fornecido, os arquivos serão escritos nessa pasta, independentemente da localização do arquivo de entrada.

## Entrada esperada

Campos esperados (JSON):

- `certificate` (string) — obrigatório: conteúdo PEM do certificado principal.
- `privateKey` (string) — obrigatório: chave privada em PEM.
- `certificateChain` (string) — opcional: cadeia de certificados em PEM.

Exemplo mínimo aceitável:

```json
{
  "certificate": "-----BEGIN CERTIFICATE-----\\nM...",
  "privateKey": "-----BEGIN ENCRYPTED PRIVATE KEY-----\\r\\n..."
}
```

## Arquivos gerados

- `certificate.crt` (sempre) — certificado principal.
- `private.key` (sempre) — chave privada.
- `chain.crt` (opcional) — gerado apenas se `certificateChain` estiver presente no JSON.
- `fullchain.crt` (opcional) — gerado apenas se `certificateChain` estiver presente; concatena `certificate` + `certificateChain`.

Por padrão, esses arquivos serão gerados dentro da pasta `certificate`.

## Testes

```powershell
npm test
```
