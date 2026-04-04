# Contributing to Teacher's Chair

Thank you for your interest in contributing to **Teacher's Chair**! 🪑

This document provides guidelines for contributing to the project. By participating, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## 📋 Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Coding Standards](#coding-standards)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [Canister Development](#canister-development)
- [Testing](#testing)
- [Documentation](#documentation)

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **pnpm**
- **DFX** (ICP SDK) — [Installation Guide](https://internetcomputer.org/docs/current/developer-docs/setup/install/)
- **Git** with SSH key configured
- A code editor (VS Code recommended with ICP extensions)

### Fork & Clone

```bash
# Fork the repository on GitHub, then clone your fork
git clone git@github.com:YOUR_USERNAME/teachers-chair.git
cd teachers-chair

# Add upstream remote
git remote add upstream git@github.com:original/teachers-chair.git

# Install dependencies
pnpm install
```

---

## Development Setup

### 1. Start Local ICP Replica

```bash
dfx start --clean --background
```

### 2. Deploy Local Canisters

```bash
./scripts/deploy-local.sh
```

### 3. Run Development Server

```bash
# Terminal 1: Frontend
pnpm dev

# Terminal 2: Watch canisters (optional)
dfx deploy --watch
```

### 4. Verify Setup

Visit `http://localhost:3000` and confirm:
- ✅ Frontend loads
- ✅ Canisters respond
- ✅ Internet Identity works (local)

---

## How to Contribute

### Reporting Bugs

Before creating a bug report, please:
1. Check [existing issues](https://github.com/yourusername/teachers-chair/issues)
2. Update to the latest version
3. Try in an incognito window (browser extension issues)

**Good bug reports include:**
- Clear description
- Steps to reproduce
- Expected vs actual behavior
- Screenshots/videos
- Browser/OS info
- Console errors

Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md).

### Suggesting Features

Feature requests are welcome! Please:
1. Check if the feature exists or was rejected
2. Explain the use case (especially for educators in diverse environments)
3. Describe how it helps with offline/resilient scenarios

Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md).

### Contributing Code

1. **Find an issue** labeled `good first issue` or `help wanted`
2. **Comment** on the issue to claim it
3. **Create a branch** from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/issue-description
   ```
4. **Make changes** following our standards
5. **Test thoroughly**
6. **Submit PR** with clear description

---

## Coding Standards

### TypeScript

```typescript
// ✅ Good: Explicit types, JSDoc
/**
 * Creates a new teaching session
 * @param subject - The subject being taught
 * @param grade - Student grade level
 * @returns Session ID
 */
function createSession(subject: string, grade: number): string {
  // Implementation
}

// ❌ Bad: Implicit types, no docs
function createSession(subject, grade) {
  // Implementation
}
```

### React Components

```typescript
// ✅ Good: Functional, typed props
interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ 
  children, 
  onClick, 
  variant = 'primary' 
}: ButtonProps) {
  return (
    <button 
      className={cn('btn', `btn-${variant}`)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

### Motoko Canisters

```motoko
// ✅ Good: Documented, error handling
/**
 * Stores a message in the session
 * @param sessionId - Target session
 * @param content - Message content
 * @returns Result with message or error
 */
public shared(msg) func addMessage(
  sessionId: SessionId,
  content: Text
) : async Result<Message, Error> {
  // Validate caller
  if (not isAuthorized(msg.caller, sessionId)) {
    return #err(#Unauthorized);
  };
  
  // Validate input
  if (Text.size(content) > MAX_MESSAGE_SIZE) {
    return #err(#MessageTooLarge);
  };
  
  // Store message
  let message = createMessage(sessionId, content);
  messages.put(message.id, message);
  
  #ok(message);
};
```

### CSS/Tailwind

```tsx
// ✅ Good: Tailwind classes, responsive
<div className="
  flex flex-col 
  gap-4 
  p-4 
  md:p-6 
  lg:p-8
  bg-slate-900 
  rounded-xl
">

// ❌ Bad: Arbitrary values without reason
<div className="p-[17px] w-[234px]">
```

---

## Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting (no code change)
- `refactor:` Code restructuring
- `test:` Adding tests
- `chore:` Maintenance tasks

**Examples:**
```
feat(agents): add voice command support

fix(auth): resolve II login timeout on mobile

docs(readme): add deployment instructions

test(notes): add offline sync tests
```

---

## Pull Request Process

1. **Update your branch:**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run checks:**
   ```bash
   pnpm lint        # ESLint
   pnpm typecheck   # TypeScript
   pnpm test        # All tests
   ```

3. **Fill out PR template** with:
   - What changed
   - Why it changed
   - How to test
   - Screenshots (if UI)

4. **Request review** from maintainers

5. **Address feedback** promptly

6. **Merge** (maintainers will do this)

---

## Canister Development

### Adding a New Canister

```bash
# 1. Create directory
mkdir canisters/my_canister

# 2. Create main.mo
touch canisters/my_canister/main.mo

# 3. Update dfx.json
# Add entry under "canisters"

# 4. Deploy locally
dfx deploy my_canister
```

### Canister Best Practices

- ✅ Use `stable` variables for upgrade persistence
- ✅ Validate all inputs
- ✅ Check caller authorization
- ✅ Return `Result` types for fallible operations
- ✅ Document public functions
- ✅ Add upgrade hooks

### Testing Canisters

```bash
# Run canister tests
dfx test

# Or manually test
dfx canister call my_canister myFunction '("arg")'
```

---

## Testing

### Test Requirements

All contributions must include tests:

| Change Type | Test Required |
|-------------|---------------|
| New feature | Unit + Integration |
| Bug fix | Regression test |
| UI change | E2E test |
| Canister | Canister unit test |

### Running Tests

```bash
# All tests
pnpm test

# Specific suites
pnpm test:unit
pnpm test:integration
pnpm test:e2e

# Watch mode
pnpm test:unit --watch

# With coverage
pnpm test:coverage
```

### Writing Tests

```typescript
// Example unit test
describe('NoteEditor', () => {
  it('saves note on Ctrl+S', async () => {
    const { getByTestId } = render(<NoteEditor />);
    const editor = getByTestId('note-editor');
    
    fireEvent.keyDown(editor, { key: 's', ctrlKey: true });
    
    await waitFor(() => {
      expect(mockSave).toHaveBeenCalled();
    });
  });
});
```

---

## Documentation

### Code Documentation

Add JSDoc to all public APIs:

```typescript
/**
 * Processes voice commands and returns action
 * @param command - The voice command text
 * @returns Parsed command with intent and action
 * @throws {VoiceError} If recognition fails
 * 
 * @example
 * ```typescript
 * const result = await processVoiceCommand("go to my notes");
 * // { intent: "navigate", action: { path: "/notes" } }
 * ```
 */
export async function processVoiceCommand(
  command: string
): Promise<VoiceResult> {
  // Implementation
}
```

### README Updates

If your PR changes usage, update relevant README sections.

### Architecture Decision Records (ADRs)

For significant architectural changes, create an ADR in `docs/adr/`.

---

## Getting Help

- 💬 [Discussions](https://github.com/yourusername/teachers-chair/discussions) — Questions & ideas
- 🐛 [Issues](https://github.com/yourusername/teachers-chair/issues) — Bugs & features
- 📧 Email: contributors@teacherschair.io

---

## Recognition

Contributors will be:
- Listed in [CONTRIBUTORS.md](CONTRIBUTORS.md)
- Mentioned in release notes
- Awarded Teacher Tokens (TCC) for significant contributions

---

Thank you for making Teacher's Chair better for educators everywhere! 🎓
