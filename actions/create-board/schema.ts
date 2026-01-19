import { z } from "zod";

export const CreateBoard = z.object({
  title: z
    .string()
    .trim()
    .min(1, "O título é obrigatório")
    .min(3, { message: "O título é muito curto." }),
  image: z.string().trim().min(1, "A imagem é obrigatória"),
});
