# Gestor do Casal

Aplicativo web responsivo de gestão financeira para casal (celular, tablet e computador), modelado a partir da lógica da planilha do casal com recorrências mensais automáticas, rateio proporcional, provisões, sugestões inteligentes e metas.

## Rodando localmente

```bash
npm install
npm run dev
```

## Vinculando à sua nova conta do Supabase

1. Crie um projeto na sua nova conta do [Supabase](https://supabase.com).
2. Abra o **SQL Editor** do projeto e execute o conteúdo de `supabase/schema.sql`.
3. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. No app, acesse **Perfis & Conexões** e clique em **Sincronizar com Supabase**.

## Vinculando à sua nova conta do GitHub

Configure nome e e-mail **somente neste repositório** (sem alterar sua conta global) e conecte ao novo repositório:

```bash
git config user.name "Seu Novo Usuario"
git config user.email "seu-novo-email@exemplo.com"
git remote add origin https://github.com/SEU-USUARIO/gestor-do-casal.git
git push -u origin main
```
