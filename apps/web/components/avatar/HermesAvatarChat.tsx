'use client';

/**
 * Hermes Avatar Chat
 * Combines Hermes AI with TalkingHead 3D avatar for immersive teaching
 * 
 * Features:
 * - Real-time conversation with AI teacher avatar
 * - Lip-synced responses
 * - Voice input support
 * - Multi-language support
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { TalkingHeadAvatar } from './TalkingHead';
import { sendMessage } from '@/lib/agents/hermes-client';
import { cn } from '@/lib/utils/cn';
import { 
  MicrophoneIcon, 
  PaperAirplaneIcon, 
  StopIcon,
  LanguageIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface HermesAvatarChatProps {
  /** Teacher's avatar configuration */
  avatarConfig: {
    url: string;
    name: string;
    language: string;
  };
  /** Session ID for conversation */
  sessionId: string;
  /** ClassName */
  className?: string;
}

const LANGUAGE_MAP: Record<string, { name: string; code: string; greeting: string }> = {
  en: { name: 'English', code: 'en-US', greeting: 'Hello! I am your AI teacher. How can I help you today?' },
  zh: { name: '中文', code: 'zh-CN', greeting: '你好！我是你的AI老师。今天我能帮你什么？' },
  vi: { name: 'Tiếng Việt', code: 'vi-VN', greeting: 'Xin chào! Tôi là giáo viên AI của bạn. Tôi có thể giúp gì cho bạn hôm nay?' },
  ru: { name: 'Русский', code: 'ru-RU', greeting: 'Привет! Я твой ИИ-учитель. Чем могу помочь сегодня?' },
  ko: { name: '한국어', code: 'ko-KR', greeting: '안녕하세요! 저는 당신의 AI 선생님입니다. 오늘 무엇을 도와드릴까요?' },
  th: { name: 'ไทย', code: 'th-TH', greeting: 'สวัสดี! ฉันเป็นครู AI ของคุณ วันนี้ฉันสามารถช่วยอะไรคุณได้บ้าง?' },
};

export function HermesAvatarChat({ avatarConfig, sessionId, className }: HermesAvatarChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(avatarConfig.language);
  const avatarContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const language = LANGUAGE_MAP[selectedLanguage] || LANGUAGE_MAP.en;

  // Initialize with greeting
  useEffect(() => {
    if (messages.length === 0) {
      const greeting: Message = {
        id: 'greeting',
        role: 'assistant',
        content: language.greeting,
        timestamp: new Date(),
      };
      setMessages([greeting]);
      
      // Speak greeting after a short delay
      setTimeout(() => {
        speakMessage(language.greeting, selectedLanguage);
      }, 2000);
    }
  }, []);

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language.code;

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setInput(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, [language.code]);

  // Speak message through avatar
  const speakMessage = useCallback(async (text: string, lang: string) => {
    const container = avatarContainerRef.current;
    if (!container || !(container as any).speak) return;

    await (container as any).speak({
      text,
      language: LANGUAGE_MAP[lang]?.code || 'en-US',
      emotion: 'happy',
      rate: 0.9,
    });
  }, []);

  // Handle sending message
  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Send to Hermes AI
      const response = await sendMessage(sessionId, userMessage.content);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Speak the response
      await speakMessage(response.content, selectedLanguage);
    } catch (error) {
      console.error('Failed to get response:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, sessionId, selectedLanguage, speakMessage]);

  // Handle voice input
  const toggleRecording = useCallback(() => {
    if (!recognitionRef.current) {
      alert('Voice input is not supported in your browser');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.lang = language.code;
      recognitionRef.current.start();
      setIsRecording(true);
    }
  }, [isRecording, language.code]);

  // Handle language change
  const handleLanguageChange = useCallback((lang: string) => {
    setSelectedLanguage(lang);
    // Update greeting
    const newGreeting: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content: LANGUAGE_MAP[lang].greeting,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newGreeting]);
    speakMessage(LANGUAGE_MAP[lang].greeting, lang);
  }, [speakMessage]);

  return (
    <div className={cn('flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]', className)}>
      {/* Avatar Section */}
      <div className="flex-1 min-h-[400px] lg:min-h-0 relative">
        <TalkingHeadAvatar
          ref={avatarContainerRef}
          avatarUrl={avatarConfig.url}
          config={{
            lipsyncModules: [selectedLanguage === 'en' ? 'en' : selectedLanguage],
            mixerGainSpeech: 3,
            cameraPosition: [0, 1.6, 3],
          }}
          className="h-full rounded-2xl shadow-2xl"
          initialPose="standing"
        />
        
        {/* Avatar Overlay Info */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded-full">
            <SparklesIcon className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium text-white">{avatarConfig.name}</span>
          </div>
          
          {/* Language Selector */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded-full">
            <LanguageIcon className="w-4 h-4 text-white" />
            <select
              value={selectedLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="bg-transparent text-sm text-white outline-none cursor-pointer"
            >
              {Object.entries(LANGUAGE_MAP).map(([code, info]) => (
                <option key={code} value={code} className="bg-slate-800">
                  {info.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Chat Section */}
      <div className="w-full lg:w-[400px] flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex flex-col',
                message.role === 'user' ? 'items-end' : 'items-start'
              )}
            >
              <div
                className={cn(
                  'max-w-[85%] px-4 py-2.5 rounded-2xl text-sm',
                  message.role === 'user'
                    ? 'bg-primary-500 text-white rounded-br-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-md'
                )}
              >
                {message.content}
              </div>
              <span className="text-xs text-slate-400 mt-1">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex items-center gap-2 text-slate-400">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {/* Voice Button */}
            <button
              onClick={toggleRecording}
              className={cn(
                'p-2.5 rounded-full transition-colors',
                isRecording
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              )}
              title={isRecording ? 'Stop recording' : 'Start voice input'}
            >
              {isRecording ? (
                <StopIcon className="w-5 h-5" />
              ) : (
                <MicrophoneIcon className="w-5 h-5" />
              )}
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-full text-sm outline-none focus:ring-2 focus:ring-primary-500"
              disabled={isLoading}
            />

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className={cn(
                'p-2.5 rounded-full transition-colors',
                input.trim() && !isLoading
                  ? 'bg-primary-500 text-white hover:bg-primary-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              )}
            >
              <PaperAirplaneIcon className="w-5 h-5" />
            </button>
          </div>
          
          {/* Hint */}
          <p className="text-xs text-slate-400 text-center mt-2">
            Press Enter to send • Click microphone for voice input
          </p>
        </div>
      </div>
    </div>
  );
}

export default HermesAvatarChat;
