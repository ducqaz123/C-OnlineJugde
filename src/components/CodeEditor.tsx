import React, { useState, useRef, useEffect } from "react";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  readOnly?: boolean;
}

export function CodeEditor({ value, onChange, language = "cpp", readOnly = false }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [lineCount, setLineCount] = useState(1);

  useEffect(() => {
    setLineCount(value.split("\n").length);
  }, [value]);

  // --- Auto-pairing map ---
  const pairs: Record<string, string> = {
    "(": ")",
    "[": "]",
    "{": "}",
    '"': '"',
    "'": "'",
    "`": "`",
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return; // Don't handle keydown in readOnly mode
    
    const ta = textareaRef.current;
    if (!ta) return;

    const start = ta.selectionStart;
    const end = ta.selectionEnd;

    // Tab = insert 4 spaces
    if (e.key === "Tab") {
      e.preventDefault();
      const newValue = value.substring(0, start) + "    " + value.substring(end);
      onChange(newValue);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      });
      return;
    }

    // Auto-pairing openers: insert pair and put cursor between OR wrap selection
    if (Object.prototype.hasOwnProperty.call(pairs, e.key)) {
      e.preventDefault();
      const close = pairs[e.key];
      if (start !== end) {
        // wrap selection
        const newValue = value.substring(0, start) + e.key + value.substring(start, end) + close + value.substring(end);
        onChange(newValue);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = start + 1;
            textareaRef.current.selectionEnd = end + 1;
          }
        });
      } else {
        // insert pair and move cursor between
        const newValue = value.substring(0, start) + e.key + close + value.substring(end);
        onChange(newValue);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 1;
          }
        });
      }
      return;
    }

    // If pressing a closing bracket and next char is the same closing bracket, skip over it
    if (Object.values(pairs).includes(e.key)) {
      const nextChar = value[start];
      if (nextChar === e.key) {
        e.preventDefault();
        // move cursor after the closing char
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 1;
          }
        });
      }
      // otherwise normal behavior
      return;
    }

    // Optional: Ctrl+/ to toggle line comment (simple)
    if ((e.ctrlKey || e.metaKey) && e.key === "/") {
      e.preventDefault();
      const lines = value.substring(start, end).split("\n");
      const allStart = value.lastIndexOf("\n", start - 1) + 1;
      // naive: if selection empty toggle current line
      if (start === end) {
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = value.indexOf("\n", start);
        const endPos = lineEnd === -1 ? value.length : lineEnd;
        const line = value.substring(lineStart, endPos);
        if (line.trim().startsWith("//")) {
          // remove //
          const idx = value.indexOf("//", lineStart);
          const newValue = value.substring(0, idx) + value.substring(idx + 2);
          onChange(newValue);
          requestAnimationFrame(() => {
            if (textareaRef.current) textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start - 2;
          });
        } else {
          const newValue = value.substring(0, lineStart) + "//" + value.substring(lineStart);
          onChange(newValue);
          requestAnimationFrame(() => {
            if (textareaRef.current) textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
          });
        }
      } else {
        // comment/uncomment each line in selection
        const selStartLine = value.substring(0, start).split("\n").length - 1;
        const selEndLine = value.substring(0, end).split("\n").length - 1;
        const parts = value.split("\n");
        let commented = true;
        for (let i = selStartLine; i <= selEndLine; i++) {
          if (!parts[i].trim().startsWith("//")) { commented = false; break; }
        }
        if (commented) {
          for (let i = selStartLine; i <= selEndLine; i++) {
            if (parts[i].includes("//")) parts[i] = parts[i].replace("//", "");
          }
        } else {
          for (let i = selStartLine; i <= selEndLine; i++) {
            parts[i] = "//" + parts[i];
          }
        }
        const newValue = parts.join("\n");
        onChange(newValue);
      }
      return;
    }
  };

  // --- Small safe tokenizer-based syntax highlighter ---
  const escapeHTML = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const isIdentChar = (ch: string) => /[a-zA-Z0-9_]/.test(ch);

  const syntaxHighlight = (code: string) => {
    const keywords = new Set([
      "include", "using", "namespace", "int", "float", "double", "char", "bool",
      "void", "return", "if", "else", "for", "while", "do", "switch", "case",
      "break", "continue", "const", "static", "class", "struct", "public",
      "private", "protected", "std", "cout", "cin", "endl", "string", "vector",
      "map", "set", "long", "short", "unsigned", "signed", "auto", "new", "delete"
    ]);

    let i = 0;
    const n = code.length;
    let out = "";

    while (i < n) {
      const ch = code[i];

      // line comment //
      if (ch === "/" && code[i + 1] === "/") {
        let j = i + 2;
        while (j < n && code[j] !== "\n") j++;
        const token = escapeHTML(code.slice(i, j));
        out += `<span style="color:#6a9955">${token}</span>`;
        i = j;
        continue;
      }

      // block comment /* ... */
      if (ch === "/" && code[i + 1] === "*") {
        let j = i + 2;
        while (j < n && !(code[j] === "*" && code[j + 1] === "/")) j++;
        j = Math.min(j + 2, n);
        const token = escapeHTML(code.slice(i, j));
        out += `<span style="color:#6a9955">${token}</span>`;
        i = j;
        continue;
      }

      // string literal "..." (handle escapes)
      if (ch === '"' || ch === "'" || ch === "`") {
        const quote = ch;
        let j = i + 1;
        while (j < n) {
          if (code[j] === "\\" ) {
            j += 2; // skip escaped char
          } else if (code[j] === quote) {
            j++;
            break;
          } else {
            j++;
          }
        }
        const token = escapeHTML(code.slice(i, j));
        out += `<span style="color:#ce9178">${token}</span>`;
        i = j;
        continue;
      }

      // preprocessor at line start (#include ...)
      if (ch === "#" ) {
        // take until end of line
        let j = i;
        while (j < n && code[j] !== "\n") j++;
        const token = escapeHTML(code.slice(i, j));
        out += `<span style="color:#9a6e3a">${token}</span>`;
        i = j;
        continue;
      }

      // number
      if (/[0-9]/.test(ch)) {
        let j = i;
        while (j < n && /[0-9]/.test(code[j])) j++;
        const token = escapeHTML(code.slice(i, j));
        out += `<span style="color:#098658">${token}</span>`;
        i = j;
        continue;
      }

      // identifier or keyword
      if (/[a-zA-Z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && isIdentChar(code[j])) j++;
        const tokenRaw = code.slice(i, j);
        const token = escapeHTML(tokenRaw);
        if (keywords.has(tokenRaw)) {
          out += `<span style="color:#0000ff;font-weight:600">${token}</span>`;
        } else {
          out += token;
        }
        i = j;
        continue;
      }

      // whitespace and other single chars (including newline)
      out += escapeHTML(ch);
      i++;
    }

    return out;
  };

  return (
    <div
      style={{
        display: "flex",
        backgroundColor: "#ffffff",
        border: "1px solid #d4d4d4",
        borderRadius: 8,
        width: "100%",
        maxWidth: 1100,
        fontFamily: 'Consolas, Monaco, "Courier New", monospace',
        overflow: "hidden",
      }}
    >
      {/* line numbers */}
      <div
        style={{
          backgroundColor: "#f6f6f6",
          padding: "8px 10px",
          textAlign: "right",
          borderRight: "1px solid #e2e2e2",
          color: "#888888",
          fontSize: 14,
          lineHeight: "20px",
          userSelect: "none",
          minWidth: 40,
        }}
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      {/* editor */}
      <div style={{ position: "relative", flex: 1, minHeight: 200 }}>
        {/* visible highlighted layer */}
        <pre
          aria-hidden
          style={{
            margin: 0,
            padding: "8px 12px",
            overflow: "auto",
            whiteSpace: "pre-wrap",
            wordWrap: "break-word",
            fontSize: 14,
            lineHeight: "20px",
            color: "#000",
            // ensure same font metrics as textarea
            fontFamily: 'Consolas, Monaco, "Courier New", monospace',
            height: "100%",
          }}
          dangerouslySetInnerHTML={{ __html: syntaxHighlight(value) }}
        />

        {/* actual textarea on top for input */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            resize: "none",
            background: "transparent",
            color: "transparent", // hide textarea text so highlighted layer shows
            caretColor: "#000",
            border: "none",
            outline: "none",
            padding: "8px 12px",
            fontSize: 14,
            lineHeight: "20px",
            fontFamily: 'Consolas, Monaco, "Courier New", monospace',
          }}
          readOnly={readOnly}
        />
      </div>
    </div>
  );
}