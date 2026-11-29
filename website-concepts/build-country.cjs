// Builds the Morocco and Tunisia versions of landing55.js (same page, local dialect, local price).
// Run: node website-concepts/build-country.cjs  -> landing-ma.js, landing-tn.js
// Every replacement must match exactly once (or the given count), so a changed source fails loudly.
const fs = require("fs");
const path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "landing55.js"), "utf8");

// [from, MA, TN, count]
const COMMON = [
  ["سيّر <span class=\\\"b\\\">وكالة السفر</span> تاعك كاملة،<br>و دير", "سيّر <span class=\\\"b\\\">الوكالة ديالك</span> كاملة،<br>و دير", "سيّر <span class=\\\"b\\\">الوكالة متاعك</span> الكل،<br>واعمل", 1],
  ["في <span class=\\\"l\\\">1 clic</span></h1>", "ف <span class=\\\"l\\\">1 clic</span></h1>", "في <span class=\\\"l\\\">1 clic</span></h1>", 1],
  ["والموقع تاع الوكالة… من التيليفون ولا من le PC.", "والموقع ديال الوكالة… من التيليفون ولا من le PC.", "والموقع متاع الوكالة… من التليفون ولا من le PC.", 1],
  ["وكالة سفر يخدمو بيه", "وكالة أسفار خدامين بيه", "وكالة أسفار يخدمو بيه", 1],
  ["مدى الحياة، بلا اشتراك", "مدى الحياة، بلا اشتراك", "مدى الحياة، بلاش اشتراك", 1],
  ["، مرّة وحدة</p>", "، مرّة وحدة</p>", "، مرّة برك</p>", 1],
  ["الموقع تاع وكالتك، <span class=\\\"b\\\">واجد في 1 clic</span>", "الموقع ديال الوكالة ديالك، <span class=\\\"b\\\">واجد ف 1 clic</span>", "الموقع متاع وكالتك، <span class=\\\"b\\\">حاضر في 1 clic</span>", 1],
  ["تختار modèle، و le système يديرلك الموقع كامل. les offres تاعك يطلعو فيه وحدهم، و les clients يحجزو مباشرة على", "كتختار modèle، و le système كيصاوب ليك الموقع كامل. les offres ديالك كيطلعو فيه بوحدهم، و les clients كيحجزو مباشرة على", "تختار modèle، و le système يعملك الموقع الكل. les offres متاعك يطلعو فيه وحدهم، و les clients يحجزو direct على", 1],
  ["وأكثر من 10 thèmes أخرى تفتحهم مع le système", "وكثر من 10 thèmes أخرين كتحلهم مع le système", "وأكثر من 10 thèmes أخرين تحلّهم مع le système", 1],
  ["les offres يتزامنو وحدهم", "les offres كيتزامنو بوحدهم", "les offres يتزامنو وحدهم", 1],
  ["وكلش لي تحتاجو", "وكلشي اللي محتاج", "والكل اللي تستحقو", 1],
  ["وشحال خلّص.", "وشحال خلّص.", "وقدّاش خلّص.", 1],
  ["مع الربح تاع كل وحدة.", "مع الربح ديال كل وحدة.", "مع الربح متاع كل وحدة.", 1],
  ["و البلايص لي باقيين.", "و البلايص اللي باقيين.", "و البلايص اللي مازالو.", 1],
  ["la facture في ثانية، وتعرف شكون يسالك.", "la facture ف ثانية، وتعرف شكون باقي كيتسالك.", "la facture في ثانية، وتعرف شكون مازال يتسالك.", 1],
  [">اطلب دركا<", ">طلب دابا<", ">أطلب توّا<", 1],
  ["مرّة وحدة، مدى الحياة", "مرّة وحدة، مدى الحياة", "مرّة برك، مدى الحياة", 1],
  ["بزّاف تيليفونات و PC", "بزاف ديال التيليفونات و PC", "برشا تليفونات و PC", 1],
  [">اطلب البرنامج<", ">طلب البرنامج<", ">أطلب البرنامج<", 2],
  ["11 000 DA", "990 MAD", "250 TND", 3], // 2 prices + the header comment
];

// The Algerian store's leftover order block (.aglo) does not exist in the new stores: drop that whole IIFE,
// so the order buttons use the first IIFE (opens the store's own Releasit COD form).
function dropAgloBlock(s) {
  const a = s.indexOf("  // The template keeps the old inline order block (.aglo");
  if (a < 0) throw new Error("aglo block not found");
  // it runs to the end of the outer function, whose closing "})();" is the last line of the file
  const end = s.lastIndexOf("})();");
  if (end < a) throw new Error("outer close not found");
  return s.slice(0, a) + s.slice(end);
}

for (const [code, col] of [["ma", 1], ["tn", 2]]) {
  let s = SRC;
  for (const row of COMMON) {
    const from = row[0], to = row[col], n = row[3];
    const found = s.split(from).length - 1;
    if (found !== n) throw new Error(`${code}: expected ${n} of ${JSON.stringify(from)}, found ${found}`);
    s = s.split(from).join(to);
  }
  // Keep the order-box (.aglo) part like the Algerian page: buttons scroll to the embedded Releasit form.
  // Its price rewrite gets the local price; with no .aglo on the page the first handler (Releasit pop-up) is used.
  const PRICE = code === "ma" ? ["⁦990⁩ درهم", "⁦990⁩"] : ["⁦250⁩ د.ت", "⁦250⁩"];
  const RW = /t=t\.replace\(\/11\\s\?000\\s\*دج\/g,"[^"]*"\)\.replace\(\/11000\/g,"[^"]*"\);/;
  if (!RW.test(s)) throw new Error(`${code}: aglo price rewrite not found`);
  s = s.replace(RW, `t=t.replace(/11\\s?000\\s*دج/g,"${PRICE[0]}").replace(/11000/g,"${PRICE[1]}");`);
  const REDIR = /if\(!o\)\{e\.preventDefault\(\);e\.stopImmediatePropagation\(\);location\.href="[^"]*"\+encodeURIComponent\("[^"]*"\);return;\}/;
  if (!REDIR.test(s)) throw new Error(`${code}: aglo redirect not found`);
  s = s.replace(REDIR, "if(!o){return;}");
  void dropAgloBlock;
  // In the new stores the section is added under "Product information" (the mobile editor cannot reorder it),
  // so the page moves its own section to the top of <main>.
  const HOST = 'var host=document.getElementById("l55"); if(!host) return;';
  if (s.split(HOST).length !== 2) throw new Error(`${code}: host line not found`);
  s = s.replace(HOST, HOST + ' var sec=host.closest(".shopify-section"),mn=sec&&sec.parentElement; if(mn&&mn.firstElementChild!==sec) mn.insertBefore(sec,mn.firstElementChild);');
  s = s.replace(/^\/\/ .*\n/, `// ${code === "ma" ? "Morocco (990 MAD)" : "Tunisia (250 TND)"} version of landing55.js, built by build-country.cjs - edit the builder, not this file.\n`);
  const out = path.join(__dirname, `landing-${code}.js`);
  fs.writeFileSync(out, s);
  console.log("wrote", out);
}
