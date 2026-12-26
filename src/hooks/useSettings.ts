import { useState, useEffect, useCallback } from 'react';
import { settingsService } from '../services/settingsService';
import { SettingsMap } from '../types/settings';

export const useSettings = () => {
  const [settings, setSettings] = useState<SettingsMap | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await settingsService.getAllSettings();
      setSettings(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch settings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const saveSettings = async (newSettings: SettingsMap) => {
    try {
      setIsSaving(true);
      await settingsService.updateSettings(newSettings);
      setSettings(newSettings);
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const uploadImage = async (file: File) => {
    return await settingsService.uploadImage(file);
  };

  return {
    settings,
    isLoading,
    isSaving,
    error,
    fetchSettings,
    saveSettings,
    uploadImage
  };
};

export const useStoreSettings = useSettings;
