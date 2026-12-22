// Logonun PNG sürümlerini SVG kaynaklarından üretir.
import sharp from "sharp";
const white = { r: 255, g: 255, b: 255, alpha: 1 };
await sharp("public/brand/favicon.svg", { density: 600 }).resize(148, 148).extend({ top: 16, bottom: 16, left: 16, right: 16, background: white }).flatten({ background: white }).png().toFile("public/brand/apple-icon.png");
await sharp("public/brand/mark.svg", { density: 1200 }).resize(1024, 1024).png().toFile("docs/logo/mutabik-logo.png");
