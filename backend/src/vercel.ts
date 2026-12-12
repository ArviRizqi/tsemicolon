import { handle } from "@hono/node-server/vercel";
import { app } from "./application";

export default handle(app);
