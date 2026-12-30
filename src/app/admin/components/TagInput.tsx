'use client';

import { X } from 'lucide-react';
import { useState, KeyboardEvent } from 'react';

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  label?: string;
}

export default function TagInput({
  value,
  onChange,
  placeholder = 'Add tag and press Enter',
  label,
}: TagInputProps) {
  const [input, setInput] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault();
      if (!value.includes(input.trim())) {
        onChange([...value, input.trim()]);
      }
      setInput('');
    } else if (e.key === 'Backspace' && !input && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const removeTag = (indexToRemove: number) => {
    onChange(value.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
          {label}
        </label>
      )}

      <div className="flex flex-wrap gap-2 p-3 glass-input rounded-xl focus-within:border-[var(--accent-primary)] focus-within:ring-2 focus-within:ring-[#6b8af6]/30">
        {value.map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#6b8af6]/15 text-[#3c45b9] dark:text-[#a5b8ff] border border-[#6b8af6]/30"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(index)}
              aria-label={`Remove ${tag}`}
              className="hover:bg-[#6b8af6]/25 rounded-full p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
            >
              <X size={12} />
            </button>
          </span>
        ))}

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : ''}
          className="flex-1 outline-none bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] min-w-[120px]"
        />
      </div>

      <p className="text-xs text-[var(--text-muted)] mt-1.5">
        Press Enter to add a tag
      </p>
    </div>
  );
}
