'use client';

import React, { useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Table,
} from 'lucide-react';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function MarkdownEditor({ value, onChange, placeholder }: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const insertText = (before: string, after: string = '', defaultText: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const selectedText = value.substring(start, end);
    const textToInsert = selectedText || defaultText;

    const newText =
      value.substring(0, start) + before + textToInsert + after + value.substring(end);

    onChange(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + textToInsert.length
      );
    }, 0);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('bucket', 'blogs');

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to upload image');
      }

      insertText('![', `](${data.url})`, file.name);
    } catch (error) {
      console.error('Image upload failed:', error);
      alert('Failed to upload image');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const toolbarBtnClass =
    'p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-bg-subtle)] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]';

  return (
    <div className="w-full glass-input rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#6b8af6]/35 focus-within:border-[var(--accent-primary)] transition-all flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[var(--glass-border-outer)] bg-[var(--glass-bg-subtle)] flex-shrink-0">
        <button
          type="button"
          onClick={() => insertText('**', '**', 'bold text')}
          className={toolbarBtnClass}
          title="Bold"
          aria-label="Bold"
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          onClick={() => insertText('_', '_', 'italic text')}
          className={toolbarBtnClass}
          title="Italic"
          aria-label="Italic"
        >
          <Italic size={16} />
        </button>
        <div className="w-px h-5 bg-[var(--glass-border-outer)] mx-1" />
        <button
          type="button"
          onClick={() => insertText('\n# ', '\n', 'Heading 1')}
          className={toolbarBtnClass}
          title="Heading 1"
          aria-label="Heading 1"
        >
          <Heading1 size={16} />
        </button>
        <button
          type="button"
          onClick={() => insertText('\n## ', '\n', 'Heading 2')}
          className={toolbarBtnClass}
          title="Heading 2"
          aria-label="Heading 2"
        >
          <Heading2 size={16} />
        </button>
        <div className="w-px h-5 bg-[var(--glass-border-outer)] mx-1" />
        <button
          type="button"
          onClick={() => insertText('\n- ', '\n', 'List item')}
          className={toolbarBtnClass}
          title="Bulleted List"
          aria-label="Bulleted List"
        >
          <List size={16} />
        </button>
        <button
          type="button"
          onClick={() => insertText('\n1. ', '\n', 'List item')}
          className={toolbarBtnClass}
          title="Numbered List"
          aria-label="Numbered List"
        >
          <ListOrdered size={16} />
        </button>
        <button
          type="button"
          onClick={() => insertText('\n> ', '\n', 'Quote')}
          className={toolbarBtnClass}
          title="Quote"
          aria-label="Quote"
        >
          <Quote size={16} />
        </button>
        <div className="w-px h-5 bg-[var(--glass-border-outer)] mx-1" />
        <button
          type="button"
          onClick={() => insertText('[', '](https://...)', 'link text')}
          className={toolbarBtnClass}
          title="Link"
          aria-label="Insert Link"
        >
          <LinkIcon size={16} />
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className={`${toolbarBtnClass} disabled:opacity-50 flex items-center gap-1`}
          title="Insert Image"
          aria-label="Insert Image"
        >
          <ImageIcon size={16} />
          {isUploading && <span className="text-xs">Uploading...</span>}
        </button>
        <button
          type="button"
          onClick={() =>
            insertText(
              '\n| Column 1 | Column 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |\n| Cell 3   | Cell 4   |\n'
            )
          }
          className={toolbarBtnClass}
          title="Insert Table"
          aria-label="Insert Table"
        >
          <Table size={16} />
        </button>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={handleImageUpload}
        />
      </div>

      {/* Editor Area */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Write your markdown content here...'}
        className="w-full p-4 min-h-[400px] flex-grow outline-none bg-transparent font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] resize-y"
      />
    </div>
  );
}
