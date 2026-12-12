import "dotenv/config";
import { config } from "dotenv";
import { serve } from "@hono/node-server";

config({ path: ".env.local", quiet: true });
const { app } = await import("./application");

const port = Number(process.env.PORT ?? 4000);
serve({ fetch: app.fetch, port, hostname: process.env.HOST ?? "0.0.0.0" }, (info) => {
  console.log(`API Tsemicolon di http://localhost:${info.port}`);
});
