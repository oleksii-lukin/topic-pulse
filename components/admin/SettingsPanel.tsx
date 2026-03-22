'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Settings01Icon,
  Refresh01Icon,
  Shield01Icon,
  Database01Icon,
  CheckCircle,
} from '@hugeicons/core-free-icons';

interface Setting {
  id: string;
  category: string;
  key: string;
  value: string | boolean | number;
  type: 'text' | 'number' | 'boolean' | 'select' | 'email';
  description: string;
  options?: string[];
}

interface SettingCategory {
  id: string;
  name: string;
  description: string;
  icon: typeof Settings01Icon | typeof Shield01Icon | typeof Database01Icon | typeof CheckCircle;
  settings: Setting[];
}

export function SettingsPanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('general');
  const [hasChanges, setHasChanges] = useState(false);
  const [settings, setSettings] = useState<SettingCategory[]>([
    {
      id: 'general',
      name: 'General',
      description: 'Basic application settings',
      icon: Settings01Icon,
      settings: [
        {
          id: 'site-name',
          category: 'general',
          key: 'Site Name',
          value: 'Topic Pulse',
          type: 'text',
          description: 'The name of your application',
        },
        {
          id: 'site-description',
          category: 'general',
          key: 'Site Description',
          value: 'Real-time topic discussion platform',
          type: 'text',
          description: 'A brief description of your application',
        },
        {
          id: 'default-language',
          category: 'general',
          key: 'Default Language',
          value: 'en',
          type: 'select',
          description: 'Default language for the application',
          options: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'ko', 'zh'],
        },
        {
          id: 'timezone',
          category: 'general',
          key: 'Timezone',
          value: 'UTC',
          type: 'select',
          description: 'Default timezone for the application',
          options: ['UTC', 'America/New_York', 'Europe/London', 'Asia/Tokyo', 'Australia/Sydney'],
        },
      ],
    },
    {
      id: 'notifications',
      name: 'Notifications',
      description: 'Email and push notification settings',
      icon: CheckCircle,
      settings: [
        {
          id: 'email-notifications',
          category: 'notifications',
          key: 'Email Notifications',
          value: true,
          type: 'boolean',
          description: 'Enable email notifications for users',
        },
        {
          id: 'push-notifications',
          category: 'notifications',
          key: 'Push Notifications',
          value: true,
          type: 'boolean',
          description: 'Enable push notifications in the browser',
        },
        {
          id: 'notification-email',
          category: 'notifications',
          key: 'Notification Email',
          value: 'noreply@topicpulse.com',
          type: 'email',
          description: 'Email address used for sending notifications',
        },
        {
          id: 'daily-digest',
          category: 'notifications',
          key: 'Daily Digest',
          value: false,
          type: 'boolean',
          description: 'Send daily digest emails to users',
        },
      ],
    },
    {
      id: 'security',
      name: 'Security',
      description: 'Security and authentication settings',
      icon: Shield01Icon,
      settings: [
        {
          id: 'session-timeout',
          category: 'security',
          key: 'Session Timeout (minutes)',
          value: 30,
          type: 'number',
          description: 'Automatically log out users after this period',
        },
        {
          id: 'password-min-length',
          category: 'security',
          key: 'Minimum Password Length',
          value: 8,
          type: 'number',
          description: 'Minimum required password length',
        },
        {
          id: 'require-2fa',
          category: 'security',
          key: 'Require Two-Factor Authentication',
          value: false,
          type: 'boolean',
          description: 'Force users to enable 2FA for their accounts',
        },
        {
          id: 'login-attempts',
          category: 'security',
          key: 'Max Login Attempts',
          value: 5,
          type: 'number',
          description: 'Maximum failed login attempts before lockout',
        },
      ],
    },
    {
      id: 'database',
      name: 'Database',
      description: 'Database and storage settings',
      icon: Database01Icon,
      settings: [
        {
          id: 'cache-ttl',
          category: 'database',
          key: 'Cache TTL (seconds)',
          value: 3600,
          type: 'number',
          description: 'Time-to-live for cached data',
        },
        {
          id: 'max-connections',
          category: 'database',
          key: 'Max Database Connections',
          value: 100,
          type: 'number',
          description: 'Maximum concurrent database connections',
        },
        {
          id: 'backup-frequency',
          category: 'database',
          key: 'Backup Frequency',
          value: 'daily',
          type: 'select',
          description: 'How often to backup the database',
          options: ['hourly', 'daily', 'weekly', 'monthly'],
        },
        {
          id: 'data-retention',
          category: 'database',
          key: 'Data Retention (days)',
          value: 365,
          type: 'number',
          description: 'Days to keep user data before cleanup',
        },
      ],
    },
    {
      id: 'appearance',
      name: 'Appearance',
      description: 'UI and appearance settings',
      icon: Settings01Icon,
      settings: [
        {
          id: 'theme',
          category: 'appearance',
          key: 'Default Theme',
          value: 'light',
          type: 'select',
          description: 'Default color theme for the application',
          options: ['light', 'dark', 'system'],
        },
        {
          id: 'primary-color',
          category: 'appearance',
          key: 'Primary Color',
          value: '#3b82f6',
          type: 'text',
          description: 'Primary brand color (hex code)',
        },
        {
          id: 'logo-url',
          category: 'appearance',
          key: 'Logo URL',
          value: '',
          type: 'text',
          description: 'URL to custom logo image',
        },
        {
          id: 'custom-css',
          category: 'appearance',
          key: 'Custom CSS',
          value: '',
          type: 'text',
          description: 'Additional CSS to inject into the application',
        },
      ],
    },
  ]);

  const currentCategory = settings.find(cat => cat.id === selectedCategory);

  const handleSettingChange = (categoryId: string, settingId: string, newValue: string | boolean | number) => {
    setSettings(prev => prev.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          settings: category.settings.map(setting => {
            if (setting.id === settingId) {
              return { ...setting, value: newValue };
            }
            return setting;
          }),
        };
      }
      return category;
    }));
    setHasChanges(true);
  };

  const handleSaveSettings = async () => {
    setIsLoading(true);
    // Simulate saving settings
    await new Promise(resolve => setTimeout(resolve, 1500));
    setHasChanges(false);
    setIsLoading(false);
  };

  const handleResetSettings = async () => {
    setIsLoading(true);
    // Simulate resetting to defaults
    await new Promise(resolve => setTimeout(resolve, 1000));
    setHasChanges(false);
    setIsLoading(false);
  };

  const renderSettingInput = (setting: Setting) => {
    switch (setting.type) {
      case 'boolean':
        return (
          <Select
            value={setting.value ? 'true' : 'false'}
            onValueChange={(value) => 
              handleSettingChange(setting.category, setting.id, value === 'true')
            }
          >
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">On</SelectItem>
              <SelectItem value="false">Off</SelectItem>
            </SelectContent>
          </Select>
        );
      case 'select':
        return (
          <Select
            value={setting.value as string}
            onValueChange={(value) => 
              handleSettingChange(setting.category, setting.id, value)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {setting.options?.map(option => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'number':
        return (
          <Input
            type="number"
            value={setting.value as number}
            onChange={(e) => 
              handleSettingChange(setting.category, setting.id, parseInt(e.target.value) || 0)
            }
            className="w-32"
          />
        );
      case 'email':
        return (
          <Input
            type="email"
            value={setting.value as string}
            onChange={(e) => 
              handleSettingChange(setting.category, setting.id, e.target.value)
            }
            className="max-w-sm"
          />
        );
      default:
        return (
          <Input
            value={setting.value as string}
            onChange={(e) => 
              handleSettingChange(setting.category, setting.id, e.target.value)
            }
            className="max-w-sm"
          />
        );
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-gray-600 mt-1">Configure application settings and preferences</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={handleResetSettings} 
            disabled={isLoading}
            variant="outline"
          >
            <HugeiconsIcon icon={Refresh01Icon} className="w-4 h-4 mr-2" />
            Reset to Defaults
          </Button>
          <Button 
            onClick={handleSaveSettings} 
            disabled={isLoading || !hasChanges}
          >
            Save Changes
          </Button>
        </div>
      </div>

      {hasChanges && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={Settings01Icon} className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-yellow-800">
                You have unsaved changes. Remember to save your settings.
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Category Navigation */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Categories</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <nav className="space-y-1">
                {settings.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                      selectedCategory === category.id 
                        ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' 
                        : 'text-gray-700'
                    }`}
                  >
                    <HugeiconsIcon icon={category.icon} className="w-4 h-4" />
                    <div>
                      <div className="font-medium">{category.name}</div>
                      <div className="text-xs text-gray-500">{category.description}</div>
                    </div>
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          {currentCategory && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <HugeiconsIcon icon={currentCategory.icon} className="w-5 h-5" />
                  <div>
                    <CardTitle>{currentCategory.name}</CardTitle>
                    <CardDescription>{currentCategory.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {currentCategory.settings.map(setting => (
                  <div key={setting.id} className="flex items-center justify-between py-4 border-b last:border-b-0">
                    <div className="flex-1">
                      <Label htmlFor={setting.id} className="text-base font-medium">
                        {setting.key}
                      </Label>
                      <p className="text-sm text-gray-500 mt-1">{setting.description}</p>
                    </div>
                    <div className="ml-4">
                      {renderSettingInput(setting)}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
