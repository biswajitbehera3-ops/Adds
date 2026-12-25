// One app, many salons: `SALON=mirror npx expo start` (or export, or an APK build) swaps in that salon's
// details and logo from salons/<name>/. Without SALON the neutral demo salon is built. A salon's logo lives in
// salons/<name>/private/, which is never committed; without it the salon's name is written in letters instead.
const { getDefaultConfig } = require("expo/metro-config");
const fs = require("fs");
const path = require("path");

const config = getDefaultConfig(__dirname);
const salon = process.env.SALON;
if (salon) {
  if (!/^[a-z0-9-]+$/.test(salon)) throw new Error("SALON must be a folder name in salons/");
  const dir = path.join(__dirname, "salons", salon);
  const details = path.join(dir, "salon.json");
  if (!fs.existsSync(details)) throw new Error(`No salons/${salon}/salon.json`);
  const swap = { [path.join(__dirname, "src/config/salon-details.json")]: details };
  const brand = path.join(dir, "private/brand.json");
  if (fs.existsSync(brand)) swap[path.join(__dirname, "assets/brand/brand.json")] = brand;
  else console.warn(`salons/${salon}/private/brand.json is missing: building without ${salon}'s logo.`);
  config.resolver.resolveRequest = (context, name, platform) => {
    const r = context.resolveRequest(context, name, platform);
    return r.type === "sourceFile" && swap[r.filePath] ? { ...r, filePath: swap[r.filePath] } : r;
  };
}
module.exports = config;
