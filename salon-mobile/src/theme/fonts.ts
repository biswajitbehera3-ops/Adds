import { Urbanist_500Medium, Urbanist_700Bold, Urbanist_800ExtraBold } from "@expo-google-fonts/urbanist";
import { glass } from "./tokens";

/** Outfit (OFL) with the ₹ sign added from Figtree (OFL); see assets/fonts. */
const outfit = {
  SalonOutfit_300: require("../../assets/fonts/SalonOutfit-Light.ttf"),
  SalonOutfit_400: require("../../assets/fonts/SalonOutfit-Regular.ttf"),
  SalonOutfit_500: require("../../assets/fonts/SalonOutfit-Medium.ttf"),
  SalonOutfit_600: require("../../assets/fonts/SalonOutfit-SemiBold.ttf"),
};

/** Only this salon's font is loaded. */
export const skinFonts = glass.font.light.startsWith("Urbanist") ? { Urbanist_500Medium, Urbanist_700Bold, Urbanist_800ExtraBold } : outfit;
