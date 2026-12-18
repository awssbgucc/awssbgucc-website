'use client';

import { Markdown } from '@tiptap/markdown';
import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Code, Heading2, Heading3, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Strikethrough, Undo2, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/**
 * The editor behind every long text field in the dashboard and the portal: blog posts, newsletters, events,
 * challenges and project write-ups (Joel, 18 Dec 2026). People format as they write, like a document; the field still
 * saves Markdown, so every page and email that shows these texts reads them as before. "Markdown" shows the source.
 */

type Props = {
  id: string;
  name: string;
  label: string;
  initial: string;
  rows: number;
  placeholder?: string;
  describedBy?: string;
  invalid?: boolean;
  onChange?: (markdown: string) => void;
};

type Tool = { label: string; icon: LucideIcon; run: (editor: Editor) => void; active?: (editor: Editor) => boolean };

const TOOLS: Tool[][] = [
  [
    { label: 'Heading', icon: Heading2, run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(), active: (e) => e.isActive('heading', { level: 2 }) },
    { label: 'Subheading', icon: Heading3, run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(), active: (e) => e.isActive('heading', { level: 3 }) },
  ],
  [
    { label: 'Bold', icon: Bold, run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive('bold') },
    { label: 'Italic', icon: Italic, run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive('italic') },
    { label: 'Strikethrough', icon: Strikethrough, run: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive('strike') },
    { label: 'Inline code', icon: Code, run: (e) => e.chain().focus().toggleCode().run(), active: (e) => e.isActive('code') },
  ],
  [
    { label: 'Bulleted list', icon: List, run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive('bulletList') },
    { label: 'Numbered list', icon: ListOrdered, run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive('orderedList') },
    { label: 'Quote', icon: Quote, run: (e) => e.chain().focus().toggleBlockquote().run(), active: (e) => e.isActive('blockquote') },
    { label: 'Divider', icon: Minus, run: (e) => e.chain().focus().setHorizontalRule().run() },
  ],
];

const BUTTON =
  'inline-flex size-8 items-center justify-center rounded-sm border border-transparent text-text-muted transition-colors hover:border-border-strong hover:bg-card-raised hover:text-text-strong disabled:pointer-events-none disabled:opacity-40 aria-pressed:border-border-strong aria-pressed:bg-card-raised aria-pressed:text-text-strong';

function safeHref(raw: string) {
  const value = raw.trim();
  if (!value) return null;
  if (/^(https?:|mailto:)/i.test(value)) return value;
  if (value.startsWith('/')) return value;
  if (/^[^\s/]+\.[^\s]+/.test(value)) return `https://${value}`;
  return null;
}

export function RichTextEditor({ id, name, label, initial, rows, placeholder, describedBy, invalid, onChange }: Props) {
  const [markdown, setMarkdown] = useState(initial);
  const [mode, setMode] = useState<'rich' | 'source'>('rich');
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState('');
  const [linkError, setLinkError] = useState('');
  const linkInput = useRef<HTMLInputElement>(null);
  const minHeight = `${Math.max(rows, 4) * 1.75}rem`;

  const editor = useEditor({
    // Rendering waits for the browser, so the server and the first paint agree.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https', protocols: ['http', 'https', 'mailto'] },
        underline: false,
      }),
      Markdown,
      Placeholder.configure({ placeholder: placeholder ?? 'Start writing' }),
    ],
    content: initial,
    contentType: 'markdown',
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        ...(invalid ? { 'aria-invalid': 'true' } : {}),
        class: 'prose-site rich-editor-content max-w-none focus:outline-none',
        style: `min-height:${minHeight}`,
      },
    },
    onUpdate: ({ editor: current }) => {
      const next = current.getMarkdown();
      setMarkdown(next);
      onChange?.(next);
    },
  });

  // Which buttons show as pressed, read from the editor only when the selection or content changes.
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            active: TOOLS.flat().map((tool) => tool.active?.(current) ?? false),
            link: current.isActive('link'),
            canUndo: current.can().undo(),
            canRedo: current.can().redo(),
          }
        : null,
  });

  useEffect(() => {
    if (linkOpen) linkInput.current?.focus();
  }, [linkOpen]);

  function switchMode(next: 'rich' | 'source') {
    if (next === mode || !editor) return;
    if (next === 'rich') editor.commands.setContent(markdown, { contentType: 'markdown', emitUpdate: false });
    setMode(next);
  }

  function openLink() {
    if (!editor) return;
    setLinkValue((editor.getAttributes('link').href as string | undefined) ?? '');
    setLinkError('');
    setLinkOpen(true);
  }

  function applyLink() {
    if (!editor) return;
    if (!linkValue.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setLinkOpen(false);
      return;
    }
    const href = safeHref(linkValue);
    if (!href) return setLinkError('Use a web address, like https://awssbgucc.com, or an email link starting with mailto:');
    const chain = editor.chain().focus().extendMarkRange('link');
    if (editor.state.selection.empty && !editor.isActive('link')) chain.insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    setLinkOpen(false);
  }

  const rich = mode === 'rich';
  let toolIndex = 0;

  return (
    <div className={`rich-editor rounded-md border bg-input transition-colors focus-within:border-focus ${invalid ? 'border-danger' : 'border-input-border hover:border-text-muted'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-1.5">
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5">
          {TOOLS.map((group, groupIndex) => (
            <div key={groupIndex} className="flex items-center gap-0.5 border-r border-border pr-1 mr-1 last:mr-0 last:border-r-0">
              {group.map((tool) => {
                const index = toolIndex++;
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.label}
                    type="button"
                    title={tool.label}
                    aria-label={tool.label}
                    aria-pressed={tool.active ? !!state?.active[index] : undefined}
                    disabled={!rich || !editor}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => editor && tool.run(editor)}
                    className={BUTTON}
                  >
                    <Icon size={15} aria-hidden />
                  </button>
                );
              })}
            </div>
          ))}
          <button type="button" title="Link" aria-label="Link" aria-pressed={!!state?.link} aria-expanded={linkOpen} disabled={!rich || !editor} onMouseDown={(event) => event.preventDefault()} onClick={openLink} className={BUTTON}>
            <Link2 size={15} aria-hidden />
          </button>
          <span className="mx-1 h-5 w-px bg-border" aria-hidden />
          <button type="button" title="Undo" aria-label="Undo" disabled={!rich || !state?.canUndo} onClick={() => editor?.chain().focus().undo().run()} className={BUTTON}>
            <Undo2 size={15} aria-hidden />
          </button>
          <button type="button" title="Redo" aria-label="Redo" disabled={!rich || !state?.canRedo} onClick={() => editor?.chain().focus().redo().run()} className={BUTTON}>
            <Redo2 size={15} aria-hidden />
          </button>
        </div>
        <div role="group" aria-label="Editor view" className="inline-flex rounded-sm border border-border-strong p-0.5">
          {(['rich', 'source'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => switchMode(value)}
              className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${mode === value ? 'bg-primary text-on-primary' : 'text-text-muted hover:text-text-strong'}`}
            >
              {value === 'rich' ? 'Write' : 'Markdown'}
            </button>
          ))}
        </div>
      </div>

      {linkOpen && rich && (
        // A div, not a form: this sits inside the page's own form, and forms cannot nest.
        <div role="group" aria-label="Link" className="flex flex-wrap items-center gap-2 border-b border-border bg-bg px-3 py-2">
          <label htmlFor={`${id}-link`} className="text-xs font-medium text-text-strong">
            Link to
          </label>
          <input
            ref={linkInput}
            id={`${id}-link`}
            value={linkValue}
            onChange={(event) => setLinkValue(event.target.value)}
            onKeyDown={(event) => {
              // Enter would submit the page's form.
              if (event.key === 'Enter') {
                event.preventDefault();
                applyLink();
              }
              if (event.key === 'Escape') setLinkOpen(false);
            }}
            placeholder="https://"
            className="min-h-8 min-w-0 flex-1 rounded-sm border border-input-border bg-input px-2.5 text-sm text-text-strong focus:border-focus focus:outline-none"
          />
          <button type="button" onClick={() => applyLink()} className="min-h-8 rounded-sm bg-primary px-3 text-xs font-medium text-on-primary">
            {linkValue.trim() ? 'Apply' : 'Remove link'}
          </button>
          <button type="button" onClick={() => setLinkOpen(false)} className="min-h-8 px-2 text-xs text-text-muted hover:text-text-strong">
            Cancel
          </button>
          {linkError && <p className="w-full text-xs text-danger">{linkError}</p>}
        </div>
      )}

      <div hidden={!rich} className="px-4 py-3 text-sm">
        <EditorContent editor={editor} />
        {!editor && <div style={{ minHeight }} aria-hidden />}
      </div>
      {!rich && (
        <textarea
          aria-label={`${label}, Markdown source`}
          value={markdown}
          rows={rows}
          onChange={(event) => {
            setMarkdown(event.target.value);
            onChange?.(event.target.value);
          }}
          className="block w-full resize-y bg-transparent px-4 py-3 font-display text-xs leading-relaxed text-text-strong focus:outline-none"
        />
      )}
      <input type="hidden" name={name} value={markdown} />
    </div>
  );
}
