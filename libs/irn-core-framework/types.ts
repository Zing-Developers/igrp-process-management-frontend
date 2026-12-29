import type { Session } from "next-auth";
import type { ReactNode } from "react";

export type IRNSession = Session;
// The session is serialized to the browser: never accept the raw NextAuth JWT.
export type IRNSessionInput = Session | null;

export type IRNRootLayoutConfig = {
  session: IRNSessionInput;
  activeThemeValue?: string;
  isScaled?: boolean;
  font?: string;
  basePath?: string;
  language?: string;
  loginPath?: string;
};

export type IRNRootLayoutProps = {
  children: ReactNode;
  config: IRNRootLayoutConfig;
};
