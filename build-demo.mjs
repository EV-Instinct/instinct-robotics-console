import {stripTypeScriptTypes} from "node:module";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
const read = path => readFileSync(path,"utf8").replaceAll("\r\n","\n");
const logic = stripTypeScriptTypes(read("src/studioLogic.ts")).replace(/^export /gm,"").replace(/[ \t]+$/gm,"").trim();
const page = read("demo/layout.html").replace("/* APP */", () => logic + "\n" + read("demo/replay.js"));
mkdirSync("docs",{recursive:true});
writeFileSync("docs/index.html",page);
