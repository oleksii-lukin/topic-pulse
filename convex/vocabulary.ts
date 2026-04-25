import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    word: v.string(),
    definitions: v.array(v.object({
      text: v.string(),
      language: v.string(),
      examples: v.array(v.object({
        text: v.string(),
        translation: v.optional(v.string()),
      })),
    })),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("vocabulary", {
      word: args.word,
      definitions: args.definitions,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("vocabulary"),
    word: v.optional(v.string()),
    definitions: v.optional(v.array(v.object({
      text: v.string(),
      language: v.string(),
      examples: v.array(v.object({
        text: v.string(),
        translation: v.optional(v.string()),
      })),
    }))),
  },
  handler: async (ctx, args) => {
    const { id, ...patch } = args;
    await ctx.db.patch(id, patch);
  },
});

export const remove = mutation({
  args: { id: v.id("vocabulary") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const getById = query({
  args: { id: v.id("vocabulary") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getByIds = query({
  args: { ids: v.array(v.id("vocabulary")) },
  handler: async (ctx, args) => {
    const results = await Promise.all(args.ids.map((id) => ctx.db.get(id)));
    return results.filter((r) => r !== null);
  },
});

export const upsert = mutation({
  args: {
    word: v.string(),
    definitions: v.array(v.object({
      text: v.string(),
      language: v.string(),
      examples: v.array(v.object({
        text: v.string(),
        translation: v.optional(v.string()),
      })),
    })),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("vocabulary")
      .withIndex("by_word", (q) => q.eq("word", args.word))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        definitions: args.definitions,
      });
      return existing._id;
    } else {
      return await ctx.db.insert("vocabulary", {
        word: args.word,
        definitions: args.definitions,
      });
    }
  },
});

// Operations for examples
export const addExample = mutation({
  args: {
    vocabId: v.id("vocabulary"),
    definitionIndex: v.number(),
    example: v.object({
      text: v.string(),
      translation: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const vocab = await ctx.db.get(args.vocabId);
    if (!vocab) throw new Error("Vocabulary not found");

    const definitions = [...vocab.definitions];
    if (!definitions[args.definitionIndex]) throw new Error("Definition not found");

    definitions[args.definitionIndex].examples.push(args.example);
    await ctx.db.patch(args.vocabId, { definitions });
  },
});

export const removeExample = mutation({
  args: {
    vocabId: v.id("vocabulary"),
    definitionIndex: v.number(),
    exampleIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const vocab = await ctx.db.get(args.vocabId);
    if (!vocab) throw new Error("Vocabulary not found");

    const definitions = [...vocab.definitions];
    if (!definitions[args.definitionIndex]) throw new Error("Definition not found");

    definitions[args.definitionIndex].examples.splice(args.exampleIndex, 1);
    await ctx.db.patch(args.vocabId, { definitions });
  },
});

export const updateExample = mutation({
  args: {
    vocabId: v.id("vocabulary"),
    definitionIndex: v.number(),
    exampleIndex: v.number(),
    example: v.object({
      text: v.string(),
      translation: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const vocab = await ctx.db.get(args.vocabId);
    if (!vocab) throw new Error("Vocabulary not found");

    const definitions = [...vocab.definitions];
    if (!definitions[args.definitionIndex]) throw new Error("Definition not found");

    definitions[args.definitionIndex].examples[args.exampleIndex] = args.example;
    await ctx.db.patch(args.vocabId, { definitions });
  },
});
