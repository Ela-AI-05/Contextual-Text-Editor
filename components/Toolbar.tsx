
import React, { useState, useEffect, useCallback } from 'react';
import { BoldIconSvg } from './icons/BoldIconSvg';
import { ItalicIconSvg } from './icons/ItalicIconSvg';
import { UnderlineIconSvg } from './icons/UnderlineIconSvg';
import { ListBulletIconSvg } from './icons/ListBulletIconSvg';
import { ListNumberIconSvg } from './icons/ListNumberIconSvg';
import { IndentIconSvg } from './icons/IndentIconSvg';
import { OutdentIconSvg } from './icons/OutdentIconSvg';
import { TextColorIconSvg } from './icons/TextColorIconSvg';
import { HighlightColorIconSvg } from './icons/HighlightColorIconSvg';
import { SaveIconSvg } from './icons/SaveIconSvg';
import { ImportFileIconSvg } from './icons/ImportFileIconSvg';
import { LinkIconSvg } from './icons/LinkIconSvg';
import { WandIconSvg } from './icons/WandIconSvg';


interface ToolbarProps {
    onCommand: (command: string, value?: string) => void;
    onImportFile: () => void;
    onImportUrl: () => void;
    onSave: () => void;
    onFormat: () => void;
    editorRef: React.RefObject<HTMLDivElement>;
}

const FONT_SIZES = [
    { name: 'Small', value: '2' },
    { name: 'Normal', value: '3' },
    { name: 'Large', value: '5' },
    { name: 'Huge', value: '7' },
];

const FONT_FAMILIES = ['Arial', 'Verdana', 'Georgia', 'Times New Roman', 'Courier New'];

const Toolbar: React.FC<ToolbarProps> = ({ onCommand, onImportFile, onImportUrl, onSave, onFormat, editorRef }) => {
    const [activeCommands, setActiveCommands] = useState<Record<string, boolean>>({});

    const updateActiveCommands = useCallback(() => {
        const commands = ['bold', 'italic', 'underline', 'insertUnorderedList', 'insertOrderedList'];
        const newActiveCommands: Record<string, boolean> = {};
        commands.forEach(cmd => {
            try {
                newActiveCommands[cmd] = document.queryCommandState(cmd);
            } catch (e) {
                newActiveCommands[cmd] = false;
            }
        });
        setActiveCommands(newActiveCommands);
    }, []);

    useEffect(() => {
        const editor = editorRef.current;
        if (editor) {
            editor.addEventListener('keyup', updateActiveCommands);
            editor.addEventListener('mouseup', updateActiveCommands);
            editor.addEventListener('focus', updateActiveCommands);
            return () => {
                editor.removeEventListener('keyup', updateActiveCommands);
                editor.removeEventListener('mouseup', updateActiveCommands);
                editor.removeEventListener('focus', updateActiveCommands);
            };
        }
    }, [editorRef, updateActiveCommands]);


    return (
        <div className="w-full bg-gray-800 p-2 rounded-lg flex flex-wrap items-center gap-2 border border-gray-700">
            {/* File Operations */}
            <button onClick={onImportFile} className="toolbar-button" title="Import File"><ImportFileIconSvg className="w-5 h-5" /></button>
            <button onClick={onImportUrl} className="toolbar-button" title="Import from URL"><LinkIconSvg className="w-5 h-5" /></button>
            <button onClick={onSave} className="toolbar-button" title="Save File"><SaveIconSvg className="w-5 h-5" /></button>
            <div className="w-px h-6 bg-gray-600 mx-1"></div>
            
            {/* AI Format */}
            <button onMouseDown={e => e.preventDefault()} onClick={onFormat} className="toolbar-button" title="Format with AI"><WandIconSvg className="w-5 h-5" /></button>
            <div className="w-px h-6 bg-gray-600 mx-1"></div>

            {/* Font Style */}
            <select onMouseDown={e => e.preventDefault()} onChange={(e) => onCommand('fontName', e.target.value)} className="toolbar-select px-2 py-1.5">
                <option value="">Font</option>
                {FONT_FAMILIES.map(font => <option key={font} value={font}>{font}</option>)}
            </select>
            <select onMouseDown={e => e.preventDefault()} onChange={(e) => onCommand('fontSize', e.target.value)} className="toolbar-select px-2 py-1.5">
                <option value="">Size</option>
                {FONT_SIZES.map(size => <option key={size.name} value={size.value}>{size.name}</option>)}
            </select>
            <div className="w-px h-6 bg-gray-600 mx-1"></div>

            {/* Basic Formatting */}
            <button onMouseDown={e => e.preventDefault()} onClick={() => onCommand('bold')} className={`toolbar-button ${activeCommands['bold'] ? 'active' : ''}`} title="Bold"><BoldIconSvg className="w-5 h-5" /></button>
            <button onMouseDown={e => e.preventDefault()} onClick={() => onCommand('italic')} className={`toolbar-button ${activeCommands['italic'] ? 'active' : ''}`} title="Italic"><ItalicIconSvg className="w-5 h-5" /></button>
            <button onMouseDown={e => e.preventDefault()} onClick={() => onCommand('underline')} className={`toolbar-button ${activeCommands['underline'] ? 'active' : ''}`} title="Underline"><UnderlineIconSvg className="w-5 h-5" /></button>
            <div className="w-px h-6 bg-gray-600 mx-1"></div>

             {/* Color */}
             <div className="flex items-center gap-1">
                <label htmlFor="foreColor" className="toolbar-button cursor-pointer" title="Text Color">
                    <TextColorIconSvg className="w-5 h-5" />
                </label>
                <input id="foreColor" type="color" defaultValue="#FFFFFF" onChange={(e) => onCommand('foreColor', e.target.value)} className="w-0 h-0 opacity-0 absolute" />

                <label htmlFor="highlightColor" className="toolbar-button cursor-pointer" title="Highlight Color">
                    <HighlightColorIconSvg className="w-5 h-5" />
                </label>
                <input id="highlightColor" type="color" defaultValue="#ffff00" onChange={(e) => onCommand('backColor', e.target.value)} className="w-0 h-0 opacity-0 absolute" />
            </div>

            <div className="w-px h-6 bg-gray-600 mx-1"></div>

            {/* Paragraph Formatting */}
            <button onMouseDown={e => e.preventDefault()} onClick={() => onCommand('insertUnorderedList')} className={`toolbar-button ${activeCommands['insertUnorderedList'] ? 'active' : ''}`} title="Bulleted List"><ListBulletIconSvg className="w-5 h-5" /></button>
            <button onMouseDown={e => e.preventDefault()} onClick={() => onCommand('insertOrderedList')} className={`toolbar-button ${activeCommands['insertOrderedList'] ? 'active' : ''}`} title="Numbered List"><ListNumberIconSvg className="w-5 h-5" /></button>
            <button onMouseDown={e => e.preventDefault()} onClick={() => onCommand('outdent')} className="toolbar-button" title="Decrease Indent"><OutdentIconSvg className="w-5 h-5" /></button>
            <button onMouseDown={e => e.preventDefault()} onClick={() => onCommand('indent')} className="toolbar-button" title="Increase Indent"><IndentIconSvg className="w-5 h-5" /></button>
        </div>
    );
};

export default Toolbar;
