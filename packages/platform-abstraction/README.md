# Platform Abstraction Layer

Unified interface for integrating with external platforms in Teacher's Chair.

## 📦 Installation

```bash
pnpm add @teacher-platform/platform-abstraction
```

## 🏗️ Architecture

The abstraction layer provides a consistent interface for all platform integrations:

```
┌─────────────────────────────────────────────────────────────────┐
│                    PLATFORM ABSTRACTION                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   ILive      │  │  IContent    │  │   ISocial    │          │
│  │  Platform    │  │  Platform    │  │  Platform    │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                   │
│         └─────────────────┼─────────────────┘                   │
│                           │                                     │
│                    ┌──────▼───────┐                            │
│                    │  IPlatform   │                            │
│                    │   (Base)     │                            │
│                    └──────┬───────┘                            │
│                           │                                     │
│                    ┌──────▼───────┐                            │
│                    │ PlatformFactory│                           │
│                    │  (Registry)   │                            │
│                    └───────────────┘                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### 1. Register Platforms

```typescript
import { PlatformFactory, ClassInAdapter } from '@teacher-platform/platform-abstraction';

const factory = PlatformFactory.getInstance();

// Register ClassIn
factory.register(new ClassInAdapter(
  {
    id: 'classin',
    name: 'ClassIn',
    category: 'live',
    description: 'Professional online classroom platform',
    enabled: true,
  },
  {
    apiKey: process.env.CLASSIN_API_KEY!,
    apiSecret: process.env.CLASSIN_API_SECRET!,
    region: 'global',
  }
));
```

### 2. Use Platforms

```typescript
// Get live platform
const classin = factory.getLivePlatform('classin');

// Authenticate
await classin.authenticate();

// Schedule a session
const session = await classin.scheduleSession({
  title: 'Grade 8 Math - Algebra',
  description: 'Introduction to linear equations',
  scheduledAt: new Date('2024-01-15T10:00:00'),
  duration: 60,
  settings: {
    enableRecording: true,
    enableChat: true,
  },
});

console.log('Session scheduled:', session.joinUrl);
```

### 3. Factory Methods

```typescript
// Get all platforms
const allPlatforms = factory.getAllConfigs();

// Get by category
const livePlatforms = factory.getLivePlatforms();
const contentPlatforms = factory.getContentPlatforms();

// Get connected platforms only
const connected = factory.getConnected();

// Check if platform exists
if (factory.has('classin')) {
  // Platform is registered
}
```

## 📋 Supported Platforms

### Live Streaming

| Platform | Adapter | Status |
|----------|---------|--------|
| **ClassIn** | `ClassInAdapter` | ✅ Ready |
| Zoom | `ZoomAdapter` | 🚧 Planned |
| Google Meet | `GoogleMeetAdapter` | 🚧 Planned |
| Microsoft Teams | `TeamsAdapter` | 🚧 Planned |

### Content

| Platform | Adapter | Status |
|----------|---------|--------|
| **Canva** | `CanvaAdapter` | 🚧 Planned |
| **Twinkl** | `TwinklAdapter` | 🚧 Planned |
| **Pinterest** | `PinterestAdapter` | 🚧 Planned |
| **Skool** | `SkoolAdapter` | 🚧 Planned |

### Social

| Platform | Adapter | Status |
|----------|---------|--------|
| **WhatsApp** | `WhatsAppAdapter` | 🚧 Planned |
| **Twitter/X** | `TwitterAdapter` | 🚧 Planned |
| **Facebook** | `FacebookAdapter` | 🚧 Planned |
| **Instagram** | `InstagramAdapter` | 🚧 Planned |

## 🔧 Creating Custom Adapters

Extend `BasePlatformAdapter` to create custom platform integrations:

```typescript
import { 
  BasePlatformAdapter, 
  ILivePlatform, 
  LiveCapabilities,
  AuthResult,
  PlatformConfig 
} from '@teacher-platform/platform-abstraction';

export class MyPlatformAdapter 
  extends BasePlatformAdapter 
  implements ILivePlatform {

  readonly capabilities: LiveCapabilities = {
    liveStreaming: true,
    recording: true,
    screenShare: false,
    chat: true,
    // ... other capabilities
  };

  async authenticate(): Promise<AuthResult> {
    // Implement authentication
  }

  protected async performTokenRefresh(): Promise<AuthResult> {
    // Implement token refresh
  }

  protected async performDisconnect(): Promise<void> {
    // Implement disconnect
  }

  // Implement ILivePlatform methods...
  async scheduleSession(details: SessionDetails): Promise<LiveSession> {
    // Your implementation
  }

  async startSession(sessionId: string): Promise<{ hostUrl: string; joinUrl: string }> {
    // Your implementation
  }

  // ... implement all other required methods
}
```

## 🧪 Testing with Mocks

Use mock adapters for testing:

```typescript
import { MockLiveAdapter, PlatformFactory } from '@teacher-platform/platform-abstraction';

const factory = PlatformFactory.getInstance();

// Register mock adapter
factory.register(new MockLiveAdapter(
  {
    id: 'mock-live',
    name: 'Mock Live Platform',
    category: 'live',
    description: 'For testing',
    enabled: true,
  },
  {
    delay: 100,           // Simulate 100ms network delay
    simulateErrors: true, // Simulate random failures
    errorRate: 0.1,       // 10% failure rate
  }
));

// Use in tests
const mockPlatform = factory.getLivePlatform('mock-live');
```

## 📊 Platform Capabilities

Each platform exposes its capabilities:

```typescript
const platform = factory.get('classin');

if (platform.capabilities.liveStreaming) {
  // Platform supports live streaming
}

if (platform.capabilities.recording) {
  // Platform supports recording
}

if (platform.capabilities.maxParticipants) {
  console.log(`Max participants: ${platform.capabilities.maxParticipants}`);
}
```

## 🔄 Error Handling

All adapters throw typed errors:

```typescript
import { PlatformFactoryError } from '@teacher-platform/platform-abstraction';

try {
  const platform = factory.get('unknown-platform');
} catch (error) {
  if (error instanceof PlatformFactoryError) {
    switch (error.code) {
      case 'PLATFORM_NOT_FOUND':
        console.error('Platform not registered');
        break;
      case 'PLATFORM_DISABLED':
        console.error('Platform is disabled');
        break;
      case 'INVALID_PLATFORM_TYPE':
        console.error('Wrong platform type');
        break;
    }
  }
}
```

## 📈 Events

Subscribe to platform events:

```typescript
const unsubscribe = factory.subscribe((event) => {
  switch (event.type) {
    case 'connected':
      console.log(`Platform ${event.platformId} connected`);
      break;
    case 'disconnected':
      console.log(`Platform ${event.platformId} disconnected`);
      break;
    case 'error':
      console.error(`Platform ${event.platformId} error:`, event.error);
      break;
  }
});

// Unsubscribe
unsubscribe();
```

## 📚 API Reference

### IPlatform (Base Interface)

All platforms implement:

- `authenticate()` - Authenticate with platform
- `isAuthenticated()` - Check auth status
- `disconnect()` - Disconnect from platform
- `getStatus()` - Get connection status
- `refreshAuth()` - Refresh authentication

### ILivePlatform

Live streaming platforms implement:

- `scheduleSession()` - Schedule new session
- `startSession()` - Start a session
- `joinSession()` - Join a session
- `endSession()` - End a session
- `getParticipants()` - Get participant list
- `sendChat()` - Send chat message
- `startRecording()` - Start recording
- `stopRecording()` - Stop recording
- `getAttendance()` - Get attendance report

### IContentPlatform

Content platforms implement:

- `search()` - Search for content
- `getContent()` - Get content by ID
- `importContent()` - Import content
- `exportContent()` - Export content
- `createFromTemplate()` - Create from template

### ISocialPlatform

Social platforms implement:

- `post()` - Post content
- `schedulePost()` - Schedule post
- `getAnalytics()` - Get post analytics
- `uploadMedia()` - Upload media

## 🤝 Contributing

To add a new platform adapter:

1. Create adapter file in `src/adapters/`
2. Extend `BasePlatformAdapter`
3. Implement required interface
4. Export from `src/adapters/index.ts`
5. Add tests
6. Update README

## 📄 License

MIT
