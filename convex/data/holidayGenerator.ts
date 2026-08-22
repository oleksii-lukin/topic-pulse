import { internalMutation } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import { Doc } from "../_generated/dataModel";
import { RRule } from "rrule";

/**
 * Holiday Generation System
 * Uses RRule to calculate holiday dates from rules and populate the calendar
 */

export const generateNextYear = internalMutation({
  args: {},
  handler: async (ctx) => {
    const startTime = Date.now();
    let created = 0;
    let errorMsg: string | undefined;

    try {
      const rules = await ctx.db.query("holidayRules").collect();
      const currentYear = new Date().getFullYear();
      const targetYears = [currentYear, currentYear + 1];

      for (const year of targetYears) {
        for (const rule of rules) {
          if (!rule.isActive) continue;

          const date = calculateDateFromRule(rule, year);
          if (!date) continue;

          const existing = await ctx.db
            .query("holidays")
            .withIndex("by_rule_and_year", (q) => 
              q.eq("ruleId", rule._id).eq("year", year)
            )
            .first();

          if (!existing) {
            await ctx.db.insert("holidays", {
              name: rule.name,
              description: rule.description,
              icon: rule.icon,
              image: rule.image,
              date: date,
              color: rule.color,
              backgroundColor: rule.backgroundColor,
              backgroundImage: rule.backgroundImage,
              isActive: true,
              ruleId: rule._id,
              year: year,
            });
            created++;
          }
        }
      }
    } catch (err: any) {
      errorMsg = err.message;
      console.error("[generateNextYear] Error:", errorMsg);
    }

    await ctx.runMutation(internal.cronLogger.logCronRun, {
      jobName: "generate-upcoming-holidays",
      startTime,
      endTime: Date.now(),
      duration: Date.now() - startTime,
      status: errorMsg ? "failed" : "success",
      details: errorMsg ? undefined : `Created ${created} holidays`,
      error: errorMsg,
    });

    return { created, message: errorMsg ?? `Holiday generation completed. Created ${created} holidays.` };
  },
});

export const generateForYear = internalMutation({
  args: { year: v.number() },
  handler: async (ctx, args) => {
    const rules = await ctx.db.query("holidayRules").collect();
    const createdIds: string[] = [];

    for (const rule of rules) {
      if (!rule.isActive) continue;

      // Calculate date from RRule
      const date = calculateDateFromRule(rule, args.year);
      if (!date) continue;

      // Check if holiday already exists for this rule and year
      const existing = await ctx.db
        .query("holidays")
        .withIndex("by_rule_and_year", (q) => 
          q.eq("ruleId", rule._id).eq("year", args.year)
        )
        .first();

      if (!existing) {
        const holidayId = await ctx.db.insert("holidays", {
          name: rule.name,
          description: rule.description,
          icon: rule.icon,
          image: rule.image,
          date: date,
          color: rule.color,
          backgroundColor: rule.backgroundColor,
          backgroundImage: rule.backgroundImage,
          isActive: true,
          ruleId: rule._id,
          year: args.year,
        });
        createdIds.push(holidayId);
      }
    }

    return {
      created: createdIds.length,
      message: `Holiday generation completed for ${args.year}. Created ${createdIds.length} new holidays.`,
    };
  },
});

export const regenerateHolidays = internalMutation({
  args: { year: v.number() },
  handler: async (ctx, args) => {
    // First, delete all existing holidays for this year
    const existingHolidays = await ctx.db
      .query("holidays")
      .filter((q) => q.eq(q.field("year"), args.year))
      .collect();

    for (const holiday of existingHolidays) {
      await ctx.db.delete(holiday._id);
    }

    // Then regenerate all holidays for this year
    const rules = await ctx.db.query("holidayRules").collect();
    const createdIds: string[] = [];

    for (const rule of rules) {
      if (!rule.isActive) continue;

      // Calculate date from RRule
      const date = calculateDateFromRule(rule, args.year);
      if (!date) continue;

      const holidayId = await ctx.db.insert("holidays", {
        name: rule.name,
        description: rule.description,
        icon: rule.icon,
        image: rule.image,
        date: date,
        color: rule.color,
        backgroundColor: rule.backgroundColor,
        backgroundImage: rule.backgroundImage,
        isActive: true,
        ruleId: rule._id,
        year: args.year,
      });
      createdIds.push(holidayId);
    }

    return {
      deleted: existingHolidays.length,
      created: createdIds.length,
      message: `Holiday regeneration completed for ${args.year}. Deleted ${existingHolidays.length} and created ${createdIds.length} holidays.`,
    };
  },
});

/**
 * Helper function to calculate date from RRule
 */
function calculateDateFromRule(rule: Doc<"holidayRules">, year: number): string | null {
  try {
    // Parse the RRule string
    const rruleString = rule.rrule;
    
    // Create RRule instance
    const ruleObj = RRule.fromString(rruleString);
    
    // Set the start date to the beginning of the target year
    const startDate = new Date(year, 0, 1);
    ruleObj.options.dtstart = startDate;
    
    // Get all occurrences for this year
    const occurrences = ruleObj.between(
      new Date(year, 0, 1),
      new Date(year + 1, 0, 1)
    );
    
    if (occurrences.length === 0) return null;
    
    // Return the first occurrence formatted as YYYY-MM-DD
    const date = occurrences[0];
    const yearStr = date.getFullYear();
    const monthStr = (date.getMonth() + 1).toString().padStart(2, '0');
    const dayStr = date.getDate().toString().padStart(2, '0');
    
    return `${yearStr}-${monthStr}-${dayStr}`;
  } catch (error) {
    console.error(`Error calculating date for rule ${rule.name}:`, error);
    return null;
  }
}
