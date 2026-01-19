import { z } from "zod";

export const CreateList = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .min(3, { message: "Title is too short" }),
  boardId: z.string(),
});
