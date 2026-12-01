import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { LINKS, MODELS } from "../config";
import { useI18n } from "../i18n";

export function AboutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const links: [string, string][] = [
    ["GitHub", LINKS.github],
    ["Hugging Face", LINKS.huggingface],
    [t.linkTraining, LINKS.training],
    [t.linkWebsite, LINKS.website],
    [t.linkSource, LINKS.source],
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(640px,calc(100%-2rem))] rounded-2xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <div className="max-h-[85vh] overflow-y-auto p-6">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" className="h-10 w-10" />
          <h2 className="text-lg font-semibold">SparksLyse Community</h2>
          <button type="button" onClick={onClose} aria-label={t.close} className="ml-auto rounded p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <X size={18} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{t.aboutIntro}</p>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{t.aboutStatus}</p>

        <h3 className="mt-5 mb-2 text-sm font-semibold">{t.models}</h3>
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 dark:bg-zinc-950">
              <tr>
                <th className="px-3 py-2 font-medium">{t.model}</th>
                <th className="px-3 py-2 text-right font-medium">{t.params}</th>
                <th className="px-3 py-2 text-right font-medium">{t.contextCol}</th>
                <th className="px-3 py-2 text-right font-medium">{t.vocab}</th>
              </tr>
            </thead>
            <tbody>
              {MODELS.map((m) => (
                <tr key={m.id} className="border-t border-zinc-200 dark:border-zinc-800">
                  <td className="px-3 py-2">
                    <a href={m.url} target="_blank" rel="noreferrer" className="font-medium text-spark-600 hover:underline dark:text-spark-400">
                      {m.name}
                    </a>
                    <div className="text-xs text-zinc-500">{m.description[lang]}</div>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{m.params}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{m.contextTokens}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{m.vocab}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-4 flex gap-6 text-sm">
          <div>
            <dt className="text-xs text-zinc-500">{t.license}</dt>
            <dd>Apache 2.0</dd>
          </div>
          <div>
            <dt className="text-xs text-zinc-500">{t.language}</dt>
            <dd>Français, English</dd>
          </div>
        </dl>

        <h3 className="mt-5 mb-2 text-sm font-semibold">{t.links}</h3>
        <ul className="grid gap-1 sm:grid-cols-2">
          {links.map(([label, href]) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-spark-600 hover:bg-spark-50 dark:text-spark-400 dark:hover:bg-zinc-800"
              >
                <ExternalLink size={13} /> {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
