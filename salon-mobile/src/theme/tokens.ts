import details from "../config/salon-details.json";
import { ember, SKINS } from "./skins";

/** Max width of the app column on tablets and the web preview. */
export const APP_MAX_WIDTH = 480;

/** Side margin of every screen. */
export const GUTTER = 12;

/** This salon's look, chosen by "look" in its details file. */
export const glass = SKINS[(details as { look?: string }).look ?? ""] ?? ember;

/** Named weights for the few places that set a font directly (inputs). */
export const type = {
  regular: glass.font.regular,
  medium: glass.font.regular,
  semibold: glass.font.medium,
  bold: glass.font.medium,
  heavy: glass.font.strong,
} as const;
