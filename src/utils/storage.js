// LocalStorage utility functions for offline data management

const STORAGE_KEYS = {
  WEDDING_DATA: 'wedding_planner_data',
  PENDING_CHANGES: 'wedding_planner_pending_changes',
  GITHUB_CONFIG: 'wedding_planner_github_config',
  LAST_SYNC: 'wedding_planner_last_sync',
};

// Save wedding data to localStorage
export const saveToLocalStorage = (data) => {
  try {
    localStorage.setItem(STORAGE_KEYS.WEDDING_DATA, JSON.stringify(data));
    localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

// Load wedding data from localStorage
export const loadFromLocalStorage = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.WEDDING_DATA);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return null;
  }
};

// Save pending changes to localStorage
export const savePendingChanges = (changes) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PENDING_CHANGES, JSON.stringify(changes));
    return true;
  } catch (error) {
    console.error('Error saving pending changes:', error);
    return false;
  }
};

// Load pending changes from localStorage
export const loadPendingChanges = () => {
  try {
    const changes = localStorage.getItem(STORAGE_KEYS.PENDING_CHANGES);
    return changes ? JSON.parse(changes) : [];
  } catch (error) {
    console.error('Error loading pending changes:', error);
    return [];
  }
};

// Clear pending changes from localStorage
export const clearPendingChanges = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.PENDING_CHANGES);
    return true;
  } catch (error) {
    console.error('Error clearing pending changes:', error);
    return false;
  }
};

// Save GitHub configuration to localStorage
export const saveGitHubConfig = (config) => {
  try {
    localStorage.setItem(STORAGE_KEYS.GITHUB_CONFIG, JSON.stringify(config));
    return true;
  } catch (error) {
    console.error('Error saving GitHub config:', error);
    return false;
  }
};

// Load GitHub configuration from localStorage
export const loadGitHubConfig = () => {
  try {
    const config = localStorage.getItem(STORAGE_KEYS.GITHUB_CONFIG);
    return config ? JSON.parse(config) : null;
  } catch (error) {
    console.error('Error loading GitHub config:', error);
    return null;
  }
};

// Get last sync timestamp
export const getLastSync = () => {
  try {
    const timestamp = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
    return timestamp ? new Date(timestamp) : null;
  } catch (error) {
    console.error('Error getting last sync:', error);
    return null;
  }
};

// Check if data is stale (older than 1 hour)
export const isDataStale = () => {
  const lastSync = getLastSync();
  if (!lastSync) return true;
  
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  return lastSync < oneHourAgo;
};

// Check if app is online
export const isOnline = () => {
  return navigator.onLine;
};

// Get storage usage information
export const getStorageInfo = () => {
  try {
    const dataSize = localStorage.getItem(STORAGE_KEYS.WEDDING_DATA)?.length || 0;
    const changesSize = localStorage.getItem(STORAGE_KEYS.PENDING_CHANGES)?.length || 0;
    const configSize = localStorage.getItem(STORAGE_KEYS.GITHUB_CONFIG)?.length || 0;
    
    return {
      total: dataSize + changesSize + configSize,
      data: dataSize,
      changes: changesSize,
      config: configSize,
    };
  } catch (error) {
    console.error('Error getting storage info:', error);
    return { total: 0, data: 0, changes: 0, config: 0 };
  }
};
