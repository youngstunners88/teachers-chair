/**
 * State Machines
 * 
 * Lightweight state machine utilities for complex state flows.
 * Alternative to XState for simpler use cases.
 */

import { useReducer, useCallback } from 'react';

// =============================================================================
// CORE TYPES
// =============================================================================

export type StateValue = string | { [key: string]: StateValue };

export interface StateNode<
  TContext = unknown,
  TEvent extends { type: string } = { type: string }
> {
  value: string;
  context: TContext;
  meta?: Record<string, unknown>;
}

export interface TransitionConfig<
  TContext = unknown,
  TEvent extends { type: string } = { type: string }
> {
  target: string;
  actions?: Array<(context: TContext, event: TEvent) => TContext>;
  cond?: (context: TContext, event: TEvent) => boolean;
}

export interface StateConfig<
  TContext = unknown,
  TEvent extends { type: string } = { type: string }
> {
  on?: {
    [K in TEvent['type']]?: TransitionConfig<TContext, TEvent> | string;
  };
  entry?: Array<(context: TContext, event: TEvent) => TContext>;
  exit?: Array<(context: TContext, event: TEvent) => TContext>;
  meta?: Record<string, unknown>;
}

export interface MachineConfig<
  TContext = unknown,
  TEvent extends { type: string } = { type: string }
> {
  id: string;
  initial: string;
  context: TContext;
  states: {
    [key: string]: StateConfig<TContext, TEvent>;
  };
}

// =============================================================================
// STATE MACHINE CREATOR
// =============================================================================

export function createMachine<
  TContext = unknown,
  TEvent extends { type: string } = { type: string }
>(config: MachineConfig<TContext, TEvent>) {
  return {
    config,
    
    transition(
      state: StateNode<TContext, TEvent>,
      event: TEvent
    ): StateNode<TContext, TEvent> {
      const currentStateConfig = config.states[state.value];
      
      if (!currentStateConfig?.on) {
        return state;
      }
      
      const transition = currentStateConfig.on[event.type];
      
      if (!transition) {
        return state;
      }
      
      // Handle string shorthand (just target)
      if (typeof transition === 'string') {
        return {
          value: transition,
          context: state.context,
        };
      }
      
      // Check condition
      if (transition.cond && !transition.cond(state.context, event)) {
        return state;
      }
      
      // Execute exit actions
      let newContext = { ...state.context };
      if (currentStateConfig.exit) {
        for (const action of currentStateConfig.exit) {
          newContext = action(newContext, event) as TContext;
        }
      }
      
      // Execute transition actions
      if (transition.actions) {
        for (const action of transition.actions) {
          newContext = action(newContext, event) as TContext;
        }
      }
      
      // Get new state config
      const newStateConfig = config.states[transition.target];
      
      // Execute entry actions
      if (newStateConfig?.entry) {
        for (const action of newStateConfig.entry) {
          newContext = action(newContext, event) as TContext;
        }
      }
      
      return {
        value: transition.target,
        context: newContext,
        meta: newStateConfig?.meta,
      };
    },
    
    getInitialState(): StateNode<TContext, TEvent> {
      const initialStateConfig = config.states[config.initial];
      return {
        value: config.initial,
        context: config.context,
        meta: initialStateConfig?.meta,
      };
    },
  };
}

// =============================================================================
// REACT HOOK
// =============================================================================

export function useMachine<
  TContext = unknown,
  TEvent extends { type: string } = { type: string }
>(machine: ReturnType<typeof createMachine<TContext, TEvent>>) {
  const [state, dispatch] = useReducer(
    (currentState: StateNode<TContext, TEvent>, event: TEvent) =>
      machine.transition(currentState, event),
    machine.getInitialState()
  );
  
  const send = useCallback(
    (event: TEvent) => dispatch(event),
    [dispatch]
  );
  
  const matches = useCallback(
    (value: string) => state.value === value,
    [state.value]
  );
  
  return {
    state,
    send,
    matches,
    context: state.context,
  };
}

// =============================================================================
// COMMON MACHINES
// =============================================================================

// Upload Machine
export interface UploadContext {
  file: File | null;
  progress: number;
  url: string | null;
  error: string | null;
}

export type UploadEvent =
  | { type: 'SELECT'; file: File }
  | { type: 'UPLOAD' }
  | { type: 'PROGRESS'; progress: number }
  | { type: 'SUCCESS'; url: string }
  | { type: 'ERROR'; error: string }
  | { type: 'RETRY' }
  | { type: 'CANCEL' };

export const uploadMachine = createMachine<UploadContext, UploadEvent>({
  id: 'upload',
  initial: 'idle',
  context: {
    file: null,
    progress: 0,
    url: null,
    error: null,
  },
  states: {
    idle: {
      on: {
        SELECT: {
          target: 'selected',
          actions: [(ctx, evt) => ({ ...ctx, file: evt.file })],
        },
      },
    },
    selected: {
      on: {
        UPLOAD: 'uploading',
        CANCEL: 'idle',
      },
    },
    uploading: {
      on: {
        PROGRESS: {
          target: 'uploading',
          actions: [(ctx, evt) => ({ ...ctx, progress: evt.progress })],
        },
        SUCCESS: {
          target: 'success',
          actions: [(ctx, evt) => ({ ...ctx, url: evt.url, progress: 100 })],
        },
        ERROR: {
          target: 'error',
          actions: [(ctx, evt) => ({ ...ctx, error: evt.error })],
        },
        CANCEL: 'idle',
      },
    },
    success: {
      on: {
        SELECT: {
          target: 'selected',
          actions: [() => ({ file: null, progress: 0, url: null, error: null })],
        },
      },
    },
    error: {
      on: {
        RETRY: 'uploading',
        SELECT: {
          target: 'selected',
          actions: [(ctx, evt) => ({ ...ctx, file: evt.file, error: null })],
        },
        CANCEL: 'idle',
      },
    },
  },
});

// Form Machine
export interface FormContext<T = Record<string, unknown>> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  isValid: boolean;
  isSubmitting: boolean;
  submitError: string | null;
}

export type FormEvent<T = Record<string, unknown>> =
  | { type: 'CHANGE'; field: keyof T; value: unknown }
  | { type: 'VALIDATE' }
  | { type: 'SUBMIT' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; error: string }
  | { type: 'RESET' };

export function createFormMachine<T extends Record<string, unknown>>(
  initialValues: T,
  validate: (values: T) => Partial<Record<keyof T, string>>
) {
  return createMachine<FormContext<T>, FormEvent<T>>({
    id: 'form',
    initial: 'editing',
    context: {
      values: initialValues,
      errors: {},
      isValid: true,
      isSubmitting: false,
      submitError: null,
    },
    states: {
      editing: {
        on: {
          CHANGE: {
            target: 'editing',
            actions: [
              (ctx, evt) => ({
                ...ctx,
                values: { ...ctx.values, [evt.field]: evt.value },
              }),
            ],
          },
          VALIDATE: {
            target: 'validating',
          },
          SUBMIT: {
            target: 'submitting',
            cond: (ctx) => Object.keys(ctx.errors).length === 0,
          },
          RESET: {
            target: 'editing',
            actions: [() => ({
              values: initialValues,
              errors: {},
              isValid: true,
              isSubmitting: false,
              submitError: null,
            })],
          },
        },
      },
      validating: {
        entry: [
          (ctx) => {
            const errors = validate(ctx.values);
            return {
              ...ctx,
              errors,
              isValid: Object.keys(errors).length === 0,
            };
          },
        ],
        always: [
          { target: 'editing', cond: (ctx) => ctx.isValid },
          { target: 'invalid' },
        ],
      },
      invalid: {
        on: {
          CHANGE: {
            target: 'editing',
            actions: [
              (ctx, evt) => ({
                ...ctx,
                values: { ...ctx.values, [evt.field]: evt.value },
              }),
            ],
          },
        },
      },
      submitting: {
        entry: [(ctx) => ({ ...ctx, isSubmitting: true, submitError: null })],
        on: {
          SUBMIT_SUCCESS: {
            target: 'success',
            actions: [(ctx) => ({ ...ctx, isSubmitting: false })],
          },
          SUBMIT_ERROR: {
            target: 'error',
            actions: [
              (ctx, evt) => ({
                ...ctx,
                isSubmitting: false,
                submitError: evt.error,
              }),
            ],
          },
        },
      },
      success: {
        on: {
          RESET: {
            target: 'editing',
            actions: [() => ({
              values: initialValues,
              errors: {},
              isValid: true,
              isSubmitting: false,
              submitError: null,
            })],
          },
        },
      },
      error: {
        on: {
          SUBMIT: 'submitting',
          CHANGE: {
            target: 'editing',
            actions: [
              (ctx, evt) => ({
                ...ctx,
                values: { ...ctx.values, [evt.field]: evt.value },
                submitError: null,
              }),
            ],
          },
        },
      },
    },
  });
}

// Fetch Machine
export interface FetchContext<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
}

export type FetchEvent<T> =
  | { type: 'FETCH' }
  | { type: 'SUCCESS'; data: T }
  | { type: 'ERROR'; error: string }
  | { type: 'RETRY' };

export function createFetchMachine<T>() {
  return createMachine<FetchContext<T>, FetchEvent<T>>({
    id: 'fetch',
    initial: 'idle',
    context: {
      data: null,
      error: null,
      isLoading: false,
    },
    states: {
      idle: {
        on: {
          FETCH: 'loading',
        },
      },
      loading: {
        entry: [(ctx) => ({ ...ctx, isLoading: true, error: null })],
        on: {
          SUCCESS: {
            target: 'success',
            actions: [
              (ctx, evt) => ({
                ...ctx,
                data: evt.data,
                isLoading: false,
              }),
            ],
          },
          ERROR: {
            target: 'error',
            actions: [
              (ctx, evt) => ({
                ...ctx,
                error: evt.error,
                isLoading: false,
              }),
            ],
          },
        },
      },
      success: {
        on: {
          FETCH: 'loading',
        },
      },
      error: {
        on: {
          RETRY: 'loading',
          FETCH: 'loading',
        },
      },
    },
  });
}
