"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import { HolidayCalendar } from "@/components/admin/HolidayCalendar";
import { HolidayList } from "@/components/admin/HolidayList";
import { HolidayEditor } from "@/components/admin/HolidayEditor";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  ArrowLeft01Icon, 
  ArrowRight01Icon,
  Calendar03Icon,
  SparklesIcon,
  Delete02Icon,
  Calendar01Icon,
  Calendar02Icon,
  Calendar04Icon,
  ArrowDown01Icon,
  ArrowUp01Icon
} from "@hugeicons/core-free-icons";

export default function HolidaysPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Convex mutations for holiday management
  const clearAllHolidays = useMutation(api.holidays.clearAll);
  
  // Plugin mutations
  const migrateInternationalRules = useMutation(api["data/holidays/internationalRules"].migrate);
  const clearInternationalRules = useMutation(api["data/holidays/internationalRules"].clear);
  const migrateUSARules = useMutation(api["data/holidays/usaRules"].migrate);
  const clearUSARules = useMutation(api["data/holidays/usaRules"].clear);
  const migrateUkrainianRules = useMutation(api["data/holidays/ukrainianRules"].migrate);
  const clearUkrainianRules = useMutation(api["data/holidays/ukrainianRules"].clear);

  // Debug: Get all holidays and rules to see what's in the database
  const allHolidays = useQuery(api.holidays.getAll);
  const allRules = useQuery(api.holidays.listRules);
  
  // Initialize state from URL parameters
  const monthParam = searchParams.get('month');
  const dayParam = searchParams.get('day');
  
  const [currentDate, setCurrentDate] = useState(() => {
    if (monthParam) {
      const [year, month] = monthParam.split('-').map(Number);
      return new Date(year, month - 1, 1);
    }
    return new Date();
  });
  
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return dayParam || "";
  });
  
  const [showEditor, setShowEditor] = useState(() => !!dayParam);
  const [selectedHoliday, setSelectedHoliday] = useState<Doc<"holidays"> | null>(null);

  // Get holidays for the selected date (when URL params are present)
  const selectedDateHolidays = useQuery(api.holidays.list, {
    from: selectedDate,
    to: selectedDate
  }, selectedDate ? "skip" : undefined);

  // Derive the actual selected holiday - either from URL params or user selection
  const actualSelectedHoliday = useMemo(() => {
    // If user manually selected a holiday, use that
    if (selectedHoliday) return selectedHoliday;
    
    // If URL params are present, check if there's a holiday for that date
    if (dayParam && selectedDate && selectedDateHolidays && selectedDateHolidays.length > 0) {
      return selectedDateHolidays[0];
    }
    
    return null;
  }, [selectedHoliday, dayParam, selectedDate, selectedDateHolidays]);
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const quickActionsRef = useRef<HTMLDivElement>(null);
  
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // 1-12

  // Update URL when state changes
  useEffect(() => {
    const params = new URLSearchParams();
    
    // Update month parameter
    params.set('month', `${year}-${month.toString().padStart(2, '0')}`);
    
    // Update day parameter if selected
    if (selectedDate) {
      params.set('day', selectedDate);
    } else {
      params.delete('day');
    }
    
    // Update URL without triggering navigation
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [year, month, selectedDate]);

  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const navigateMonth = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
    
    // Clear selection if navigating away from current month
    if (selectedDate && !isDateInCurrentMonth(selectedDate)) {
      deselectDate();
    }
  };

  const isDateInCurrentMonth = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.getFullYear() === year && date.getMonth() + 1 === month;
  };

  const selectDate = (date: string, holidays?: Doc<"holidays">[]) => {
    setSelectedDate(date);
    // If there are holidays, select the first one for editing
    if (holidays && holidays.length > 0) {
      setSelectedHoliday(holidays[0]);
    } else {
      setSelectedHoliday(null);
    }
    setShowEditor(true);
  };

  
  const deselectDate = () => {
    setSelectedDate("");
    setSelectedHoliday(null);
    setShowEditor(false);
  };

  
  const handleDateSelect = (date: string, holidays?: Doc<"holidays">[]) => {
    // If clicking the same date that's already selected, unselect it
    if (selectedDate === date) {
      deselectDate();
      return;
    }
    
    selectDate(date, holidays);
  };

  const handleHolidaySelect = (holiday: Doc<"holidays">) => {
    setSelectedDate(holiday.date);
    setSelectedHoliday(holiday);
    setShowEditor(true);
  };

  const handleHolidayChange = () => {
    // Clear selected holiday to trigger refetch from calendar data
    setSelectedHoliday(null);
  };


  const handleClearAllHolidays = async () => {
    try {
      // Clear all holidays first
      const holidayResult = await clearAllHolidays();
      console.log(`Cleared ${holidayResult.deleted} holidays`);
      
      // Clear all holiday rules
      const internationalResult = await clearInternationalRules();
      const usaResult = await clearUSARules();
      const ukrainianResult = await clearUkrainianRules();
      
      console.log(`Cleared rules: ${internationalResult.deleted} international, ${usaResult.deleted} USA, ${ukrainianResult.deleted} Ukrainian`);
      
      // UI will automatically update due to Convex reactivity
    } catch (error) {
      console.error("Error clearing holidays and rules:", error);
    }
  };

  const handleMigrateInternationalRules = async () => {
    try {
      const result = await migrateInternationalRules();
      console.log(`International rules migration: ${result.message}`);
      // UI will automatically update due to Convex reactivity
    } catch (error) {
      console.error("Error migrating international rules:", error);
    }
  };

  const handleMigrateUSARules = async () => {
    try {
      const result = await migrateUSARules();
      console.log(`USA rules migration: ${result.message}`);
      // UI will automatically update due to Convex reactivity
    } catch (error) {
      console.error("Error migrating USA rules:", error);
    }
  };

  const handleMigrateUkrainianRules = async () => {
    try {
      const result = await migrateUkrainianRules();
      console.log(`Ukrainian rules migration: ${result.message}`);
      // UI will automatically update due to Convex reactivity
    } catch (error) {
      console.error("Error migrating Ukrainian rules:", error);
    }
  };


  const handleEditorCancel = () => {
    setShowEditor(false);
    if (!selectedHoliday) {
      // If we were creating a new holiday, clear the selection
      deselectDate();
    }
  };

  // Get today's date string
  const todayStr = useMemo(() => {
    const today = new Date();
    return `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
  }, []);

  // Get holidays for today (used by Jump to Today button)
  const todayHolidays = useQuery(api.holidays.list, {
    from: todayStr,
    to: todayStr
  });

  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (quickActionsRef.current && !quickActionsRef.current.contains(event.target as Node)) {
        setIsQuickActionsOpen(false);
      }
    };

    if (isQuickActionsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isQuickActionsOpen]);

  return (
    <div className="space-y-6">
      {/* Debug Section - Hidden by default, enable when needed */}
      {false && process.env.NODE_ENV === 'development' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-sm font-bold text-yellow-800 mb-2">Debug Info</h3>
          <div className="text-xs text-yellow-700 space-y-1">
            <p><strong>Total holidays in DB:</strong> {allHolidays?.length || 0}</p>
            <p><strong>Total holiday rules:</strong> {allRules?.length || 0}</p>
            <p><strong>Current month/year:</strong> {year}-{month.toString().padStart(2, '0')}</p>
            <p><strong>All holidays:</strong></p>
            <pre className="bg-yellow-100 p-2 rounded text-xs overflow-auto max-h-32">
              {JSON.stringify(allHolidays?.slice(0, 5), null, 2)}
            </pre>
            <p><strong>All rules:</strong></p>
            <pre className="bg-yellow-100 p-2 rounded text-xs overflow-auto max-h-32">
              {JSON.stringify(allRules?.slice(0, 3), null, 2)}
            </pre>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight flex items-center gap-3">
            <HugeiconsIcon icon={Calendar03Icon} className="size-8" />
            Holidays & Weekends
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage holidays and weekend planning for your platform
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {selectedDate && (
            <Badge variant="secondary" className="text-xs font-bold">
              Selected: {new Date(selectedDate).toLocaleDateString()}
            </Badge>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Navigation and Quick Actions Row - 2 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Navigation Column - Takes 2 columns, centered */}
          <div className="lg:col-span-2 flex justify-center">
            <div className="flex flex-col gap-3 p-4 bg-muted/20 rounded-lg w-fit">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateMonth(-1)}
                  className="gap-2"
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
                  Previous
                </Button>
                
                <div className="text-center">
                  <h2 className="text-xl font-black uppercase">
                    {monthNames[month - 1]} {year}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Click any day to edit or create a holiday
                  </p>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateMonth(1)}
                  className="gap-2"
                >
                  Next
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
                </Button>
              </div>
              
              <div className="flex justify-center border-t border-border pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const today = new Date();
                    setCurrentDate(today);
                    // Always select today (no toggle behavior)
                    selectDate(todayStr, todayHolidays || []);
                    // Clear URL parameters and navigate to clean URL
                    router.push(window.location.pathname);
                  }}
                  className="gap-2"
                >
                  <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
                  Jump to Today
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Actions Column - Takes 1 column, right-aligned */}
          <div className="text-right">
            <div className="relative inline-block" ref={quickActionsRef}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsQuickActionsOpen(!isQuickActionsOpen)}
                className="gap-2 bg-card border border-border"
              >
                <HugeiconsIcon icon={SparklesIcon} className="size-4" />
                Quick Actions
                <HugeiconsIcon icon={isQuickActionsOpen ? ArrowUp01Icon : ArrowDown01Icon} className="size-4" />
              </Button>
              
              {/* Dropdown Content - Absolute positioned to not affect document flow */}
              {isQuickActionsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-lg shadow-lg z-50">
                  <div className="p-4 space-y-3">
                    <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">
                      Quick Actions
                    </h3>
                    <div className="space-y-2">
                      
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          handleClearAllHolidays();
                          setIsQuickActionsOpen(false);
                        }}
                        className="w-full gap-2 justify-start"
                      >
                        <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                        Clear All Holidays
                      </Button>

                      <div className="pt-2 border-t border-border">
                        <p className="text-xs font-medium text-muted-foreground mb-2">
                          Holiday Rule Plugins
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              handleMigrateInternationalRules();
                              setIsQuickActionsOpen(false);
                            }}
                            className="w-full gap-2 justify-start"
                          >
                            <HugeiconsIcon icon={Calendar01Icon} className="size-4" />
                            International Rules
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              handleMigrateUSARules();
                              setIsQuickActionsOpen(false);
                            }}
                            className="w-full gap-2 justify-start"
                          >
                            <HugeiconsIcon icon={Calendar02Icon} className="size-4" />
                            USA Rules
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              handleMigrateUkrainianRules();
                              setIsQuickActionsOpen(false);
                            }}
                            className="w-full gap-2 justify-start"
                          >
                            <HugeiconsIcon icon={Calendar04Icon} className="size-4" />
                            Ukrainian Rules
                          </Button>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:items-stretch">
          {/* Calendar - Takes 2 columns */}
          <div className="lg:col-span-2">
            <HolidayCalendar
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
              year={year}
              month={month}
            />
          </div>

          {/* Sidebar - Takes 1 column */}
          <div className="space-y-6 flex flex-col">
            {/* Holiday List */}
            <HolidayList
              selectedDate={selectedDate}
              onHolidaySelect={handleHolidaySelect}
              year={year}
              month={month}
            />
          </div>
        </div>
      </div>

      {/* Holiday Editor */}
      {showEditor && (
        <div className="mt-6">
          <HolidayEditor
            selectedDate={selectedDate}
            holiday={actualSelectedHoliday}
            onHolidayChange={handleHolidayChange}
            onCancel={handleEditorCancel}
          />
        </div>
      )}

      {/* Instructions */}
      <div className="bg-muted/20 border border-border rounded-lg p-4">
        <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-2">
          How to Use
        </h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>Click on any day in the calendar to create or edit a holiday</li>
          <li>Navigate between months using the Previous/Next buttons</li>
          <li>Customize holidays with icons, colors, descriptions, and background images</li>
          <li>All changes are automatically saved and reflected across the platform</li>
        </ul>
      </div>
    </div>
  );
}
