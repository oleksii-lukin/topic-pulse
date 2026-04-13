"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  SaveIcon,
  Delete02Icon, 
  PlusSignSquareIcon
} from "@hugeicons/core-free-icons";

interface HolidayEditorProps {
  selectedDate: string;
  holiday: Doc<"holidays"> | null;
  onHolidayChange: (holiday: Doc<"holidays"> | null) => void;
  onCancel: () => void;
  onHolidayCreated?: (holiday: Doc<"holidays">) => void;
  onHolidayDeleted?: (id: string) => void;
}

const colorOptions = [
  { value: "text-red-600", label: "Red", bg: "bg-red-600/30" },
  { value: "text-blue-600", label: "Blue", bg: "bg-blue-600/30" },
  { value: "text-green-600", label: "Green", bg: "bg-green-600/30" },
  { value: "text-yellow-600", label: "Yellow", bg: "bg-yellow-600/30" },
  { value: "text-purple-600", label: "Purple", bg: "bg-purple-600/30" },
  { value: "text-pink-600", label: "Pink", bg: "bg-pink-600/30" },
  { value: "text-orange-600", label: "Orange", bg: "bg-orange-600/30" },
  { value: "text-gray-600", label: "Gray", bg: "bg-gray-600/30" },
];

const commonIcons = [
  " celebration", " gift", " tree", " snowflake", " heart", " star", 
  " flag", " fireworks", " music", " food", " sun", " moon", " flower",
  " balloon", " cake", " bell", " lantern", " dove", " rainbow"
];

export function HolidayEditor({ 
  selectedDate, 
  holiday, 
  onHolidayChange, 
  onCancel,
  onHolidayCreated,
  onHolidayDeleted
}: HolidayEditorProps) {
  const createHoliday = useMutation(api.holidays.create);
  const updateHoliday = useMutation(api.holidays.update);
  const deleteHoliday = useMutation(api.holidays.remove);
  
  // Get all holidays for the selected date
  const allHolidaysForDate = useQuery(api.holidays.list, {
    from: selectedDate,
    to: selectedDate
  });
  
  const holidaysForDate = allHolidaysForDate || [];

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "",
    image: "",
    type: "holiday" as "holiday" | "weekend",
    color: "",
    backgroundColor: "",
    backgroundImage: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);

  useEffect(() => {
    if (holiday) {
      setFormData({
        name: holiday.name,
        description: holiday.description || "",
        icon: holiday.icon || "",
        image: holiday.image || "",
        type: holiday.type,
        color: holiday.color || "",
        backgroundColor: holiday.backgroundColor || "",
        backgroundImage: holiday.backgroundImage || "",
      });
    } else {
      // Reset for new holiday
      setFormData({
        name: "",
        description: "",
        icon: "",
        image: "",
        type: "holiday",
        color: "",
        backgroundColor: "",
        backgroundImage: "",
      });
    }
  }, [holiday]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (holiday) {
        // Update existing holiday
        await updateHoliday({
          id: holiday._id,
          ...formData,
        });
        onHolidayChange(null); // Clear to trigger refetch
      } else {
        // Create new holiday
        const newHoliday = await createHoliday({
          ...formData,
          date: selectedDate,
        });
        
        // Notify parent of new holiday
        if (onHolidayCreated && newHoliday) {
          onHolidayCreated(newHoliday);
        } else {
          // Clear selection to trigger refetch
          onHolidayChange(null);
        }
      }
    } catch (error) {
      console.error("Error saving holiday:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!holiday) return;
    
    setIsSubmitting(true);
    try {
      await deleteHoliday({ id: holiday._id });
      
      // Notify parent of deletion
      if (onHolidayDeleted) {
        onHolidayDeleted(holiday._id);
      } else {
        onHolidayChange(null);
      }
    } catch (error) {
      console.error("Error deleting holiday:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  };

  const selectedColor = colorOptions.find(c => c.value === formData.color);

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-black uppercase tracking-tight">
            {holiday ? "Edit Holiday" : "Create Holiday"}
          </h3>
          <p className="text-sm text-muted-foreground">
            {formatDate(selectedDate)}
            {holidaysForDate.length > 1 && ` (${holidaysForDate.length} events)`}
          </p>
        </div>
        
        {holiday && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            disabled={isSubmitting}
            className="gap-2 text-destructive hover:text-destructive"
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Delete
          </Button>
        )}
      </div>
      
      {/* Holiday Selector - only show when holidays exist */}
      {holidaysForDate.length > 0 && (
        <div className="mb-6 p-4 border rounded-lg bg-muted/20">
        <div className="flex items-center justify-between mb-3">
          <Label className="text-xs font-black uppercase text-muted-foreground">
            Select Event to Edit
          </Label>
          {holidaysForDate.length > 1 && (
            <span className="text-xs text-muted-foreground">
              {holidaysForDate.length} events
            </span>
          )}
        </div>
        
        {/* Show collapsed state for single holiday */}
        {holidaysForDate.length === 1 && holidaysForDate[0] && (
          <div className="flex items-center justify-between p-3 border rounded-lg bg-background">
            <div className="flex items-center gap-2">
              {holidaysForDate[0].icon && <span className="text-lg">{holidaysForDate[0].icon}</span>}
              <div>
                <div className="font-bold text-sm">{holidaysForDate[0].name}</div>
                <Badge 
                  variant={holidaysForDate[0].type === "holiday" ? "default" : "secondary"}
                  className="text-[10px] font-bold uppercase mt-1"
                >
                  {holidaysForDate[0].type}
                </Badge>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                // Reset form for new holiday
                setFormData({
                  name: "",
                  description: "",
                  icon: "",
                  image: "",
                  type: "holiday",
                  color: "",
                  backgroundColor: "",
                  backgroundImage: "",
                });
              }}
              className="gap-2"
            >
              <HugeiconsIcon icon={PlusSignSquareIcon} className="size-4" />
              Create New
            </Button>
          </div>
        )}
        
        {/* Show expanded grid for multiple holidays */}
        {holidaysForDate.length > 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {holidaysForDate.map((h: Doc<"holidays">) => (
              <button
                key={h._id}
                type="button"
                onClick={() => {
                  // Switch to editing this holiday
                  setFormData({
                    name: h.name,
                    description: h.description || "",
                    icon: h.icon || "",
                    image: h.image || "",
                    type: h.type,
                    color: h.color || "",
                    backgroundColor: h.backgroundColor || "",
                    backgroundImage: h.backgroundImage || "",
                  });
                }}
                className={`p-3 border rounded-lg text-left transition-all ${
                  holiday?._id === h._id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  {h.icon && <span className="text-lg">{h.icon}</span>}
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{h.name}</div>
                    <Badge 
                      variant={h.type === "holiday" ? "default" : "secondary"}
                      className="text-[10px] font-bold uppercase mt-1"
                    >
                      {h.type}
                    </Badge>
                  </div>
                </div>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                // Reset form for new holiday
                setFormData({
                  name: "",
                  description: "",
                  icon: "",
                  image: "",
                  type: "holiday",
                  color: "",
                  backgroundColor: "",
                  backgroundImage: "",
                });
              }}
              className={`p-3 border-2 border-dashed rounded-lg text-left transition-all flex items-center justify-center gap-2 ${
                !holiday
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <HugeiconsIcon icon={PlusSignSquareIcon} className="size-4" />
              <span className="font-bold text-sm">Create New Event</span>
            </button>
          </div>
        )}
        
        {/* Show Create New button when no holidays exist */}
        {holidaysForDate.length === 0 && (
          <div className="text-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                // Reset form for new holiday
                setFormData({
                  name: "",
                  description: "",
                  icon: "",
                  image: "",
                  type: "holiday",
                  color: "",
                  backgroundColor: "",
                  backgroundImage: "",
                });
              }}
              className="gap-2"
            >
              <HugeiconsIcon icon={PlusSignSquareIcon} className="size-4" />
              Create New Event
            </Button>
          </div>
        )}
      </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Name */}
          <div className="md:col-span-2">
            <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">
              Name *
            </Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Christmas Day"
              required
              className="font-bold"
            />
          </div>

          {/* Type */}
          <div>
            <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">
              Type
            </Label>
            <Select
              value={formData.type}
              onValueChange={(value: "holiday" | "weekend") => 
                setFormData(prev => ({ ...prev, type: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="holiday">Holiday</SelectItem>
                <SelectItem value="weekend">Weekend</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Icon */}
          <div>
            <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">
              Icon (Emoji)
            </Label>
            <div className="flex gap-2">
              <Input
                value={formData.icon}
                onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                placeholder=" celebration"
                className="font-bold"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowIconPicker(!showIconPicker)}
              >
                <HugeiconsIcon icon={PlusSignSquareIcon} className="size-4" />
              </Button>
            </div>
            
            {showIconPicker && (
              <div className="mt-2 p-3 border rounded-lg bg-muted/20">
                <div className="flex flex-wrap gap-1">
                  {commonIcons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, icon }));
                        setShowIconPicker(false);
                      }}
                      className="w-8 h-8 text-sm border rounded hover:bg-muted flex items-center justify-center"
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Color */}
          <div>
            <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">
              Color Theme
            </Label>
            <Select
              value={formData.color}
              onValueChange={(value) => {
                const color = colorOptions.find(c => c.value === value);
                setFormData(prev => ({ 
                  ...prev, 
                  color: value,
                  backgroundColor: color?.bg || ""
                }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select color" />
              </SelectTrigger>
              <SelectContent>
                {colorOptions.map((color) => (
                  <SelectItem key={color.value} value={color.value}>
                    <div className="flex items-center gap-2">
                      <div 
                        className={`w-4 h-4 rounded ${color.bg} border`}
                      />
                      {color.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Image URL */}
          <div className="md:col-span-2">
            <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">
              Background Image URL
            </Label>
            <Input
              value={formData.image}
              onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
              placeholder="https://example.com/image.jpg"
              className="font-mono text-sm"
            />
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <Label className="text-xs font-black uppercase text-muted-foreground mb-1.5 block">
              Description
            </Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe this holiday..."
              rows={3}
            />
          </div>
        </div>

        {/* Preview */}
        {(formData.name || formData.icon) && (
          <div className="p-4 border rounded-lg bg-muted/20">
            <Label className="text-xs font-black uppercase text-muted-foreground mb-3 block">
              Preview
            </Label>
            <div 
              className={`p-4 rounded-lg border-2 ${
                selectedColor?.bg || "bg-gray-100/30"
              }`}
              style={{
                backgroundImage: formData.image ? `url(${formData.image})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="flex items-center gap-3">
                {formData.icon && (
                  <span className="text-2xl">{formData.icon}</span>
                )}
                <div>
                  <h4 className={`font-bold ${selectedColor?.value || ""}`}>
                    {formData.name || "Untitled Holiday"}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(selectedDate)}
                  </p>
                </div>
              </div>
              {formData.description && (
                <p className="text-sm text-muted-foreground mt-2">
                  {formData.description}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isSubmitting}
            className="font-bold"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || !formData.name.trim()}
            className="font-black uppercase tracking-tight gap-2"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent animate-spin" />
            ) : (
              <HugeiconsIcon icon={SaveIcon} className="size-4" />
            )}
            {holiday ? "Update Holiday" : "Create Holiday"}
          </Button>
        </div>
      </form>
      
    </div>
  );
}
