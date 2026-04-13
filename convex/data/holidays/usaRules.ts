import { mutation } from "../../_generated/server";
import { internal } from "../../_generated/api";

/**
 * USA Holiday Rules Plugin
 * Contains federal holidays and major US celebrations
 */

export const migrate = mutation({
  args: {},
  handler: async (ctx) => {
    const rules = [
      // Martin Luther King Jr. Day
      {
        name: "Martin Luther King Jr. Day",
        description: "Celebration of civil rights leader",
        icon: "star",
        type: "holiday" as const,
        color: "#4169E1",
        backgroundColor: "bg-blue-600/20",
        region: "usa",
        rrule: "DTSTART:20240115T000000Z\nRRULE:FREQ=YEARLY;BYDAY=3MO;BYMONTH=1",
        isActive: true,
      },
      // Presidents' Day
      {
        name: "Presidents' Day",
        description: "Washington's Birthday",
        icon: "crown",
        type: "holiday" as const,
        color: "#8B4513",
        backgroundColor: "bg-amber-600/20",
        region: "usa",
        rrule: "DTSTART:20240219T000000Z\nRRULE:FREQ=YEARLY;BYDAY=3MO;BYMONTH=2",
        isActive: true,
      },
      // Memorial Day
      {
        name: "Memorial Day",
        description: "Honoring military personnel who died in service",
        icon: "flag",
        type: "holiday" as const,
        color: "#DC143C",
        backgroundColor: "bg-red-600/20",
        region: "usa",
        rrule: "DTSTART:20240527T000000Z\nRRULE:FREQ=YEARLY;BYDAY=-1MO;BYMONTH=5",
        isActive: true,
      },
      // Juneteenth
      {
        name: "Juneteenth",
        description: "Celebration of the end of slavery",
        icon: "star",
        type: "holiday" as const,
        color: "#FF4500",
        backgroundColor: "bg-red-500/20",
        region: "usa",
        rrule: "DTSTART:20240619T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Independence Day
      {
        name: "Independence Day",
        description: "Declaration of Independence",
        icon: "flag",
        type: "holiday" as const,
        color: "#FF4500",
        backgroundColor: "bg-red-700/20",
        region: "usa",
        rrule: "DTSTART:20240704T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Labor Day
      {
        name: "Labor Day",
        description: "Celebration of workers' contributions",
        icon: "workers",
        type: "holiday" as const,
        color: "#FF8C00",
        backgroundColor: "bg-orange-600/20",
        region: "usa",
        rrule: "DTSTART:20240902T000000Z\nRRULE:FREQ=YEARLY;BYDAY=1MO;BYMONTH=9",
        isActive: true,
      },
      // Columbus Day / Indigenous Peoples' Day
      {
        name: "Columbus Day / Indigenous Peoples' Day",
        description: "Historical exploration and indigenous recognition",
        icon: "globe",
        type: "holiday" as const,
        color: "#8B4513",
        backgroundColor: "bg-amber-500/20",
        region: "usa",
        rrule: "DTSTART:20241014T000000Z\nRRULE:FREQ=YEARLY;BYDAY=2MO;BYMONTH=10",
        isActive: true,
      },
      // Veterans Day
      {
        name: "Veterans Day",
        description: "Honoring military veterans",
        icon: "star",
        type: "holiday" as const,
        color: "#4169E1",
        backgroundColor: "bg-blue-700/20",
        region: "usa",
        rrule: "DTSTART:20241111T000000Z\nRRULE:FREQ=YEARLY;INTERVAL=1",
        isActive: true,
      },
      // Thanksgiving Day
      {
        name: "Thanksgiving Day",
        description: "Harvest celebration",
        icon: "turkey",
        type: "holiday" as const,
        color: "#FF8C00",
        backgroundColor: "bg-orange-500/20",
        region: "usa",
        rrule: "DTSTART:20241128T000000Z\nRRULE:FREQ=YEARLY;BYDAY=4TH;BYMONTH=11",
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
      message: `USA holiday rules migration completed. Created ${createdIds.length} new rules.`,
    };
  },
});

export const clear = mutation({
  args: {},
  handler: async (ctx) => {
    const rules = await ctx.db
      .query("holidayRules")
      .filter((q) => q.eq(q.field("region"), "usa"))
      .collect();
    
    const deletedIds: string[] = [];
    
    for (const rule of rules) {
      await ctx.db.delete(rule._id);
      deletedIds.push(rule._id);
    }
    
    return {
      deleted: deletedIds.length,
      message: `USA holiday rules cleared. Deleted ${deletedIds.length} rules.`,
    };
  },
});
