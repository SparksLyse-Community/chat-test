import { AlertTriangle, Check, Paper, Pen, Sparkles } from "@getpapillon/papicons";
import { memo, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { useI18n } from "../i18n";
import type { ChatMessage } from "../types";

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = (text: string) => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return { copied, copy };
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node)
    return textOf((node as { props: { children?: ReactNode } }).props.children);
  return "";
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  const { copied, copy } = useCopy();
  const child = Array.isArray(children) ? children[0] : children;
  const className: string =
    (child && typeof child === "object" && "props" in child && (child.props as { className?: string }).className) || "";
  const lang = /language-(\w+)/.exec(className)?.[1] ?? "";
  return (
    <div className="not-prose my-3 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-1.5 text-xs text-zinc-500 dark:border-zinc-800">
        <span className="font-mono">{lang || "code"}</span>
        <button
          type="button"
          onClick={() => copy(textOf(children))}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-zinc-200 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          {copied ? <Check size={17} /> : <Paper size={17} />}
          {copied ? t.copied : t.copy}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed">{children}</pre>
    </div>
  );
}

const Markdown = memo(function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[[rehypeHighlight, { detect: true, ignoreMissing: true }]]}
      components={{
        pre: CodeBlock,
        a: (props) => <a {...props} target="_blank" rel="noreferrer" />,
      }}
    >
      {text}
    </ReactMarkdown>
  );
});

function ActionButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
    >
      {children}
    </button>
  );
}

type Props = {
  message: ChatMessage;
  isLast: boolean;
  streaming: boolean;
  onRegenerate: () => void;
  onEdit: (text: string) => void;
};

export function Message({ message, isLast, streaming, onRegenerate, onEdit }: Props) {
  const { t } = useI18n();
  const { copied, copy } = useCopy();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const isUser = message.role === "user";
  const live = isLast && streaming && !isUser;

  if (isUser) {
    return (
      <div className="group flex flex-col items-end">
        {editing ? (
          <div className="w-full max-w-[85%] rounded-2xl border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={Math.min(10, draft.split("\n").length + 1)}
              className="w-full resize-none bg-transparent outline-none"
              autoFocus
            />
            <div className="mt-2 flex justify-end gap-2 text-sm">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setDraft(message.content);
                }}
                className="rounded-lg px-3 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  onEdit(draft);
                }}
                className="rounded-lg bg-spark-600 px-3 py-1.5 text-white hover:bg-spark-700"
              >
                {t.save}
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-zinc-100 px-4 py-2.5 dark:bg-zinc-800">
            {message.content}
          </div>
        )}
        {!editing && (
          <div className="mt-1 flex opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
            <ActionButton label={copied ? t.copied : t.copy} onClick={() => copy(message.content)}>
              {copied ? <Check size={19} /> : <Paper size={19} />}
            </ActionButton>
            {!streaming && (
              <ActionButton label={t.edit} onClick={() => setEditing(true)}>
                <Pen size={19} />
              </ActionButton>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="group flex gap-3">
      <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" className="mt-0.5 h-7 w-7 shrink-0" />
      <div className="min-w-0 flex-1">
        {message.content ? (
          <div
            className={`prose prose-zinc max-w-none dark:prose-invert prose-pre:my-0 prose-p:leading-relaxed ${live ? "[&>*:last-child]:cursor-blink" : ""}`}
          >
            <Markdown text={message.content} />
          </div>
        ) : live ? (
          <span className="cursor-blink" />
        ) : null}
        {message.error && (
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <AlertTriangle size={20} className="mt-0.5 shrink-0" />
            <span className="break-words">
              {t.errorPrefix} {message.error}
            </span>
          </div>
        )}
        {!live && (
          <div className={`mt-1 flex ${isLast ? "" : "opacity-0 transition group-hover:opacity-100 focus-within:opacity-100"}`}>
            {message.content && (
              <ActionButton label={copied ? t.copied : t.copy} onClick={() => copy(message.content)}>
                {copied ? <Check size={19} /> : <Paper size={19} />}
              </ActionButton>
            )}
            {isLast && !streaming && (
              <ActionButton label={message.error ? t.retry : t.regenerate} onClick={onRegenerate}>
                <Sparkles size={19} />
              </ActionButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
