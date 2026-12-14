import http from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = JSON.parse(readFileSync(path.join(__dirname, "data", "db.json"), "utf8"));

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(res, status, data) {
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

function postSummary(post) {
  const { slug, title, category, excerpt, publishedAt } = post;
  const books = post.picks.map((pick) => findBook(pick.bookId)).filter(Boolean);
  return {
    slug,
    title,
    category,
    excerpt,
    publishedAt,
    curator: findCurator(post.curatorId),
    bookCount: books.length,
    previewBooks: books
      .slice(0, 3)
      .map(({ id, title, author, coverUrl }) => ({ id, title, author, coverUrl })),
  };
}

function postDetail({ curatorId, picks, ...post }) {
  return {
    ...post,
    curator: findCurator(curatorId),
    picks: picks
      .map(({ bookId, comment }) => ({ book: findBook(bookId), comment }))
      .filter((pick) => pick.book),
  };
}

const findBook = (id) => db.books.find((b) => b.id === id);
const findCurator = (id) => db.curators.find((c) => c.id === id);

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, headers);
    return res.end();
  }

  const pathname = (req.url ?? "/").split("?")[0].replace(/\/+$/, "") || "/";

  if (req.method === "GET" && pathname === "/api/books") {
    return json(res, 200, db.books);
  }

  if (req.method === "POST" && pathname === "/api/books") {
    const body = await readBody(req);
    const created = { id: String(Date.now()), ...body };
    db.books.unshift(created);
    return json(res, 201, created);
  }

  if (req.method === "GET" && pathname === "/api/saved") {
    return json(res, 200, { savedIds: db.savedIds });
  }

  const toggleMatch = pathname.match(/^\/api\/saved\/([^/]+)\/toggle$/);
  if (req.method === "POST" && toggleMatch) {
    const id = decodeURIComponent(toggleMatch[1]);
    const exists = db.savedIds.includes(id);
    db.savedIds = exists ? db.savedIds.filter((item) => item !== id) : [...db.savedIds, id];
    return json(res, 200, { saved: !exists, savedIds: db.savedIds });
  }

  if (req.method === "GET" && pathname === "/api/profile") {
    return json(res, 200, db.user);
  }

  if (req.method === "PUT" && pathname === "/api/profile") {
    const body = await readBody(req);
    db.user = { ...db.user, ...body, username: db.user.username };
    return json(res, 200, db.user);
  }

  if (req.method === "GET" && pathname === "/api/profile/books") {
    return json(res, 200, db.profileBooks);
  }

  const profileBookMatch = pathname.match(/^\/api\/profile\/books\/(\d+)$/);
  if (req.method === "PATCH" && profileBookMatch) {
    const id = Number(profileBookMatch[1]);
    const body = await readBody(req);
    const book = db.profileBooks.find((b) => b.id === id);
    if (!book) return json(res, 404, { error: "Not found" });

    if (body.rating === null) delete book.rating;
    else if (body.rating !== undefined) book.rating = body.rating;
    if (body.shelf !== undefined) book.shelf = body.shelf;
    if (body.currentPage !== undefined) book.currentPage = body.currentPage;

    return json(res, 200, book);
  }

  if (req.method === "GET" && pathname === "/api/posts") {
    const newestFirst = [...db.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    return json(res, 200, newestFirst.map(postSummary));
  }

  const postMatch = pathname.match(/^\/api\/posts\/([^/]+)$/);
  if (req.method === "GET" && postMatch) {
    const post = db.posts.find((p) => p.slug === postMatch[1]);
    if (!post) return json(res, 404, { error: "Post not found" });
    return json(res, 200, postDetail(post));
  }

  return json(res, 404, { error: "Not found" });
});

const port = Number(process.env.PORT) || 3001;
server.listen(port, () => {
});
