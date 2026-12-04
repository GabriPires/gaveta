# Better Auth em vez de autenticação própria

A autenticação usa o Better Auth: e-mail e senha, confirmação de e-mail, recuperação de senha, sessões no Postgres por cookie, limite de tentativas e, quando houver domínio (ADR 0004), login com Google com vínculo pelo e-mail confirmado. As tabelas dele ficam no nosso banco, pelo adaptador do Drizzle. A regra de entrada (só com Convite pendente ou e-mail na Lista de permitidos) roda num gancho do Better Auth antes de criar o Usuário. Escrever tudo isso à mão (hash com argon2, sessões próprias, OAuth com `arctic`) daria controle total, mas deixaria por nossa conta código sensível de segurança num repositório público. O custo é aceitar o modelo de dados e as rotas do Better Auth para Usuário e sessão. Casa, Membro e Convite continuam sendo nossos.

O Better Auth lê a hora do sistema, e não o Relógio da API. Por isso, nos testes, a duração da sessão e o limite de tentativas avançam o tempo com `vi.setSystemTime`, e não pelo Relógio fixo.
