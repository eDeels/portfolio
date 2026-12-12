// Excerpt from a private repository (file: tests/calc.test.js, lines 1-20). Shown read-only for portfolio purposes.
// اختبار الحسابات: يستخرج دوال الحساب من public/app.js (بين CALC-START و CALC-END) ويقارنها بالحساب اليدوي.
// التشغيل: node tests/calc.test.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
const code = html.slice(html.indexOf('/*CALC-START*/'), html.indexOf('/*CALC-END*/'));
const C = {}; vm.runInNewContext(code + '\nObject.assign(C,{calcTankSlab,evalTerms,calcBlinding,calcPlanFoot,calcBlock,calcPlaster,calcUpTanks,partSpec,calcPoints,codeEdition,parsePlanText,hijriToG,calcRuns,acCap,ptPos,ptAllowed,ptBad,ptLayout,roomDims});', { C, Map, Math, Object, isFinite, parseFloat, Intl, Date, String, Number, parseInt });
const S = { buffer: 12.5, breakage: 5, bagKg: 50, cementDensity: 1440, dryFactor: 1.30, concreteWaste: 5, maxCourses: 7, trucks: [] };
let ok = 0, bad = 0; const eq = (a, b, m) => { if (Math.abs(a - b) < 1e-6) ok++; else { bad++; console.log('FAIL', m, a, '!=', b); } };
// أرضية الخزان 4.4 × 3.4، 20 سم، غطاء 5 سم، Ø12 بالاتجاهين 5/م طبقتان، ثنية 15 سم
const r = C.calcTankSlab({ thick: 20, cover: 5, rows: [{ dia: 12, dir: 'both', bpm: 5, layers: 2, bend: 15 }] }, 4.4, 3.4, S);
eq(r.order, 3.5, 'slab order'); eq(r.steel[0].bars, 32, 'slab bars'); eq(r.steel[0].netLen, 34 * 4.6 + 44 * 3.6, 'slab netLen');
const e = C.calcTankSlab({ thick: '', rows: [] }, 4.4, 3.4, S); eq(e.order, 0, 'no assumptions'); eq(e.steel.length, 0, 'no steel');
// الحقل الحسابي
eq(C.evalTerms([39, 10], ['+', '/'], 'up1'), 4, 'rolls'); eq(C.evalTerms([2, 3, 4], ['+', '+', '*'], ''), 14, 'precedence');
// بلك الخزان 4 × 3 × 2.5، لحام 2 سم: 421 بوجه 40 × 20، و285 بوجه 60 × 20
eq(C.calcBlock({ L: 4, W: 3, H: 2.5, blockT: 0.2, joint: 2, mix: 3 }, S, 'tank').order, 421, 'blocks 40x20');
eq(C.calcBlock({ L: 4, W: 3, H: 2.5, blockT: 0.2, joint: 2, mix: 3, bL: 0.6, bH: 0.2 }, S, 'tank').order, 285, 'blocks 60x20');
// الخلطة «أخرى» 1 : 6 تساوي إدخال 6 مباشرة، واللحام 1 سم مقابل 2 سم لجدار 100 م² بخلطة 1 : 4
const w6 = C.calcBlock({ len: 100, H: 1, blockT: 0.2, joint: 2, mix: 'o', mixO: 6 }, S, 'linear'), w6n = C.calcBlock({ len: 100, H: 1, blockT: 0.2, joint: 2, mix: 6 }, S, 'linear');
eq(w6.s, 6, 'other mix parts'); eq(w6.cementKg, w6n.cementKg, 'other mix cement'); eq(w6.bags, Math.ceil(3.48919 / 7 * 1440 / 50 - 1e-9), 'other mix bags');
