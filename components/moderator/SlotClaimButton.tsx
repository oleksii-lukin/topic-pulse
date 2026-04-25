'use client';

import { Button } from '@/components/ui/button';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { cn } from '@/lib/utils';

interface SlotClaimButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isPast?: boolean;
  className?: string;
}

export function SlotClaimButton({
  onClick,
  disabled = false,
  isPast = false,
  className,
}: SlotClaimButtonProps) {
  if (isPast) {
    return null;
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      disabled={disabled}
      className={cn("text-xs", className)}
    >
      <HugeiconsIcon icon={Add01Icon} className="w-3 h-3 mr-1" />
      Claim Slot
    </Button>
  );
}
