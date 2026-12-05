"use client";

import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
  useTheme,
} from "next-themes";
import { useEffect } from "react";

// The page background in each theme (--background in globals.css), so the
// phone's status bar and browser chrome match the top of the page.
export const THEME_COLORS = { light: "#fafafa", dark: "#0a0a0a" };

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider {...props}>
      <ThemeColor />
      {children}
    </NextThemesProvider>
  );
}

function ThemeColor() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        resolvedTheme === "light" ? THEME_COLORS.light : THEME_COLORS.dark
      );
  }, [resolvedTheme]);
  return null;
}
