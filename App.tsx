
import React, { useState, useRef, useCallback, useEffect } from 'react';
import ChatPopup from './components/ChatPopup';
import Toolbar from './components/Toolbar';
import { ChatIconSvg } from './components/icons/ChatIconSvg';
import { MicIconSvg } from './components/icons/MicIconSvg';
import { PauseIconSvg } from './components/icons/PauseIconSvg';
import { PlayIconSvg } from './components/icons/PlayIconSvg';
import { StopIconSvg } from './components/icons/StopIconSvg';
import { formatText } from './services/geminiService';
import { ModelId } from './types';

interface SelectionInfo {
  text: string;
}

const App: React.FC = () => {
  const initialContent = '<h2>Welcome to the Contextual Rich Text Editor by GAVER!</h2><p>Proudly built as an initiative of a One Person Company by a Software Engineer from rural India.</p><p><b>Get started:</b> Try selecting any text to see the AI assistant icon appear. Ask it to explain concepts, format your writing, or even read your text aloud!</p><ul><li>Import documents from your computer or a URL.</li><li>Save your work directly to your device.</li><li>Use the ✨ AI wand to instantly improve grammar and clarity.</li></ul><p>Feel free to replace this text and start your own masterpiece.</p>';
  const [documentHtml, setDocumentHtml] = useState<string>(initialContent);
  const selectionInfo = useRef<SelectionInfo | null>(null);
  const [isChatVisible, setIsChatVisible] = useState<boolean>(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [maleVoice, setMaleVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    // Enable CSS styling for execCommand to ensure hiliteColor works as expected
    // FIX: The third argument for `document.execCommand` must be a string to satisfy TypeScript.
    document.execCommand('styleWithCSS', false, 'true');

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const foundVoice =
          voices.find(voice => voice.lang.startsWith('en') && voice.name.toLowerCase().includes('male')) ||
          voices.find(voice => voice.lang.startsWith('en') && !voice.name.toLowerCase().includes('female')) ||
          voices.find(voice => voice.lang.startsWith('en-US'));
        setMaleVoice(foundVoice || voices[0]);
        window.speechSynthesis.onvoiceschanged = null;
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

  // This effect syncs state changes TO the editor, for initial content and file loading.
  // This makes the component uncontrolled for user input, preventing cursor jumps.
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== documentHtml) {
      editorRef.current.innerHTML = documentHtml;
    }
  }, [documentHtml]);

  const handleTextSelect = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
        const selectedText = selection.toString().trim();
        if (selectedText) {
            selectionInfo.current = { text: selectedText };
        } else {
            selectionInfo.current = null;
        }
    }
  }, []);
  
  const handleChatIconClick = () => {
    setIsChatVisible(true);
  };
  
  const handleFormatCommand = (command: string, value?: string) => {
    // Using the deprecated execCommand for simplicity in this context.
    // Modern editors would use the Selection API for more robust control.
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleImportFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setDocumentHtml(content);
      };
      // For simplicity, assuming text/html. A real app might handle different file types.
      reader.readAsText(file);
    }
    event.target.value = ''; // Reset for same-file selection
  };

  const handleImportUrl = async () => {
    const url = prompt("Please enter the URL to import content from:");
    if (!url) return;
    try {
      // Note: This is subject to CORS restrictions. A backend proxy would be needed for arbitrary URLs.
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const text = await response.text();
      setDocumentHtml(text);
      alert("Content imported successfully!");
    } catch (error) {
      console.error("Failed to import from URL:", error);
      alert("Failed to import content. This may be due to browser security restrictions (CORS).");
    }
  };

  const handleSave = () => {
    if (!editorRef.current) return;
    const blob = new Blob([editorRef.current.innerHTML], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'document.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleAIFormat = async () => {
    const selection = window.getSelection();
    if (!selection || selection.toString().trim().length === 0) {
      alert("Please select text to format.");
      return;
    }
    const selectedText = selection.toString();
    const formattedText = await formatText(selectedText, ModelId.FLASH); // Using Flash for speed
    document.execCommand('insertHTML', false, formattedText.replace(/\n/g, '<br>'));
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      if (isPaused) { window.speechSynthesis.resume(); setIsPaused(false); } 
      else { window.speechSynthesis.pause(); setIsPaused(true); }
      return;
    }

    const textToSpeak = selectionInfo.current?.text || editorRef.current?.innerText || '';
    if (!textToSpeak.trim()) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    if (maleVoice) utterance.voice = maleVoice;
    
    utterance.onend = () => { setIsSpeaking(false); setIsPaused(false); };
    utterance.onerror = (event) => { console.error("SpeechSynthesis Error:", event); setIsSpeaking(false); setIsPaused(false); };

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
      <input type="file" ref={fileInputRef} onChange={handleFileSelected} className="hidden" accept=".html,.txt,.md" />
      <h1 className="text-2xl sm:text-4xl font-bold text-gray-100 mb-4 tracking-wider">
        Contextual Text Editor
      </h1>
      <Toolbar 
        onCommand={handleFormatCommand}
        onImportFile={handleImportFile}
        onImportUrl={handleImportUrl}
        onSave={handleSave}
        onFormat={handleAIFormat}
        editorRef={editorRef}
      />
      <div className="relative w-full h-full flex-grow mt-4">
        <div
          ref={editorRef}
          contentEditable={true}
          onMouseUp={handleTextSelect}
          onKeyUp={handleTextSelect}
          className="w-full h-full p-4 sm:p-6 bg-gray-800 border-2 border-gray-700 rounded-lg text-gray-200 text-base leading-relaxed focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none editor-container"
        />
        <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
          {isSpeaking && (
             <button 
                onClick={handleStop}
                className="p-2 bg-red-600 rounded-full text-white hover:bg-red-500 transition-transform duration-200 ease-in-out transform hover:scale-110 shadow-lg"
                aria-label="Stop reading"
             > <StopIconSvg className="w-6 h-6" /> </button>
          )}

          <button
            onClick={handleSpeak}
            className="p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 transition-transform duration-200 ease-in-out transform hover:scale-110 shadow-lg"
            aria-label={isSpeaking ? (isPaused ? 'Resume reading' : 'Pause reading') : 'Read text aloud'}
          >
            {isSpeaking ? (isPaused ? <PlayIconSvg className="w-6 h-6" /> : <PauseIconSvg className="w-6 h-6" />) : (<MicIconSvg className="w-6 h-6" />)}
          </button>
          
          {!isChatVisible && (
            <button 
              onClick={handleChatIconClick}
              className="p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 transition-transform duration-200 ease-in-out transform hover:scale-110 shadow-lg"
              aria-label="Open AI Assistant"
            > <ChatIconSvg className="w-6 h-6" /> </button>
          )}
        </div>
      </div>

      {isChatVisible && (
        <ChatPopup
          documentText={editorRef.current?.innerText || ''}
          selectedText={selectionInfo.current?.text || ''}
          onClose={() => setIsChatVisible(false)}
        />
      )}
    </div>
  );
};

export default App;