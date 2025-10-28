
import React, { useState, useEffect, useRef } from 'react';
import { MessageAuthor, ChatMessage, ModelId, ModelDisplayNames } from '../types';
import { explainText, sendChatMessage } from '../services/geminiService';
import { CloseIconSvg } from './icons/CloseIconSvg';
import { CopyIconSvg } from './icons/CopyIconSvg';
import { CheckIconSvg } from './icons/CheckIconSvg';
import { ArrowDownIconSvg } from './icons/ArrowDownIconSvg';
import { ChevronDownIconSvg } from './icons/ChevronDownIconSvg';

interface ChatPopupProps {
  documentText: string;
  selectedText: string;
  onClose: () => void;
}

const ChatPopup: React.FC<ChatPopupProps> = ({ documentText, selectedText, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedMessageIndex, setCopiedMessageIndex] = useState<number | null>(null);
  const [showScrollButton, setShowScrollButton] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<ModelId>(ModelId.FLASH);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(selectedText);
  }, [selectedText]);

  const scrollToBottom = (behavior: 'smooth' | 'auto' = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom('auto');
  }, [messages]);

  const handleSendMessage = async (message: string, isExplain: boolean) => {
    if (!message.trim() || isLoading) return;

    const userMessageText = isExplain ? `Explain: "${message}"` : message;
    const userMessage: ChatMessage = { author: MessageAuthor.USER, text: userMessageText };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setInputValue('');

    try {
      const modelResponseText = isExplain
        ? await explainText(documentText, message, selectedModel)
        : await sendChatMessage(documentText, message, selectedModel);

      const modelMessage: ChatMessage = { author: MessageAuthor.MODEL, text: modelResponseText };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        author: MessageAuthor.MODEL,
        text: "Sorry, something went wrong. Please try again.",
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    const isExplainAction = inputValue.trim() === selectedText.trim() && selectedText.trim() !== '';
    handleSendMessage(inputValue, isExplainAction);
  };
  
  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageIndex(index);
    setTimeout(() => setCopiedMessageIndex(null), 2000); // Reset after 2 seconds
  };

  const handleScroll = () => {
    const container = chatContainerRef.current;
    if (container) {
      const isScrolledUp = container.scrollHeight - container.scrollTop > container.clientHeight + 150; // 150px threshold
      if (isScrolledUp !== showScrollButton) {
        setShowScrollButton(isScrolledUp);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isExplainAction = inputValue.trim() === selectedText.trim() && selectedText.trim() !== '';
  const buttonLabel = isExplainAction ? 'Explain' : 'Ask me';

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 w-[90vw] max-w-md h-[70vh] max-h-[600px] bg-gray-800 rounded-lg shadow-2xl flex flex-col z-50 border border-gray-700">
      <header className="flex items-center justify-between p-3 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-100">Gemini Assistant</h2>
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as ModelId)}
              className="appearance-none bg-gray-700 border border-gray-600 rounded-md pl-3 pr-8 py-1 text-xs text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select AI Model"
              disabled={isLoading}
            >
              {Object.entries(ModelDisplayNames).map(([id, name]) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
              <ChevronDownIconSvg className="w-4 h-4" />
            </div>
          </div>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
          <CloseIconSvg className="w-6 h-6" />
        </button>
      </header>
      <main ref={chatContainerRef} onScroll={handleScroll} className="relative flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
            <div key={index} className={`flex w-full ${msg.author === MessageAuthor.USER ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex flex-col max-w-[85%] ${msg.author === MessageAuthor.USER ? 'items-end' : 'items-start'}`}>
                    <div className={`rounded-lg px-4 py-2 ${msg.author === MessageAuthor.USER ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                        <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    </div>
                    {msg.author === MessageAuthor.MODEL && (
                        <button
                            onClick={() => handleCopy(msg.text, index)}
                            className="mt-2 p-1.5 bg-gray-900/50 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"
                            aria-label="Copy message"
                        >
                            {copiedMessageIndex === index ? (
                                <CheckIconSvg className="w-4 h-4 text-green-500" />
                            ) : (
                                <CopyIconSvg className="w-4 h-4" />
                            )}
                        </button>
                    )}
                </div>
            </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="max-w-[80%] rounded-lg px-4 py-2 bg-gray-700 text-gray-200">
                <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                </div>
            </div>
          </div>
        )}
        {showScrollButton && (
            <button
                onClick={() => scrollToBottom('smooth')}
                className="absolute bottom-4 right-4 p-2 bg-blue-600 rounded-full text-white hover:bg-blue-500 shadow-lg transition-opacity"
                aria-label="Scroll to bottom"
            >
                <ArrowDownIconSvg className="w-5 h-5" />
            </button>
        )}
        <div ref={messagesEndRef} />
      </main>
      <footer className="p-4 border-t border-gray-700">
        <div className="relative">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a follow-up question..."
            rows={2}
            className="w-full p-2 pr-24 text-sm text-gray-200 bg-gray-700 border border-gray-600 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
            disabled={isLoading}
          />
          <button
            onClick={handleSubmit}
            disabled={isLoading || !inputValue.trim()}
            className="absolute right-2 bottom-2 px-4 py-1 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
          >
            {buttonLabel}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ChatPopup;
