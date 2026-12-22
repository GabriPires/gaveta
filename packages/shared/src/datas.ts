import { z } from "zod";

/**
 * Uma data do calendário (AAAA-MM-DD), sem hora nem fuso (ADR 0013). O ano
 * digitado com dois dígitos num campo de data chega como 0026: antes de 1900 é
 * engano, e não um registro antigo.
 */
export const dataSchema = z.iso
  .date("Informe a data.")
  .refine((data) => data >= "1900-01-01", "Confira o ano da data.");
