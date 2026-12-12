#!/bin/bash
# System-wide uninstallation script for Club Penguin Journey
# Run with: sudo ./uninstall-system.sh

set -e

APP_NAME="Club Penguin Journey"
DST_DIR="/usr/lib/cpjourney"
BIN_LINK="/usr/bin/cpjourney"
DESKTOP_FILE="/usr/share/applications/cpjourney.desktop"
ICON_FILE="/usr/share/icons/hicolor/512x512/apps/cpjourney.png"
METAINFO_FILE="/usr/share/metainfo/cpjourney.metainfo.xml"

echo "Uninstalling $APP_NAME..."

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   echo "This script must be run as root (use sudo)"
   exit 1
fi

# Remove files
echo "Removing application files..."
rm -rf "$DST_DIR"

echo "Removing command link..."
rm -f "$BIN_LINK"

echo "Removing desktop entry..."
rm -f "$DESKTOP_FILE"

echo "Removing icon..."
rm -f "$ICON_FILE"

echo "Removing AppStream metadata..."
rm -f "$METAINFO_FILE"

# Update desktop database
echo "Updating desktop database..."
update-desktop-database -q /usr/share/applications 2>/dev/null || true

# Update icon cache
echo "Updating icon cache..."
gtk-update-icon-cache -q -t -f /usr/share/icons/hicolor 2>/dev/null || true

# Update MIME database
echo "Updating MIME database..."
update-mime-database /usr/share/mime 2>/dev/null || true

echo ""
echo "✅ $APP_NAME uninstalled successfully!"