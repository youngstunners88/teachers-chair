/**
 * Teacher's Chair - Library Barrel Export
 * 
 * Centralized exports for clean imports throughout the application.
 * Organized by Clean Architecture layers for clear dependency boundaries.
 * 
 * @example
 * // Domain only (no external deps)
 * import { Lesson, LessonId, TimeSlot } from '@/lib';
 * 
 * // Application layer
 * import { CreateLessonUseCase, LessonService } from '@/lib';
 * 
 * // Infrastructure layer
 * import { IcpLessonRepository } from '@/lib/infrastructure';
 * 
 * // Features (modular domain features)
 * import { useAvatarStore, AvatarAPI } from '@/lib/features';
 */

// =============================================================================
// DOMAIN LAYER (Core Business Logic)
// =============================================================================
// Import from here when you need business entities and rules.
// This layer has ZERO external dependencies.
export {
  // Entities
  Lesson,
  type LessonProps,
  type CreateLessonData,
  type LessonStatus,
  // Value Objects
  LessonId,
  TimeSlot,
  type TimeSlotData,
  // Repository Interfaces (Ports)
  type LessonRepository,
  type LessonFilter,
  RepositoryError,
  // Domain Events
  type DomainEvent,
  type DomainEventHandler,
  DomainEventBus,
  domainEventBus,
} from './domain';

// =============================================================================
// APPLICATION LAYER (Use Cases & Services)
// =============================================================================
// Import from here for application orchestration and use cases.
export {
  // Use Cases
  CreateLessonUseCase,
  type CreateLessonInput,
  ScheduleLessonUseCase,
  type ScheduleLessonInput,
  // Services
  LessonService,
} from './application';

// =============================================================================
// INFRASTRUCTURE LAYER (External Concerns)
// =============================================================================
// Import from './infrastructure' sub-module for implementations.
// This layer depends on external frameworks and services.
export { IcpLessonRepository } from './infrastructure';

// =============================================================================
// FEATURE MODULES (Domain-Specific Features)
// =============================================================================
// Import from './features' sub-module for feature-specific code.
// Each feature is self-contained with its own state, API, and UI hooks.
export {
  // Avatar Feature
  useAvatarStore,
  type AvatarState,
  avaturnAPI,
  musetalkAPI,
  readyplayermeAPI,
} from './features';

// =============================================================================
// ICP INTEGRATION (Internet Computer)
// =============================================================================
// Direct canister communication and ICP utilities.
// Prefer using Domain/Infrastructure layers over direct ICP access.
export { hermesClient, type AgentMessage } from './agents/hermes-client';
export { memoryClient, type MemoryEntry } from './agents/memory-client';
export { spacebotClient, type SpacebotProject } from './agents/spacebot-client';
export { icpAgentClient, type CanisterCallOptions } from './icp/agent-client';
export {
  internetIdentity,
  type IdentityProvider,
  type AuthState,
} from './icp/auth/internet-identity';
export { nfidProvider } from './icp/auth/nfid';
export { unifiedAuth, type UnifiedAuthState } from './icp/auth/unified';
export {
  useGovernance,
  type Proposal,
  type Vote,
} from './icp/hooks/use-governance';
export {
  useStaking,
  type StakingInfo,
  type StakingRewards,
} from './icp/hooks/use-staking';

// =============================================================================
// STATE MANAGEMENT (Zustand Stores)
// =============================================================================
// Prefer using feature stores over global state when possible.
export { useAppStore, type AppState } from './state/store';
export type { AgentState } from './state/slices/agentSlice';
export type { AuthState as StoreAuthState } from './state/slices/authSlice';
export type { NotesState } from './state/slices/notesSlice';
export type { UIState } from './state/slices/uiSlice';

// =============================================================================
// OFFLINE CAPABILITIES
// =============================================================================
export { offlineDB, type OfflineRecord } from './offline/offline-db';
export {
  useOfflineSync,
  type OfflineSyncOptions,
} from './offline/hooks/use-offline-sync';

// =============================================================================
// VOICE & WHATSAPP INTEGRATION
// =============================================================================
export { voiceOrchestrator, type VoiceCommand } from './voice/orchestrator';
export {
  calendarHandler,
  type CalendarCommand,
} from './voice/calendar-handler';
export {
  navigationHandler,
  type NavigationIntent,
} from './voice/navigation-handler';
export { kapsoClient, type KapsoMessage } from './whatsapp/kapso-client';
export { useWhatsApp, type WhatsAppStatus } from './whatsapp/hooks/use-whatsapp';

// =============================================================================
// NOTES FEATURE
// =============================================================================
export { useNotesStore, type Note, type NotesState } from './notes/store';
export {
  voiceCapture,
  type VoiceCaptureOptions,
  type VoiceTranscription,
} from './notes/voice-capture';

// =============================================================================
// SCHEDULE FEATURE
// =============================================================================
export { useScheduleStore, type ScheduleState } from './schedule/store';
export type { TimeSlot as ScheduleTimeSlot, ScheduleItem } from './schedule/types';

// =============================================================================
// ANALYTICS FEATURE
// =============================================================================
export { useAnalyticsStore, type AnalyticsState } from './features/analytics/store';

// =============================================================================
// PLATFORM ADAPTERS (Unified Platform Interface)
// =============================================================================
export {
  platformRegistry,
  registerPlatformAdapter,
  getPlatformAdapter,
  listAvailablePlatforms,
  type PlatformAdapter,
  type PlatformAdapterConfig,
} from './platforms';

// =============================================================================
// AUTHENTICATION & AUTHORIZATION
// =============================================================================
export {
  UserRole,
  RolePermissions,
  hasPermission,
  type Permission,
  type RoleDefinition,
} from './auth/roles';

// =============================================================================
// SHARED TYPES
// =============================================================================
export type {
  Agent,
  AgentType,
  AgentStatus,
  AgentCapability,
} from './types/agent';
export type { APIResponse, PaginatedResponse, APIError } from './types/api';
export type { User, UserProfile, UserPreferences } from './types/auth';
export type { NoteType, NoteMetadata, SharePermission } from './types/notes';

// =============================================================================
// UTILITIES
// =============================================================================
export { cn } from './utils/cn';

// =============================================================================
// DEPENDENCY INJECTION
// =============================================================================
export { container, type Container } from './di/container';

// =============================================================================
// FEATURE FLAGS
// =============================================================================
export {
  featureFlags,
  isFeatureEnabled,
  getFeatureConfig,
  type FeatureFlag,
  type FeatureConfig,
} from './feature-flags';

// =============================================================================
// FILE SYSTEM (Unified Storage Layer)
// =============================================================================
export {
  // Main system
  FileSystem,
  fileSystem,
  useFileSystem,
  
  // Providers
  IndexedDBProvider,
  indexedDBProvider,
  ICPStorageProvider,
  createICPStorageProvider,
  
  // Types
  type FileMetadata,
  type FileStatus,
  type StorageBackend,
  type FileCategory,
  type StorageProvider,
  type StorageCapabilities,
  type ListOptions,
  type UploadOptions,
  type DownloadOptions,
  type FileSystemConfig,
  type FileSystemEvent,
  type FileSystemEventHandler,
  FileSystemError,
  
  // Utilities
  formatFileSize,
  getFileExtension,
  getMimeType,
  validateFile,
  generateFileId,
  createFileFromBlob,
  STORAGE_BACKENDS,
  FILE_CATEGORIES,
} from './filesystem';
// =============================================================================
// FEATURE FLAGS
// =============================================================================
export {
  featureFlags,
  isFeatureEnabled,
  getFeatureConfig,
  type FeatureFlag,
  type FeatureConfig,
} from './feature-flags';

// =============================================================================
// FILE SYSTEM (Unified Storage Layer)
// =============================================================================
export {
  // Main system
  FileSystem,
  fileSystem,
  useFileSystem,
  
  // Providers
  IndexedDBProvider,
  indexedDBProvider,
  ICPStorageProvider,
  createICPStorageProvider,
  
  // Types
  type FileMetadata,
  type FileStatus,
  type StorageBackend,
  type FileCategory,
  type StorageProvider,
  type StorageCapabilities,
  type ListOptions,
  type UploadOptions,
  type DownloadOptions,
  type FileSystemConfig,
  type FileSystemEvent,
  type FileSystemEventHandler,
  FileSystemError,
  
  // Utilities
  formatFileSize,
  getFileExtension,
  getMimeType,
  validateFile,
  generateFileId,
  createFileFromBlob,
  STORAGE_BACKENDS,
  FILE_CATEGORIES,
} from './filesystem';

// =============================================================================
// ROUTING SYSTEM
// =============================================================================
export {
  // Route definitions
  ROUTES,
  ROUTE_GROUPS,
  NAVIGATION_STRUCTURE,
  ROUTE_PATHS,
  QUERY_PARAMS,
  VOICE_KEYWORDS,
  
  // Type-safe helpers
  buildRoute,
  parseRouteParams,
  isRouteActive,
  getRouteByPath,
  getBreadcrumbPath,
  getVisibleRoutes,
  getRoutesByKeywords,
  
  // Navigation hooks
  useNavigation,
  useRouteMetadata,
  useCurrentRoute,
  useBreadcrumbs,
  useActiveRoute,
  useVoiceNavigation,
  useRoutePreloading,
  useDeepLinking,
  useQueryParams,
  
  // Components
  TypedLink,
  Breadcrumbs,
  NavItem,
  RouteRenderer,
  Redirect,
  RouteGuard,
  NavigationSection,
  BackButton,
  
  // Utilities
  isInternalRoute,
  isExternalUrl,
  getBasePath,
  parseSearchParams,
  buildUrl,
  normalizePath,
  isProtectedRoute,
  isAuthRoute,
  createAuthRedirect,
  createDashboardRedirect,
  
  // Next.js re-exports
  usePathname,
  useRouter,
  useSearchParams,
  Link,
  
  // Types
  type RouteParams,
  type RouteConfig,
  type RouteKey,
  type RoutePath,
} from './routing';
  FILE_CATEGORIES,
} from './filesystem';

// =============================================================================
// ROUTING SYSTEM
// =============================================================================
export {
  // Route definitions
  ROUTES,
  ROUTE_GROUPS,
  NAVIGATION_STRUCTURE,
  ROUTE_PATHS,
  QUERY_PARAMS,
  VOICE_KEYWORDS,
  
  // Type-safe helpers
  buildRoute,
  parseRouteParams,
  isRouteActive,
  getRouteByPath,
  getBreadcrumbPath,
  getVisibleRoutes,
  getRoutesByKeywords,
  
  // Navigation hooks
  useNavigation,
  useRouteMetadata,
  useCurrentRoute,
  useBreadcrumbs,
  useActiveRoute,
  useVoiceNavigation,
  useRoutePreloading,
  useDeepLinking,
  useQueryParams,
  
  // Components
  TypedLink,
  Breadcrumbs,
  NavItem,
  RouteRenderer,
  Redirect,
  RouteGuard,
  NavigationSection,
  BackButton,
  
  // Utilities
  isInternalRoute,
  isExternalUrl,
  getBasePath,
  parseSearchParams,
  buildUrl,
  normalizePath,
  isProtectedRoute,
  isAuthRoute,
  createAuthRedirect,
  createDashboardRedirect,
  
  // Next.js re-exports
  usePathname,
  useRouter,
  useSearchParams,
  Link,
  
  // Types
  type RouteParams,
  type RouteConfig,
  type RouteKey,
  type RoutePath,
} from './routing';

// =============================================================================
// STATE MANAGEMENT
// =============================================================================
export {
  // Main store
  useStore,
  useAuth,
  useAgent,
  useNotes,
  useUI,
  
  // Selectors
  useAuthState,
  useIsAuthenticated,
  usePrincipal,
  useActiveSession,
  useSessionMessages,
  useAgentStats,
  useNotesList,
  useNotesByCategory,
  useActiveNote,
  useNoteSearch,
  useNoteStats,
  useTheme,
  useSidebarState,
  useOfflineStatus,
  useModal,
  useToast,
  useCombinedStats,
  
  // Sync utilities
  createSyncableSlice,
  VectorClock,
  resolveConflict,
  OfflineQueue,
  performOptimisticUpdate,
  useSyncStatus,
  useAutoSync,
  useOfflineQueue,
  
  // State machines
  createMachine,
  useMachine,
  uploadMachine,
  createFormMachine,
  createFetchMachine,
  
  // Hydration
  useHydration,
  useHydratedValue,
  
  // Store utilities
  resetStore,
  getStoreSnapshot,
  subscribeToStore,
  loggerMiddleware,
  analyticsMiddleware,
  
  // Types
  type AuthSlice,
  type AgentSlice,
  type Message,
  type Session,
  type NotesSlice,
  type UISlice,
  type Theme,
  type Note,
  type SyncStatus,
  type SyncState,
  type SyncableSlice,
  type ChangeRecord,
  type ConflictResolution,
  type ConflictStrategy,
  type StateNode,
  type MachineConfig,
  type UploadContext,
  type UploadEvent,
  type FormContext,
  type FormEvent,
  type FetchContext,
  type FetchEvent,
} from './state';

// =============================================================================
// COMMERCE MODULE (E-commerce & Payments)
// =============================================================================
export {
  // Value Objects
  Money,
  CURRENCIES,
  convertMoney,
  getSupportedCurrencies,
  getCryptoCurrencies,
  getFiatCurrencies,
  
  // Entities
  Product,
  Order,
  QRCode,
  
  // Services
  OrderService,
  
  // State
  useCommerceStore,
  useCart,
  useCartActions,
  useCartItemCount,
  useCartTotal,
  useCheckout,
  useTeacherCommerce,
  useCurrentQRCode,
  migrateCartFromStorage,
  
  // Routing
  COMMERCE_CLIENT_ROUTES,
  COMMERCE_TEACHER_ROUTES,
  COMMERCE_NAVIGATION,
  buildMenuUrl,
  buildOrderUrl,
  buildTrackingUrl,
  parseOrderUrl,
  canAccessOrder,
  isTeacherOwner,
  
  // Utilities
  PAYMENT_METHODS,
  PRODUCT_TYPES,
  ORDER_STATUSES,
  formatCurrency,
  isCryptoPayment,
  isFiatPayment,
  getPaymentMethodName,
  getPaymentMethodIcon,
  generateQRCodeData,
  parseQRCodeData,
  validatePhone,
  validateEmail,
  validateCryptoAddress,
  
  // Types
  type CurrencyCode,
  type CurrencyType,
  type Currency,
  type ExchangeRate,
  type ProductType,
  type ProductStatus,
  type ProductVariant,
  type ProductImage,
  type ProductMetadata,
  type OrderStatus,
  type PaymentStatus,
  type PaymentMethod,
  type OrderItem,
  type CustomerInfo,
  type PaymentInfo,
  type OrderTimeline,
  type QRCodeType,
  type QRCodeStatus,
  type QRCodeStyle,
  type QRCodeAnalytics,
  type PaymentRequest,
  type PaymentResponse,
  type PaymentConfirmation,
  type RefundRequest,
  type RefundResponse,
  type WalletBalance,
  type WithdrawalRequest,
  type WithdrawalResponse,
  type PaymentGateway,
  type FiatGateway,
  type BankTransferDetails,
  type CryptoGateway,
  type GatewayType,
  type PaymentGatewayFactory,
  type CreateOrderRequest,
  type PaymentOrderRequest,
  type Cart,
  type CartItem,
  type CheckoutStep,
  type CustomerForm,
  type PaymentState,
} from './commerce';
