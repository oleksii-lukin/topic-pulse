import { Id, Doc } from "../../_generated/dataModel";
import { GenericMutationCtx } from "convex/server";

/**
 * Helper functions for holiday migrations
 */

export async function checkHolidayExists(
  ctx: GenericMutationCtx<any>,
  holidayName: string,
  holidayDate: string
): Promise<boolean> {
  const existingHolidays = await ctx.db
    .query("holidays")
    .withIndex("by_date", (q) => q.eq("date", holidayDate))
    .collect();

  // Check if this specific holiday already exists on this date
  const sameHolidayExists = existingHolidays.find((h: Doc<"holidays">) => 
    h.isActive && h.name === holidayName
  );
  
  return !!sameHolidayExists;
}

export async function createHolidayIfNotExists(
  ctx: GenericMutationCtx<any>,
  holiday: {
    name: string;
    description?: string;
    icon?: string;
    image?: string;
    date: string;
    type: "holiday" | "weekend";
    color?: string;
    backgroundColor?: string;
    backgroundImage?: string;
  }
): Promise<Id<"holidays"> | null> {
  const exists = await checkHolidayExists(ctx, holiday.name, holiday.date);
  
  if (!exists) {
    const id = await ctx.db.insert("holidays", {
      ...holiday,
      isActive: true,
    });
    return id;
  }
  
  return null;
}

export async function migrateHolidays(
  ctx: GenericMutationCtx<any>,
  holidays: Array<{
    name: string;
    description?: string;
    icon?: string;
    image?: string;
    date: string;
    type: "holiday" | "weekend";
    color?: string;
    backgroundColor?: string;
    backgroundImage?: string;
  }>
): Promise<{ created: number; message: string }> {
  const createdIds: string[] = [];

  for (const holiday of holidays) {
    const id = await createHolidayIfNotExists(ctx, holiday);
    if (id) {
      createdIds.push(id);
    }
  }

  return {
    created: createdIds.length,
    message: `Migration completed. Created ${createdIds.length} new holidays.`,
  };
}
