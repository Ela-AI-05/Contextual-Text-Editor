
import React, { useState, useRef, useCallback, useEffect } from 'react';
import ChatPopup from './components/ChatPopup';
import { ChatIconSvg } from './components/icons/ChatIconSvg';
import { MicIconSvg } from './components/icons/MicIconSvg';
import { PauseIconSvg } from './components/icons/PauseIconSvg';
import { PlayIconSvg } from './components/icons/PlayIconSvg';
import { StopIconSvg } from './components/icons/StopIconSvg';

interface SelectionInfo {
  text: string;
}

const App: React.FC = () => {
  const [documentText, setDocumentText] = useState<string>('Welcome to the Gemini-powered text editor!\n\nTry selecting some text to see the AI assistant icon appear. For example, select the phrase "Gemini-powered text editor".\n\nThe assistant can explain text based on the document\'s context or from its general knowledge. You can also ask it follow-up questions.\n\nThis application acts as a simple notepad, so feel free to replace this text and write your own notes.');
  const [selectionInfo, setSelectionInfo] = useState<SelectionInfo | null>(null);
  const [isChatVisible, setIsChatVisible] = useState<boolean>(false);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [maleVoice, setMaleVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const foundVoice =
          voices.find(voice => voice.lang.startsWith('en') && voice.name.toLowerCase().includes('male')) ||
          voices.find(voice => voice.lang.startsWith('en') && !voice.name.toLowerCase().includes('female')) ||
          voices.find(voice => voice.lang.startsWith('en-US'));
        setMaleVoice(foundVoice || voices[0]);
        window.speechSynthesis.onvoiceschanged = null; // Remove listener after voices are loaded
      }
    };

    loadVoices();
    if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDocumentText(event.target.value);
  };

  const handleTextSelect = useCallback(() => {
    const textarea = textAreaRef.current;
    if (!textarea) return;

    const { selectionStart, selectionEnd, value } = textarea;
    if (selectionStart !== selectionEnd) {
      const selectedText = value.substring(selectionStart, selectionEnd);
      setSelectionInfo({ text: selectedText });
    } else {
      setSelectionInfo(null);
    }
  }, []);
  
  const handleChatIconClick = () => {
    if (!selectionInfo) {
      setSelectionInfo({ text: '' });
    }
    setIsChatVisible(true);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
      return;
    }

    const textToSpeak = selectionInfo?.text || documentText;
    if (!textToSpeak.trim()) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    if (maleVoice) {
      utterance.voice = maleVoice;
    }
    
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    
    utterance.onerror = (event) => {
      console.error("SpeechSynthesis Error:", event);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };


  return (
    <div className="relative w-full h-screen bg-gray-900 flex flex-col items-center p-4 sm:p-8">
      <h1 className="text-2xl sm:text-4xl font-bold text-gray-100 mb-4 tracking-wider">
        Contextual Text Editor
      </h1>
      <div className="relative w-full h-full flex-grow">
        <textarea
          ref={textAreaRef}
          value={documentText}
          onChange={handleTextChange}
          onSelect={handleTextSelect}
          className="w-full h-full p-4 sm:p-6 bg-gray-800 border-2 border-gray-700 rounded-lg text-gray-200 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none font-mono"
          placeholder="Start typing here..."
        />
        <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
          {isSpeaking && (
             <button 
                onClick={handleStop}
                className="p-2 bg-red-600 rounded-full text-white hover:bg-red-500 transition-transform duration-200 ease-in-out transform hover:scale-110 shadow-lg"
                aria-label="Stop reading"
             >
                <StopIconSvg className="w-6 h-6" />
             </button>
          )}

          <button
            onClick={handleSpeak}
            className="p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 transition-transform duration-200 ease-in-out transform hover:scale-110 shadow-lg"
            aria-label={isSpeaking ? (isPaused ? 'Resume reading' : 'Pause reading') : 'Read text aloud'}
          >
            {isSpeaking ? (
              isPaused ? <PlayIconSvg className="w-6 h-6" /> : <PauseIconSvg className="w-6 h-6" />
            ) : (
              <MicIconSvg className="w-6 h-6" />
            )}
          </button>
          
          {!isChatVisible && (
            <button 
              onClick={handleChatIconClick}
              className="p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 transition-transform duration-200 ease-in-out transform hover:scale-110 shadow-lg"
              aria-label="Open AI Assistant"
            >
              <ChatIconSvg className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>

      {isChatVisible && selectionInfo && (
        <ChatPopup
          documentText={documentText}
          selectedText={selectionInfo.text}
          onClose={() => {
              setIsChatVisible(false);
              const textarea = textAreaRef.current;
              if (textarea && textarea.selectionStart === textarea.selectionEnd) {
                setSelectionInfo(null);
              }
          }}
        />
      )}
    </div>
  );
};

export default App;
