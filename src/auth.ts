import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { loginSchema } from "@/lib/auth/validation";
import authConfig from "@/auth.config";

function createAuthConfig(): NextAuthConfig {
  return {
    adapter: DrizzleAdapter(getDb()),
    session: { strategy: "jwt" },
    pages: authConfig.pages,
    providers: [
      Google,
      Credentials({
        credentials: {
          email: {},
          password: {},
        },
        async authorize(credentials) {
          const parsed = loginSchema.safeParse(credentials);
          if (!parsed.success) {
            return null;
          }

          const { email, password } = parsed.data;

          const user = await getDb()
            .select()
            .from(users)
            .where(eq(users.email, email))
            .then((rows) => rows[0]);

          if (!user?.password) {
            return null;
          }

          const isValid = await verifyPassword(password, user.password);
          if (!isValid) {
            return null;
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
          };
        },
      }),
    ],
    callbacks: {
      jwt({ token, user }) {
        if (user?.id) {
          token.id = user.id;
        }
        return token;
      },
      session({ session, token }) {
        if (token.id) {
          session.user.id = token.id as string;
        }
        return session;
      },
    },
  };
}

export const { handlers, auth } = NextAuth(createAuthConfig);
