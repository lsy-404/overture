// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

import { ref } from "vue";

export const SUPPORTED_THEME_MODES = ["light", "dark", "auto"] as const;
export type ThemeMode = (typeof SUPPORTED_THEME_MODES)[number];

const THEME_KEY = "overture_theme";

function initialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark" || saved === "auto") return saved;
  return "auto";
}

export const themeMode = ref<ThemeMode>(initialTheme());

export function setThemeMode(mode: ThemeMode) {
  themeMode.value = mode;
  localStorage.setItem(THEME_KEY, mode);
}
