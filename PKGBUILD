# Maintainer: Club Penguin Journey Community
pkgname=cpjourney
pkgver=1.0.0
pkgrel=1
pkgdesc="Club Penguin Journey - Native Electron App for play.cpjourney.net"
arch=('x86_64')
url="https://cpjourney.net"
license=('MIT')
depends=('electron' 'gtk3' 'libnotify' 'nss' 'libxss' 'libxtst' 'xdg-utils' 'at-spi2-core' 'libsecret')
makedepends=('npm' 'nodejs' 'git')
optdepends=('libappindicator-gtk3: for system tray support')
provides=('cpjourney')
conflicts=('cpjourney-git')
source=("$pkgname-$pkgver.tar.gz::https://github.com/cpjourney/desktop/archive/refs/tags/v$pkgver.tar.gz"
        "cpjourney.desktop"
        "cpjourney.metainfo.xml")
sha256sums=('SKIP'
            'SKIP'
            'SKIP')

prepare() {
    cd "$pkgname-$pkgver"
    # Use system electron
    sed -i 's/"electron": "\^31.0.0"/"electron": "*"/' package.json
}

build() {
    cd "$pkgname-$pkgver"

    # Install dependencies
    npm ci --ignore-scripts

    # Build with electron-builder using system electron
    npx electron-builder --linux pacman --config.extraMetadata.build.buildDependenciesFromSource=false
}

package() {
    cd "$pkgname-$pkgver"

    # Install the built package
    local _pkgfile=$(find dist -name "*.pkg.tar.zst" | head -1)
    if [[ -f "$_pkgfile" ]]; then
        bsdtar -xf "$_pkgfile" -C "$pkgdir"
    fi

    # Install desktop entry and metainfo
    install -Dm644 ../cpjourney.desktop "$pkgdir/usr/share/applications/cpjourney.desktop"
    install -Dm644 ../cpjourney.metainfo.xml "$pkgdir/usr/share/metainfo/cpjourney.metainfo.xml"

    # Install icon
    install -Dm644 icon.png "$pkgdir/usr/share/icons/hicolor/512x512/apps/cpjourney.png"

    # Install license
    install -Dm644 LICENSE "$pkgdir/usr/share/licenses/$pkgname/LICENSE"
}