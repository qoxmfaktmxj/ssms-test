import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      enterCd: string;
      sabun: string;
      orgCd: string;
      orgNm: string;
      roleCd: string;
    };
  }

  interface User {
    enterCd: string;
    sabun: string;
    orgCd: string;
    orgNm: string;
    roleCd: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    enterCd?: string;
    sabun?: string;
    orgCd?: string;
    orgNm?: string;
    roleCd?: string;
  }
}
