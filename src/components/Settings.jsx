import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { getUserInfo } from '../utils/github';
import { getStorageInfo } from '../utils/storage';

const Settings = () => {
  const { 
    githubConfig, 
    setGitHubConfig, 
    fetchFromGitHub, 
    manualSync, 
    isOnline, 
    isSyncing, 
    lastSync, 
    pendingChanges,
    error 
  } = useData();
  
  const [formData, setFormData] = useState({
    token: '',
    owner: '',
    repo: '',
    branch: 'main'
  });
  const [userInfo, setUserInfo] = useState(null);
  const [isTesting, setIsTesting] = useState(false);
  const [storageInfo, setStorageInfo] = useState(null);

  // Load current config into form
  useEffect(() => {
    if (githubConfig) {
      setFormData({
        token: githubConfig.token,
        owner: githubConfig.owner,
        repo: githubConfig.repo,
        branch: githubConfig.branch || 'main'
      });
    }
  }, [githubConfig]);

  // Get storage info
  useEffect(() => {
    setStorageInfo(getStorageInfo());
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Test the configuration first
      setIsTesting(true);
      const user = await getUserInfo(formData.token);
      setUserInfo(user);
      
      // Save the configuration
      setGitHubConfig({
        token: formData.token,
        owner: formData.owner,
        repo: formData.repo,
        branch: formData.branch
      });
      
      // Try to fetch data from the repository
      await fetchFromGitHub();
      
    } catch (error) {
      console.error('Configuration test failed:', error);
      setUserInfo(null);
    } finally {
      setIsTesting(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setIsTesting(true);
      const user = await getUserInfo(formData.token);
      setUserInfo(user);
    } catch (error) {
      console.error('Connection test failed:', error);
      setUserInfo(null);
    } finally {
      setIsTesting(false);
    }
  };

  const handleSync = async () => {
    try {
      await manualSync();
    } catch (error) {
      console.error('Manual sync failed:', error);
    }
  };

  const clearConfig = () => {
    if (window.confirm('Are you sure you want to clear the GitHub configuration? This will remove your access to the repository.')) {
      setGitHubConfig(null);
      setFormData({ token: '', owner: '', repo: '', branch: 'main' });
      setUserInfo(null);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Configure GitHub integration and manage app settings</p>
        </div>

        {/* GitHub Configuration */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">GitHub Configuration</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  GitHub Personal Access Token *
                </label>
                <input
                  type="password"
                  required
                  value={formData.token}
                  onChange={(e) => setFormData({ ...formData, token: e.target.value })}
                  className="input-field"
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Create a token at GitHub.com → Settings → Developer settings → Personal access tokens
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Repository Owner *
                </label>
                <input
                  type="text"
                  required
                  value={formData.owner}
                  onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                  className="input-field"
                  placeholder="username or organization"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Repository Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.repo}
                  onChange={(e) => setFormData({ ...formData, repo: e.target.value })}
                  className="input-field"
                  placeholder="repository-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Branch
                </label>
                <input
                  type="text"
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  className="input-field"
                  placeholder="main"
                />
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={!formData.token || isTesting}
                className="btn-secondary"
              >
                {isTesting ? 'Testing...' : 'Test Connection'}
              </button>
              <button
                type="submit"
                disabled={!formData.token || !formData.owner || !formData.repo || isTesting}
                className="btn-primary"
              >
                Save Configuration
              </button>
            </div>
          </form>

          {/* Connection Test Result */}
          {userInfo && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="text-green-800 font-medium">Connection Successful</span>
              </div>
              <p className="text-green-700 text-sm mt-1">
                Connected as {userInfo.login} ({userInfo.name || 'No name'})
              </p>
            </div>
          )}

          {/* Current Configuration */}
          {githubConfig && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Current Configuration</h3>
              <div className="text-sm text-blue-800 space-y-1">
                <div>Repository: {githubConfig.owner}/{githubConfig.repo}</div>
                <div>Branch: {githubConfig.branch}</div>
                <div>Token: {githubConfig.token.substring(0, 8)}...</div>
              </div>
              <button
                onClick={clearConfig}
                className="mt-3 text-sm text-blue-600 hover:text-blue-800 underline"
              >
                Clear Configuration
              </button>
            </div>
          )}
        </div>

        {/* Sync Status */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Sync Status</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Connection Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Online Status:</span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-sm font-medium">
                      {isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Sync Status:</span>
                  <div className="flex items-center space-x-2">
                    {isSyncing ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
                    ) : (
                      <div className={`w-3 h-3 rounded-full ${pendingChanges.length > 0 ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                    )}
                    <span className="text-sm font-medium">
                      {isSyncing ? 'Syncing...' : pendingChanges.length > 0 ? 'Pending Changes' : 'Up to Date'}
                    </span>
                  </div>
                </div>
                
                {lastSync && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Last Sync:</span>
                    <span className="text-sm font-medium">
                      {new Date(lastSync).toLocaleString()}
                    </span>
                  </div>
                )}
                
                {pendingChanges.length > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Pending Changes:</span>
                    <span className="text-sm font-medium text-yellow-600">
                      {pendingChanges.length} changes
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={handleSync}
                  disabled={!githubConfig || isSyncing || !isOnline}
                  className="w-full btn-primary"
                >
                  {isSyncing ? 'Syncing...' : 'Sync Now'}
                </button>
                
                {githubConfig && (
                  <button
                    onClick={fetchFromGitHub}
                    disabled={isSyncing || !isOnline}
                    className="w-full btn-secondary"
                  >
                    Fetch Latest Data
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                <span className="text-red-800 font-medium">Error</span>
              </div>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          )}
        </div>

        {/* Storage Information */}
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Storage Information</h2>
          
          {storageInfo && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{formatBytes(storageInfo.total)}</div>
                <div className="text-sm text-gray-600">Total Used</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{formatBytes(storageInfo.data)}</div>
                <div className="text-sm text-gray-600">Wedding Data</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{formatBytes(storageInfo.changes)}</div>
                <div className="text-sm text-gray-600">Pending Changes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{formatBytes(storageInfo.config)}</div>
                <div className="text-sm text-gray-600">Configuration</div>
              </div>
            </div>
          )}
        </div>

        {/* Help & Instructions */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Setup Instructions</h2>
          
          <div className="space-y-4 text-sm text-gray-700">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">1. Create a GitHub Repository</h3>
              <p>Create a new repository on GitHub to store your wedding data. Make sure it's accessible to both you and your partner.</p>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">2. Generate a Personal Access Token</h3>
              <ol className="list-decimal list-inside space-y-1 ml-4">
                <li>Go to GitHub.com → Settings → Developer settings → Personal access tokens → Tokens (classic)</li>
                <li>Click "Generate new token (classic)"</li>
                <li>Give it a descriptive name like "Wedding Planner"</li>
                <li>Select scopes: <code className="bg-gray-100 px-1 rounded">repo</code> (full control of private repositories)</li>
                <li>Click "Generate token" and copy the token</li>
              </ol>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">3. Configure the App</h3>
              <p>Enter your GitHub username, repository name, and the personal access token above. Click "Test Connection" to verify everything works.</p>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">4. Initial Data Setup</h3>
              <p>Create a <code className="bg-gray-100 px-1 rounded">data.json</code> file in your repository with the initial wedding data structure. The app will automatically sync with this file.</p>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">5. Share with Partner</h3>
              <p>Give your partner access to the same repository so they can also use the app and see all updates in real-time.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
