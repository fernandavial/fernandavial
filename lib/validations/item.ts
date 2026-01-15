import { z } from "zod";

export const itemSchema = z.object({
  nome: z.string().min(3, "Informe o nome do brinde."),
  descricao: z.string().optional(),
  qtdAtual: z.coerce.number().int().min(0),
  qtdMinima: z.coerce.number().int().min(0),
  valorUnitario: z.coerce.number().min(0),
  supplierId: z.string().min(1, "Selecione um fornecedor."),
  descontinuado: z.boolean().optional()
});

export const purchaseOrderSchema = z.object({
  itemId: z.string().min(1),
  quantidade: z.coerce.number().int().min(1),
  prazoDias: z.coerce.number().int().min(1)
});

export const stockMovementSchema = z.object({
  itemId: z.string().min(1),
  tipo: z.enum(["ENTRADA", "SAIDA", "AJUSTE"]),
  quantidade: z.coerce.number().int().min(1),
  motivo: z.string().optional()
});

export const supplierSchema = z.object({
  nome: z.string().min(3, "Informe o nome do fornecedor."),
  email: z.string().email().optional().or(z.literal("")),
  telefone: z.string().optional().or(z.literal(""))
});
