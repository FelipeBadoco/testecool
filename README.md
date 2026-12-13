# Teste CI/CD — GitHub Actions + GHCR + Coolify

Projeto de exemplo para testar integração e deploy contínuos (**CI/CD**) entre **GitHub Actions** e **Coolify**.

A cada `push` na branch `main`:
1. O GitHub Actions faz o build de uma nova imagem Docker com versão (`build-N`), hash do commit e data/hora UTC.
2. A imagem é publicada no **GitHub Container Registry (GHCR)** com as tags `latest`, `build-N` e `sha-<hash>`.
3. O workflow dispara o **Deploy Webhook** do Coolify, que baixa a nova imagem e atualiza o container automaticamente.

---

## Parte 1 — Subir o projeto no GitHub

1. Crie um repositório no GitHub (ex.: `testecool`).
2. Na pasta do projeto, execute:
   ```powershell
   git init
   git add .
   git commit -m "feat: setup inicial CI/CD Coolify"
   git branch -M main
   git remote add origin https://github.com/<seu-usuario>/<seu-repo>.git
   git push -u origin main
   ```

> **Dica:** se o Git rejeitar o push com erro de escopo `workflow`, remova a credencial `git:https://github.com` no **Gerenciador de Credenciais do Windows** e faça `git push` novamente para autenticar pelo navegador, ou adicione a permissão `workflow` ao seu Personal Access Token no GitHub.

---

## Parte 2 — Configurar o Coolify

### 2.1. Criar o recurso Docker Image
1. No painel do Coolify, abra seu projeto/ambiente e clique em **+ New Resource**.
2. Escolha a opção **Docker Image** (em *Docker Based*).
3. Preencha os campos:
   - **Image**: `ghcr.io/<seu-usuario>/<seu-repo>` *(tudo em letras minúsculas)*
   - **Tag**: `latest`
4. Em **Configuration → General**:
   - **Domains**: informe o domínio ou use o domínio gerado automaticamente pelo Coolify.
   - **Ports Exposes**: `3000`
5. *(Opcional)* Em **Healthcheck**:
   - Ative o healthcheck com **Path**: `/health` e **Port**: `3000`.
6. Clique em **Save**.

### 2.2. Gerar o API Token no Coolify
1. No menu lateral do Coolify, vá em **Keys & Tokens → API tokens**.
2. Clique em **+ Add** (ou **Create New Token**).
3. Dê um nome (ex.: `github-actions-deploy`) e marque a permissão **`deploy`** (ou *read:sensitive* / *deploy* conforme sua versão do Coolify).
4. **Copie o token gerado agora** (ele não será exibido novamente).

### 2.3. Copiar a URL do Deploy Webhook
1. Volte ao recurso criado no passo **2.1**.
2. No menu do recurso, abra a aba **Webhooks**.
3. Copie a URL do campo **Deploy Webhook** (algo parecido com):
   ```text
   https://seu-coolify.com/api/v1/deploy?uuid=xxxxxxxx&force=false
   ```

---

## Parte 3 — Configurar os Secrets no GitHub

1. Abra o seu repositório no GitHub.
2. Vá em **Settings → Secrets and variables → Actions**.
3. Na aba **Secrets**, na seção **Repository secrets**, clique em **New repository secret** e crie os **dois** secrets abaixo com os nomes exatos:

| Nome do Secret | Valor |
|---|---|
| `COOLIFY_WEBHOOK_URL` | URL do *Deploy Webhook* copiada no passo **2.3** |
| `COOLIFY_TOKEN` | API Token gerado no passo **2.2** |

> **Importante:** cadastre em **Repository secrets** (não em *Variables* nem *Environment secrets*), pois o arquivo `.github/workflows/deploy.yml` lê de `secrets.COOLIFY_WEBHOOK_URL` e `secrets.COOLIFY_TOKEN`.

---

## Parte 4 — Liberar a imagem no GHCR (GitHub Packages)

Na primeira execução do workflow, a imagem será publicada em `ghcr.io/<seu-usuario>/<seu-repo>`, mas por padrão o GitHub cria o pacote como **privado**.

Escolha uma das opções:

### Opção A — Deixar o pacote público (mais simples para testes)
1. No GitHub, clique na sua foto de perfil → **Your profile** → aba **Packages**.
2. Clique no pacote do seu repositório (`<seu-repo>`).
3. No canto direito, clique em **Package settings**.
4. Role até **Danger Zone** → **Change visibility** → altere para **Public**.

### Opção B — Manter o pacote privado
1. Gere um Personal Access Token (classic) no GitHub com o escopo **`read:packages`**.
2. No servidor onde o Coolify roda os containers, execute via SSH:
   ```bash
   echo "<SEU_TOKEN>" | docker login ghcr.io -u <seu-usuario> --password-stdin
   ```

---

## Parte 5 — Testar o CI/CD

1. Vá na aba **Actions** do seu repositório no GitHub.
2. Clique no workflow **Build & Deploy to Coolify** → **Run workflow** (ou faça qualquer alteração e um novo `git push`).
3. Aguarde todos os passos ficarem verdes (incluindo **Trigger Coolify deploy webhook**).
4. Acesse a URL da sua aplicação no navegador:
   - **`/`**: exibe um card com **Versão (`build-N`)**, **Commit**, **Build (UTC)** e **Container**.
   - **`/health`**: retorna JSON com o status e metadados da versão atual.
5. Para confirmar que uma nova versão sobe automaticamente:
   - Edite o título na linha 59 do arquivo `server.js`.
   - Faça commit e push:
     ```powershell
     git add server.js
     git commit -m "test: validar novo deploy"
     git push
     ```
   - Após o workflow terminar e o Coolify concluir o deploy, recarregue a página e veja o novo texto e o número `build-N` incrementado.

---

## Problemas comuns

- **`curl: option : blank argument where content is expected`**
  O secret `COOLIFY_WEBHOOK_URL` não foi encontrado ou está vazio. Verifique o nome exato em *Settings → Secrets and variables → Actions → Repository secrets*.
- **`401 Unauthorized` ao chamar o webhook do Coolify**
  Verifique se o `COOLIFY_TOKEN` está correto, sem espaços extras, e se tem permissão de `deploy` no Coolify.
- **Coolify falha ao baixar a imagem (`unauthorized` / `manifest unknown`)**
  Verifique se o nome da imagem no Coolify está todo em minúsculas (`ghcr.io/<usuario>/<repo>:latest`) e se o pacote no GHCR está **Public** (ou autenticado via `docker login ghcr.io`).
