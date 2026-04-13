import { mutation } from "../../_generated/server";
import { internal } from "../../_generated/api";

/**
 * Ukrainian Holiday Rules Plugin
 * Contains national holidays and major Ukrainian celebrations
 */

export const migrate = mutation({
  args: {},
  handler: async (ctx) => {
    const rules = [
      // Ukrainian Independence Day
      {
        name: "Ukrainian Independence Day",
        description: "Independence from Soviet Union",
        icon: "flag",
        type: "holiday" as const,
        color: "#0057B7",
        backgroundColor: "bg-blue-600/20",
        region: "ukraine",
        rrule: "DTSTART:20240824T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Ukrainian Constitution Day
      {
        name: "Ukrainian Constitution Day",
        description: "Adoption of Ukrainian Constitution",
        icon: "document",
        type: "holiday" as const,
        color: "#FFD700",
        backgroundColor: "bg-yellow-500/20",
        region: "ukraine",
        rrule: "DTSTART:20240628T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Ukrainian Unity Day
      {
        name: "Ukrainian Unity Day",
        description: "Unity of Eastern and Western Ukraine",
        icon: "heart",
        type: "holiday" as const,
        color: "#0057B7",
        backgroundColor: "bg-blue-500/20",
        region: "ukraine",
        rrule: "DTSTART:20240122T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Defender of Ukraine Day
      {
        name: "Defender of Ukraine Day",
        description: "Military defenders of Ukraine",
        icon: "star",
        type: "holiday" as const,
        color: "#DC143C",
        backgroundColor: "bg-red-600/20",
        region: "ukraine",
        rrule: "DTSTART:20241001T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // International Workers' Day (Ukraine)
      {
        name: "International Workers' Day (Ukraine)",
        description: "Labor rights celebration",
        icon: "workers",
        type: "holiday" as const,
        color: "#FF4500",
        backgroundColor: "bg-red-500/20",
        region: "ukraine",
        rrule: "DTSTART:20240501T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Victory Day over Nazism
      {
        name: "Victory Day over Nazism",
        description: "World War II victory celebration",
        icon: "star",
        type: "holiday" as const,
        color: "#FF4500",
        backgroundColor: "bg-red-700/20",
        region: "ukraine",
        rrule: "DTSTART:20240509T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Orthodox Christmas Eve
      {
        name: "Orthodox Christmas Eve",
        description: "Traditional Christmas celebration",
        icon: "tree",
        type: "holiday" as const,
        color: "#0F7938",
        backgroundColor: "bg-green-700/20",
        region: "ukraine",
        rrule: "DTSTART:20240106T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Orthodox Christmas
      {
        name: "Orthodox Christmas",
        description: "Traditional Christmas celebration",
        icon: "gift",
        type: "holiday" as const,
        color: "#DC143C",
        backgroundColor: "bg-red-700/20",
        region: "ukraine",
        rrule: "DTSTART:20240107T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Orthodox New Year
      {
        name: "Orthodox New Year",
        description: "Traditional New Year celebration",
        icon: "champagne",
        type: "holiday" as const,
        color: "#FFD700",
        backgroundColor: "bg-yellow-600/20",
        region: "ukraine",
        rrule: "DTSTART:20240114T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
    ];

    const createdIds: string[] = [];

    for (const rule of rules) {
      // Check if rule already exists
      const existing = await ctx.db
        .query("holidayRules")
        .filter((q) => 
          q.and(
            q.eq(q.field("region"), rule.region),
            q.eq(q.field("name"), rule.name)
          )
        )
        .first();

      if (!existing) {
        const id = await ctx.db.insert("holidayRules", rule);
        createdIds.push(id);
      }
    }

    // Auto-generate holidays for current year AND next year after inserting rules
    if (createdIds.length > 0) {
      const currentYear = new Date().getFullYear();
      const nextYear = currentYear + 1;
      
      // Generate for current year
      await ctx.scheduler.runAfter(0, internal.data.holidayGenerator.generateForYear, { year: currentYear });
      // Generate for next year
      await ctx.scheduler.runAfter(0, internal.data.holidayGenerator.generateForYear, { year: nextYear });
    }

    return {
      created: createdIds.length,
      message: `Ukrainian holiday rules migration completed. Created ${createdIds.length} new rules.`,
    };
  },
});

export const clear = mutation({
  args: {},
  handler: async (ctx) => {
    const rules = await ctx.db
      .query("holidayRules")
      .filter((q) => q.eq(q.field("region"), "ukraine"))
      .collect();
    
    const deletedIds: string[] = [];
    
    for (const rule of rules) {
      await ctx.db.delete(rule._id);
      deletedIds.push(rule._id);
    }
    
    return {
      deleted: deletedIds.length,
      message: `Ukrainian holiday rules cleared. Deleted ${deletedIds.length} rules.`,
    };
  },
});
