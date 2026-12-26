import { SettingRecord, SettingsMap, DEFAULT_SETTINGS } from '../types/settings';

// In a real application, this would interact with a Supabase `settings` table 
// with (key, value) columns using the Supabase JS client.
// For now, we mock it using localStorage to persist changes across reloads.

const SETTINGS_STORAGE_KEY = 'elitehub_store_settings';

// Initialize from localStorage or defaults
const getInitialSettings = (): SettingRecord[] => {
  const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse stored settings", e);
    }
  }
  return Object.keys(DEFAULT_SETTINGS).map(key => ({
    key,
    value: JSON.stringify(DEFAULT_SETTINGS[key]),
  }));
};

let mockSettingsTable: SettingRecord[] = getInitialSettings();

const persistSettings = () => {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(mockSettingsTable));
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const settingsService = {
  /**
   * Fetches all settings from the settings table.
   * Supabase equivalent: `supabase.from('settings').select('*')`
   */
  async getAllSettings(): Promise<SettingsMap> {
    await delay(300); // Simulate network latency
    const settings: SettingsMap = {};
    mockSettingsTable.forEach(record => {
      try {
        settings[record.key] = JSON.parse(record.value);
      } catch (e) {
        settings[record.key] = record.value;
      }
    });
    
    // Merge with defaults in case some keys are missing
    return { ...DEFAULT_SETTINGS, ...settings };
  },

  /**
   * Fetches a single setting by key.
   * Supabase equivalent: `supabase.from('settings').select('value').eq('key', key).single()`
   */
  async getSetting(key: string): Promise<any> {
    await delay(100);
    const record = mockSettingsTable.find(r => r.key === key);
    if (!record) return DEFAULT_SETTINGS[key];
    try {
      return JSON.parse(record.value);
    } catch (e) {
      return record.value;
    }
  },

  /**
   * Upserts multiple settings to the settings table.
   * Supabase equivalent: `supabase.from('settings').upsert(records)`
   */
  async updateSettings(newSettings: SettingsMap): Promise<void> {
    await delay(500); // Simulate network latency
    Object.keys(newSettings).forEach(key => {
      const existingIndex = mockSettingsTable.findIndex(r => r.key === key);
      const stringValue = JSON.stringify(newSettings[key]);
      
      if (existingIndex >= 0) {
        mockSettingsTable[existingIndex].value = stringValue;
        mockSettingsTable[existingIndex].updated_at = new Date().toISOString();
      } else {
        mockSettingsTable.push({
          key,
          value: stringValue,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
    });
    
    persistSettings();
  },

  /**
   * Uploads an image to Supabase Storage and returns the public URL.
   * Supabase equivalent: `supabase.storage.from('settings').upload(...)`
   */
  async uploadImage(file: File): Promise<string> {
    // Simulate image upload
    await delay(800);
    // Create a local object URL for preview purposes
    return URL.createObjectURL(file);
  }
};
