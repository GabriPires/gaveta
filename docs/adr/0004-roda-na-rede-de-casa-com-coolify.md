# Roda na rede de casa, com Coolify e custo zero

Nesta fase, o Gaveta roda numa máquina da rede de casa, com deploy pelo Coolify, e o objetivo é não ter custo. A ida para uma VPS barata (ou um homelab), também com Coolify, só acontece quando o projeto precisar de acesso de fora de casa ou de outros usuários. Não há domínio próprio, e isso traz consequências que parecem erros sem este contexto:

- **Sem login com Google**: o Google não aceita endereço de retorno em IP da rede local nem sem HTTPS. O Better Auth já traz o provedor, e ele é ligado na VPS.
- **Sem HTTPS**: o acesso é por `http://` na rede de casa, e o cookie de sessão não leva a marca `Secure`. O HTTPS chega com o domínio.
- **E-mail pelo SMTP do Gmail**, numa conta criada só para o Gaveta e com senha de app, atrás de uma interface de envio. Os links dos e-mails só abrem na rede de casa.
- **Deploy manual**: o Coolify da rede de casa não recebe webhooks do GitHub, então o deploy é pelo botão do Coolify depois do merge na `main`.
- **Tarefas agendadas que compensam atrasos**: a máquina pode ficar desligada. Toda tarefa por horário (Lembretes, Contas geradas pela Recorrência) processa tudo o que venceu desde a última execução, e rodar duas vezes não duplica nada.
- **Backup diário, criptografado e fora da máquina**, do banco e dos Anexos, num armazenamento S3 gratuito (Cloudflare R2 ou Backblaze B2), porque o disco de uma máquina doméstica é o único lugar dos dados.

## Opções consideradas

- **Domínio próprio com Cloudflare Tunnel**: custo baixo e acesso de fora de casa, mas ainda não é necessário.
- **Tailscale Funnel**: sem custo e com endereço fixo, mas com um limite de banda que a empresa não divulga.
