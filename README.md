# Entre Nós ❤️

Aplicação em React + Vite para uma experiência interativa com perguntas, pontuação, redação de recuperação e painel administrativo.

## Requisitos

- Node.js (versão LTS recomendada)
- npm
- Projeto no Supabase (a configuração será feita depois)

## Executar localmente

```bash
npm install
npm run dev
```

Abra o endereço mostrado pelo Vite, normalmente `http://localhost:5173`.

## Configurar o Supabase

1. Crie um projeto no Supabase.
2. Copie `.env.example` para um arquivo chamado `.env`.
3. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os dados do projeto.
4. No SQL Editor do Supabase, execute o conteúdo de `supabase/schema.sql`.
5. Configure uma conta administrativa no Supabase Auth.

**Importante:** não publique o arquivo `.env` nem compartilhe chaves secretas. A chave `anon`/publishable pode ser usada no navegador quando a Row Level Security (RLS) está corretamente configurada. Nunca coloque a `service_role` no frontend.

O SQL incluído restringe a leitura e a correção a usuários cuja claim `app_metadata.role` seja `admin`. A configuração dessa claim será feita na etapa de configuração do banco.

## Gerar versão de produção

```bash
npm run build
npm run preview
```

## Publicação

O projeto pode ser conectado à Vercel usando este repositório GitHub. Configure as mesmas variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas configurações de ambiente da Vercel.
