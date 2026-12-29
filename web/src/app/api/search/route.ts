import { z } from "zod";
import { movies } from "@/lib/catalogue";
import { createSearch } from "@/lib/search";

const search = createSearch(movies);

const querySchema = z.string().trim().min(1).max(100);

export type SearchResult = ReturnType<typeof toResult>;

/** Only what the search box shows. */
function toResult({ slug, title, year, genres }: (typeof movies)[number]) {
  return { slug, title, year, genre: genres[0] };
}

/** GET /api/search?q=heat returns up to 8 movies, best match first. */
export function GET(request: Request) {
  const query = querySchema.safeParse(new URL(request.url).searchParams.get("q"));
  if (!query.success) {
    return Response.json({ error: "q must be 1 to 100 characters long" }, { status: 400 });
  }

  return Response.json(search(query.data).map(toResult), {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=86400" },
  });
}
