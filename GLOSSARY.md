# Gaveta

Reúne os registros de uma casa (bens, contas, documentos, manutenções e prestadores) num espaço compartilhado pelas pessoas que moram nela ou cuidam dela.

## Linguagem

### Casa e pessoas

**Casa**:
O espaço compartilhado onde ficam os registros de um imóvel. Os registros pertencem à Casa, não a quem os cadastrou. O fuso horário da Casa define o "hoje" das suas **Pendências**.
_Evite_: Lar, residência, imóvel, grupo, workspace

**Usuário**:
Uma pessoa com acesso ao Gaveta, que pode participar de várias **Casas**.
_Evite_: Conta (reservada para a **Conta** a pagar), perfil, cliente

**Membro**:
Um **Usuário** que participa de uma **Casa**, com acesso a todos os registros dela.
_Evite_: Participante, integrante, morador

**Administrador**:
Um **Membro** que também convida e remove pessoas, renomeia e exclui a **Casa**. Toda **Casa** tem pelo menos um.
_Evite_: Dono, owner

**Convite**:
O pedido de um **Administrador**, enviado por e-mail, para alguém entrar numa **Casa** como **Membro**.
_Evite_: Solicitação, convocação

**Lista de permitidos**:
Os e-mails autorizados a se cadastrar sem **Convite**, mantidos por quem opera o Gaveta.
_Evite_: Whitelist, allowlist

### Registros

**Bem**:
Um objeto durável da **Casa** (eletrodoméstico, móvel, eletrônico), com as suas **Garantias**. Pode ter vindo de uma **Compra** ou não (presente, item que veio com o imóvel).
_Evite_: Item, produto, objeto, apontamento

**Cômodo**:
Um lugar da **Casa** (cozinha, lavanderia), de uma lista que cada **Casa** monta, onde um **Bem** fica.
_Evite_: Ambiente, local, sala

**Baixa**:
A saída de um **Bem** da **Casa** (vendido, doado, descartado, trocado), com data e motivo. O **Bem** baixado continua no histórico.
_Evite_: Exclusão, descarte, arquivamento

**Compra**:
A aquisição de um ou mais **Bens** numa loja e numa data, com nota fiscal, valor total e forma de pagamento. Não existe **Compra** sem **Bem**.
_Evite_: Pedido, aquisição, transação

**Garantia**:
A cobertura de um **Bem** contra defeitos, com início, fim e quem cobre. É do fabricante ou estendida.
_Evite_: Cobertura, seguro

**Garantia do fabricante**:
A **Garantia** que acompanha o **Bem** desde a **Compra**, dada pelo fabricante ou pela loja.
_Evite_: Garantia contratual, garantia de fábrica

**Garantia estendida**:
A **Garantia** comprada à parte, quase sempre um seguro, que começa ou continua depois da **Garantia do fabricante**.
_Evite_: Seguro garantia, extensão

**Garantia legal**:
O prazo para reclamar de defeito que o Código de Defesa do Consumidor dá a todo **Bem**, independente de qualquer **Garantia** cadastrada.
_Evite_: Garantia do CDC

**Chamado**:
O acionamento de uma **Garantia** quando o **Bem** dá defeito, com protocolo, data de abertura, quem atende e situação (aberto, resolvido, sem solução).
_Evite_: Ticket, reclamação, acionamento, ordem de serviço

**Conta**:
Uma obrigação de pagamento única da **Casa**, com vencimento e valor (a luz de março, o IPTU de 2027), acompanhada até ser paga.
_Evite_: Boleto, fatura, despesa, gasto

**Recorrência**:
A regra de algo que se repete e gera a próxima ocorrência: a próxima **Conta** pelo calendário (luz todo mês, IPTU todo ano), ou a próxima **Manutenção** a partir da última feita (caixa d'água a cada 6 meses).
_Evite_: Conta fixa, assinatura, agendamento, periodicidade

**Documento**:
Um papel importante da **Casa** guardado para consulta (escritura, contrato, financiamento, apólice de seguro, planta), que pode ter validade. Na renovação, o novo **Documento** substitui o anterior, que fica no histórico.
_Evite_: Arquivo, anexo, papelada

**Manutenção**:
Um serviço na **Casa** ou num **Bem**, periódico (revisão, limpeza) ou pontual (conserto). Nasce prevista e passa a feita quando acontece.
_Evite_: Reparo, serviço, ordem de serviço

**Prestador**:
Uma pessoa ou empresa que presta serviços à **Casa**, como um eletricista ou uma assistência técnica.
_Evite_: Fornecedor, técnico, contato

### O que se prende aos registros

**Anexo**:
Um arquivo (foto ou PDF) preso a um **Bem**, **Compra**, **Garantia**, **Chamado**, **Conta**, **Documento** ou **Manutenção**, como a nota fiscal de uma **Compra** ou o comprovante de uma **Conta**.
_Evite_: Arquivo, upload, documento

**Anotação**:
Um texto livre que um **Usuário** acrescenta a um registro.
_Evite_: Comentário, observação, nota (confunde com nota fiscal)

### Atenção

**Pendência**:
Algo da **Casa** que pede atenção por causa de uma data: **Conta** a vencer ou atrasada, **Garantia** acabando, **Documento** vencendo, **Manutenção** chegando, **Chamado** aberto há 30 dias.
_Evite_: Alerta, tarefa, to-do

**Lembrete**:
Um aviso por e-mail sobre as **Pendências** de uma **Casa**.
_Evite_: Notificação, alerta
