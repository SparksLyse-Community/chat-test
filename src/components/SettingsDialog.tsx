import { Archive, ColorTheme, Gears, Globe, Moon, Sun, Trash } from "@getpapillon/papicons";
import type { ReactNode } from "react";
import { CHAT_API_URL } from "../config";
import { useI18n, type Lang } from "../i18n";
import type { ThemePref } from "../lib/theme";
import type { Conversation } from "../types";
import { Dialog } from "./Dialog";

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string; icon?: ReactNode }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm ${
            value === o.value
              ? "bg-white font-medium shadow-sm dark:bg-zinc-950"
              : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-t border-zinc-200 py-4 first:border-t-0 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
      <div>
        <div className="text-sm font-medium">{title}</div>
        {hint && <div className="text-xs text-zinc-500">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  theme: ThemePref;
  onTheme: (t: ThemePref) => void;
  conversations: Conversation[];
  onDeleteAll: () => void;
};

export function SettingsDialog({ open, onClose, theme, onTheme, conversations, onDeleteAll }: Props) {
  const { t, lang, setLang } = useI18n();

  const exportAll = () => {
    const blob = new Blob([JSON.stringify(conversations, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sparkslyse-conversations-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const btn =
    "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <Dialog open={open} onClose={onClose} title={t.settings} icon={<Gears size={25} className="text-spark-600 dark:text-spark-400" />}>
      <div className="mt-2">
        <Row title={t.theme}>
          <Segmented<ThemePref>
            label={t.theme}
            value={theme}
            onChange={onTheme}
            options={[
              { value: "system", label: t.themeSystem, icon: <ColorTheme size={18} /> },
              { value: "light", label: t.themeLight, icon: <Sun size={18} /> },
              { value: "dark", label: t.themeDark, icon: <Moon size={18} /> },
            ]}
          />
        </Row>
        <Row title={t.language}>
          <Segmented<Lang>
            label={t.language}
            value={lang}
            onChange={setLang}
            options={[
              { value: "fr", label: "Français", icon: <Globe size={18} /> },
              { value: "en", label: "English" },
            ]}
          />
        </Row>
        <Row title={t.exportTitle} hint={t.conversationCount(conversations.length)}>
          <button
            type="button"
            onClick={exportAll}
            disabled={!conversations.length}
            className={`${btn} border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`}
          >
            <Archive size={18} /> {t.exportButton}
          </button>
        </Row>
        <Row title={t.deleteAllTitle} hint={t.deleteAllHint}>
          <button
            type="button"
            onClick={() => confirm(t.confirmDeleteAll) && onDeleteAll()}
            disabled={!conversations.length}
            className={`${btn} border-red-300 text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40`}
          >
            <Trash size={18} /> {t.deleteAllButton}
          </button>
        </Row>
        <Row title={t.endpoint} hint={t.endpointHint}>
          <code className="max-w-full truncate rounded bg-zinc-100 px-2 py-1 font-mono text-xs dark:bg-zinc-800">
            {CHAT_API_URL}
          </code>
        </Row>
      </div>
    </Dialog>
  );
}
