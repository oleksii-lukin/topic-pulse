'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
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
  ArtificialIntelligence01Icon as AiIcon,
  RefreshIcon,
} from '@hugeicons/core-free-icons';
import { testLMStudioConnection, fetchLMStudioModels, testOpenRouterConnection, fetchOpenRouterFreeModels } from '@/lib/ai-utils';
import { IconSvgObject } from '@/lib/types';

interface Setting {
  id: string;
  category: string;
  key: string;
  value: string | boolean | number;
  type: 'text' | 'number' | 'boolean' | 'select' | 'email' | 'password';
  description: string;
  options?: string[];
}

interface SettingCategory {
  id: string;
  name: string;
  description: string;
  icon: IconSvgObject;
  settings: Setting[];
}

export function SettingsPanel() {
  const adminSettings = useQuery(api.admin.getAdminSettings);
  const setSettingMutation = useMutation(api.admin.setAdminSetting);

  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('general');
  const [hasChanges, setHasChanges] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [isLoadingOpenRouterModels, setIsLoadingOpenRouterModels] = useState(false);
  const [connectionTestResult, setConnectionTestResult] = useState<{ success: boolean; error?: string; warning?: string } | null>(null);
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
      id: 'ai',
      name: 'AI Settings',
      description: 'Configure LLM providers and models',
      icon: AiIcon,
      settings: [
        {
          id: 'ai-enabled',
          category: 'ai',
          key: 'AI System Enabled',
          value: true,
          type: 'boolean',
          description: 'Master switch to enable or disable all AI-powered features',
        },
        {
          id: 'llm-provider',
          category: 'ai',
          key: 'LLM Provider',
          value: 'openai',
          type: 'select',
          description: 'The AI provider to use for generation',
          options: ['openai', 'anthropic', 'lm-studio', 'openrouter'],
        },
        {
          id: 'openai-api-key',
          category: 'ai',
          key: 'OpenAI API Key',
          value: '',
          type: 'password',
          description: 'API key for OpenAI models',
        },
        {
          id: 'anthropic-api-key',
          category: 'ai',
          key: 'Anthropic API Key',
          value: '',
          type: 'password',
          description: 'API key for Anthropic models',
        },
        {
          id: 'lm-studio-url',
          category: 'ai',
          key: 'LM Studio URL',
          value: 'http://localhost:1234/v1',
          type: 'text',
          description: 'Connection URL for LM Studio (OpenAI-compatible)',
        },
        {
          id: 'lm-studio-api-key',
          category: 'ai',
          key: 'LM Studio API Key',
          value: '',
          type: 'password',
          description: 'Optional API key for LM Studio (leave blank if not required)',
        },
        {
          id: 'lm-studio-model',
          category: 'ai',
          key: 'LM Studio Model',
          value: 'auto',
          type: 'select',
          description: 'The model identifier used in LM Studio',
          options: ['auto'],
        },
        {
          id: 'openrouter-api-key',
          category: 'ai',
          key: 'OpenRouter API Key',
          value: '',
          type: 'password',
          description: 'API key for OpenRouter (free models have no cost)',
        },
{
          id: 'openrouter-model',
          category: 'ai',
          key: 'OpenRouter Model',
          value: 'google/gemma-4-26b-a4b-it:free',
          type: 'select',
          description: 'The free model to use via OpenRouter',
          options: ['google/gemma-4-26b-a4b-it:free'],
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

  // Sync with Convex
  useEffect(() => {
    if (adminSettings) {
      setSettings(prev => prev.map(category => ({
        ...category,
        settings: category.settings.map(setting => {
          const dbSetting = adminSettings.find(s => s.key === setting.id);
          if (dbSetting) {
            return { ...setting, value: dbSetting.value };
          }
          return setting;
        })
      })));
    }
  }, [adminSettings]);

  // Auto-load LM Studio models when AI category is selected and provider is LM Studio
  useEffect(() => {
    if (selectedCategory === 'ai' && adminSettings) {
      const providerSetting = adminSettings.find(s => s.key === 'llm-provider');
      if (providerSetting?.value === 'lm-studio') {
        // Load models automatically
        handleLoadModels();
      }
    }
  }, [selectedCategory, adminSettings]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-load OpenRouter free models when AI category is selected and provider is OpenRouter
  useEffect(() => {
    if (selectedCategory === 'ai' && adminSettings) {
      const providerSetting = adminSettings.find(s => s.key === 'llm-provider');
      if (providerSetting?.value === 'openrouter') {
        // Load free models automatically
        handleLoadOpenRouterModels();
      }
    }
  }, [selectedCategory, adminSettings]); // eslint-disable-line react-hooks/exhaustive-deps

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
    try {
      // Save all changed settings to Convex
      for (const category of settings) {
        for (const setting of category.settings) {
          // Find if this setting is different from the DB
          const dbSetting = adminSettings?.find(s => s.key === setting.id);
          if (!dbSetting || dbSetting.value !== setting.value) {
            await setSettingMutation({ key: setting.id, value: setting.value });
          }
        }
      }
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSettings = () => {
    // Just refresh from DB if we want to "reset" unsaved changes
    if (adminSettings) {
      setSettings(prev => prev.map(category => ({
        ...category,
        settings: category.settings.map(setting => {
          const dbSetting = adminSettings.find(s => s.key === setting.id);
          if (dbSetting) {
            return { ...setting, value: dbSetting.value };
          }
          return setting;
        })
      })));
      setHasChanges(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    setConnectionTestResult(null);

    try {
      const aiCategory = settings.find(cat => cat.id === 'ai');
      const providerSetting = aiCategory?.settings.find(s => s.id === 'llm-provider');
      const provider = (providerSetting?.value as string) || 'openai';

      if (provider === 'openrouter') {
        const apiKeySetting = aiCategory?.settings.find(s => s.id === 'openrouter-api-key');
        const apiKey = (apiKeySetting?.value as string) || '';

        const modelSetting = aiCategory?.settings.find(s => s.id === 'openrouter-model');
        const model = (modelSetting?.value as string) || '';

        const result = await testOpenRouterConnection(apiKey, model);
        setConnectionTestResult(result);
        return;
      }

      const urlSetting = aiCategory?.settings.find(s => s.id === 'lm-studio-url');
      const apiKeySetting = aiCategory?.settings.find(s => s.id === 'lm-studio-api-key');

      const url = urlSetting?.value as string || 'http://localhost:1234/v1';
      const apiKey = apiKeySetting?.value as string;

      const result = await testLMStudioConnection(url, apiKey);
      setConnectionTestResult(result);
    } catch (error) {
      setConnectionTestResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  const handleLoadModels = async () => {
    setIsLoadingModels(true);

    try {
      const aiCategory = settings.find(cat => cat.id === 'ai');
      const urlSetting = aiCategory?.settings.find(s => s.id === 'lm-studio-url');
      const apiKeySetting = aiCategory?.settings.find(s => s.id === 'lm-studio-api-key');

      const url = urlSetting?.value as string || 'http://localhost:1234/v1';
      const apiKey = apiKeySetting?.value as string;

      const result = await fetchLMStudioModels(url, apiKey);

      if (result.success && result.models) {
        // Update the LM Studio model setting options
        setSettings(prev => prev.map(category => {
          if (category.id === 'ai') {
            return {
              ...category,
              settings: category.settings.map(setting => {
                if (setting.id === 'lm-studio-model') {
                  const currentModel = setting.value as string;
                  const sortedModels = [...result.models!].sort((a, b) => a.localeCompare(b));
                  const allOptions = ['auto', ...sortedModels];

                  // Add current model to options if it's not already there
                  if (currentModel && currentModel !== 'auto' && !allOptions.includes(currentModel)) {
                    allOptions.push(currentModel);
                  }

                  return {
                    ...setting,
                    options: allOptions
                  };
                }
                return setting;
              })
            };
          }
          return category;
        }));

        setConnectionTestResult({ success: true });
      } else {
        setConnectionTestResult({
          success: false,
          error: result.error || 'Failed to load models'
        });
      }
    } catch (error) {
      setConnectionTestResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsLoadingModels(false);
    }
  };

  const handleLoadOpenRouterModels = async () => {
    setIsLoadingOpenRouterModels(true);

    try {
      const aiCategory = settings.find(cat => cat.id === 'ai');
      const apiKeySetting = aiCategory?.settings.find(s => s.id === 'openrouter-api-key');
      const apiKey = (apiKeySetting?.value as string) || '';

      const result = await fetchOpenRouterFreeModels(apiKey);

      if (result.success && result.models) {
        setSettings(prev => prev.map(category => {
          if (category.id === 'ai') {
            return {
              ...category,
              settings: category.settings.map(setting => {
                if (setting.id === 'openrouter-model') {
                  const currentModel = setting.value as string;
                  const allOptions = [...result.models!];

                  // Add current model to options if it's not already there
                  if (currentModel && !allOptions.includes(currentModel)) {
                    allOptions.push(currentModel);
                  }

                  return {
                    ...setting,
                    options: allOptions
                  };
                }
                return setting;
              })
            };
          }
          return category;
        }));

        setConnectionTestResult({ success: true });
      } else {
        setConnectionTestResult({
          success: false,
          error: result.error || 'Failed to load models'
        });
      }
    } catch (error) {
      setConnectionTestResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsLoadingOpenRouterModels(false);
    }
  };

  const renderSettingInput = (setting: Setting) => {
    // Special handling for LM Studio / OpenRouter Model settings
    if (setting.id === 'lm-studio-model' || setting.id === 'openrouter-model') {
      const isOpenRouter = setting.id === 'openrouter-model';
      const loading = isOpenRouter ? isLoadingOpenRouterModels : isLoadingModels;
      const loadHandler = isOpenRouter ? handleLoadOpenRouterModels : handleLoadModels;
      return (
        <div className="flex items-center gap-2">
          <Select
            value={setting.value as string}
            onValueChange={(value) =>
              handleSettingChange(setting.category, setting.id, value)
            }
          >
            <SelectTrigger className="max-w-xs">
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
          <Button
            variant="ghost"
            size="sm"
            onClick={loadHandler}
            disabled={loading}
            className="h-8 px-2"
          >
            <HugeiconsIcon icon={RefreshIcon} className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      );
    }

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
      case 'password':
        return (
          <Input
            type="password"
            value={setting.value as string}
            onChange={(e) =>
              handleSettingChange(setting.category, setting.id, e.target.value)
            }
            className="max-w-sm"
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
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${selectedCategory === category.id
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
                {selectedCategory === 'ai' && (
                  <div className="flex items-center gap-2 p-4 bg-gray-50 rounded-lg">
                    <Button
                      onClick={handleTestConnection}
                      disabled={isTestingConnection}
                      variant="outline"
                      size="sm"
                    >
                      {isTestingConnection ? 'Testing...' : 'Test Connection'}
                    </Button>
                    {connectionTestResult && (
                      <div className={`flex items-center gap-2 text-sm ${connectionTestResult.success
                        ? (connectionTestResult.warning ? 'text-amber-600' : 'text-green-600')
                        : 'text-red-600'
                        }`}>
                        <HugeiconsIcon
                          icon={connectionTestResult.success ? CheckCircle : Refresh01Icon}
                          className="w-4 h-4"
                        />
                        {connectionTestResult.success
                          ? (connectionTestResult.warning || 'Connection successful')
                          : `Connection failed: ${connectionTestResult.error}`
                        }
                      </div>
                    )}
                  </div>
                )}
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
