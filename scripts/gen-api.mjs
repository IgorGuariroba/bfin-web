import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const apiUrl = process.env.BFIN_API_URL;
if (!apiUrl) {
  console.error("Missing BFIN_API_URL environment variable");
  process.exit(1);
}

const specUrl = new URL("/openapi.json", apiUrl).toString();
const tmpPath = path.join(__dirname, "..", "openapi.tmp.json");
const outPath = path.join(__dirname, "..", "lib", "api-types.ts");

console.log(`Fetching ${specUrl} ...`);
execSync(`curl -sfL "${specUrl}" -o "${tmpPath}"`, {
  encoding: "utf-8",
  stdio: ["inherit", "pipe", "inherit"],
});

console.log("Generating types ...");
execSync(`npx openapi-typescript "${tmpPath}" -o "${outPath}"`, {
  stdio: "inherit",
});

fs.unlinkSync(tmpPath);
console.log(`Done: ${outPath}`);
