import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/db";
import * as authSchema from "@/db/auth-schema";

type AuthInstance = ReturnType<typeof createBetterAuth>;

let cachedAuth: AuthInstance | null = null;

function createBetterAuth() {
  const db = getDb();
  if (!db) return null;

  const defaultBaseUrl =
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  const trustedOrigins = Array.from(
    new Set(
      [
        defaultBaseUrl,
        "http://localhost:3000",
        "http://localhost:3099",
        "http://localhost:3100",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3099",
        "http://127.0.0.1:3100",
      ].filter(Boolean)
    )
  );

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: authSchema,
    }),
    secret:
      process.env.BETTER_AUTH_SECRET ||
      process.env.AUTH_SECRET ||
      "zeyra-glow-better-auth-dev-secret-change-me",
    baseURL: defaultBaseUrl,
    trustedOrigins,
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "customer",
          input: false,
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export function getAuth() {
  if (!cachedAuth) {
    cachedAuth = createBetterAuth();
  }
  return cachedAuth;
}
