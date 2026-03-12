"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { registerSchema } from "@/lib/auth/validation";

type RegisterResult =
  | { success: true }
  | { success: false; error: string };

export async function registerUser(formData: FormData): Promise<RegisterResult> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: "入力内容に誤りがあります。" };
  }

  const { name, email, password } = parsed.data;

  const existing = await getDb()
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .then((rows) => rows[0]);

  if (existing) {
    return { success: false, error: "このメールアドレスは既に登録されています。" };
  }

  const hashedPassword = await hashPassword(password);

  await getDb().insert(users).values({
    name,
    email,
    password: hashedPassword,
  });

  return { success: true };
}
