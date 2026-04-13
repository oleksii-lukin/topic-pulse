import { mutation } from "../../_generated/server";
import { internal } from "../../_generated/api";

/**
 * International Holiday Rules Plugin
 * Contains major holidays celebrated worldwide
 */

export const migrate = mutation({
  args: {},
  handler: async (ctx) => {
    const rules = [
      // New Year's Day
      {
        name: "New Year's Day",
        description: "Celebration of the New Year",
        icon: "champagne",
        type: "holiday" as const,
        color: "#FFD700",
        backgroundColor: "bg-yellow-500/20",
        region: "international",
        rrule: "DTSTART:20240101T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Valentine's Day
      {
        name: "Valentine's Day",
        description: "Day of love and affection",
        icon: "heart",
        type: "holiday" as const,
        color: "#FF69B4",
        backgroundColor: "bg-pink-500/20",
        region: "international",
        rrule: "DTSTART:20240214T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // International Women's Day
      {
        name: "International Women's Day",
        description: "Celebrating women's achievements",
        icon: "star",
        type: "holiday" as const,
        color: "#8B4789",
        backgroundColor: "bg-purple-500/20",
        region: "international",
        rrule: "DTSTART:20240308T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Earth Day
      {
        name: "Earth Day",
        description: "Environmental protection awareness",
        icon: "globe",
        type: "holiday" as const,
        color: "#228B22",
        backgroundColor: "bg-green-500/20",
        region: "international",
        rrule: "DTSTART:20240422T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // May Day
      {
        name: "International Workers' Day",
        description: "Celebration of labor rights",
        icon: "workers",
        type: "holiday" as const,
        color: "#FF4500",
        backgroundColor: "bg-red-500/20",
        region: "international",
        rrule: "DTSTART:20240501T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // World Environment Day
      {
        name: "World Environment Day",
        description: "United Nations environmental awareness",
        icon: "leaf",
        type: "holiday" as const,
        color: "#32CD32",
        backgroundColor: "bg-green-600/20",
        region: "international",
        rrule: "DTSTART:20240605T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // International Day of Friendship
      {
        name: "International Day of Friendship",
        description: "Celebrating friendship worldwide",
        icon: "friends",
        type: "holiday" as const,
        color: "#4169E1",
        backgroundColor: "bg-blue-500/20",
        region: "international",
        rrule: "DTSTART:20240730T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // International Literacy Day
      {
        name: "International Literacy Day",
        description: "UNESCO literacy awareness",
        icon: "book",
        type: "holiday" as const,
        color: "#8B4513",
        backgroundColor: "bg-amber-500/20",
        region: "international",
        rrule: "DTSTART:20240908T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Halloween
      {
        name: "Halloween",
        description: "Traditional celebration with costumes",
        icon: "pumpkin",
        type: "holiday" as const,
        color: "#FF8C00",
        backgroundColor: "bg-orange-500/20",
        region: "international",
        rrule: "DTSTART:20241031T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // World AIDS Day
      {
        name: "World AIDS Day",
        description: "AIDS awareness and remembrance",
        icon: "ribbon",
        type: "holiday" as const,
        color: "#DC143C",
        backgroundColor: "bg-red-600/20",
        region: "international",
        rrule: "DTSTART:20241201T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Human Rights Day
      {
        name: "Human Rights Day",
        description: "UN Universal Declaration of Human Rights",
        icon: "shield",
        type: "holiday" as const,
        color: "#191970",
        backgroundColor: "bg-indigo-500/20",
        region: "international",
        rrule: "DTSTART:20241210T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Christmas Eve
      {
        name: "Christmas Eve",
        description: "Evening before Christmas Day",
        icon: "tree",
        type: "holiday" as const,
        color: "#0F7938",
        backgroundColor: "bg-green-700/20",
        region: "international",
        rrule: "DTSTART:20241224T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Christmas Day
      {
        name: "Christmas Day",
        description: "Christian celebration of Jesus' birth",
        icon: "gift",
        type: "holiday" as const,
        color: "#DC143C",
        backgroundColor: "bg-red-700/20",
        region: "international",
        rrule: "DTSTART:20241225T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // New Year's Eve
      {
        name: "New Year's Eve",
        description: "Last day of the year celebration",
        icon: "fireworks",
        type: "holiday" as const,
        color: "#FFD700",
        backgroundColor: "bg-yellow-600/20",
        region: "international",
        rrule: "DTSTART:20241231T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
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
      message: `International holiday rules migration completed. Created ${createdIds.length} new rules.`,
    };
  },
});

export const clear = mutation({
  args: {},
  handler: async (ctx) => {
    const rules = await ctx.db
      .query("holidayRules")
      .filter((q) => q.eq(q.field("region"), "international"))
      .collect();
    
    const deletedIds: string[] = [];
    
    for (const rule of rules) {
      await ctx.db.delete(rule._id);
      deletedIds.push(rule._id);
    }
    
    return {
      deleted: deletedIds.length,
      message: `International holiday rules cleared. Deleted ${deletedIds.length} rules.`,
    };
  },
});
