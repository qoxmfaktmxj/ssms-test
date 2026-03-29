import bcrypt from "bcrypt";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { prisma } from "@/lib/db";
import { loginSchema } from "@/types/employee";

export const { handlers, signIn, signOut, auth } = NextAuth({
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      name: "SSMS Credentials",
      credentials: {
        enterCd: { label: "Enterprise Code", type: "text" },
        sabun: { label: "Sabun", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: {
            enterCd: parsed.data.enterCd,
            sabun: parsed.data.sabun,
            useYn: "Y",
          },
        });

        if (!user) {
          return null;
        }

        const passwordMatches = await bcrypt.compare(
          parsed.data.password,
          user.password,
        );

        if (!passwordMatches) {
          return null;
        }

        return {
          id: user.id,
          enterCd: user.enterCd,
          sabun: user.sabun,
          name: user.name,
          orgCd: user.orgCd ?? "",
          orgNm: user.orgNm ?? "",
          roleCd: user.roleCd,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.enterCd = user.enterCd;
        token.sabun = user.sabun;
        token.orgCd = user.orgCd;
        token.orgNm = user.orgNm;
        token.roleCd = user.roleCd;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.enterCd = String(token.enterCd ?? "");
        session.user.sabun = String(token.sabun ?? "");
        session.user.orgCd = String(token.orgCd ?? "");
        session.user.orgNm = String(token.orgNm ?? "");
        session.user.roleCd = String(token.roleCd ?? "");
      }

      return session;
    },
    authorized({ auth: session, request }) {
      const pathname = request.nextUrl.pathname;
      const isAuthed = Boolean(session?.user);
      const isPublic =
        pathname === "/login" ||
        pathname.startsWith("/api/auth") ||
        pathname.startsWith("/_next") ||
        pathname === "/favicon.ico";

      if (isPublic) {
        return true;
      }

      return isAuthed;
    },
  },
});
