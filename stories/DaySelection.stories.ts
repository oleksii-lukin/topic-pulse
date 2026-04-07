import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { DaySelection } from '../components/DaySelection';

// Helper function to generate mock days with holidays from a fixed date
const generateMockDaysWithHolidaysFromFixed = (startOffset: number = 0, count: number = 14, fixedDate: string = '2024-01-01') => {
  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const baseDate = new Date(fixedDate);
  
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(baseDate);
    date.setDate(baseDate.getDate() + startOffset + i);
    const dayIndex = date.getDay();
    const month = date.getMonth();
    const day = date.getDate();
    
    // Holiday definitions
    let holiday = undefined;
    
    // New Year's Day (January 1st)
    if (month === 0 && day === 1) {
      holiday = {
        name: "New Year's Day",
        backgroundColor: "bg-green-100",
        color: "text-green-700",
        icon: "\ud83c\udf89"
      };
    }
    
    // April Fool's Day (April 1st)
    if (month === 3 && day === 1) {
      holiday = {
        name: "April Fool's",
        backgroundColor: "bg-purple-100",
        color: "text-purple-700",
        icon: "\ud83c\udfad"
      };
    }
    
    // Valentine's Day (February 14th)
    if (month === 1 && day === 14) {
      holiday = {
        name: "Valentine's",
        backgroundColor: "bg-pink-100",
        color: "text-pink-700",
        icon: "\u2764\ufe0f"
      };
    }
    
    // Christmas (December 25th)
    if (month === 11 && day === 25) {
      holiday = {
        name: "Christmas",
        backgroundColor: "bg-red-100",
        color: "text-red-700",
        icon: "\ud83c\udf84"
      };
    }
    
    return {
      id: `day-${i}`,
      dayName: dayNames[dayIndex],
      label: date.toLocaleDateString('en-US', { weekday: 'long' }),
      date: `${monthNames[month]} ${day}`,
      timestamp: date.getTime(),
      holiday
    };
  });
};

// Helper function to generate mock days with holidays
const generateMockDaysWithHolidays = (startOffset: number = 0, count: number = 14) => {
  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const today = new Date();
  
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + startOffset + i);
    const dayIndex = date.getDay();
    const month = date.getMonth();
    const day = date.getDate();
    
    // Holiday definitions
    let holiday = undefined;
    
    // New Year's Day (January 1st)
    if (month === 0 && day === 1) {
      holiday = {
        name: "New Year's Day",
        backgroundColor: "bg-green-100",
        color: "text-green-700",
        icon: "\ud83c\udf89"
      };
    }
    
    // April Fool's Day (April 1st)
    if (month === 3 && day === 1) {
      holiday = {
        name: "April Fool's",
        backgroundColor: "bg-purple-100",
        color: "text-purple-700",
        icon: "\ud83c\udfad"
      };
    }
    
    // Valentine's Day (February 14th)
    if (month === 1 && day === 14) {
      holiday = {
        name: "Valentine's",
        backgroundColor: "bg-pink-100",
        color: "text-pink-700",
        icon: "\ud83d\udc95"
      };
    }
    
    // Christmas (December 25th)
    if (month === 11 && day === 25) {
      holiday = {
        name: "Christmas",
        backgroundColor: "bg-red-100",
        color: "text-red-700",
        icon: "\ud83c\udf84"
      };
    }
    
    return {
      id: `day-${i}`,
      dayName: dayNames[dayIndex],
      label: date.toLocaleDateString('en-US', { weekday: 'long' }),
      date: `${monthNames[month]} ${day}`,
      timestamp: date.getTime(),
      holiday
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
    weekendHighlightColor: { control: 'text' }
  },
  args: { onDaySelect: () => {} },
} satisfies Meta<typeof DaySelection>;

export default meta;
type Story = StoryObj<typeof meta>;

// Standard 2-week view
export const TwoWeeks: Story = {
  args: {
    days: generateMockDaysWithHolidays(0, 14),
    activeDay: 'day-0',
  },
};

// Weekend highlighting example
export const WeekendsHighlighted: Story = {
  args: {
    days: generateMockDaysWithHolidays(0, 14),
    activeDay: 'day-5',
    weekendHighlightColor: 'bg-orange-50/50 border-orange-200'
  },
};

// Holiday showcase
export const HolidayShowcase: Story = {
  args: {
    days: generateMockDaysWithHolidays(-60, 30), // 30 days around current time to catch various holidays
    activeDay: 'day-0',
  },
};

// Custom weekend colors
export const CustomWeekendColors: Story = {
  args: {
    days: generateMockDaysWithHolidays(0, 14),
    activeDay: 'day-6', // Selecting a Saturday
    weekendHighlightColor: 'bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200'
  },
};

// Edge case: Single week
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

// New Year's Day test
export const NewYearsDay: Story = {
  args: {
    days: generateMockDaysWithHolidaysFromFixed(0, 7, '2024-01-01'), // Week containing Jan 1, 2024
    activeDay: 'day-0', // Selecting New Year's Day
  },
};

// April Fool's Day test  
export const AprilFoolsDay: Story = {
  args: {
    days: generateMockDaysWithHolidaysFromFixed(0, 7, '2024-04-01'), // Week containing Apr 1, 2024
    activeDay: 'day-0', // Selecting April Fool's Day
  },
};

// Valentine's Day test
export const ValentinesDay: Story = {
  args: {
    days: generateMockDaysWithHolidaysFromFixed(-2, 7, '2024-02-14'), // Week containing Feb 14, 2024
    activeDay: 'day-2', // Selecting Valentine's Day
  },
};

// Christmas test
export const Christmas: Story = {
  args: {
    days: generateMockDaysWithHolidaysFromFixed(-3, 7, '2024-12-25'), // Week containing Dec 25, 2024
    activeDay: 'day-3', // Selecting Christmas
  },
};

// Multiple holidays in one month
export const MultipleHolidays: Story = {
  args: {
    days: generateMockDaysWithHolidaysFromFixed(0, 31, '2024-01-01'), // All of January 2024 (New Year's)
    activeDay: 'day-0',
  },
};

// Story with background image holiday
export const BackgroundImageHoliday: Story = {
  args: {
    days: [
      {
        id: 'day-0',
        dayName: 'WED',
        label: 'Wednesday',
        date: 'Dec 25',
        timestamp: Date.now(),
        holiday: {
          name: 'Christmas',
          backgroundImage: 'https://picsum.photos/seed/christmas2024/100/100.jpg',
          color: 'text-white',
          icon: '\ud83c\udf84'
        }
      },
      ...generateMockDaysWithHolidays(1, 6)
    ],
    activeDay: 'day-0',
  },
};
