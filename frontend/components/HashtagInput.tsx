"use client";
import { useState, KeyboardEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface HashtagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export function HashtagInput({ tags, onChange, placeholder = "Add hashtag..." }: HashtagInputProps) {
  const [input, setInput] = useState("");

  const addTag = (raw: string) => {
    const tag = raw.trim().replace(/^#/, "").toLowerCase().replace(/\s+/g, "-");
    if (!tag || tags.includes(tag)) return;
    onChange([...tags, tag]);
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && !input) {
      onChange(tags.slice(0, -1));
    }
  };

  const removeTag = (tag: string) => {
    onChange(tags.filter((t) => t !== tag));
  };

  return (
    <div className="border border-slate-300 rounded-md p-2 flex flex-wrap gap-1 items-center min-h-10 focus-within:ring-2 focus-within:ring-slate-900">
      {tags.map((tag) => (
        <Badge key={tag} variant="secondary" className="gap-1">
          #{tag}
          <button
            type="button"
            onClick={() => removeTag(tag)}
            className="hover:text-red-600 text-xs ml-1"
          >
            ×
          </button>
        </Badge>
      ))}
      <input
        className="flex-1 min-w-24 outline-none text-sm bg-transparent placeholder:text-slate-400"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => input && addTag(input)}
        placeholder={tags.length === 0 ? placeholder : ""}
      />
    </div>
  );
}
