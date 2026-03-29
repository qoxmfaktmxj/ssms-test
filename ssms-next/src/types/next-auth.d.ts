import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      enterCd: string;
      sabun: string;
      orgCd?: string | null;
      orgNm?: string | null;
      roleCd: string;
    };
  }

  interface User {
    id: string;
    enterCd: string;
    sabun: string;
    orgCd?: string | null;
    orgNm?: string | null;
    roleCd: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    enterCd: string;
    sabun: string;
    orgCd?: string | null;
    orgNm?: string | null;
    roleCd: string;
  }
}
