import { ArrowUp } from "@getpapillon/papicons";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";

type Props = {
  streaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  focusKey: string | null;
};

export function Composer({ streaming, onSend, onStop, focusKey }: Props) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, [focusKey]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [text]);

  const submit = () => {
    if (streaming || !text.trim()) return;
    onSend(text);
    setText("");
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-3">
      <div className="flex items-end gap-2 rounded-2xl border border-zinc-300 bg-white p-2 shadow-sm focus-within:border-spark-400 dark:border-zinc-700 dark:bg-zinc-900">
        <textarea
          ref={ref}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={t.placeholder}
          rows={1}
          className="max-h-[200px] min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 outline-none placeholder:text-zinc-400"
        />
        {streaming ? (
          <button
            type="button"
            onClick={onStop}
            title={t.stop}
            aria-label={t.stop}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            <span className="h-3 w-3 rounded-[3px] bg-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={!text.trim()}
            title={t.send}
            aria-label={t.send}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-spark-600 text-white hover:bg-spark-700 disabled:bg-zinc-200 disabled:text-zinc-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
          >
            <ArrowUp size={23} />
          </button>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-zinc-400">{t.disclaimer}</p>
    </div>
  );
}
