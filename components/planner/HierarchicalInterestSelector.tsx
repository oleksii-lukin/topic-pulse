'use client';

import { useState, useMemo, useEffect } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id, Doc } from '@/convex/_generated/dataModel';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon, Add01Icon } from '@hugeicons/core-free-icons';

type Interest = Doc<"interests">;
type Event = Doc<"events">;

interface HierarchicalInterestSelectorProps {
  selectedInterestId: Id<'interests'> | '';
  onInterestChange: (interestId: Id<'interests'> | '') => void;
  role: 'main' | 'modifier';
  dayEvents: Event[];
  disabled?: boolean;
}

export function HierarchicalInterestSelector({
  selectedInterestId,
  onInterestChange,
  role,
  dayEvents,
  disabled = false,
}: HierarchicalInterestSelectorProps) {
  const allInterests = useQuery(api.interests.list) || [];
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateNew, setShowCreateNew] = useState(false);

  // Build hierarchical tiers based on role and day events
  const tiers = useMemo(() => {
    const mainEvents = dayEvents.filter(e => e.role === 'main').sort((a, b) => a.start - b.start);
    const modEvents = dayEvents.filter(e => e.role === 'modifier').sort((a, b) => a.start - b.start);

    const level1Ids = new Set(mainEvents.map(e => e.interestId));
    const level2Ids = new Set(modEvents.map(e => e.interestId));

    // Role-based tier prioritization
    let prioritizedInterests: Interest[] = [];
    let otherInterests: Interest[] = [];

    if (role === 'main') {
      // For main role: prioritize top-level interests and recent main pulses
      prioritizedInterests = [
        ...mainEvents.map(e => {
          const interest = allInterests.find(i => i._id === e.interestId);
          return interest ? { ...interest, _priority: 'recent-main' as const } : null;
        }).filter(Boolean) as (Interest & { _priority: 'recent-main' })[],
        ...allInterests.filter(i => !i.parentInterestIds || i.parentInterestIds.length === 0)
          .sort((a, b) => (b.lastActivatedAsMainAt || 0) - (a.lastActivatedAsMainAt || 0))
          .slice(0, 10)
          .map(i => ({ ...i, _priority: 'top-level' as const }))
      ];
      otherInterests = allInterests.filter(i => 
        i.parentInterestIds && i.parentInterestIds.length > 0 &&
        !prioritizedInterests.some(p => p._id === i._id)
      );
    } else {
      // For modifier role: prioritize lower-tier interests and recent modifiers
      prioritizedInterests = [
        ...modEvents.map(e => {
          const interest = allInterests.find(i => i._id === e.interestId);
          return interest ? { ...interest, _priority: 'recent-modifier' as const } : null;
        }).filter(Boolean) as (Interest & { _priority: 'recent-modifier' })[],
        ...allInterests.filter(i => i.parentInterestIds && i.parentInterestIds.length > 0)
          .sort((a, b) => (b.lastActivatedAsModifierAt || 0) - (a.lastActivatedAsModifierAt || 0))
          .slice(0, 10)
          .map(i => ({ ...i, _priority: 'lower-tier' as const }))
      ];
      otherInterests = allInterests.filter(i => 
        (!i.parentInterestIds || i.parentInterestIds.length === 0) &&
        !prioritizedInterests.some(p => p._id === i._id)
      );
    }

    return {
      prioritized: prioritizedInterests,
      others: otherInterests
    };
  }, [allInterests, dayEvents, role]);

  // Filter interests based on search
  const filteredInterests = useMemo(() => {
    if (!searchQuery.trim()) return tiers;

    const query = searchQuery.toLowerCase();
    
    // Search ALL interests, not just tier-filtered ones
    const allFilteredInterests = allInterests.filter(interest => 
      interest.name.toLowerCase().includes(query) ||
      interest.description?.toLowerCase().includes(query) ||
      interest.slug.toLowerCase().includes(query)
    );

    // Separate into prioritized vs others based on the original tier logic
    const prioritized = allFilteredInterests.filter(interest => 
      tiers.prioritized.some(p => p._id === interest._id)
    );
    const others = allFilteredInterests.filter(interest => 
      !tiers.prioritized.some(p => p._id === interest._id)
    );

    return {
      prioritized,
      others
    };
  }, [tiers, searchQuery, allInterests]);

  // Check if search query matches any existing interest
  const hasExactMatch = useMemo(() => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return allInterests.some(interest => 
      interest.name.toLowerCase() === query ||
      interest.slug.toLowerCase() === query
    );
  }, [searchQuery, allInterests]);

  const handleInterestSelect = (interestId: Id<'interests'>) => {
    onInterestChange(interestId);
    setSearchQuery('');
  };

  const handleCreateNew = () => {
    // This would typically open a dialog or call a mutation to create a new interest
    // For now, we'll just clear the selection and let the user know
    setShowCreateNew(true);
    onInterestChange('' as Id<'interests'>);
  };

  const getTierLabel = (priority?: string) => {
    switch (priority) {
      case 'recent-main':
        return 'Recent Main Pulses';
      case 'recent-modifier':
        return 'Recent Modifiers';
      case 'top-level':
        return 'Top-Level Interests';
      case 'lower-tier':
        return 'Lower-Tier Interests';
      default:
        return role === 'main' ? 'Other Interests' : 'Top-Level Interests';
    }
  };

  const getTierColor = (priority?: string) => {
    switch (priority) {
      case 'recent-main':
        return 'bg-primary/5 border-primary/10';
      case 'recent-modifier':
        return 'bg-amber-500/5 border-amber-500/10';
      case 'top-level':
        return 'bg-blue-500/5 border-blue-500/10';
      case 'lower-tier':
        return 'bg-purple-500/5 border-purple-500/10';
      default:
        return 'bg-muted/20 border-border';
    }
  };

  return (
    <div className="space-y-4">
      <Label className="text-xs font-black uppercase text-muted-foreground">
        Target Interest (Hierarchical Selection)
      </Label>

      {/* Search Input */}
      <div className="relative">
        <HugeiconsIcon icon={Search01Icon} className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search interests or type to create new..."
          className="pl-10 font-bold"
          disabled={disabled}
        />
      </div>

      {/* Create New Option */}
      {searchQuery.trim() && !hasExactMatch && (
        <div className="p-3 border rounded-lg bg-indigo-500/5 border-indigo-500/20">
          <Button
            type="button"
            variant="ghost"
            onClick={handleCreateNew}
            className="w-full justify-start h-auto p-2 text-left"
            disabled={disabled}
          >
            <HugeiconsIcon icon={Add01Icon} className="size-4 mr-2 text-indigo-600" />
            <div>
              <div className="font-bold text-indigo-600">Create "{searchQuery}"</div>
              <div className="text-xs text-muted-foreground">Add as a new interest</div>
            </div>
          </Button>
        </div>
      )}

      {/* Prioritized Interests */}
      {filteredInterests.prioritized.length > 0 && (
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase text-primary/60 tracking-widest">
            {getTierLabel((filteredInterests.prioritized[0] as any)._priority)}
          </span>
          <div className={`flex flex-wrap gap-2 p-3 border rounded-lg ${getTierColor((filteredInterests.prioritized[0] as any)._priority)}`}>
            {filteredInterests.prioritized.map((interest) => (
              <button
                key={interest._id}
                type="button"
                onClick={() => handleInterestSelect(interest._id)}
                disabled={disabled}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                  selectedInterestId === interest._id
                    ? 'bg-primary text-primary-foreground border-primary shadow-md scale-105'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {interest.icon} {interest.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Other Interests */}
      {filteredInterests.others.length > 0 && (
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest">
            {getTierLabel()}
          </span>
          <div className={`flex flex-wrap gap-1.5 p-3 border rounded-lg bg-muted/20 max-h-32 overflow-y-auto`}>
            {filteredInterests.others.map((interest) => (
              <button
                key={interest._id}
                type="button"
                onClick={() => handleInterestSelect(interest._id)}
                disabled={disabled}
                className={`px-2 py-1 rounded-full text-[10px] font-bold transition-all border ${
                  selectedInterestId === interest._id
                    ? 'bg-muted-foreground text-background border-muted-foreground'
                    : 'bg-background text-muted-foreground border-border hover:border-muted-foreground/30'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {interest.icon} {interest.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {searchQuery.trim() && filteredInterests.prioritized.length === 0 && filteredInterests.others.length === 0 && hasExactMatch && (
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground">No interests found matching "{searchQuery}"</p>
        </div>
      )}

      {/* Selected Interest Display */}
      {selectedInterestId && !searchQuery && (
        <div className="p-3 border rounded-lg bg-primary/5 border-primary/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-primary">Selected Interest</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onInterestChange('' as Id<'interests'>)}
              disabled={disabled}
              className="h-6 px-2 text-xs"
            >
              Clear
            </Button>
          </div>
          <div className="mt-2">
            {(() => {
              const selected = allInterests.find(i => i._id === selectedInterestId);
              return selected ? (
                <Badge variant="default" className="font-bold">
                  {selected.icon} {selected.name}
                </Badge>
              ) : null;
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
