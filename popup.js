let isRunning = false;

document.getElementById('startButton').addEventListener('click', startMacro);
document.getElementById('stopButton').addEventListener('click', stopMacro);
document.getElementById('clearLog').addEventListener('click', clearLog);

function updateStatus(message) {
  document.getElementById('status').textContent = message;
}

function addLog(message, type = 'info') {
  const logBox = document.getElementById('logBox');
  const entry = document.createElement('div');
  entry.className = `log-entry ${type}`;
  const timestamp = new Date().toLocaleTimeString();
  entry.textContent = `[${timestamp}] ${message}`;
  logBox.appendChild(entry);
  logBox.scrollTop = logBox.scrollHeight;
}

function clearLog() {
  document.getElementById('logBox').innerHTML = '';
}

async function startMacro() {
  if (isRunning) return;
  
  isRunning = true;
  document.getElementById('startButton').disabled = true;
  document.getElementById('stopButton').disabled = false;
  
  updateStatus('Running...');
  addLog('Starting Striven WO Date Fixer', 'info');
  
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentTab = tabs[0];
    
    if (!currentTab.url.includes('striven.com')) {
      addLog('ERROR: Not on Striven.com', 'error');
      updateStatus('Not on Striven');
      resetButtons();
      return;
    }
    
    addLog('Connected to Striven', 'success');
    
    chrome.tabs.sendMessage(currentTab.id, { action: 'startMacro' }, (response) => {
      if (chrome.runtime.lastError) {
        addLog('ERROR: Could not connect to page', 'error');
      } else if (response && response.success) {
        addLog('Macro completed successfully', 'success');
        updateStatus('Completed');
      }
    });
    
  } catch (error) {
    addLog(`ERROR: ${error.message}`, 'error');
    updateStatus('Error occurred');
  }
  
  setTimeout(resetButtons, 2000);
}

function stopMacro() {
  isRunning = false;
  addLog('Macro stopped by user', 'warning');
  updateStatus('Stopped');
  resetButtons();
}

function resetButtons() {
  isRunning = false;
  document.getElementById('startButton').disabled = false;
  document.getElementById('stopButton').disabled = true;
}
