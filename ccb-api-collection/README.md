## CCB API — Postman Collection

### O que é
- Esta pasta contém a coleção do Postman e o environment usados para testar a API CCB.
- Arquivos:
  - `ccb-api.postman_collection.json` — Collection (nome: "CCB API").
  - `sandbox.postman_environment.json` — Environment (nome: "Sandbox").

### Como importar no Postman (GUI)
1. Abra o Postman.
2. Clique em **Import** (canto superior esquerdo).
3. Na aba **File** clique em **Upload Files** e selecione `ccb-api.postman_collection.json`.
4. Importe também `sandbox.postman_environment.json` (mesmo processo).
5. Após importar, selecione o ambiente **Sandbox** no dropdown de ambientes (canto superior direito).
6. Preencha as variáveis necessárias (ex.: `access_key`, `secret`, `company_key`, `client_id`, `scope`, `tls_client_auth_subject_dn`, `access_token`, `ccbId`).

### Dicas rápidas
- As variáveis de base já configuradas no environment são:
  - `baseUrl`: https://api.sandbox.acessocredito.com.br
  - `baseUrl_mTLS`: https://api-mtls.sandbox.acessocredito.com.br

### Executar com Newman
```
newman run ccb-api.postman_collection.json -e sandbox.postman_environment.json
```
### Organização da collection
- **Auth**: fluxo em 4 passos (gerar token temporário, download do certificado, registrar client, autenticar).
- **Ccb**: endpoints para emitir, consultar, atualizar, cancelar e confirmar pagamento da CCB.

### Observações
- Alguns endpoints usam mTLS — use `baseUrl_mTLS` e configure certificados quando necessário.
- Revise e preencha as variáveis do environment antes de executar as requisições.

Link direto da exportação Postman: https://go.postman.co/collection/34739685-fb40e2bb-aaaf-42e6-ac1b-6198b52dd133?source=collection_link
