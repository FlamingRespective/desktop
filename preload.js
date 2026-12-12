/**
 * Club Penguin Journey - Preload Script
 * Secure bridge between main and renderer processes
 */

const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('cpjourney', {
  // App info
  getVersion: () => ipcRenderer.invoke('app:get-version'),
  getName: () => ipcRenderer.invoke('app:get-name'),

  // External links
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),

  // Dialogs
  showSaveDialog: (options) => ipcRenderer.invoke('app:show-save-dialog', options),
  showOpenDialog: (options) => ipcRenderer.invoke('app:show-open-dialog', options),

  // Zoom
  getZoomLevel: () => ipcRenderer.invoke('app:get-zoom-level'),
  setZoomLevel: (level) => ipcRenderer.invoke('app:set-zoom-level', level),

  // Fullscreen
  toggleFullscreen: () => ipcRenderer.invoke('app:toggle-fullscreen'),
  isFullscreen: () => ipcRenderer.invoke('app:is-fullscreen'),

  // Platform info
  platform: process.platform,

  // Check if running in Electron
  isElectron: true,
});

// Expose safe DOM APIs
contextBridge.exposeInMainWorld('electronAPI', {
  // Clipboard
  clipboard: {
    writeText: (text) => navigator.clipboard.writeText(text),
    readText: () => navigator.clipboard.readText(),
  },

  // Notifications (using web API, not Electron's)
  notify: (title, options) => {
    if (Notification.permission === 'granted') {
      return new Notification(title, options);
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          return new Notification(title, options);
        }
      });
    }
  },

  // Fullscreen API helper
  fullscreen: {
    request: (element = document.documentElement) => {
      if (element.requestFullscreen) {
        return element.requestFullscreen();
      }
    },
    exit: () => {
      if (document.exitFullscreen) {
        return document.exitFullscreen();
      }
    },
    toggle: (element = document.documentElement) => {
      if (document.fullscreenElement) {
        return document.exitFullscreen();
      } else {
        return element.requestFullscreen();
      }
    },
    isFullscreen: () => !!document.fullscreenElement,
    onChange: (callback) => {
      document.addEventListener('fullscreenchange', callback);
      return () => document.removeEventListener('fullscreenchange', callback);
    },
  },

  // Performance monitoring
  performance: {
    now: () => performance.now(),
    mark: (name) => performance.mark(name),
    measure: (name, startMark, endMark) => performance.measure(name, startMark, endMark),
    getEntriesByType: (type) => performance.getEntriesByType(type),
  },

  // Storage helpers
  storage: {
    local: {
      get: (key) => {
        try {
          const item = localStorage.getItem(key);
          return item ? JSON.parse(item) : null;
        } catch {
          return null;
        }
      },
      set: (key, value) => {
        try {
          localStorage.setItem(key, JSON.stringify(value));
          return true;
        } catch {
          return false;
        }
      },
      remove: (key) => localStorage.removeItem(key),
      clear: () => localStorage.clear(),
    },
    session: {
      get: (key) => {
        try {
          const item = sessionStorage.getItem(key);
          return item ? JSON.parse(item) : null;
        } catch {
          return null;
        }
      },
      set: (key, value) => {
        try {
          sessionStorage.setItem(key, JSON.stringify(value));
          return true;
        } catch {
          return false;
        }
      },
      remove: (key) => sessionStorage.removeItem(key),
      clear: () => sessionStorage.clear(),
    },
  },
});

// Game-specific utilities
contextBridge.exposeInMainWorld('cpjourneyGame', {
  // Detect if game is loaded
  isGameLoaded: () => {
    return document.readyState === 'complete' &&
           (document.querySelector('#game-container') ||
            document.querySelector('#unity-container') ||
            document.querySelector('canvas') ||
            document.querySelector('iframe[src*="cpjourney"]'));
  },

  // Get game iframe if embedded
  getGameIframe: () => {
    return document.querySelector('iframe[src*="cpjourney"], iframe[src*="play.cpjourney"]');
  },

  // Focus game canvas/iframe for keyboard input
  focusGame: () => {
    const gameElement = document.querySelector('canvas, #game-container, #unity-container, iframe[src*="cpjourney"]');
    if (gameElement) {
      if (gameElement.tagName === 'IFRAME') {
        gameElement.contentWindow?.focus();
      } else {
        gameElement.focus();
      }
      return true;
    }
    return false;
  },

  // Send message to game iframe
  postMessageToGame: (message, targetOrigin = 'https://play.cpjourney.net') => {
    const iframe = document.querySelector('iframe[src*="cpjourney"]');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(message, targetOrigin);
      return true;
    }
    return false;
  },

  // Listen for messages from game
  onGameMessage: (callback) => {
    const handler = (event) => {
      // Verify origin for security
      if (event.origin === 'https://play.cpjourney.net' || event.origin === 'https://cpjourney.net') {
        callback(event.data, event.origin);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  },

  // Screen wake lock (prevent screen sleep during gameplay)
  wakeLock: {
    request: async () => {
      try {
        if ('wakeLock' in navigator) {
          const wakeLock = await navigator.wakeLock.request('screen');
          return wakeLock;
        }
      } catch (err) {
        console.warn('Wake lock request failed:', err);
      }
      return null;
    },
    release: async (wakeLock) => {
      if (wakeLock && wakeLock.release) {
        try {
          await wakeLock.release();
        } catch (err) {
          console.warn('Wake lock release failed:', err);
        }
      }
    },
  },

  // Gamepad support
  gamepad: {
    isSupported: () => 'getGamepads' in navigator,
    getGamepads: () => navigator.getGamepads ? navigator.getGamepads() : [],
    onConnect: (callback) => {
      window.addEventListener('gamepadconnected', callback);
      return () => window.removeEventListener('gamepadconnected', callback);
    },
    onDisconnect: (callback) => {
      window.addEventListener('gamepaddisconnected', callback);
      return () => window.removeEventListener('gamepaddisconnected', callback);
    },
  },
});

// Console logging helper for debugging
if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
  contextBridge.exposeInMainWorld('cpjourneyDebug', {
    log: (...args) => console.log('[CPJourney]', ...args),
    warn: (...args) => console.warn('[CPJourney]', ...args),
    error: (...args) => console.error('[CPJourney]', ...args),
    info: (...args) => console.info('[CPJourney]', ...args),
  });
}

// Signal that preload is complete
window.dispatchEvent(new CustomEvent('cpjourney-preload-ready'));