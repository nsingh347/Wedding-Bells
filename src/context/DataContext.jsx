import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { fetchDataFromGitHub, saveDataToGitHub, checkRepositoryAccess } from '../utils/github';
import { 
  saveToLocalStorage, 
  loadFromLocalStorage, 
  savePendingChanges, 
  loadPendingChanges, 
  clearPendingChanges,
  saveGitHubConfig,
  loadGitHubConfig,
  isOnline,
  getLastSync
} from '../utils/storage';

// Initial state
const initialState = {
  weddingData: null,
  githubConfig: null,
  isOnline: true,
  isSyncing: false,
  lastSync: null,
  pendingChanges: [],
  error: null,
  isLoading: false,
};

// Action types
const ACTIONS = {
  SET_WEDDING_DATA: 'SET_WEDDING_DATA',
  SET_GITHUB_CONFIG: 'SET_GITHUB_CONFIG',
  SET_ONLINE_STATUS: 'SET_ONLINE_STATUS',
  SET_SYNCING: 'SET_SYNCING',
  SET_LAST_SYNC: 'SET_LAST_SYNC',
  ADD_PENDING_CHANGE: 'ADD_PENDING_CHANGE',
  CLEAR_PENDING_CHANGES: 'CLEAR_PENDING_CHANGES',
  SET_ERROR: 'SET_ERROR',
  SET_LOADING: 'SET_LOADING',
  UPDATE_WEDDING_DATA: 'UPDATE_WEDDING_DATA',
};

// Reducer function
const dataReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_WEDDING_DATA:
      return { ...state, weddingData: action.payload };
    case ACTIONS.SET_GITHUB_CONFIG:
      return { ...state, githubConfig: action.payload };
    case ACTIONS.SET_ONLINE_STATUS:
      return { ...state, isOnline: action.payload };
    case ACTIONS.SET_SYNCING:
      return { ...state, isSyncing: action.payload };
    case ACTIONS.SET_LAST_SYNC:
      return { ...state, lastSync: action.payload };
    case ACTIONS.ADD_PENDING_CHANGE:
      return { 
        ...state, 
        pendingChanges: [...state.pendingChanges, action.payload] 
      };
    case ACTIONS.CLEAR_PENDING_CHANGES:
      return { ...state, pendingChanges: [] };
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload };
    case ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };
    case ACTIONS.UPDATE_WEDDING_DATA:
      return { 
        ...state, 
        weddingData: { ...state.weddingData, ...action.payload },
        pendingChanges: [...state.pendingChanges, {
          timestamp: new Date().toISOString(),
          changes: action.payload,
          type: 'update'
        }]
      };
    default:
      return state;
  }
};

// Create context
const DataContext = createContext();

// Provider component
export const DataProvider = ({ children }) => {
  const [state, dispatch] = useReducer(dataReducer, initialState);

  // Load initial data from localStorage
  useEffect(() => {
    const loadInitialData = () => {
      const savedData = loadFromLocalStorage();
      const savedConfig = loadGitHubConfig();
      const savedChanges = loadPendingChanges();
      const lastSync = getLastSync();

      if (savedData) {
        dispatch({ type: ACTIONS.SET_WEDDING_DATA, payload: savedData });
      }
      if (savedConfig) {
        dispatch({ type: ACTIONS.SET_GITHUB_CONFIG, payload: savedConfig });
      }
      if (savedChanges) {
        dispatch({ type: ACTIONS.ADD_PENDING_CHANGE, payload: savedChanges });
      }
      if (lastSync) {
        dispatch({ type: ACTIONS.SET_LAST_SYNC, payload: lastSync });
      }
    };

    loadInitialData();
  }, []);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => dispatch({ type: ACTIONS.SET_ONLINE_STATUS, payload: true });
    const handleOffline = () => dispatch({ type: ACTIONS.SET_ONLINE_STATUS, payload: false });

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-sync when coming back online
  useEffect(() => {
    if (state.isOnline && state.pendingChanges.length > 0 && state.githubConfig) {
      syncWithGitHub();
    }
  }, [state.isOnline]);

  // Fetch data from GitHub
  const fetchFromGitHub = async () => {
    if (!state.githubConfig) {
      throw new Error('GitHub configuration not set');
    }

    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    dispatch({ type: ACTIONS.SET_ERROR, payload: null });

    try {
      const { token, owner, repo, branch } = state.githubConfig;
      
      // Check repository access
      const hasAccess = await checkRepositoryAccess(token, owner, repo);
      if (!hasAccess) {
        throw new Error('No access to repository. Check your token and repository details.');
      }

      const data = await fetchDataFromGitHub(token, owner, repo, branch);
      
      // Save to localStorage
      saveToLocalStorage(data);
      
      dispatch({ type: ACTIONS.SET_WEDDING_DATA, payload: data });
      dispatch({ type: ACTIONS.SET_LAST_SYNC, payload: new Date() });
      
      return data;
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  };

  // Save data to GitHub
  const saveToGitHub = async (data, commitMessage = 'Update wedding data') => {
    if (!state.githubConfig) {
      throw new Error('GitHub configuration not set');
    }

    dispatch({ type: ACTIONS.SET_SYNCING, payload: true });
    dispatch({ type: ACTIONS.SET_ERROR, payload: null });

    try {
      const { token, owner, repo, branch } = state.githubConfig;
      
      await saveDataToGitHub(token, owner, repo, data, commitMessage, branch);
      
      // Save to localStorage
      saveToLocalStorage(data);
      
      dispatch({ type: ACTIONS.SET_WEDDING_DATA, payload: data });
      dispatch({ type: ACTIONS.SET_LAST_SYNC, payload: new Date() });
      
      return true;
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    } finally {
      dispatch({ type: ACTIONS.SET_SYNCING, payload: false });
    }
  };

  // Sync with GitHub (handle pending changes)
  const syncWithGitHub = async () => {
    if (!state.githubConfig || state.pendingChanges.length === 0) {
      return;
    }

    try {
      // Get latest data from GitHub
      const latestData = await fetchFromGitHub();
      
      // Apply pending changes
      let updatedData = { ...latestData };
      state.pendingChanges.forEach(change => {
        if (change.type === 'update') {
          updatedData = { ...updatedData, ...change.changes };
        }
      });

      // Save updated data to GitHub
      await saveToGitHub(updatedData, 'Sync pending changes');
      
      // Clear pending changes
      clearPendingChanges();
      dispatch({ type: ACTIONS.CLEAR_PENDING_CHANGES });
      
    } catch (error) {
      console.error('Error syncing with GitHub:', error);
      // Keep pending changes for next sync attempt
    }
  };

  // Update wedding data
  const updateWeddingData = (updates) => {
    dispatch({ type: ACTIONS.UPDATE_WEDDING_DATA, payload: updates });
    
    // Save to localStorage immediately
    const updatedData = { ...state.weddingData, ...updates };
    saveToLocalStorage(updatedData);
    
    // If online and GitHub config exists, try to sync
    if (state.isOnline && state.githubConfig) {
      syncWithGitHub();
    }
  };

  // Set GitHub configuration
  const setGitHubConfig = (config) => {
    dispatch({ type: ACTIONS.SET_GITHUB_CONFIG, payload: config });
    saveGitHubConfig(config);
  };

  // Manual sync trigger
  const manualSync = async () => {
    if (state.githubConfig) {
      try {
        await syncWithGitHub();
      } catch (error) {
        console.error('Manual sync failed:', error);
      }
    }
  };

  const value = {
    ...state,
    fetchFromGitHub,
    saveToGitHub,
    syncWithGitHub,
    updateWeddingData,
    setGitHubConfig,
    manualSync,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

// Custom hook to use the data context
export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
