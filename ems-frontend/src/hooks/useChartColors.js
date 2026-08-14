import { useMemo } from 'react';
import { useTheme } from './useTheme';

// Chart.js draws on a <canvas>, which can't resolve CSS custom properties
// itself — so we read the resolved values from the document at render
// time. Re-computed whenever the theme flips light/dark.
export function useChartColors() {
  const { theme } = useTheme();

  return useMemo(() => {
    const styles = getComputedStyle(document.documentElement);
    const read = (name, fallback) => styles.getPropertyValue(name)?.trim() || fallback;

    return {
      theme,
      brand: read('--chart-1', '#3454d1'),
      accent: read('--chart-2', '#e8a33d'),
      success: read('--chart-3', '#1f9d55'),
      violet: read('--chart-4', '#7b6ef6'),
      danger: read('--chart-5', '#e5484d'),
      teal: read('--chart-6', '#17a6c9'),
      grid: read('--chart-grid', '#edeff5'),
      text: read('--text-soft', '#5b6172'),
      surface: read('--surface', '#ffffff'),
    };
  }, [theme]);
}

export const CHART_PALETTE = ['brand', 'accent', 'violet', 'success', 'teal', 'danger'];
