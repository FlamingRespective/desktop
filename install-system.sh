#!/bin/bash
# System-wide installation script for Club Penguin Journey
# Run with: sudo ./install-system.sh

set -e

APP_NAME="Club Penguin Journey"
SRC_DIR="/home/qhast/Documents/VSCode/clubpenguin/dist/linux-unpacked"
DST_DIR="/usr/lib/cpjourney"
BIN_LINK="/usr/bin/cpjourney"
DESKTOP_DIR="/usr/share/applications"
ICON_DIR="/usr/share/icons/hicolor/512x512/apps"
METAINFO_DIR="/usr/share/metainfo"

echo "Installing $APP_NAME system-wide..."

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   echo "This script must be run as root (use sudo)"
   exit 1
fi

# Create destination directory
mkdir -p "$DST_DIR"

# Copy app files
echo "Copying application files..."
cp -r "$SRC_DIR"/* "$DST_DIR"/

# Make binary executable
chmod +x "$DST_DIR/cpjourney"

# Create symlink in /usr/bin
echo "Creating command link..."
ln -sf "$DST_DIR/cpjourney" "$BIN_LINK"

# Install desktop entry
echo "Installing desktop entry..."
mkdir -p "$DESKTOP_DIR"
cp /home/qhast/Documents/VSCode/clubpenguin/build/cpjourney.desktop "$DESKTOP_DIR/"

# Install icon
echo "Installing icon..."
mkdir -p "$ICON_DIR"
cp /home/qhast/Documents/VSCode/clubpenguin/icon.png "$ICON_DIR/cpjourney.png"

# Install AppStream metadata
echo "Installing AppStream metadata..."
mkdir -p "$METAINFO_DIR"
cp /home/qhast/Documents/VSCode/clubpenguin/build/cpjourney.metainfo.xml "$METAINFO_DIR/"

# Update desktop database
echo "Updating desktop database..."
update-desktop-database -q "$DESKTOP_DIR" 2>/dev/null || true

# Update icon cache
echo "Updating icon cache..."
gtk-update-icon-cache -q -t -f /usr/share/icons/hicolor 2>/dev/null || true

# Update MIME database
echo "Updating MIME database..."
update-mime-database /usr/share/mime 2>/dev/null || true

echo ""
echo "✅ $APP_NAME installed successfully!"
echo ""
echo "You can now:"
echo "  • Launch from application menu: 'Club Penguin Journey'"
echo "  • Run from terminal: cpjourney"
echo "  • Run in dev mode: cpjourney --dev"
echo ""
echo "Keyboard shortcuts in app:"
echo "  F11 / Ctrl+Enter  - Toggle fullscreen"
echo "  Ctrl+R            - Reload game"
echo "  Ctrl+Shift+R      - Force reload"
echo "  Escape            - Exit fullscreen"