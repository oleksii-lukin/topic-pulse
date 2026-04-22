'use client';

import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons';

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
}

export function CollapsibleSection({ 
  title, 
  children, 
  defaultExpanded = false, 
  className = '' 
}: CollapsibleSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className={`border border-border rounded-none overflow-hidden ${className}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between bg-muted/50 hover:bg-muted transition-colors text-left"
      >
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
          {title}
        </h3>
        <HugeiconsIcon 
          icon={isExpanded ? ArrowUp01Icon : ArrowDown01Icon} 
          className="size-4 text-muted-foreground transition-transform duration-200" 
        />
      </button>
      
      <div className={`transition-all duration-300 ease-in-out ${
        isExpanded ? 'max-h-full opacity-100' : 'max-h-0 opacity-0'
      } overflow-hidden`}>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
