# Contributing to Club Penguin Journey Desktop App

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- Git

### Development Setup
```bash
# Fork and clone the repository
git clone https://github.com/YOUR_USERNAME/desktop.git
cd desktop

# Install dependencies
npm install

# Start development mode
npm run dev
```

## Code Style

We use ESLint for code consistency. Run linting before committing:

```bash
npm run lint
```

### Code Guidelines
- Use ES6+ features (const/let, arrow functions, async/await)
- 2-space indentation
- Single quotes for strings
- Semicolons required
- No unused variables
- Descriptive variable/function names

## Making Changes

### Branch Naming
- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring

### Commit Messages
Follow conventional commits:
```
type(scope): description

[optional body]

[optional footer]
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

Examples:
```
feat(renderer): add gamepad vibration support
fix(main): prevent navigation away from game domain
docs(readme): update Windows installation instructions
```

## Testing

### Manual Testing Checklist
Before submitting a PR, verify:

- [ ] App launches without errors
- [ ] Game loads at `play.cpjourney.net`
- [ ] Fullscreen works (F11)
- [ ] Keyboard shortcuts work
- [ ] Gamepad detection works (if available)
- [ ] Wake lock prevents sleep during gameplay
- [ ] External links open in default browser
- [ ] Context menu works (right-click)
- [ ] DevTools open in dev mode (Ctrl+Shift+I)

### Platform Testing
Test on your primary platform. CI will test all platforms.

## Pull Request Process

1. **Update documentation** if you change functionality
2. **Add tests** for new features (when applicable)
3. **Ensure CI passes** - all platform builds must succeed
4. **Request review** from maintainers
5. **Address feedback** promptly

## Building for Testing

### Test Current Platform
```bash
npm run build:dir
# Test the unpacked app in dist/linux-unpacked/ (or platform equivalent)
```

### Test Specific Platform
```bash
npm run build:linux  # Linux
npm run build:win    # Windows (on Windows)
npm run build:mac    # macOS (on macOS)
```

## Reporting Issues

### Bug Reports
Include:
- OS and version
- Electron version (`npx electron --version`)
- Steps to reproduce
- Expected vs actual behavior
- Console errors (Ctrl+Shift+I → Console)
- Screenshots if applicable

### Feature Requests
- Describe the feature and use case
- Explain why it benefits users
- Consider implementation complexity

## Release Process

Maintainers handle releases:

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Create git tag: `git tag v1.0.0`
4. Push tag: `git push origin v1.0.0`
5. GitHub Actions builds all platforms
6. Release is created automatically

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- No harassment or discrimination

## Questions?

- Open a GitHub Discussion
- Join Discord: https://discord.gg/cpjourney
- Check existing issues first