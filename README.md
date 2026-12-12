# Club Penguin Journey - Native Electron App

A native desktop application for [play.cpjourney.net](https://play.cpjourney.net) built with Electron, supporting **Linux**, **Windows**, and **macOS**.

## Features

- 🎮 **Native Desktop Experience** - Runs as a standalone application
- 🖥️ **Fullscreen Gaming** - Immersive fullscreen mode (F11)
- ⌨️ **Keyboard Shortcuts** - Game-optimized hotkeys
- 🎮 **Gamepad Support** - Play with controllers
- 🔒 **Secure Sandbox** - Isolated renderer process
- 🔔 **Notifications** - Desktop notifications for events
- 🌙 **Wake Lock** - Prevents screen sleep during gameplay
- 📦 **Cross-Platform Packages** - AppImage, .deb, .rpm, .pacman, NSIS, DMG, Portable
- 🎨 **Custom Theme** - Club Penguin branded UI

## Quick Start

### Prerequisites

**All Platforms:**
- Node.js 18+ and npm
- Git

**Linux (for building):**
```bash
# Ubuntu/Debian
sudo apt-get install -y nodejs npm electron-builder

# Arch Linux
sudo pacman -S --needed nodejs npm electron base-devel

# Fedora
sudo dnf install -y nodejs npm
```

**Windows (for building):**
- Visual Studio Build Tools (for native modules)
- Install via: `npm install -g windows-build-tools` (run as Administrator)

**macOS (for building):**
- Xcode Command Line Tools: `xcode-select --install`

### Development

```bash
# Clone the repository
git clone https://github.com/cpjourney/desktop.git
cd desktop

# Install npm dependencies
npm install

# Run in development mode
npm run dev

# Or run directly with Electron
npx electron . --dev
```

## Building

### Build for Current Platform
```bash
npm run build
```

### Build for Specific Platforms

**Linux (AppImage, tar.gz, .deb, .rpm, .pacman):**
```bash
npm run build:linux
```

**Windows (NSIS Installer, Portable):**
```bash
npm run build:win
```

**macOS (DMG, ZIP):**
```bash
npm run build:mac
```

### Build Output

All artifacts are placed in the `dist/` directory:

| Platform | Formats |
|----------|---------|
| Linux | AppImage, tar.gz, .deb, .rpm, .pacman |
| Windows | NSIS Installer (.exe), Portable (.exe) |
| macOS | DMG, ZIP |

## Installation

### Linux

**AppImage (Universal - works on any distro):**
```bash
chmod +x Club\ Penguin\ Journey-1.0.0.AppImage
./Club\ Penguin\ Journey-1.0.0.AppImage
```

**Debian/Ubuntu (.deb):**
```bash
sudo dpkg -i cpjourney-1.0.0.deb
sudo apt-get install -f  # Fix any missing dependencies
```

**Fedora/RHEL (.rpm):**
```bash
sudo dnf install cpjourney-1.0.0.rpm
# or
sudo rpm -i cpjourney-1.0.0.rpm
```

**Arch Linux (.pacman):**
```bash
sudo pacman -U cpjourney-1.0.0.pacman
```

### Windows

**NSIS Installer (Recommended):**
1. Download `Club Penguin Journey-1.0.0-x64.exe`
2. Run the installer
3. Follow the setup wizard

**Portable Version:**
1. Download `Club Penguin Journey-1.0.0-portable.exe`
2. Run directly - no installation needed
3. Can run from USB drive

### macOS

**DMG (Recommended):**
1. Download `Club Penguin Journey-1.0.0-x64.dmg` (Intel) or `arm64.dmg` (Apple Silicon)
2. Open the DMG
3. Drag "Club Penguin Journey" to Applications folder

**ZIP:**
1. Download and extract
2. Move to Applications folder
3. Right-click → Open (first run only, due to Gatekeeper)

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `F11` | Toggle Fullscreen |
| `Ctrl+Enter` | Toggle Fullscreen |
| `Ctrl+R` | Reload Game |
| `Ctrl+Shift+R` | Force Reload (Clear Cache) |
| `Ctrl++` | Zoom In |
| `Ctrl+-` | Zoom Out |
| `Ctrl+0` | Reset Zoom |
| `Escape` | Exit Fullscreen |
| `Alt+Left` | Go Back |
| `Alt+Right` | Go Forward |

## Project Structure

```
clubpenguin/
├── main.js              # Electron main process
├── preload.js           # Secure preload script (context bridge)
├── renderer.js          # Renderer enhancements (wake lock, gamepad, etc.)
├── package.json         # Project config & build settings
├── icon.svg             # App icon (vector)
├── icon.png             # App icon (raster, 512x512)
├── install.sh           # Pacman post-install script
├── remove.sh            # Pacman pre-remove script
├── build/
│   ├── cpjourney.desktop       # Linux desktop entry
│   ├── cpjourney.metainfo.xml  # AppStream metadata
│   ├── entitlements.mac.plist  # macOS entitlements
│   ├── nsis/
│   │   └── installer.nsh       # Windows NSIS customizations
│   └── dmg/                    # macOS DMG resources
├── .github/workflows/
│   └── build.yml       # GitHub Actions CI/CD
├── dist/               # Build output (generated)
├── node_modules/       # Dependencies (generated)
└── .gitignore
```

## Security

- Context isolation enabled
- Node integration disabled in renderer
- Sandbox enabled
- Content Security Policy enforced
- External links open in default browser
- Navigation restricted to game domains (`play.cpjourney.net`, `cpjourney.net`)
- Permission requests handled securely

## Customization

### Changing the Game URL

Edit `main.js` and modify the `APP_URL` constant:
```javascript
const APP_URL = 'https://play.cpjourney.net';
```

### Window Dimensions

Modify these constants in `main.js`:
```javascript
const WINDOW_WIDTH = 1280;
const WINDOW_HEIGHT = 720;
const MIN_WIDTH = 960;
const MIN_HEIGHT = 540;
```

### Custom User Agent

The app uses a custom user agent string. Modify in `main.js`:
```javascript
userAgent: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) ${APP_NAME}/1.0.0 Chrome/120.0.0.0 Electron/31.0.0 Safari/537.36`
```

## GitHub Actions CI/CD

The repository includes a GitHub Actions workflow (`.github/workflows/build.yml`) that automatically builds for all platforms on every tag push (`v*`).

### Triggering a Release

```bash
# Create and push a version tag
git tag v1.0.0
git push origin v1.0.0
```

This will:
1. Build on Ubuntu (Linux), Windows, and macOS runners
2. Create a GitHub Release with all artifacts
3. Attach all platform-specific packages

### Manual Build Trigger

You can also trigger a build manually via the GitHub Actions UI with a custom version.

## Troubleshooting

### Game doesn't load
- Check internet connection
- Verify `play.cpjourney.net` is accessible in browser
- Check Electron DevTools (Ctrl+Shift+I in dev mode) for console errors

### Audio not working
- **Linux:** Ensure PulseAudio/PipeWire is running
- **Windows:** Check Windows audio settings
- **macOS:** Check System Preferences → Sound
- Try restarting the app

### Fullscreen issues
- Press F11 to toggle
- Check window manager settings (Linux)
- Try `Ctrl+Enter` as alternative

### Performance issues
- Enable hardware acceleration (default)
- Close other applications
- Check GPU drivers are installed
- Try `--disable-gpu` flag if issues persist

### Linux AppImage won't run
```bash
# Install FUSE (required for AppImage)
sudo apt-get install fuse libfuse2  # Ubuntu/Debian
sudo pacman -S fuse2                # Arch
sudo dnf install fuse               # Fedora

# Then make executable and run
chmod +x Club\ Penguin\ Journey-*.AppImage
./Club\ Penguin\ Journey-*.AppImage
```

### macOS "App is damaged" or "Unidentified Developer"
```bash
# Remove quarantine attribute
xattr -d com.apple.quarantine "/Applications/Club Penguin Journey.app"

# Or allow in System Preferences → Security & Privacy → General
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm run lint`
5. Submit a Pull Request

## License

MIT License - See [LICENSE](LICENSE) file for details.

## Credits

- Club Penguin Journey Community
- Electron Framework
- electron-builder
- Original Club Penguin by Disney

## Support

- Website: https://cpjourney.net
- Discord: https://discord.gg/cpjourney
- Issues: https://github.com/cpjourney/desktop/issues