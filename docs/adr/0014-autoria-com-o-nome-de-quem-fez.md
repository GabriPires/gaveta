# Autoria dos registros com o nome de quem fez

Todo registro da Casa guarda quem o criou e quando, e quem o alterou por último e quando. De cada pessoa ficam dois dados: o id do Usuário, numa chave estrangeira com `on delete set null`, e o nome que ela tinha ao fazer. Quando um Usuário exclui o acesso, os registros que ele fez continuam na Casa e a autoria continua mostrando o nome dele, porque os registros pertencem à Casa (ADR 0001). O id serve às regras que dependem de quem fez, como "só o autor edita a Anotação". Os instantes ficam em UTC (ADR 0013). A autoria guarda só a última alteração, porque o histórico completo ficou fora da versão 1.

## Opções consideradas

- **Só o id, com o nome lido do Usuário a cada consulta**: o nome some quando o Usuário é excluído, porque a linha dele vai embora junto.
- **Manter o Usuário excluído como inativo, sem apagar a linha**: obriga a contornar a exclusão do Better Auth (ADR 0008), e os dados pessoais dele ficariam guardados sem uso.
