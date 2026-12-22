import { schema } from "./schema";
import { seed } from "./seed";

export type Row = Record<string, any>;
export type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

type Db = { query: Query; transaction: (fn: (q: Query) => Promise<void>) => Promise<void> };

async function connect(): Promise<Db> {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
    // Neon boşta kalan bağlantıyı kapatır. Dinlenmeyen hata sunucuyu düşürür; havuz sonraki sorguda yeniden bağlanır.
    pool.on("error", (error) => console.warn("Veritabanı bağlantısı kapandı:", error.message));
    return {
      query: async (text, params) => (await pool.query(text, params as any[])).rows,
      transaction: async (fn) => {
        const client = await pool.connect();
        try {
          await client.query("begin");
          await fn(async (text, params) => (await client.query(text, params as any[])).rows);
          await client.query("commit");
        } catch (error) {
          await client.query("rollback");
          throw error;
        } finally {
          client.release();
        }
      },
    };
  }

  if (process.env.VERCEL) throw new Error("DATABASE_URL tanımlı değil.");

  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("node:fs");
  mkdirSync(".data", { recursive: true });
  const lite = await PGlite.create(".data/pg");
  return {
    query: async (text, params) => (await lite.query<Row>(text, params as any[])).rows,
    transaction: async (fn) => {
      await lite.transaction(async (tx) => {
        await fn(async (text, params) => (await tx.query<Row>(text, params as any[])).rows);
      });
    },
  };
}

async function open(): Promise<Db> {
  const db = await connect();
  const [{ ready }] = await db.query("select to_regclass('public.settings') is not null as ready");
  if (!ready) {
    await db.transaction(async (q) => {
      // Aynı anda açılan iki sunucunun kurulumu iki kez yapmasını engeller.
      await q("select pg_advisory_xact_lock(4215)");
      const [{ done }] = await q("select to_regclass('public.settings') is not null as done");
      if (done) return;
      for (const statement of schema) await q(statement);
      await seed(q);
    });
  }
  return db;
}

// Geliştirme sırasında modül yeniden yüklense de tek bağlantı kalsın.
const store = globalThis as unknown as { mutabikDb?: Promise<Db> };

export const query: Query = async (text, params) => {
  store.mutabikDb ??= open().catch((error) => {
    store.mutabikDb = undefined;
    throw error;
  });
  return (await store.mutabikDb).query(text, params);
};
