import { ChevronDown, Menu } from "@getpapillon/papicons";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AboutDialog } from "./AboutDialog";
import { Composer } from "./Composer";
import { Message } from "./Message";
import { SettingsDialog } from "./SettingsDialog";
import { Sidebar } from "./Sidebar";
import { MODELS } from "../config";
import { I18nProvider, useI18n } from "../i18n";
import { buildContext } from "../lib/context";
import { useTheme } from "../lib/theme";
import { contextBudget, useChat } from "../lib/useChat";

function ModelSelect({ value, onChange, disabled }: { value: string; onChange: (id: string) => void; disabled: boolean }) {
  const { t } = useI18n();
  return (
    <label className="relative flex items-center">
      <span className="sr-only">{t.model}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="appearance-none rounded-lg bg-transparent py-1.5 pr-7 pl-2 font-semibold hover:bg-zinc-100 disabled:opacity-100 dark:hover:bg-zinc-900 [&>option]:bg-white dark:[&>option]:bg-zinc-900"
      >
        {MODELS.map((m) => (
          <option key={m.id} value={m.id} disabled={!m.available}>
            {m.name}
            {m.available ? "" : ` (${t.soon})`}
          </option>
        ))}
      </select>
      <ChevronDown size={19} className="pointer-events-none absolute right-2 text-zinc-500" />
    </label>
  );
}

function ContextGauge({ used, budget, dropped }: { used: number; budget: number; dropped: number }) {
  const { t } = useI18n();
  const ratio = Math.min(1, used / budget);
  const color = dropped ? "bg-ember-500" : ratio > 0.75 ? "bg-ember-400" : "bg-spark-500";
  return (
    <div className="flex items-center gap-2 text-xs text-zinc-500" title={t.contextHint(used, budget, dropped)}>
      <span className="hidden sm:inline">{t.context}</span>
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className={`h-full ${color} transition-all`} style={{ width: `${ratio * 100}%` }} />
      </div>
      <span className="tabular-nums">
        {used}/{budget}
      </span>
    </div>
  );
}

function useHour() {
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    // Met à jour la salutation si la page reste ouverte au passage de 18 h.
    const id = setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => clearInterval(id);
  }, []);
  return hour;
}

function Welcome({ onPick }: { onPick: (text: string) => void }) {
  const { t } = useI18n();
  const hour = useHour();
  return (
    <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center px-4 text-center">
      <img
        src={`${import.meta.env.BASE_URL}favicon.png`}
        alt=""
        className="h-20 w-20 drop-shadow-[0_0_24px_rgba(245,154,58,0.45)]"
      />
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">{t.welcomeTitle(hour)}</h1>
      <p className="mt-2 max-w-md text-zinc-500">{t.welcomeText}</p>
      <div className="mt-8 grid w-full gap-2 sm:grid-cols-2">
        {t.suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="rounded-xl border border-zinc-200 px-4 py-3 text-left text-sm hover:border-spark-400 hover:bg-spark-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ChatApp() {
  return (
    <I18nProvider>
      <App />
    </I18nProvider>
  );
}

function App() {
  const chat = useChat();
  const theme = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);

  const messages = chat.active?.messages ?? [];
  const ctx = buildContext(messages, contextBudget(chat.active?.modelId ?? chat.modelId));

  // Suit le flux tant que l'utilisateur n'a pas remonté la conversation.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    stickRef.current = true;
  }, [chat.active?.id]);

  const closeOnMobile = () => setSidebarOpen(false);

  return (
    <div className="flex h-full">
      <Sidebar
        conversations={chat.conversations}
        activeId={chat.active?.id ?? null}
        open={sidebarOpen}
        onClose={closeOnMobile}
        onNew={() => {
          chat.newChat();
          closeOnMobile();
        }}
        onSelect={(id) => {
          chat.select(id);
          closeOnMobile();
        }}
        onRename={chat.rename}
        onDelete={chat.remove}
        onAbout={() => setAboutOpen(true)}
        onSettings={() => setSettingsOpen(true)}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200 px-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 hover:bg-zinc-100 md:hidden dark:hover:bg-zinc-900"
            aria-label="Menu"
          >
            <Menu size={25} />
          </button>
          <ModelSelect value={chat.active?.modelId ?? chat.modelId} onChange={chat.setModelId} disabled={!!chat.active} />
          <div className="ml-auto">
            {messages.length > 0 && <ContextGauge used={ctx.usedTokens} budget={ctx.budget} dropped={ctx.dropped} />}
          </div>
        </header>

        <div
          ref={scrollRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}
          className="flex-1 overflow-y-auto"
        >
          {messages.length === 0 ? (
            <Welcome onPick={chat.send} />
          ) : (
            <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
              {messages.map((m, i) => (
                <Message
                  key={m.id}
                  message={m}
                  isLast={i === messages.length - 1}
                  streaming={chat.streaming}
                  onRegenerate={chat.regenerate}
                  onEdit={(text) => chat.editAndResend(m.id, text)}
                />
              ))}
            </div>
          )}
        </div>

        <Composer
          streaming={chat.streaming}
          onSend={(text) => {
            stickRef.current = true;
            chat.send(text);
          }}
          onStop={chat.stop}
          focusKey={chat.active?.id ?? null}
        />
      </main>

      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme.pref}
        onTheme={theme.setPref}
        conversations={chat.conversations}
        onDeleteAll={chat.removeAll}
      />
    </div>
  );
}
