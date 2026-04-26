'use client';

import * as React from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Search01Icon,
  Tick01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  HierarchyIcon,
  FilterIcon,
} from '@hugeicons/core-free-icons';

type Interest = Doc<'interests'>;

interface InterestComboboxProps {
  selectedId: string;
  onSelect: (id: string) => void;
  interests?: Interest[];
}

export function InterestCombobox({
  selectedId,
  onSelect,
  interests: initialInterests,
}: InterestComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  // Browsing ID is used to navigate the hierarchy without necessarily selecting the interest as the filter
  const [browsingId, setBrowsingId] = React.useState<string | null>(null);

  const fetchedInterests = useQuery(api.interests.list);
  const interests = initialInterests || fetchedInterests || [];

  const selectedInterest = React.useMemo(
    () => interests.find((i) => i._id === selectedId),
    [interests, selectedId]
  );

  const browsingInterest = React.useMemo(
    () => (browsingId ? interests.find((i) => i._id === browsingId) : null),
    [interests, browsingId]
  );

  // Sync browsing ID with selected ID when opening
  React.useEffect(() => {
    if (open) {
      setBrowsingId(selectedId !== 'all' ? selectedId : null);
      setSearchQuery('');
    }
  }, [open, selectedId]);

  const filteredItems = React.useMemo(() => {
    if (searchQuery.trim()) {
      return interests.filter(
        (i) =>
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return null;
  }, [interests, searchQuery]);

  // Hierarchical groupings
  const groups = React.useMemo(() => {
    if (searchQuery.trim()) return null;

    if (!browsingId || browsingId === 'all') {
      // Top level interests (no parents)
      const topLevel = interests.filter(
        (i) => !i.parentInterestIds || i.parentInterestIds.length === 0
      );
      return { topLevel };
    }

    const current = interests.find((i) => i._id === browsingId);
    if (!current) return { topLevel: [] };

    const parents = interests.filter((i) =>
      current.parentInterestIds?.includes(i._id)
    );
    const children = interests.filter((i) =>
      current.childInterestIds?.includes(i._id)
    );

    return { current, parents, children };
  }, [interests, browsingId, searchQuery]);

  const handleSelect = (id: string) => {
    onSelect(id);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full sm:w-64 justify-between h-10 border-border/40 hover:bg-muted/50 transition-all font-bold"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <HugeiconsIcon
              icon={selectedId === 'all' ? FilterIcon : FilterIcon}
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="truncate">
              {selectedInterest
                ? `${selectedInterest.icon} ${selectedInterest.name}`
                : 'All Interests'}
            </span>
          </div>
          <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2 h-4 w-4 shrink-0 opacity-50 rotate-90" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0 shadow-2xl border-border/60" align="start">
        <Command shouldFilter={false}>
          <div className="flex items-center border-b border-border/40 px-3">
            <HugeiconsIcon icon={Search01Icon} className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <CommandInput
              placeholder="Search interests..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              className="h-11 bg-transparent pr-8"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-1 hover:bg-muted rounded-md transition-all"
              >
                <HugeiconsIcon icon={Tick01Icon} className="size-3 rotate-45 opacity-50" />
              </button>
            )}
          </div>
          <CommandList className="max-h-[350px] overflow-y-auto custom-scrollbar scrollbar-visible">
            <CommandEmpty className="py-6 text-center text-sm">
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <HugeiconsIcon icon={HierarchyIcon} className="size-8 opacity-20" />
                <span>No interests found.</span>
              </div>
            </CommandEmpty>

            {/* Special "All" Item */}
            {!searchQuery && !browsingId && (
              <CommandGroup>
                <CommandItem
                  onSelect={() => handleSelect('all')}
                  className={cn(
                    'flex items-center gap-2 px-4 py-3 cursor-pointer transition-all',
                    selectedId === 'all' && 'bg-primary/10 text-primary font-black'
                  )}
                >
                  <div className="size-6 rounded bg-muted/30 flex items-center justify-center">
                    🌐
                  </div>
                  <span className="flex-1">All Interests</span>
                  {selectedId === 'all' && <HugeiconsIcon icon={Tick01Icon} className="size-4" />}
                </CommandItem>
              </CommandGroup>
            )}

            {/* Back to All / Up a level */}
            {!searchQuery && browsingId && (
              <div className="p-1 px-1 flex border-b border-border/20 bg-muted/5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setBrowsingId(null)}
                  className="w-full h-8 px-3 justify-start text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary hover:bg-primary/5"
                >
                  <HugeiconsIcon icon={ArrowUp01Icon} className="size-3 mr-2" /> Back to Top
                </Button>
              </div>
            )}

            {/* Search Results */}
            {searchQuery && filteredItems && (
              <CommandGroup heading="Search Results">
                {filteredItems.map((interest) => (
                  <CommandItem
                    key={interest._id}
                    onSelect={() => handleSelect(interest._id)}
                    className="flex flex-col items-start gap-0.5 px-4 py-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 w-full">
                      <span className="text-lg">{interest.icon}</span>
                      <span className="font-bold flex-1">{interest.name}</span>
                      {selectedId === interest._id && <HugeiconsIcon icon={Tick01Icon} className="size-4 text-primary" />}
                    </div>
                    {interest.description && (
                      <span className="text-[10px] text-muted-foreground line-clamp-1 ml-7">
                        {interest.description}
                      </span>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* Hierarchical View */}
            {!searchQuery && groups && (
              <>
                {/* Parents Section */}
                {groups.parents && groups.parents.length > 0 && (
                  <CommandGroup heading="Parent Interests">
                    {groups.parents.map((p) => (
                      <CommandItem
                        key={p._id}
                        onSelect={() => setBrowsingId(p._id)}
                        className="flex items-center gap-2 px-4 py-2 cursor-pointer opacity-70 hover:opacity-100"
                      >
                        <span className="text-base">{p.icon}</span>
                        <span className="text-sm font-medium flex-1">{p.name}</span>
                        <HugeiconsIcon icon={ArrowUp01Icon} className="size-3 opacity-50" />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {/* Current Item Section */}
                {groups.current && (
                  <CommandGroup heading="Current Interest">
                    <CommandItem
                      onSelect={() => handleSelect(groups.current!._id)}
                      className={cn(
                        'flex items-center gap-2 px-4 py-3 cursor-pointer bg-primary/5',
                        selectedId === groups.current._id && 'bg-primary/10 text-primary font-black'
                      )}
                    >
                      <span className="text-xl">{groups.current.icon}</span>
                      <div className="flex flex-col flex-1">
                        <span className="font-black uppercase tracking-tight">{groups.current.name}</span>
                        <span className="text-[9px] text-muted-foreground font-bold">CLICK TO APPLY FILTER</span>
                      </div>
                      {selectedId === groups.current._id ? (
                        <HugeiconsIcon icon={Tick01Icon} className="size-4" />
                      ) : (
                        <HugeiconsIcon icon={FilterIcon} className="size-4 opacity-50" />
                      )}
                    </CommandItem>
                  </CommandGroup>
                )}

                {/* Children Section */}
                {groups.children && groups.children.length > 0 && (
                  <CommandGroup heading="Sub-Interests">
                    {groups.children.map((c) => (
                      <CommandItem
                        key={c._id}
                        onSelect={() => setBrowsingId(c._id)}
                        className="flex items-center gap-2 px-4 py-2 cursor-pointer group"
                      >
                        <span className="text-base">{c.icon}</span>
                        <span className="text-sm font-bold flex-1">{c.name}</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} className="size-3 opacity-0 group-hover:opacity-50 transition-all translate-x-1" />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {/* Top Level (Root) */}
                {groups.topLevel && (
                  <CommandGroup heading="Root Interests">
                    {groups.topLevel.map((interest) => (
                      <CommandItem
                        key={interest._id}
                        onSelect={() => setBrowsingId(interest._id)}
                        className={cn(
                          'flex items-center gap-2 px-4 py-2 cursor-pointer group',
                          selectedId === interest._id && 'text-primary'
                        )}
                      >
                        <span className="text-lg">{interest.icon}</span>
                        <span className="font-bold flex-1">{interest.name}</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} className="size-3 opacity-0 group-hover:opacity-50 transition-all group-hover:translate-x-1" />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </>
            )}
          </CommandList>
          <CommandSeparator />
          <div className="p-2 bg-muted/10">
            <div className="flex items-center justify-between px-2 text-[8px] font-black uppercase text-muted-foreground/60 tracking-widest">
              <span>Hierarchical Discovery</span>
              {browsingInterest && (
                <span className="text-primary truncate ml-2">Viewing: {browsingInterest.name}</span>
              )}
            </div>
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
