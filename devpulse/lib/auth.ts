import { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
      authorization: { params: { scope: "read:user repo" } },
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.access_token) token.accessToken = account.access_token;
      if (profile && "login" in profile) token.username = String(profile.login);
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.username = token.username;
      return session;
    },
    async signIn({ user, account, profile }) {
      if (!account?.access_token || !profile || !("id" in profile) || !("login" in profile)) return false;
      await prisma.user.upsert({
        where: { githubId: String(profile.id) },
        update: {
          username: String(profile.login),
          email: user.email,
          avatarUrl: user.image,
          accessToken: account.access_token,
        },
        create: {
          githubId: String(profile.id),
          username: String(profile.login),
          email: user.email,
          avatarUrl: user.image,
          accessToken: account.access_token,
        },
      });
      return true;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
