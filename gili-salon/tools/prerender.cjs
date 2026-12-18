/* מכניס לתוך index.html את התוכן שנבנה ב-JS (טיפולים, גלריה, ביקורות),
   כדי שמנועי חיפוש יקראו אותו גם בלי להריץ JavaScript.
   הרצה: node tools/prerender.cjs   (אחרי כל שינוי ב-config.js או בגלריה) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const noop = () => {};
const ctx = { document: { addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, body: { classList: { add: noop } } }, localStorage: { getItem: () => null, setItem: noop }, matchMedia: () => ({ matches: false }), IntersectionObserver: function () { return { observe: noop }; }, console };
ctx.window = ctx; ctx.addEventListener = noop;
vm.createContext(ctx);
for (const f of ['config', 'db', 'common', 'gallery', 'home']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), ctx, { filename: f });
const G = ctx.window.Gili, C = ctx.window.GILI_CONFIG;
const parts = { services: G.home.servicesHTML(), gallery: G.gallery.tilesHTML(), reviews: G.home.reviewsHTML(C.reviews || []) };
const file = path.join(root, 'index.html');
let html = fs.readFileSync(file, 'utf8');
for (const [k, v] of Object.entries(parts)) {
  const re = new RegExp(`<!--pre:${k}-->[\\s\\S]*?<!--/pre-->`);
  if (!re.test(html)) throw new Error('missing marker ' + k);
  html = html.replace(re, `<!--pre:${k}-->${v}<!--/pre-->`);
}
fs.writeFileSync(file, html);
console.log('prerendered:', Object.keys(parts).join(', '));
