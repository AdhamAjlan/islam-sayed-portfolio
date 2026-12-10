// Starts `next dev` with this folder as the working directory, so the CMS can read and
// write content/site.json even when launched from a parent folder. Usage: node scripts/dev.cjs -p 5517
const path = require("path");
process.chdir(path.join(__dirname, ".."));
process.argv.splice(2, 0, "dev");
require(path.join(process.cwd(), "node_modules/next/dist/bin/next"));
