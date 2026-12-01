import { Check, Info, Languages, MessageSquarePlus, Moon, Pencil, Search, Sun, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useI18n } from "../i18n";
import type { Conversation } from "../types";

type Props = {
  conversations: Conversation[];
  activeId: string | null;
  open: boolean;
  dark: boolean;
  onClose: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onAbout: () => void;
  onToggleTheme: () => void;
};

function Item({
  conv,
  active,
  onSelect,
  onRename,
  onDelete,
}: {
  conv: Conversation;
  active: boolean;
  onSelect: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(conv.title);

  if (editing) {
    const commit = () => {
      setEditing(false);
      onRename(title);
    };
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          commit();
        }}
        className="flex items-center gap-1 rounded-lg bg-zinc-200 px-2 py-1.5 dark:bg-zinc-800"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          autoFocus
        />
        <button type="submit" aria-label={t.rename} className="p-0.5">
          <Check size={14} />
        </button>
      </form>
    );
  }

  return (
    <div
      className={`group flex items-center rounded-lg text-sm ${
        active ? "bg-zinc-200 dark:bg-zinc-800" : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
      }`}
    >
      <button type="button" onClick={onSelect} className="min-w-0 flex-1 truncate px-3 py-2 text-left">
        {conv.title}
      </button>
      <div className={`flex pr-1 ${active ? "" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"}`}>
        <button
          type="button"
          title={t.rename}
          aria-label={t.rename}
          onClick={() => {
            setTitle(conv.title);
            setEditing(true);
          }}
          className="rounded p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          <Pencil size={14} />
        </button>
        <button
          type="button"
          title={t.delete}
          aria-label={t.delete}
          onClick={() => confirm(t.confirmDelete) && onDelete()}
          className="rounded p-1 text-zinc-500 hover:text-red-600"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

export function Sidebar(props: Props) {
  const { t, lang, setLang } = useI18n();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return props.conversations;
    return props.conversations.filter(
      (c) => c.title.toLowerCase().includes(q) || c.messages.some((m) => m.content.toLowerCase().includes(q)),
    );
  }, [props.conversations, query]);

  const footerBtn =
    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900";

  return (
    <>
      {props.open && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={props.onClose} aria-hidden />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-zinc-200 bg-zinc-50 transition-transform dark:border-zinc-800 dark:bg-zinc-950 md:static md:translate-x-0 ${
          props.open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2 px-4 pt-4 pb-3">
          <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" className="h-8 w-8" />
          <span className="font-semibold tracking-tight">SparksLyse</span>
          <button type="button" onClick={props.onClose} className="ml-auto p-1 md:hidden" aria-label={t.close}>
            <X size={18} />
          </button>
        </div>

        <div className="px-3">
          <button
            type="button"
            onClick={props.onNew}
            className="flex w-full items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium hover:border-spark-400 hover:text-spark-600 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:text-spark-400"
          >
            <MessageSquarePlus size={16} />
            {t.newChat}
          </button>
          <label className="mt-2 flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-zinc-500 focus-within:bg-zinc-100 dark:focus-within:bg-zinc-900">
            <Search size={14} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              className="min-w-0 flex-1 bg-transparent text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
            />
          </label>
        </div>

        <nav className="mt-2 flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
          {filtered.length === 0 ? (
            <p className="px-3 py-2 text-sm text-zinc-400">{t.noConversations}</p>
          ) : (
            filtered.map((c) => (
              <Item
                key={c.id}
                conv={c}
                active={c.id === props.activeId}
                onSelect={() => props.onSelect(c.id)}
                onRename={(title) => props.onRename(c.id, title)}
                onDelete={() => props.onDelete(c.id)}
              />
            ))
          )}
        </nav>

        <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
          <button type="button" onClick={props.onAbout} className={footerBtn}>
            <Info size={16} /> {t.about}
          </button>
          <button type="button" onClick={props.onToggleTheme} className={footerBtn}>
            {props.dark ? <Sun size={16} /> : <Moon size={16} />} {t.theme}
          </button>
          <button type="button" onClick={() => setLang(lang === "fr" ? "en" : "fr")} className={footerBtn}>
            <Languages size={16} /> {lang === "fr" ? "English" : "Français"}
          </button>
        </div>
      </aside>
    </>
  );
}
