// GitHub API utility functions for Wedding Planner app

const GITHUB_API_BASE = 'https://api.github.com';

// Fetch data from GitHub repository
export const fetchDataFromGitHub = async (token, owner, repo, branch = 'main') => {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/data.json?ref=${branch}`,
      {
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
        }
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Decode content from base64
    const content = atob(data.content.replace(/\n/g, ''));
    return JSON.parse(content);
  } catch (error) {
    console.error('Error fetching data from GitHub:', error);
    throw error;
  }
};

// Save data to GitHub repository
export const saveDataToGitHub = async (token, owner, repo, data, commitMessage, branch = 'main') => {
  try {
    // First, get the current file to get the SHA
    const currentFileResponse = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/data.json?ref=${branch}`,
      {
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
        }
      }
    );

    let sha = null;
    if (currentFileResponse.ok) {
      const currentFile = await currentFileResponse.json();
      sha = currentFile.sha;
    }

    // Convert data to base64
    const content = btoa(JSON.stringify(data, null, 2));
    
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/data.json`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: commitMessage,
          content: content,
          branch: branch,
          ...(sha && { sha: sha }),
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`GitHub API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error saving data to GitHub:', error);
    throw error;
  }
};

// Check if user has access to the repository
export const checkRepositoryAccess = async (token, owner, repo) => {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}`,
      {
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
        }
      }
    );

    return response.ok;
  } catch (error) {
    console.error('Error checking repository access:', error);
    return false;
  }
};

// Get user information from token
export const getUserInfo = async (token) => {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/user`,
      {
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
        }
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting user info:', error);
    throw error;
  }
};
