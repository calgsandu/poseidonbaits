"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading,
  Italic,
  List,
  ListOrdered,
  Underline,
} from "lucide-react";
import { toRichHtml } from "@/lib/rich-text";

// Only what the toolbar offers, so pasted text cannot bring in formatting the
// site would strip on display (see sanitizeRichText).
const extensions = [
  StarterKit.configure({
    heading: { levels: [2] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
  }),
];

export function RichTextEditor({
  value,
  onChange,
  label,
  minHeight = "10rem",
}: {
  value: string;
  onChange: (html: string) => void;
  label: string;
  minHeight?: string;
}) {
  const editor = useEditor({
    extensions,
    // Initial content only; the editor owns the text afterwards.
    content: toRichHtml(value),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "rich-text outline-none",
        style: `min-height: ${minHeight}`,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      underline: editor?.isActive("underline") ?? false,
      heading: editor?.isActive("heading") ?? false,
      bulletList: editor?.isActive("bulletList") ?? false,
      orderedList: editor?.isActive("orderedList") ?? false,
    }),
  });

  const tools = [
    { key: "bold", label: "Îngroșat", icon: Bold, run: () => editor?.chain().focus().toggleBold().run() },
    { key: "italic", label: "Înclinat", icon: Italic, run: () => editor?.chain().focus().toggleItalic().run() },
    { key: "underline", label: "Subliniat", icon: Underline, run: () => editor?.chain().focus().toggleUnderline().run() },
    { key: "heading", label: "Subtitlu", icon: Heading, run: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
    { key: "bulletList", label: "Listă cu puncte", icon: List, run: () => editor?.chain().focus().toggleBulletList().run() },
    { key: "orderedList", label: "Listă numerotată", icon: ListOrdered, run: () => editor?.chain().focus().toggleOrderedList().run() },
  ] as const;

  return (
    <div className="admin-input !p-0">
      <div
        role="toolbar"
        aria-label="Formatare text"
        className="flex flex-wrap gap-1 border-b border-[var(--color-primary)]/10 p-1.5"
      >
        {tools.map(({ key, label: toolLabel, icon: Icon, run }) => (
          <button
            key={key}
            type="button"
            title={toolLabel}
            aria-label={toolLabel}
            aria-pressed={active?.[key] ?? false}
            disabled={!editor}
            // Keep the text selection when the button is pressed.
            onMouseDown={(e) => e.preventDefault()}
            onClick={run}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition ${
              active?.[key]
                ? "bg-[var(--color-primary)] text-white"
                : "text-[var(--color-primary)] hover:bg-[var(--color-surface)]"
            }`}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
      <EditorContent
        editor={editor}
        className="max-h-[32rem] overflow-y-auto px-3.5 py-2.5 leading-relaxed"
        style={{ minHeight }}
      />
    </div>
  );
}
