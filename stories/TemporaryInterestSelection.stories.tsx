import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { TemporaryInterestSelection } from '@/components/TemporaryInterestSelection';
import { Id } from '@/convex/_generated/dataModel';

const meta: Meta<typeof TemporaryInterestSelection> = {
  title: 'Components/TemporaryInterestSelection',
  component: TemporaryInterestSelection,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    interest: {
      description: 'The interest object to display',
      control: 'object',
    },
    temporaryInterests: {
      description: 'Array of user\'s temporary interests',
      control: 'object',
    },
    userPermanentInterests: {
      description: 'Array of user\'s permanent interest IDs',
      control: 'object',
    },
    onToggle: {
      description: 'Toggle callback function',
      action: 'toggled',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Mock interest ID
const mockInterestId = 'js75xepdntx3169kxp79rjbv0d83q5j8' as Id<"interests">;

// Base interest object
const baseInterest = {
  _id: mockInterestId,
  name: 'Artificial Intelligence',
  description: 'Discussion about AI and machine learning',
  icon: '🤖',
};

export const UndecidedAndNotInPermanent: Story = {
  parameters: {
    docs: {
      description: {
        story: "Interest is not selected and not in user's permanent interests"
      }
    }
  },
  args: {
    interest: baseInterest,
    temporaryInterests: [],
    userPermanentInterests: [],
    onToggle: fn(),
  },
};

export const PermanentActive: Story = {
  parameters: {
    docs: {
      description: {
        story: "Interest is pre-selected since it's in user's permanent interests.<br /> Green border and background to indicate permanent selection."
      }
    }
  },
  args: {
    interest: baseInterest,
    temporaryInterests: [],
    userPermanentInterests: [mockInterestId],
    onToggle: fn(),
  },
};

export const TemporaryActive: Story = {
  parameters: {
    docs: {
      description: {
        story: "Interest is selected in user's temporary interests.<br /> Green border but no background color to indicate temporary selection."
      }
    }
  },
  args: {
    interest: baseInterest,
    temporaryInterests: [{ interestId: mockInterestId, enabled: true }],
    userPermanentInterests: [],
    onToggle: fn(),
  },
};

export const TemporaryDisabled: Story = {
  parameters: {
    docs: {
      description: {
        story: "Interest is selected as disabled in user's temporary interests.<br /> Red button and greyed out to indicate disabled state."
      }
    }
  },
  args: {
    interest: baseInterest,
    temporaryInterests: [{ interestId: mockInterestId, enabled: false }],
    userPermanentInterests: [],
    onToggle: fn(),
  },
};

export const TemporaryOverridePermanent: Story = {
  parameters: {
    docs: {
      description: {
        story: "Interest is pre-selected in permanent interests but temporary disabled.<br /> Red button and greyed out to indicate disabled state while having green background to indicate permanent selection."
      }
    }
  },
  args: {
    interest: baseInterest,
    temporaryInterests: [{ interestId: mockInterestId, enabled: false }],
    userPermanentInterests: [mockInterestId],
    onToggle: fn(),
  },
};

export const MultipleInterests: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Shows multiple TemporaryInterestSelection components working together, demonstrating how they handle different states (undecided, temporary active, temporary disabled, and permanent active).',
      },
    },
  },
  render: () => {
    const interests = [
      {
        _id: 'js75xepdntx3169kxp79rjbv0d83q5j8' as Id<"interests">,
        name: 'Foreign Policy',
        description: 'Discussion about international relations',
        icon: '🌍',
      },
      {
        _id: 'js73kfy63byezzvdwngcc0f75h82qbex' as Id<"interests">,
        name: 'Technology',
        description: 'Discussion about latest tech trends',
        icon: '💻',
      },
      {
        _id: 'js75hf9gtyw0wvkwgzrb7qhjch82qje9' as Id<"interests">,
        name: 'Coffee',
        description: 'Discussion about coffee culture',
        icon: '☕',
      },
    ];

    const temporaryInterests = [
      { interestId: 'js75xepdntx3169kxp79rjbv0d83q5j8' as Id<"interests">, enabled: true },
      { interestId: 'js73kfy63byezzvdwngcc0f75h82qbex' as Id<"interests">, enabled: false },
    ];

    const userPermanentInterests = [
      'js75hf9gtyw0wvkwgzrb7qhjch82qje9' as Id<"interests">,
    ];

    const handleToggle = fn<(interestId: Id<"interests">, enabled: boolean) => void>();

    return (
      <div className="flex flex-col lg:flex-row gap-3 pb-2 max-w-4xl">
        {interests.map((interest) => (
          <TemporaryInterestSelection
            key={interest._id}
            interest={interest}
            temporaryInterests={temporaryInterests}
            userPermanentInterests={userPermanentInterests}
            onToggle={handleToggle}
          />
        ))}
      </div>
    );
  },
};
