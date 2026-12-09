import http from "node:http";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JsonStore } from "./store.js";

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(payload);
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;

  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      throw new HttpError(413, "Request payload too large");
    }
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Invalid JSON request body");
  }
}

function optionalFiniteNumber(value, fieldName) {
  if (value === undefined || value === null || value === "") return undefined;
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new HttpError(400, `${fieldName} must be a valid number`);
  }
  return num;
}

function sanitizeBookPayload(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Book payload must be a JSON object");
  }

  const out = {};

  if (!partial || body.title !== undefined) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) throw new HttpError(400, "Title is required");
    out.title = title;
  }

  if (!partial || body.author !== undefined) {
    const author = typeof body.author === "string" ? body.author.trim() : "";
    if (!author) throw new HttpError(400, "Author is required");
    out.author = author;
  }

  if (body.genre !== undefined) {
    out.genre = typeof body.genre === "string" && body.genre.trim() ? body.genre.trim() : undefined;
  }

  if (body.publishedYear !== undefined) {
    out.publishedYear = optionalFiniteNumber(body.publishedYear, "publishedYear");
  }

  if (body.pages !== undefined) {
    const pages = optionalFiniteNumber(body.pages, "pages");
    if (pages !== undefined && pages < 1) {
      throw new HttpError(400, "pages must be at least 1");
    }
    out.pages = pages;
  }

  if (body.rating !== undefined) {
    const rating = optionalFiniteNumber(body.rating, "rating");
    if (rating !== undefined && (rating < 0 || rating > 5)) {
      throw new HttpError(400, "rating must be between 0 and 5");
    }
    out.rating = rating;
  }

  if (body.inStock !== undefined) {
    out.inStock = Boolean(body.inStock);
  }

  if (body.coverUrl !== undefined) {
    out.coverUrl =
      typeof body.coverUrl === "string" && body.coverUrl.trim() ? body.coverUrl.trim() : undefined;
  }

  if (body.description !== undefined) {
    out.description =
      typeof body.description === "string" && body.description.trim()
        ? body.description.trim()
        : undefined;
  }

  return out;
}

function filterAndSortBooks(books, searchParams) {
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const genre = (searchParams.get("genre") ?? "").trim().toLowerCase();
  const inStockParam = searchParams.get("inStock");
  const sort = searchParams.get("sort");

  let result = books.filter((book) => {
    const matchesQ =
      !q ||
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      (book.genre && book.genre.toLowerCase().includes(q));
    const matchesGenre = !genre || genre === "all" || book.genre?.toLowerCase() === genre;
    const matchesStock = inStockParam !== "true" || book.inStock !== false;
    return matchesQ && matchesGenre && matchesStock;
  });

  if (sort === "rating") {
    result = [...result].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  } else if (sort === "newest") {
    result = [...result].sort((a, b) => (b.publishedYear ?? 0) - (a.publishedYear ?? 0));
  } else if (sort === "title") {
    result = [...result].sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === "pages") {
    result = [...result].sort(
      (a, b) => (a.pages ?? Number.MAX_SAFE_INTEGER) - (b.pages ?? Number.MAX_SAFE_INTEGER),
    );
  }

  return result;
}

export function createAppServer(store = new JsonStore()) {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      });
      res.end();
      return;
    }

    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    const method = req.method ?? "GET";

    try {
      // Health check
      if (method === "GET" && pathname === "/api/health") {
        sendJson(res, 200, { ok: true, timestamp: new Date().toISOString() });
        return;
      }

      // Catalog books
      if (method === "GET" && pathname === "/api/books") {
        const db = await store.readDb();
        sendJson(res, 200, filterAndSortBooks(db.books, url.searchParams));
        return;
      }

      if (method === "POST" && pathname === "/api/books") {
        const body = await readJsonBody(req);
        const clean = sanitizeBookPayload(body);
        const created = {
          id: crypto.randomUUID(),
          inStock: true,
          ...clean,
        };

        await store.updateDb((db) => {
          db.books.unshift(created);
          return db;
        });

        sendJson(res, 201, created);
        return;
      }

      const bookMatch = pathname.match(/^\/api\/books\/([^/]+)$/);
      if (bookMatch) {
        const bookId = decodeURIComponent(bookMatch[1]);

        if (method === "GET") {
          const db = await store.readDb();
          const book = db.books.find((b) => b.id === bookId);
          if (!book) throw new HttpError(404, "Book not found");
          sendJson(res, 200, book);
          return;
        }

        if (method === "PATCH") {
          const body = await readJsonBody(req);
          const patch = sanitizeBookPayload(body, { partial: true });
          let updated = null;

          await store.updateDb((db) => {
            const idx = db.books.findIndex((b) => b.id === bookId);
            if (idx === -1) throw new HttpError(404, "Book not found");
            updated = { ...db.books[idx], ...patch };
            db.books[idx] = updated;
            return db;
          });

          sendJson(res, 200, updated);
          return;
        }

        if (method === "DELETE") {
          await store.updateDb((db) => {
            const before = db.books.length;
            db.books = db.books.filter((b) => b.id !== bookId);
            if (db.books.length === before) throw new HttpError(404, "Book not found");
            db.savedIds = db.savedIds.filter((id) => id !== bookId);
            return db;
          });

          sendJson(res, 200, { deleted: true, id: bookId });
          return;
        }
      }

      // Saved reading list IDs
      if (method === "GET" && pathname === "/api/saved") {
        const db = await store.readDb();
        sendJson(res, 200, { savedIds: db.savedIds ?? [] });
        return;
      }

      const savedToggleMatch = pathname.match(/^\/api\/saved\/([^/]+)\/toggle$/);
      if (method === "POST" && savedToggleMatch) {
        const bookId = decodeURIComponent(savedToggleMatch[1]);
        let saved = false;
        let savedIds = [];

        await store.updateDb((db) => {
          const exists = db.books.some((b) => b.id === bookId);
          if (!exists) throw new HttpError(404, "Book not found");

          const current = new Set(db.savedIds ?? []);
          if (current.has(bookId)) {
            current.delete(bookId);
            saved = false;
          } else {
            current.add(bookId);
            saved = true;
          }
          savedIds = Array.from(current);
          db.savedIds = savedIds;
          return db;
        });

        sendJson(res, 200, { saved, savedIds });
        return;
      }

      // User profile
      if (method === "GET" && pathname === "/api/profile") {
        const db = await store.readDb();
        sendJson(res, 200, db.user);
        return;
      }

      if (method === "PUT" && pathname === "/api/profile") {
        const body = await readJsonBody(req);
        if (!body || typeof body !== "object") {
          throw new HttpError(400, "Profile payload must be an object");
        }

        const name = typeof body.name === "string" ? body.name.trim() : "";
        if (!name) throw new HttpError(400, "Name is required");

        const readingGoal = Number(body.readingGoal);
        if (!Number.isFinite(readingGoal) || readingGoal < 1 || readingGoal > 500) {
          throw new HttpError(400, "readingGoal must be between 1 and 500");
        }

        let updatedUser = null;
        await store.updateDb((db) => {
          updatedUser = {
            ...db.user,
            name,
            username: db.user.username, // Keep username locked on the server
            avatar:
              typeof body.avatar === "string" && body.avatar.trim()
                ? body.avatar.trim()
                : db.user.avatar,
            bio: typeof body.bio === "string" ? body.bio.trim() : db.user.bio,
            favoriteGenres: Array.isArray(body.favoriteGenres)
              ? body.favoriteGenres
                  .map((g) => (typeof g === "string" ? g.trim() : ""))
                  .filter(Boolean)
              : db.user.favoriteGenres,
            readingGoal,
          };
          db.user = updatedUser;
          return db;
        });

        sendJson(res, 200, updatedUser);
        return;
      }

      // User personal shelf books
      if (method === "GET" && pathname === "/api/profile/books") {
        const db = await store.readDb();
        sendJson(res, 200, db.profileBooks ?? []);
        return;
      }

      const profileBookMatch = pathname.match(/^\/api\/profile\/books\/(\d+)$/);
      if (method === "PATCH" && profileBookMatch) {
        const bookId = Number(profileBookMatch[1]);
        const body = await readJsonBody(req);
        let updatedBook = null;

        await store.updateDb((db) => {
          const idx = (db.profileBooks ?? []).findIndex((b) => b.id === bookId);
          if (idx === -1) throw new HttpError(404, "Profile book not found");

          const current = db.profileBooks[idx];
          const next = { ...current };

          if ("rating" in body) {
            if (body.rating === null || body.rating === undefined) {
              delete next.rating;
            } else {
              const r = Number(body.rating);
              if (!Number.isFinite(r) || r < 1 || r > 5) {
                throw new HttpError(400, "rating must be between 1 and 5");
              }
              next.rating = r;
            }
          }

          if (body.shelf !== undefined) {
            if (!["reading", "read", "want"].includes(body.shelf)) {
              throw new HttpError(400, "Invalid shelf");
            }
            next.shelf = body.shelf;
          }

          if (body.currentPage !== undefined) {
            const page = Number(body.currentPage);
            if (!Number.isFinite(page) || page < 0) {
              throw new HttpError(400, "currentPage must be 0 or greater");
            }
            next.currentPage = page;
          }

          db.profileBooks[idx] = next;
          updatedBook = next;
          return db;
        });

        sendJson(res, 200, updatedBook);
        return;
      }

      throw new HttpError(404, `Route not found: ${method} ${pathname}`);
    } catch (err) {
      if (err instanceof HttpError) {
        sendJson(res, err.status, { error: err.message });
        return;
      }
      console.error("[api] Unexpected error:", err);
      sendJson(res, 500, { error: "Internal server error" });
    }
  });
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  const port = Number(process.env.PORT) || 3001;
  const store = new JsonStore();

  store
    .ensureInitialized()
    .then(() => {
      const server = createAppServer(store);
      server.listen(port, () => {
        console.log(`[api] ByTheBook backend running at http://localhost:${port}`);
        console.log(`[api] Persisting data to ${store.dbPath}`);
      });
    })
    .catch((err) => {
      console.error("[api] Failed to initialize database:", err);
      process.exit(1);
    });
}
