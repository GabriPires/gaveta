import { type RespostaSaude, respostaSaudeSchema } from "@gaveta/shared";
import { api } from "@/api/client";

export async function getSaude(): Promise<RespostaSaude> {
  // O 503 também é uma resposta da API: ela está no ar, e o banco não.
  const response = await api.get("/saude", {
    validateStatus: (status) => status === 200 || status === 503,
  });
  return respostaSaudeSchema.parse(response.data);
}
