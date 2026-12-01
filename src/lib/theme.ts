import { useEffect, useState } from "react";

export type ThemePref = "system" | "light" | "dark";

const media = () => matchMedia("(prefers-color-scheme: dark)");

function apply(pref: ThemePref) {
  const dark = pref === "dark" || (pref === "system" && media().matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
  const [pref, setPrefState] = useState<ThemePref>(
    () => (localStorage.getItem("theme") as ThemePref | null) ?? "system",
  );

  useEffect(() => {
    apply(pref);
    if (pref !== "system") return;
    const mq = media();
    const onChange = () => apply("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [pref]);

  const setPref = (p: ThemePref) => {
    localStorage.setItem("theme", p);
    setPrefState(p);
  };
  return { pref, setPref };
}
