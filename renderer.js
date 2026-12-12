/**
 * Club Penguin Journey - Renderer Process
 * Client-side enhancements for the game
 */

// Wait for preload to be ready
document.addEventListener('cpjourney-preload-ready', () => {
  initializeGameEnhancements();
});

/**
 * Initialize game-specific enhancements
 */
function initializeGameEnhancements() {
  // Auto-focus game on load
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (window.cpjourneyGame) {
        window.cpjourneyGame.focusGame();
      }
    }, 1000);
  });

  // Request wake lock when game loads
  let wakeLock = null;
  window.addEventListener('load', async () => {
    if (window.cpjourneyGame?.wakeLock) {
      wakeLock = await window.cpjourneyGame.wakeLock.request();
    }
  });

  // Release wake lock on unload
  window.addEventListener('beforeunload', async () => {
    if (wakeLock && window.cpjourneyGame?.wakeLock) {
      await window.cpjourneyGame.wakeLock.release(wakeLock);
    }
  });

  // Handle visibility change (pause/resume wake lock)
  document.addEventListener('visibilitychange', async () => {
    if (window.cpjourneyGame?.wakeLock) {
      if (document.hidden) {
        if (wakeLock) {
          await window.cpjourneyGame.wakeLock.release(wakeLock);
          wakeLock = null;
        }
      } else {
        wakeLock = await window.cpjourneyGame.wakeLock.request();
      }
    }
  });

  // Keyboard shortcuts for game
  document.addEventListener('keydown', (event) => {
    // Ctrl+Enter = Toggle fullscreen
    if (event.ctrlKey && event.key === 'Enter') {
      event.preventDefault();
      if (window.cpjourney) {
        window.cpjourney.toggleFullscreen();
      }
    }

    // F11 = Toggle fullscreen (native)
    if (event.key === 'F11') {
      if (window.cpjourney) {
        window.cpjourney.toggleFullscreen();
      }
    }

    // Escape = Exit fullscreen
    if (event.key === 'Escape' && document.fullscreenElement) {
      if (window.cpjourneyGame?.fullscreen) {
        window.cpjourneyGame.fullscreen.exit();
      }
    }
  });

  // Handle game iframe messages
  if (window.cpjourneyGame) {
    window.cpjourneyGame.onGameMessage((data, origin) => {
      console.log('[CPJourney] Message from game:', data, 'origin:', origin);
      // Handle game messages here (e.g., authentication, events)
    });
  }

  // Add custom styles for better game experience
  injectGameStyles();

  // Monitor game loading state
  monitorGameLoading();

  // Setup error boundary
  setupErrorHandling();

  console.log('[CPJourney] Renderer enhancements initialized');
}

/**
 * Inject custom CSS for better game experience
 */
function injectGameStyles() {
  const style = document.createElement('style');
  style.id = 'cpjourney-custom-styles';
  style.textContent = `
    /* Hide scrollbars when game is fullscreen */
    .cpjourney-fullscreen * {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .cpjourney-fullscreen *::-webkit-scrollbar {
      display: none;
    }

    /* Better focus styles for accessibility */
    *:focus-visible {
      outline: 2px solid #00d4ff;
      outline-offset: 2px;
    }

    /* Game container improvements */
    #game-container, #unity-container, canvas {
      touch-action: none; /* Prevent touch scrolling during gameplay */
    }

    /* Loading indicator */
    .cpjourney-loading {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #0a0a2e 0%, #1a1a4e 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      color: #00d4ff;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .cpjourney-loading.hidden {
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.5s ease;
    }

    .cpjourney-loading-spinner {
      width: 60px;
      height: 60px;
      border: 4px solid rgba(0, 212, 255, 0.2);
      border-top-color: #00d4ff;
      border-radius: 50%;
      animation: cpjourney-spin 1s linear infinite;
    }

    @keyframes cpjourney-spin {
      to { transform: rotate(360deg); }
    }

    .cpjourney-loading-text {
      margin-top: 20px;
      font-size: 16px;
      opacity: 0.8;
    }

    /* Connection status indicator */
    .cpjourney-connection-status {
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 8px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      z-index: 9998;
      display: flex;
      align-items: center;
      gap: 6px;
      backdrop-filter: blur(10px);
      background: rgba(10, 10, 46, 0.9);
      border: 1px solid rgba(0, 212, 255, 0.3);
      color: #00d4ff;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.3s ease;
    }

    .cpjourney-connection-status.visible {
      opacity: 1;
      transform: translateY(0);
    }

    .cpjourney-connection-status.connected {
      border-color: rgba(0, 255, 136, 0.5);
      color: #00ff88;
    }

    .cpjourney-connection-status.disconnected {
      border-color: rgba(255, 68, 68, 0.5);
      color: #ff4444;
    }

    .cpjourney-connection-status.connecting {
      border-color: rgba(255, 204, 0, 0.5);
      color: #ffcc00;
    }

    .cpjourney-status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: currentColor;
    }

    .cpjourney-status-dot.pulse {
      animation: cpjourney-pulse 1.5s ease-in-out infinite;
    }

    @keyframes cpjourney-pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(0.8); }
    }

    /* Custom context menu */
    .cpjourney-context-menu {
      position: fixed;
      background: #1a1a3e;
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 8px;
      padding: 8px 0;
      min-width: 180px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
      z-index: 10000;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
    }

    .cpjourney-context-menu-item {
      padding: 10px 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 10px;
      color: #e0e0ff;
      transition: background 0.15s ease;
    }

    .cpjourney-context-menu-item:hover {
      background: rgba(0, 212, 255, 0.15);
    }

    .cpjourney-context-menu-item.disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .cpjourney-context-menu-separator {
      height: 1px;
      background: rgba(0, 212, 255, 0.1);
      margin: 6px 0;
    }

    /* Tooltip for keyboard shortcuts */
    .cpjourney-tooltip {
      position: fixed;
      background: rgba(10, 10, 46, 0.95);
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 6px;
      padding: 10px 14px;
      font-size: 12px;
      color: #e0e0ff;
      z-index: 10001;
      pointer-events: none;
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    }
  `;
  document.head.appendChild(style);
}

/**
 * Monitor game loading progress
 */
function monitorGameLoading() {
  // Create loading overlay
  const loadingOverlay = document.createElement('div');
  loadingOverlay.className = 'cpjourney-loading';
  loadingOverlay.innerHTML = `
    <div class="cpjourney-loading-spinner"></div>
    <div class="cpjourney-loading-text">Loading Club Penguin Journey...</div>
  `;
  document.body.appendChild(loadingOverlay);

  // Hide when page is fully loaded
  window.addEventListener('load', () => {
    setTimeout(() => {
      loadingOverlay.classList.add('hidden');
      setTimeout(() => loadingOverlay.remove(), 500);
    }, 500);
  });

  // Show loading on navigation
  let navigationStart = Date.now();
  window.addEventListener('beforeunload', () => {
    navigationStart = Date.now();
    loadingOverlay.classList.remove('hidden');
    document.body.appendChild(loadingOverlay);
  });

  // Monitor for game-specific elements
  const checkGameLoaded = setInterval(() => {
    if (window.cpjourneyGame?.isGameLoaded()) {
      clearInterval(checkGameLoaded);
      loadingOverlay.classList.add('hidden');
      setTimeout(() => loadingOverlay.remove(), 500);
    }
  }, 500);

  // Fallback timeout
  setTimeout(() => {
    clearInterval(checkGameLoaded);
    loadingOverlay.classList.add('hidden');
    setTimeout(() => loadingOverlay.remove(), 500);
  }, 30000);
}

/**
 * Setup connection status indicator
 */
function setupConnectionStatus() {
  const statusEl = document.createElement('div');
  statusEl.className = 'cpjourney-connection-status';
  statusEl.innerHTML = `
    <span class="cpjourney-status-dot pulse"></span>
    <span class="cpjourney-status-text">Connecting...</span>
  `;
  document.body.appendChild(statusEl);

  const statusText = statusEl.querySelector('.cpjourney-status-text');
  const statusDot = statusEl.querySelector('.cpjourney-status-dot');

  // Monitor online/offline
  const updateStatus = () => {
    statusEl.classList.add('visible');
    if (navigator.onLine) {
      statusEl.className = 'cpjourney-connection-status visible connected';
      statusText.textContent = 'Connected';
      statusDot.classList.add('pulse');
    } else {
      statusEl.className = 'cpjourney-connection-status visible disconnected';
      statusText.textContent = 'Offline';
      statusDot.classList.remove('pulse');
    }
  };

  window.addEventListener('online', updateStatus);
  window.addEventListener('offline', updateStatus);
  updateStatus();

  // Hide after 5 seconds if connected
  if (navigator.onLine) {
    setTimeout(() => {
      statusEl.classList.remove('visible');
    }, 5000);
  }
}

/**
 * Setup global error handling
 */
function setupErrorHandling() {
  window.addEventListener('error', (event) => {
    console.error('[CPJourney] Global error:', event.error);
    // Could send to error reporting service
  });

  window.addEventListener('unhandledrejection', (event) => {
    console.error('[CPJourney] Unhandled promise rejection:', event.reason);
    event.preventDefault(); // Prevent default browser behavior
  });
}

/**
 * Initialize connection status
 */
setupConnectionStatus();

/**
 * Handle gamepad for game controls
 */
if (window.cpjourneyGame?.gamepad?.isSupported()) {
  window.cpjourneyGame.gamepad.onConnect((event) => {
    console.log('[CPJourney] Gamepad connected:', event.gamepad.id);
    // Could show notification
  });

  window.cpjourneyGame.gamepad.onDisconnect((event) => {
    console.log('[CPJourney] Gamepad disconnected:', event.gamepad.id);
  });
}

/**
 * Performance monitoring
 */
if (window.cpjourneyGame?.performance) {
  // Mark load time
  window.addEventListener('load', () => {
    const loadTime = window.cpjourneyGame.performance.now();
    console.log(`[CPJourney] Page load time: ${loadTime.toFixed(2)}ms`);
  });
}

/**
 * Handle page visibility for game pause/resume
 */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    console.log('[CPJourney] Page hidden - game may pause');
    // Could notify game to pause
    if (window.cpjourneyGame) {
      window.cpjourneyGame.postMessageToGame({ type: 'page-hidden' });
    }
  } else {
    console.log('[CPJourney] Page visible - game may resume');
    if (window.cpjourneyGame) {
      window.cpjourneyGame.postMessageToGame({ type: 'page-visible' });
      window.cpjourneyGame.focusGame();
    }
  }
});

console.log('[CPJourney] Renderer script loaded');