document.addEventListener('DOMContentLoaded', async () => {
  const statusDot = document.querySelector('.status-dot');
  const statusText = document.getElementById('statusText');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const helperText = document.getElementById('helperText');

  // Check if we're on LinkedIn and if there's an active post draft
  async function checkLinkedInStatus() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url?.includes('linkedin.com')) {
        setStatus('inactive', 'Not on a supported platform');
        helperText.textContent = 'Navigate to a supported platform to use this extension';
        return;
      }

      // Send message to content script to check for post editor
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'checkPostEditor' });
      
      if (response?.hasEditor) {
        setStatus('active', 'Post editor detected');
        analyzeBtn.disabled = false;
        helperText.textContent = response.charCount 
          ? `${response.charCount} characters detected`
          : 'Click to analyze your draft';
      } else {
        setStatus('inactive', 'No post editor found');
        helperText.textContent = 'Click "Start a post" on LinkedIn to begin';
      }
    } catch (error) {
      setStatus('inactive', 'LinkedIn page loading...');
      helperText.textContent = 'Refresh the page or start a new post';
    }
  }

  function setStatus(type, text) {
    statusDot.className = 'status-dot ' + type;
    statusText.textContent = text;
    analyzeBtn.disabled = type !== 'active';
  }

  // Analyze button click
  analyzeBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.tabs.sendMessage(tab.id, { action: 'analyzePost' });
      
      // Close popup after triggering analysis
      window.close();
    } catch (error) {
      console.error('Error triggering analysis:', error);
      helperText.textContent = 'Error: Please refresh LinkedIn page';
    }
  });

  // Initial check
  checkLinkedInStatus();
});
