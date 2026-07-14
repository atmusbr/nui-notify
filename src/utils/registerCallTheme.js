import { callSettings } from "@stores/calls";
import fetchNui from "@utils/fetchNui";
import { hexToRgb, hslToRgb, rgbToHsl } from "@utils/colors";

export default async function registerCallTheme() {
  const theme = await fetchNui("Theme");
  if (!theme) return;

  const resource =
    typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback";
  const overrides = theme.scripts?.[resource] ?? {};
  const main = hexToRgb(overrides.main ?? theme.main);
  const mainText = hexToRgb(overrides.mainText ?? theme.mainText);

  if (main) {
    const hsl = rgbToHsl(main.r, main.g, main.b);
    const baseFrom = rgbToHsl(18, 4, 2);
    const baseTo = rgbToHsl(31, 6, 3);
    const saturation = hsl.s === 0 ? 0 : baseFrom.s;
    const from = hslToRgb(hsl.h, saturation, baseFrom.l);
    const to = hslToRgb(hsl.h, hsl.s === 0 ? 0 : baseTo.s, baseTo.l);

    callSettings.grayscale = hsl.s === 0;
    callSettings.theme.main = `${main.r} ${main.g} ${main.b}`;
    callSettings.theme.from = `${from.r} ${from.g} ${from.b}`;
    callSettings.theme.to = `${to.r} ${to.g} ${to.b}`;
  }

  if (mainText) {
    callSettings.theme.mainText = `${mainText.r} ${mainText.g} ${mainText.b}`;
  }
}
