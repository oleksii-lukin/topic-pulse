import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { DaySelection } from '../components/DaySelection';

// Helper function to generate mock days
const generateMockDays = (startOffset: number = 0, count: number = 14) => {
  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const today = new Date();
  
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + startOffset + i);
    const dayIndex = date.getDay();
    
    return {
      id: `day-${i}`,
      dayName: dayNames[dayIndex],
      label: date.toLocaleDateString('en-US', { weekday: 'long' }),
      date: `${monthNames[date.getMonth()]} ${date.getDate()}`,
      timestamp: date.getTime()
    };
  });
};

// Helper function to generate static mock days from a fixed date
const generateStaticMockDays = (startDayOffset: number = 0, count: number = 14, fixedDate: string = '2024-01-01') => {
  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const baseDate = new Date(fixedDate);
  
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(baseDate);
    date.setDate(baseDate.getDate() + startDayOffset + i);
    const dayIndex = date.getDay();
    
    return {
      id: `day-${i}`,
      dayName: dayNames[dayIndex],
      label: date.toLocaleDateString('en-US', { weekday: 'long' }),
      date: `${monthNames[date.getMonth()]} ${date.getDate()}`,
      timestamp: date.getTime()
    };
  });
};

const meta = {
  title: 'Components/DaySelection',
  component: DaySelection,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    activeDay: { control: 'text' },
  },
  args: { onDaySelect: () => {} },
} satisfies Meta<typeof DaySelection>;

export default meta;
type Story = StoryObj<typeof meta>;

// Standard 2-week view
export const TwoWeeks: Story = {
  args: {
    days: generateMockDays(0, 14),
    activeDay: 'day-0',
  },
};

// Single week view
// Default: Single week
export const SingleWeek: Story = {
  args: {
    days: generateStaticMockDays(0, 7, '2024-01-01'), // 7 days starting Monday Jan 1, 2024
    activeDay: 'day-3',
  },
};

// Edge case: Half week (3-4 days)
export const HalfWeek: Story = {
  args: {
    days: generateStaticMockDays(0, 4, '2024-01-01'), // 4 days starting Monday Jan 1, 2024
    activeDay: 'day-1',
  },
};

// Edge case: One day only
export const OneDay: Story = {
  args: {
    days: generateStaticMockDays(0, 1, '2024-01-01'), // Monday Jan 1, 2024
    activeDay: 'day-0',
  },
};

// Edge case: One day on left, one on right (split week)
export const SplitWeek: Story = {
  args: {
    days: [
      ...generateStaticMockDays(0, 1, '2024-01-01'), // Monday Jan 1, 2024
      ...generateStaticMockDays(6, 1, '2024-01-01'), // Sunday Jan 7, 2024
    ],
    activeDay: 'day-0',
  },
};

// Edge case: 3 full weeks
export const ThreeWeeks: Story = {
  args: {
    days: generateStaticMockDays(0, 21, '2024-01-01'), // 3 full weeks starting Monday Jan 1, 2024
    activeDay: 'day-7',
  },
};

// Edge case: 15 days (spans 3 weeks)
export const FifteenDays: Story = {
  args: {
    days: generateStaticMockDays(0, 15, '2024-01-01'), // 15 days starting Monday Jan 1, 2024
    activeDay: 'day-10',
  },
};

// Edge case: Starting mid-week
export const StartingMidWeek: Story = {
  args: {
    days: generateStaticMockDays(2, 14, '2024-01-01'), // Starting from Wednesday Jan 3, 2024
    activeDay: 'day-0',
  },
};

// Edge case: Ending mid-week
export const EndingMidWeek: Story = {
  args: {
    days: generateStaticMockDays(0, 10, '2024-01-01'), // 10 days starting Monday Jan 1, 2024 (ending Wednesday Jan 10)
    activeDay: 'day-5',
  },
};

// Edge case: Last day selected
export const LastDaySelected: Story = {
  args: {
    days: generateStaticMockDays(0, 14, '2024-01-01'), // 14 days starting Monday Jan 1, 2024
    activeDay: 'day-13',
  },
};

// Edge case: First day selected
export const FirstDaySelected: Story = {
  args: {
    days: generateStaticMockDays(0, 14, '2024-01-01'), // 14 days starting Monday Jan 1, 2024
    activeDay: 'day-0',
  },
};

// Edge case: Empty state
export const Empty: Story = {
  args: {
    days: [],
    activeDay: '',
  },
};
