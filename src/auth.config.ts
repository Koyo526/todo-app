import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

export default {
  providers: [
    Google,
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      // authorize is defined in auth.ts where bcryptjs (Node.js API) is available
      authorize: () => null,
    }),
  ],
  pages: {
    signIn: "/login",
  },
} satisfies NextAuthConfig;
