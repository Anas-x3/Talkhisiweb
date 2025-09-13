import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getBySheet = query({
  args: { sheetId: v.id("sheets") },
  handler: async (ctx, args) => {
    const ratings = await ctx.db
      .query("ratings")
      .withIndex("by_sheet", (q) => q.eq("sheetId", args.sheetId))
      .collect();

    return await Promise.all(
      ratings.map(async (rating) => {
        const user = await ctx.db.get(rating.userId);
        return {
          ...rating,
          user: user ? { name: user.name, email: user.email } : null,
        };
      })
    );
  },
});

export const getUserRating = query({
  args: { sheetId: v.id("sheets") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("ratings")
      .withIndex("by_sheet_user", (q) => 
        q.eq("sheetId", args.sheetId).eq("userId", userId)
      )
      .unique();
  },
});

export const rate = mutation({
  args: {
    sheetId: v.id("sheets"),
    rating: v.number(),
    comment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    if (args.rating < 1 || args.rating > 5) {
      throw new Error("التقييم يجب أن يكون بين 1 و 5");
    }

    // Check if user already rated this sheet
    const existingRating = await ctx.db
      .query("ratings")
      .withIndex("by_sheet_user", (q) => 
        q.eq("sheetId", args.sheetId).eq("userId", userId)
      )
      .unique();

    if (existingRating) {
      // Update existing rating
      await ctx.db.patch(existingRating._id, {
        rating: args.rating,
        comment: args.comment,
      });
    } else {
      // Create new rating
      await ctx.db.insert("ratings", {
        sheetId: args.sheetId,
        userId,
        rating: args.rating,
        comment: args.comment,
      });
    }

    // Update sheet's average rating
    const allRatings = await ctx.db
      .query("ratings")
      .withIndex("by_sheet", (q) => q.eq("sheetId", args.sheetId))
      .collect();

    const totalRating = allRatings.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / allRatings.length;

    await ctx.db.patch(args.sheetId, {
      rating: avgRating,
      ratingCount: allRatings.length,
    });
  },
});
