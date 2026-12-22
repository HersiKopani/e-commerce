// One place for configuration (Lecture 5). Values come from .env,
// loaded by "node --env-file=.env". process.env values are always strings.
export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL,
};

if (!config.databaseUrl) {
  throw new Error("DATABASE_URL is missing. Did you copy .env.example to .env?");
}
