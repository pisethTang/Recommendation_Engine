import { z } from "zod";
import scoresJson from "../../data/scores.json";

const share = z.number().min(0).max(1);

/** The heights of a curve at 0%, 2%, 4% and so on, up to 100%. */
const curve = z.array(share).length(51);

const modelSchema = z.object({
  /** How often one hidden favourite is among the first ten recommendations. */
  hitRate: share,
  /** How many different movies it recommends, over all the pages. */
  moviesPicked: z.number().int().positive(),
  /** How many stars the predictions are off by. A big miss counts for more than two small ones. */
  rmse: z.number().positive(),
  /** Of one liked and one disliked movie, how often it puts the liked one first. */
  rocArea: share,
  /** Liked movies found, for each share of the disliked ones picked by mistake. */
  roc: curve,
  /** Picks that were liked, for each share of the liked movies found. */
  precisionRecall: curve,
});

const scoresSchema = z.object({
  /** People whose ratings were partly hidden from the models. */
  people: z.number().int().positive(),
  /** Hidden ratings that gave the final scores. */
  ratings: z.number().int().positive(),
  models: z.object({
    none: modelSchema,
    content: modelSchema,
    item: modelSchema,
    svd: modelSchema,
    hybrid: modelSchema,
  }),
  blends: z.array(z.object({ contentShare: share, rmse: z.number().positive() })).min(1),
});

/** Checks the data file, so a mistake in it stops the build. */
export const { people, ratings, models, blends } = scoresSchema.parse(scoresJson);

/** How much of the hybrid comes from facts: the blend with the closest predictions. */
export const { contentShare } = blends.reduce((best, blend) => (blend.rmse < best.rmse ? blend : best));
