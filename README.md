# Teste CI/CD com GitHub Actions + Coolify

Projeto mínimo para testar deploy contínuo no Coolify: a cada `push` na branch `main`, o GitHub Actions faz o build de uma nova imagem Docker, publica no **GitHub Container Registry (GHCR)** e dispara o webhook de deploy do Coolify.

## Como funciona

1. Ao fazer `push` na branch `main`, o workflow `.github/workflows/deploy.yml`:
   - Gera uma nova versão (`build-<run_number>`) com hash do commit e data/hora UTC.
   - Faz o build da imagem Docker e envia para `ghcr.io/<seu-usuario>/<seu-repo>` com as tags `latest`, `build-<N>` e `sha-<hash>`.
   - Chama o Deploy Webhook do Coolify para atualizar o container automaticamente.
2. Ao acessar a aplicação no navegador, a página mostra a versão, o commit e a data do build atual (além do endpoint `/health`).

## Configuração passo a passo

### 1. Suba o repositório para o GitHub
```bash
git init
git add .
git commit -m "feat: setup inicial CI/CD Coolify"
git branch -M main
git remote add origin https://github.com/<seu-usuario>/<seu-repo>.git
git push -u origin main
```

### 2. Configure os Secrets no GitHub
No repositório do GitHub, vá em **Settings → Secrets and variables → Actions → New repository secret** e crie:

- `COOLIFY_WEBHOOK_URL`: URL do Deploy Webhook do seu recurso no Coolify (em **Webhooks → Deploy Webhook**).
- `COOLIFY_TOKEN`: Token de API do Coolify com permissão de deploy (criado em **Keys & Tokens → API tokens**).

### 3. Configure o recurso no Coolify
1. Crie um novo recurso do tipo **Docker Image**.
2. Em **Image**, informe:
   ```text
   ghcr.io/<seu-usuario>/<seu-repo>:latest
   ```
   *(tudo em letras minúsculas)*
3. Em **Ports Exposes**, defina `3000`.
4. (Opcional) Em **Healthcheck**, configure o caminho `/health`.
5. **Importante (visibilidade do pacote no GHCR)**:
   - Após o primeiro build, vá no seu perfil do GitHub → **Packages** → clique no pacote criado → **Package settings** → altere a visibilidade para **Public** (mais simples para testes), **ou** configure um Personal Access Token (`read:packages`) no servidor do Coolify (`docker login ghcr.io`) se quiser manter a imagem privada.
