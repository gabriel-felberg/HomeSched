import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do cliente.").max(120),
  email: z.union([z.string().trim().email("Informe um e-mail válido.").max(254), z.literal("")]).optional(),
  phone: z.string().trim().max(40).optional(),
  address: z.string().trim().max(300).optional(),
  latitude: z.union([z.literal(""), z.coerce.number().finite().min(-90).max(90)]).optional(),
  longitude: z.union([z.literal(""), z.coerce.number().finite().min(-180).max(180)]).optional(),
  notes: z.string().trim().max(2000).optional()
});

export const schedSchema = z.object({
  title: z.string().trim().min(2, "Informe o serviço.").max(120),
  description: z.string().trim().max(2000).optional(),
  startAt: z.string().datetime({ offset: true }),
  endAt: z.string().datetime({ offset: true }),
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]).default("PENDING"),
  address: z.string().trim().max(300).optional(),
  clientId: z.string().min(1).max(64)
}).refine(v => new Date(v.endAt) > new Date(v.startAt), {
  message: "O horário final deve ser posterior ao inicial.",
  path: ["endAt"]
});

export const clientUpdateSchema = clientSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "Informe ao menos um campo para atualizar."
});
