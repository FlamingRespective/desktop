/**
 * Club Penguin Journey - Electron Main Process
 * Loads play.cpjourney.net in a native desktop window
 */

const { app, BrowserWindow, ipcMain, shell, Menu, dialog } = require('electron');
const path = require('path');
const isDev = process.argv.includes('--dev');

// Keep a global reference of the window object to avoid garbage collection
let mainWindow = null;
let isQuitting = false;

// Application constants
const APP_URL = 'https://play.cpjourney.net';
const APP_NAME = 'Club Penguin Journey';
const WINDOW_WIDTH = 1280;
const WINDOW_HEIGHT = 720;
const MIN_WIDTH = 960;
const MIN_HEIGHT = 540;

/**
 * Create the main application window
 */
function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    title: APP_NAME,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      experimentalFeatures: false,
      // Enable hardware acceleration for better game performance
      offscreen: false,
      // Spellcheck for chat
      spellcheck: true,
    },
    // Window appearance
    titleBarStyle: 'default',
    trafficLightPosition: { x: 15, y: 15 },
    vibrancy: 'under-window',
    visualEffectState: 'active',
    // Show window when ready
    show: false,
    // Background color while loading
    backgroundColor: '#0a0a2e',
  });

  // Set window menu (minimal for game)
  const menu = createAppMenu();
  Menu.setApplicationMenu(menu);

  // Load the game URL
  mainWindow.loadURL(APP_URL, {
    userAgent: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) ${APP_NAME}/1.0.0 Chrome/120.0.0.0 Electron/31.0.0 Safari/537.36`,
  });

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();

    // Focus window for keyboard input (important for games)
    mainWindow.focus();

    if (isDev) {
      mainWindow.webContents.openDevTools({ mode: 'detach' });
    }
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle external links - open in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Allow popups for game-related domains
    if (isGameDomain(url)) {
      return { action: 'allow' };
    }
    // Open external links in default browser
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Prevent navigation away from game domain
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isGameDomain(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // Handle new window requests (popups)
  mainWindow.webContents.on('new-window', (event, url, frameName, disposition, options) => {
    if (!isGameDomain(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // Handle certificate errors (for development with self-signed certs)
  mainWindow.webContents.on('certificate-error', (event, url, error, certificate, callback) => {
    if (isDev) {
      // In development, ignore certificate errors
      event.preventDefault();
      callback(true);
    } else {
      // In production, use default behavior
      callback(false);
    }
  });

  // Handle page title updates
  mainWindow.webContents.on('page-title-updated', (event, title) => {
    event.preventDefault();
    mainWindow.setTitle(title ? `${title} - ${APP_NAME}` : APP_NAME);
  });

  // Handle page favicon updates
  mainWindow.webContents.on('page-favicon-updated', (event, favicons) => {
    // Use the game's favicon
  });

  // Handle context menu (right-click)
  mainWindow.webContents.on('context-menu', (event, params) => {
    const menu = Menu.buildFromTemplate([
      {
        label: 'Back',
        enabled: mainWindow.webContents.canGoBack(),
        click: () => mainWindow.webContents.goBack(),
      },
      {
        label: 'Forward',
        enabled: mainWindow.webContents.canGoForward(),
        click: () => mainWindow.webContents.goForward(),
      },
      { type: 'separator' },
      {
        label: 'Reload',
        accelerator: 'CmdOrCtrl+R',
        click: () => mainWindow.webContents.reload(),
      },
      {
        label: 'Force Reload',
        accelerator: 'CmdOrCtrl+Shift+R',
        click: () => mainWindow.webContents.reloadIgnoringCache(),
      },
      { type: 'separator' },
      {
        label: 'Copy Link',
        enabled: !!params.linkURL,
        click: () => {
          const { clipboard } = require('electron');
          clipboard.writeText(params.linkURL);
        },
      },
      {
        label: 'Open in Browser',
        enabled: !!params.linkURL,
        click: () => shell.openExternal(params.linkURL),
      },
      { type: 'separator' },
      {
        label: 'Inspect Element',
        visible: isDev,
        click: () => mainWindow.webContents.inspectElement(params.x, params.y),
      },
    ]);
    menu.popup({ window: mainWindow });
  });

  // Handle media permissions (for game audio/video)
  mainWindow.webContents.session.setPermissionRequestHandler((webContents, permission, callback) => {
    const allowedPermissions = ['media', 'mediaKeySystem', 'geolocation', 'notifications', 'fullscreen'];
    if (allowedPermissions.includes(permission)) {
      callback(true);
    } else {
      callback(false);
    }
  });

  // Handle downloads
  mainWindow.webContents.session.on('will-download', (event, item, webContents) => {
    const downloadPath = app.getPath('downloads');
    const fileName = item.getFilename();
    item.setSavePath(path.join(downloadPath, fileName));

    item.on('updated', (event, state) => {
      if (state === 'interrupted') {
        console.log('Download interrupted:', fileName);
      } else if (state === 'progressing') {
        // Could show progress in title bar
      }
    });

    item.once('done', (event, state) => {
      if (state === 'completed') {
        console.log('Download completed:', fileName);
        // Show notification
        if (process.platform === 'linux') {
          const { Notification } = require('electron');
          if (Notification.isSupported()) {
            new Notification({
              title: 'Download Complete',
              body: `${fileName} has been downloaded`,
              icon: path.join(__dirname, 'icon.png'),
            }).show();
          }
        }
      } else {
        console.log('Download failed:', fileName, state);
      }
    });
  });
}

/**
 * Check if URL belongs to game domain
 */
function isGameDomain(url) {
  try {
    const hostname = new URL(url).hostname;
    return (
      hostname === 'play.cpjourney.net' ||
      hostname === 'cpjourney.net' ||
      hostname.endsWith('.cpjourney.net') ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

/**
 * Create application menu
 */
function createAppMenu() {
  const template = [
    {
      label: APP_NAME,
      submenu: [
        { role: 'about', label: `About ${APP_NAME}` },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide', label: `Hide ${APP_NAME}` },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit', label: `Quit ${APP_NAME}` },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'pasteAndMatchStyle' },
        { role: 'delete' },
        { role: 'selectAll' },
        { type: 'separator' },
        {
          label: 'Find',
          submenu: [
            { role: 'find' },
            { role: 'findNext' },
            { role: 'findPrevious' },
            { role: 'replace' },
            { role: 'selectAll' },
          ],
        },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { type: 'separator' },
        { role: 'front' },
        { type: 'separator' },
        { role: 'window' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Club Penguin Journey Website',
          click: () => shell.openExternal('https://cpjourney.net'),
        },
        {
          label: 'Report Issue',
          click: () => shell.openExternal('https://github.com/cpjourney/website/issues'),
        },
        {
          label: 'Discord Community',
          click: () => shell.openExternal('https://discord.gg/cpjourney'),
        },
        { type: 'separator' },
        {
          label: 'Keyboard Shortcuts',
          click: () => showKeyboardShortcuts(),
        },
      ],
    },
  ];

  return Menu.buildFromTemplate(template);
}

/**
 * Show keyboard shortcuts dialog
 */
function showKeyboardShortcuts() {
  const shortcuts = [
    { key: 'F11', action: 'Toggle Fullscreen' },
    { key: 'Ctrl+R', action: 'Reload Game' },
    { key: 'Ctrl+Shift+R', action: 'Force Reload (Clear Cache)' },
    { key: 'Ctrl++', action: 'Zoom In' },
    { key: 'Ctrl+-', action: 'Zoom Out' },
    { key: 'Ctrl+0', action: 'Reset Zoom' },
    { key: 'Ctrl+F', action: 'Find in Page' },
    { key: 'Alt+Left', action: 'Go Back' },
    { key: 'Alt+Right', action: 'Go Forward' },
  ];

  let message = 'Keyboard Shortcuts\n\n';
  shortcuts.forEach(({ key, action }) => {
    message += `${key.padEnd(15)} ${action}\n`;
  });

  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: 'Keyboard Shortcuts',
    message,
    buttons: ['OK'],
    defaultId: 0,
  });
}

/**
 * App event handlers
 */

// When Electron has finished initialization
app.whenReady().then(() => {
  // Set app name for notifications
  app.setName(APP_NAME);

  // Set app user model ID for Windows/Linux taskbar grouping
  if (process.platform === 'linux') {
    app.setAppUserModelId('net.cpjourney.play');
  }

  createWindow();

  // Handle protocol links (if any)
  if (process.platform === 'linux' || process.platform === 'win32') {
    app.on('second-instance', (event, commandLine, workingDirectory) => {
      // Someone tried to run a second instance, focus our window instead
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
      }
    });
  }

  // Ensure single instance
  const gotTheLock = app.requestSingleInstanceLock();
  if (!gotTheLock) {
    app.quit();
  }
});

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On macOS, re-create window when dock icon is clicked
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Handle before-quit to prevent accidental closes during gameplay
app.on('before-quit', (event) => {
  isQuitting = true;
});

// Security: Prevent new window creation from renderer
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
    shell.openExternal(navigationUrl);
  });
});

// Handle GPU process crashes
app.on('gpu-process-crashed', (event, killed) => {
  console.error('GPU process crashed:', killed);
  // Could restart or notify user
});

// Handle renderer process crashes
app.on('render-process-gone', (event, webContents, details) => {
  console.error('Renderer process gone:', details);
  if (mainWindow && !mainWindow.isDestroyed()) {
    dialog.showMessageBox(mainWindow, {
      type: 'error',
      title: 'Game Crashed',
      message: 'The game process has crashed unexpectedly.',
      detail: `Reason: ${details.reason}. Exit code: ${details.exitCode}`,
      buttons: ['Reload', 'Quit'],
      defaultId: 0,
      cancelId: 1,
    }).then(({ response }) => {
      if (response === 0) {
        mainWindow.reload();
      } else {
        app.quit();
      }
    });
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
});

// IPC handlers for renderer communication
ipcMain.handle('app:get-version', () => app.getVersion());
ipcMain.handle('app:get-name', () => APP_NAME);
ipcMain.handle('app:open-external', (event, url) => shell.openExternal(url));
ipcMain.handle('app:show-save-dialog', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, options);
  return result;
});
ipcMain.handle('app:show-open-dialog', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, options);
  return result;
});

// Handle zoom level persistence
ipcMain.handle('app:get-zoom-level', () => {
  return mainWindow?.webContents.getZoomLevel() || 0;
});

ipcMain.handle('app:set-zoom-level', (event, level) => {
  mainWindow?.webContents.setZoomLevel(level);
});

// Handle fullscreen toggle
ipcMain.handle('app:toggle-fullscreen', () => {
  if (mainWindow) {
    mainWindow.setFullScreen(!mainWindow.isFullScreen());
  }
});

ipcMain.handle('app:is-fullscreen', () => {
  return mainWindow?.isFullScreen() || false;
});

console.log(`${APP_NAME} v${app.getVersion()} starting...`);