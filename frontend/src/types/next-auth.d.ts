import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    username?: string;
  }
  interface Session {
    user: {
      id: string;
      username: string;
      displayName: string;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    uid?: string;
    username?: string;
    displayName?: string;
  }
}
