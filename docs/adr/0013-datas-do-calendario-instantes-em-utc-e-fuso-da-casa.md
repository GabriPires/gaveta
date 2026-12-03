# Datas do calendário sem fuso, instantes em UTC e o "hoje" pelo fuso da Casa

O Gaveta trata dois tipos de tempo de formas diferentes. Vencimento, início e fim de Garantia, validade de Documento e data de pagamento são datas do calendário: ficam guardadas como data (`date`), sem hora nem fuso, para que a Conta que vence no dia 10 nunca vire dia 9. Momentos exatos (quando um registro foi criado, alterado ou marcado como pago) são instantes: ficam guardados em UTC (`timestamptz`) e aparecem no fuso de quem está vendo. As regras que rodam no servidor e dependem de "hoje" (Conta atrasada, Garantia acabando, a hora do Lembrete) usam o fuso horário da Casa. O padrão é o horário de Brasília, e o Administrador pode mudá-lo, porque o servidor não sabe o fuso de quem vai ler e o Brasil tem quatro fusos.

## Opções consideradas

- **Tudo como instante em UTC**: converter uma data do calendário para um instante faz o dia mudar conforme o fuso de quem vê.
- **"Hoje" pelo fuso do servidor**: quebraria quando a máquina estiver num fuso diferente do da Casa, como uma VPS configurada em UTC.
