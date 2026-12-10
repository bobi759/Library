import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSeedData } from "./seedData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DB_PATH = path.join(__dirname, "data", "db.json");

export class JsonStore {
  constructor(dbPath = DEFAULT_DB_PATH) {
    this.dbPath = dbPath;
    this.writeQueue = Promise.resolve();
  }

  async ensureInitialized() {
    try {
      const raw = await readFile(this.dbPath, "utf8");
      return JSON.parse(raw);
    } catch (err) {
      if (err && typeof err === "object" && "code" in err && err.code === "ENOENT") {
        const seed = createSeedData();
        await this.writeDb(seed);
        return seed;
      }
      throw err;
    }
  }

  async readDb() {
    return this.ensureInitialized();
  }

  async writeDb(data) {
    await mkdir(path.dirname(this.dbPath), { recursive: true });
    const tempPath = `${this.dbPath}.tmp`;
    await writeFile(tempPath, JSON.stringify(data, null, 2), "utf8");
    await rename(tempPath, this.dbPath);
    return data;
  }

  /**
   * Serializes read-modify-write operations to prevent concurrent write races.
   */
  updateDb(mutator) {
    const task = this.writeQueue.then(async () => {
      const current = await this.readDb();
      const next = await mutator(structuredClone(current));
      await this.writeDb(next);
      return next;
    });

    this.writeQueue = task.catch(() => {});
    return task;
  }
}
