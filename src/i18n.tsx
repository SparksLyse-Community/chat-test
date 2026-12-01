import { createContext, useContext, useState, type ReactNode } from "react";

export type Lang = "fr" | "en";

const dict = {
  fr: {
    newChat: "Nouvelle conversation",
    search: "Rechercher…",
    noConversations: "Aucune conversation",
    rename: "Renommer",
    delete: "Supprimer",
    confirmDelete: "Supprimer cette conversation ?",
    placeholder: "Écrivez à SparksLyse…",
    send: "Envoyer",
    stop: "Arrêter",
    copy: "Copier",
    copied: "Copié",
    regenerate: "Régénérer",
    edit: "Modifier",
    save: "Envoyer",
    cancel: "Annuler",
    about: "À propos",
    theme: "Thème",
    language: "Langue",
    model: "Modèle",
    soon: "bientôt",
    welcomeTitle: "Bonjour, je suis SparksLyse",
    welcomeText:
      "Un petit modèle de langue open source, entraîné from scratch par la communauté. Il parle français et anglais.",
    suggestions: [
      "Explique-moi la photosynthèse simplement.",
      "Donne-moi trois idées de dîner rapide.",
      "Qu'est-ce qu'un Transformer en IA ?",
      "Écris un court poème sur l'automne.",
    ],
    context: "Contexte",
    contextHint: (used: number, budget: number, dropped: number) =>
      `Le modèle voit environ ${used} tokens sur ${budget}.` +
      (dropped ? ` ${dropped} message(s) ancien(s) ne sont plus envoyés.` : ""),
    disclaimer: "SparksLyse est un petit modèle expérimental : vérifiez ses réponses.",
    errorPrefix: "Erreur :",
    retry: "Réessayer",
    aboutIntro:
      "Lyse.ai est un projet de modèles de langue open source. La communauté entraîne des Transformers légers de A à Z, principalement en français et en anglais.",
    aboutStatus:
      "Le projet est en développement actif : les architectures, les pipelines d'entraînement et les capacités des modèles évoluent à chaque itération.",
    models: "Modèles",
    params: "Paramètres",
    contextCol: "Contexte",
    vocab: "Vocabulaire",
    license: "Licence",
    links: "Liens",
    linkTraining: "Prêter son GPU à l'entraînement",
    linkWebsite: "Site web",
    linkSource: "Code source de ce chat",
    close: "Fermer",
  },
  en: {
    newChat: "New chat",
    search: "Search…",
    noConversations: "No conversations",
    rename: "Rename",
    delete: "Delete",
    confirmDelete: "Delete this conversation?",
    placeholder: "Message SparksLyse…",
    send: "Send",
    stop: "Stop",
    copy: "Copy",
    copied: "Copied",
    regenerate: "Regenerate",
    edit: "Edit",
    save: "Send",
    cancel: "Cancel",
    about: "About",
    theme: "Theme",
    language: "Language",
    model: "Model",
    soon: "soon",
    welcomeTitle: "Hi, I'm SparksLyse",
    welcomeText:
      "A small open source language model, trained from scratch by the community. It speaks French and English.",
    suggestions: [
      "Explain photosynthesis simply.",
      "Give me three quick dinner ideas.",
      "What is a Transformer in AI?",
      "Write a short poem about autumn.",
    ],
    context: "Context",
    contextHint: (used: number, budget: number, dropped: number) =>
      `The model sees about ${used} of ${budget} tokens.` +
      (dropped ? ` ${dropped} older message(s) are no longer sent.` : ""),
    disclaimer: "SparksLyse is a small experimental model: check its answers.",
    errorPrefix: "Error:",
    retry: "Retry",
    aboutIntro:
      "Lyse.ai is an open source language model project. The community trains lightweight Transformers from scratch, mainly in French and English.",
    aboutStatus:
      "The project is under active development: architectures, training pipelines and model capabilities change with each iteration.",
    models: "Models",
    params: "Parameters",
    contextCol: "Context",
    vocab: "Vocabulary",
    license: "License",
    links: "Links",
    linkTraining: "Lend your GPU to training",
    linkWebsite: "Website",
    linkSource: "Source code of this chat",
    close: "Close",
  },
};

export type Dict = (typeof dict)["fr"];

const I18nContext = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void } | null>(null);

function initialLang(): Lang {
  const saved = localStorage.getItem("lang");
  if (saved === "fr" || saved === "en") return saved;
  return navigator.language.startsWith("fr") ? "fr" : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const setLang = (l: Lang) => {
    localStorage.setItem("lang", l);
    document.documentElement.lang = l;
    setLangState(l);
  };
  return <I18nContext.Provider value={{ lang, t: dict[lang], setLang }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n outside I18nProvider");
  return ctx;
}
