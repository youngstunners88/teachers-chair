// lib/icp/voice-icp.ts
// Voice integration with ICP backend

import { getAgentClient, VoiceAction } from './agent-client';

export interface ICPVoiceCommand {
  command: string;
  intent: string;
  entities: [string, string][];
  response: string;
  action?: VoiceAction;
}

export class ICPVoiceIntegration {
  private recognition: SpeechRecognition | null = null;
  private synthesis: SpeechSynthesis | null = null;
  private agentClient = getAgentClient();
  private isListening = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.synthesis = window.speechSynthesis;
      
      // Initialize speech recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-ZA'; // South African English
      }
    }
  }

  // Check if voice is supported
  isSupported(): boolean {
    return !!this.recognition && !!this.synthesis;
  }

  // Start listening
  async startListening(
    onInterim: (text: string) => void,
    onFinal: (text: string) => void,
    onError: (error: string) => void
  ): Promise<void> {
    if (!this.recognition) {
      onError('Speech recognition not supported');
      return;
    }

    if (this.isListening) {
      this.stopListening();
    }

    this.isListening = true;

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (interimTranscript) {
        onInterim(interimTranscript);
      }

      if (finalTranscript) {
        onFinal(finalTranscript);
        this.stopListening();
      }
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      this.isListening = false;
      onError(`Speech recognition error: ${event.error}`);
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    this.recognition.start();
  }

  // Stop listening
  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  // Process voice command via ICP
  async processCommand(command: string): Promise<ICPVoiceCommand> {
    // Send to ICP canister for processing
    const result = await this.agentClient.processVoiceCommand(command);
    return result;
  }

  // Speak response
  speak(text: string, options?: {
    rate?: number;
    pitch?: number;
    volume?: number;
    voice?: SpeechSynthesisVoice;
  }): void {
    if (!this.synthesis) {
      console.warn('Speech synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options?.rate ?? 1;
    utterance.pitch = options?.pitch ?? 1;
    utterance.volume = options?.volume ?? 1;
    utterance.voice = options?.voice ?? null;
    utterance.lang = 'en-ZA';

    this.synthesis.speak(utterance);
  }

  // Stop speaking
  stopSpeaking(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  // Get available voices
  getVoices(): SpeechSynthesisVoice[] {
    if (!this.synthesis) {
      return [];
    }
    return this.synthesis.getVoices();
  }

  // Execute voice action
  async executeAction(action: VoiceAction): Promise<void> {
    await this.agentClient.executeVoiceAction(action);
  }

  // Complete voice interaction: listen → process → speak
  async voiceInteraction(options?: {
    onListening?: () => void;
    onProcessing?: (text: string) => void;
    onResponding?: (response: string) => void;
    onAction?: (action: VoiceAction) => void;
    onError?: (error: string) => void;
  }): Promise<void> {
    if (options?.onListening) {
      options.onListening();
    }

    return new Promise((resolve) => {
      this.startListening(
        // On interim
        (interim) => {
          if (options?.onProcessing) {
            options.onProcessing(interim);
          }
        },
        // On final
        async (final) => {
          try {
            // Process via ICP
            const result = await this.processCommand(final);

            // Speak response
            if (options?.onResponding) {
              options.onResponding(result.response);
            }
            this.speak(result.response);

            // Execute action if present
            if (result.action && options?.onAction) {
              options.onAction(result.action);
              await this.executeAction(result.action);
            }

            resolve();
          } catch (error) {
            if (options?.onError) {
              options.onError('Failed to process voice command');
            }
            resolve();
          }
        },
        // On error
        (error) => {
          if (options?.onError) {
            options.onError(error);
          }
          resolve();
        }
      );
    });
  }
}

// Singleton
let voiceIntegration: ICPVoiceIntegration | null = null;

export function getVoiceIntegration(): ICPVoiceIntegration {
  if (!voiceIntegration) {
    voiceIntegration = new ICPVoiceIntegration();
  }
  return voiceIntegration;
}

// Hook for React
export function useICPVoice() {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const voice = getVoiceIntegration();

  useEffect(() => {
    setIsSupported(voice.isSupported());
  }, [voice]);

  const startListening = useCallback(async () => {
    if (!isSupported) {
      setError('Voice recognition not supported');
      return;
    }

    setIsListening(true);
    setTranscript('');
    setResponse('');
    setError(null);

    await voice.startListening(
      (interim) => setTranscript(interim),
      (final) => {
        setTranscript(final);
        setIsListening(false);
      },
      (err) => {
        setError(err);
        setIsListening(false);
      }
    );
  }, [isSupported, voice]);

  const stopListening = useCallback(() => {
    voice.stopListening();
    setIsListening(false);
  }, [voice]);

  const processCommand = useCallback(async (command: string) => {
    setIsProcessing(true);
    try {
      const result = await voice.processCommand(command);
      setResponse(result.response);
      
      // Speak the response
      voice.speak(result.response);
      
      // Execute action if present
      if (result.action) {
        await voice.executeAction(result.action);
      }
      
      return result;
    } catch (err) {
      setError('Failed to process command');
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, [voice]);

  const speak = useCallback((text: string) => {
    voice.speak(text);
  }, [voice]);

  return {
    isSupported,
    isListening,
    transcript,
    response,
    isProcessing,
    error,
    startListening,
    stopListening,
    processCommand,
    speak,
  };
}

import { useState, useEffect, useCallback } from 'react';

// TypeScript declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}
