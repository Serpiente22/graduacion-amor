import { type NextRequest } from "next/server";
import { limpiarCita } from "@/lib/citas";

export const dynamic = "force-dynamic";

// Upstash Redis (o Vercel KV, que usa los mismos nombres KV_*)
const URL_DB = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const HASH = "graduacion:citas";
const MAX_CITAS = 500;

async function redis<T>(cmd: string[]): Promise<T> {
  const r = await fetch(URL_DB!, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  return ((await r.json()) as { result: T }).result;
}

const sinDB = () => Response.json({ error: "sin-db" }, { status: 503 });

export async function GET() {
  if (!URL_DB || !TOKEN) return sinDB();
  const plano = (await redis<string[] | null>(["HGETALL", HASH])) ?? [];
  const citas = [];
  for (let i = 1; i < plano.length; i += 2) {
    try {
      const c = limpiarCita(JSON.parse(plano[i]));
      if (c) citas.push(c);
    } catch {}
  }
  return Response.json({ citas });
}

export async function POST(req: NextRequest) {
  if (!URL_DB || !TOKEN) return sinDB();
  const c = limpiarCita(await req.json().catch(() => null));
  if (!c) return Response.json({ error: "cita inválida" }, { status: 400 });
  const total = await redis<number>(["HLEN", HASH]);
  if (total >= MAX_CITAS) return Response.json({ error: "demasiadas citas" }, { status: 409 });
  await redis(["HSET", HASH, c.id, JSON.stringify(c)]);
  return Response.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!URL_DB || !TOKEN) return sinDB();
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!/^[\w-]{6,40}$/.test(id)) return Response.json({ error: "id inválido" }, { status: 400 });
  await redis(["HDEL", HASH, id]);
  return Response.json({ ok: true });
}
