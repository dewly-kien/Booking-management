import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const bookSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  author: z.string().trim().min(1, "Author is required").max(120),
  genre: z.string().trim().min(1, "Genre is required").max(60),
  year: z.coerce
    .number()
    .int("Year must be a whole number")
    .min(1000, "Year must be a 4-digit year")
    .max(new Date().getFullYear() + 1),
  description: z.string().trim().max(2000).default(""),
});

export const profileSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(80),
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
  })
  .refine((d) => !d.newPassword || d.newPassword.length >= 6, {
    message: "New password must be at least 6 characters",
    path: ["newPassword"],
  })
  .refine((d) => !d.newPassword || !!d.currentPassword, {
    message: "Current password is required to set a new password",
    path: ["currentPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type BookFormInput = z.infer<typeof bookSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;

/** Flatten zod errors into a single human-readable message. */
export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input";
}
