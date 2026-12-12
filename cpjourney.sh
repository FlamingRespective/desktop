#!/bin/bash
# Club Penguin Journey - Launch Script
# Can be used as a standalone launcher or installed to /usr/bin/cpjourney

set -e

APP_NAME="Club Penguin Journey"
APP_DIR="/usr/lib/cpjourney"
DEV_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Determine app directory
if [[ -d "$APP_DIR" ]]; then
    # Installed via package
    cd "$APP_DIR"
elif [[ -f "$DEV_DIR/main.js" ]]; then
    # Development directory
    cd "$DEV_DIR"
else
    echo "Error: Could not find $APP_NAME installation" >&2
    exit 1
fi

# Check for electron
if command -v electron &> /dev/null; then
    ELECTRON_CMD="electron"
elif [[ -f "node_modules/.bin/electron" ]]; then
    ELECTRON_CMD="./node_modules/.bin/electron"
else
    echo "Error: Electron not found. Please install electron or run 'npm install'" >&2
    exit 1
fi

# Parse arguments
DEV_MODE=false
NEW_WINDOW=false

for arg in "$@"; do
    case $arg in
        --dev|--develop|--debug)
            DEV_MODE=true
            ;;
        --new-window)
            NEW_WINDOW=true
            ;;
        --help|-h)
            echo "Usage: cpjourney [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --dev, --develop, --debug    Run in development mode"
            echo "  --new-window                 Open new window (for desktop action)"
            echo "  --help, -h                   Show this help"
            echo ""
            echo "Keyboard shortcuts (in app):"
            echo "  F11               Toggle fullscreen"
            echo "  Ctrl+Enter        Toggle fullscreen"
            echo "  Ctrl+R            Reload game"
            echo "  Ctrl+Shift+R      Force reload"
            echo "  Escape            Exit fullscreen"
            exit 0
            ;;
    esac
done

# Build electron args
ELECTRON_ARGS=(".")

if [[ "$DEV_MODE" == true ]]; then
    ELECTRON_ARGS+=("--dev")
    echo "Starting $APP_NAME in development mode..."
else
    echo "Starting $APP_NAME..."
fi

# Execute
exec "$ELECTRON_CMD" "${ELECTRON_ARGS[@]}"