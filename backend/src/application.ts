import { Hono } from "hono";
import { adminRoutes } from "./routes/admin";
import { publicRoutes } from "./routes/public";
import { userRoutes, type Env } from "./routes/user";
import { getViewer } from "./lib/session";

export const app = new Hono<Env>();

/**
 * Perlindungan CSRF: cookie sesi SameSite=Lax, dan semua penulisan harus
 * berasal dari origin frontend (ALLOWED_ORIGINS, dipisah koma). Permintaan
 * tanpa header Origin (curl, server-ke-server) tetap lolos; browser selalu
 * mengirim Origin untuk POST lintas situs.
 */
const allowed = (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
app.use("*", async (c, next) => {
  if (c.req.method !== "GET" && c.req.method !== "HEAD" && allowed.length > 0) {
    const origin = c.req.header("origin");
    if (origin && !allowed.includes(origin)) return c.json({ ok: false, code: "forbidden" }, 403);
  }
  c.set("viewer", null);
  await next();
});

// Pengguna dibaca sekali per permintaan yang membawa cookie sesi.
app.use("*", async (c, next) => {
  c.set("viewer", await getViewer(c).catch(() => null));
  await next();
});

app.get("/", (c) => c.json({ name: "tsemicolon-api", ok: true }));
app.get("/health", (c) =>
  c.json({
    ok: true,
    // Hanya ada/tidaknya, bukan nilainya.
    env: Object.fromEntries(
      ["BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN", "DATABASE_URL", "AUTH_SECRET", "FRONTEND_URL", "ALLOWED_ORIGINS", "REVALIDATE_SECRET"].map((k) => [k, !!process.env[k]]),
    ),
  }),
);

const v1 = new Hono<Env>();
v1.route("/admin", adminRoutes);
v1.route("/", userRoutes);
v1.route("/", publicRoutes);
app.route("/api/v1", v1);

app.notFound((c) => c.json({ ok: false, code: "notFound" }, 404));
app.onError((error, c) => {
  console.error(error);
  return c.json({ ok: false, code: "serverError" }, 500);
});
