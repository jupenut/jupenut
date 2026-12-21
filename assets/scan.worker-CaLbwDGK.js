(function(){function e(e){let t=``;for(let n of e.runs)t+=n.text;return t}let t=/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;function n(n){let r=0;for(let i of n.paragraphs){t.lastIndex=0;let n=e(i);for(;t.exec(n);)r++}return r}function r(e,t){return e.italic===t.italic&&e.bold===t.bold&&e.underline===t.underline&&e.strike===t.strike&&e.position===t.position&&e.font===t.font&&e.sizePt===t.sizePt&&e.link===t.link&&!!e.locked==!!t.locked&&!!e.tracked==!!t.tracked}function i(e){let t=[];for(let n of e){if(!n.text)continue;let e=t[t.length-1];e&&r(e,n)?e.text+=n.text:t.push({...n})}return t}function a(e,t=``,n=null){return{text:e,italic:!1,bold:!1,underline:!1,strike:!1,position:`normal`,font:t,sizePt:n,link:null}}let o=[{id:`straight-quotes`,name:`Straight quotes`,defaultMode:`auto`,allowAuto:!0,safeguard:`Only certain cases are corrected automatically; anything ambiguous goes to review.`},{id:`straight-apostrophes`,name:`Straight apostrophes`,defaultMode:`auto`,allowAuto:!0,safeguard:`Known elisions are recognised; possessives in single-quote dialogue go to review.`},{id:`wrong-way-apostrophes`,name:`Wrong-way apostrophes`,defaultMode:`auto`,allowAuto:!0,safeguard:`Only known elisions such as ’tis and ’em are corrected automatically.`},{id:`invisible-characters`,name:`Invisible characters`,defaultMode:`auto`,allowAuto:!0,safeguard:`Only characters that never show on the page, such as zero-width spaces. Optional hyphens in Word files, and direction marks in right-to-left text, are left alone.`},{id:`three-full-stops`,name:`Three full stops`,defaultMode:`auto`,allowAuto:!0,safeguard:`Follows your ellipsis setting; four dots go to review.`},{id:`dash-spacing`,name:`Dash spacing`,defaultMode:`auto`,allowAuto:!0,safeguard:`Follows your dash setting; dashes ending interrupted speech are left alone.`},{id:`mixed-dashes`,name:`Mixed dashes`,defaultMode:`review`,allowAuto:!0,safeguard:`Number ranges and hyphenated words are excluded.`},{id:`repeated-punctuation`,name:`Repeated punctuation`,defaultMode:`review`,allowAuto:!0,safeguard:`?!, !? and punctuation before closing quotes are allowed.`},{id:`missing-space`,name:`Missing space after punctuation`,defaultMode:`review`,allowAuto:!0,safeguard:`Decimals, times, initials, abbreviations and web addresses are excluded.`},{id:`space-before-punctuation`,name:`Space before punctuation`,defaultMode:`auto`,allowAuto:!0,safeguard:`Automatic for commas and full stops only; spaces before opening quotes, dashes and ellipses are excluded.`},{id:`semicolons`,name:`Semicolons`,defaultMode:`review`,allowAuto:!1,safeguard:`Only a semicolon before which, who, whom, whose, because, although or whereas. ; and and ; but are left alone, and so are questions.`},{id:`quote-spaces`,name:`Spaces inside quotes`,defaultMode:`review`,allowAuto:!0,safeguard:`Curly quotes only. Apostrophes such as ’em and ’n’ are recognised.`},{id:`dialogue-punctuation`,name:`Dialogue punctuation`,defaultMode:`review`,allowAuto:!1,safeguard:`Only before a clear speech tag, such as she said or asked Tom. Question and exclamation marks are left alone, and so is “Fine.” She laughed.`},{id:`repeated-words`,name:`Repeated words`,defaultMode:`review`,allowAuto:!1,safeguard:`Doubles that are often deliberate (had had, that that, no no, very very) and names such as Bora Bora are left alone.`},{id:`unmatched-pairs`,name:`Unmatched quotes and brackets`,defaultMode:`review`,allowAuto:!1,safeguard:`Speech running over several paragraphs is recognised.`},{id:`trailing-spaces`,name:`Trailing spaces`,defaultMode:`auto`,allowAuto:!0,safeguard:`Only plain spaces at the end of a paragraph.`},{id:`double-spaces`,name:`Double spaces`,defaultMode:`auto`,allowAuto:!0,safeguard:`Spaces at the start of a paragraph are left to the indent check.`},{id:`blank-paragraphs`,name:`Blank paragraphs`,defaultMode:`review`,allowAuto:!1,safeguard:`Blank lines used as scene breaks are recognised.`},{id:`paragraph-spacing`,name:`Paragraph spacing`,defaultMode:`review`,allowAuto:!0,safeguard:`Compared with your manuscript’s own body text.`},{id:`first-line-indent`,name:`First-line indent`,defaultMode:`review`,allowAuto:!0,safeguard:`Chapter and scene openings, headings and front matter are excluded.`},{id:`tab-indents`,name:`Tabs or spaces as indents`,defaultMode:`review`,allowAuto:!0,safeguard:`Converted only when the result looks identical.`},{id:`alignment`,name:`Alignment`,defaultMode:`review`,allowAuto:!0,safeguard:`Headings, scene breaks and front matter are excluded.`},{id:`fonts`,name:`Fonts`,defaultMode:`review`,allowAuto:!0,safeguard:`Italic and bold emphasis is never flagged.`},{id:`chapter-headings`,name:`Chapter headings`,defaultMode:`review`,allowAuto:!0,safeguard:`Learns your manuscript’s own heading pattern.`},{id:`scene-breaks`,name:`Scene breaks`,defaultMode:`review`,allowAuto:!0,safeguard:`Changed to your marker only when you switch that on under House style.`},{id:`chapter-numbering`,name:`Chapter numbering`,defaultMode:`review`,allowAuto:!0,safeguard:`Reads 12, Twelve and XII.`},{id:`spelling`,name:`British and American spelling`,defaultMode:`review`,allowAuto:!1,safeguard:`Off until you choose a spelling under House style. Only flags words the other variety spells differently for every meaning, so tire, check and program aren’t flagged. Names are skipped.`},{id:`contractions`,name:`Contractions`,defaultMode:`review`,allowAuto:!1,safeguard:`Off until you choose under Contractions above. Never suggests a contraction where one can’t go, such as at the end of a sentence (“I know who he is.”) or for had and have meaning owning something.`},{id:`two-ways`,name:`Words written two ways`,defaultMode:`review`,allowAuto:!1,safeguard:`Only a word hyphenated in one place and joined up in another (e-mail and email), or OK and okay. Pairs that mean different things, such as re-cover and recover, are left alone.`},{id:`page-breaks`,name:`Page breaks`,defaultMode:`review`,allowAuto:!1,safeguard:`Section breaks are never removed.`},{id:`leftover-markup`,name:`Tracked changes and comments`,defaultMode:`review`,allowAuto:!1,safeguard:`Word files only. Never removes anything: it tells you where they are, so you can deal with them in Word.`},{id:`submission-layout`,name:`Submission layout`,defaultMode:`ignore`,allowAuto:!1,safeguard:`Off until you switch it on. Word files only. Compares with the usual standard (Times New Roman, 12 pt, double spacing, 2.5 cm margins, page numbers), or a layout you choose. It only ever asks.`}];[...[`10`,`11`,`12`,`13`,`14`].map(e=>({value:e,label:`${e} pt`}))];let s={preset:`standard`,font:`Times New Roman`,size:`12`,spacing:`2`,margins:`2.54`,pageNumbers:`required`};function c(e){return e.preset===`standard`?s:e}let l=/* @__PURE__ */ `one.two.three.four.five.six.seven.eight.nine.ten.eleven.twelve.thirteen.fourteen.fifteen.sixteen.seventeen.eighteen.nineteen.twenty.thirty.forty.fifty.sixty.seventy.eighty.ninety.hundred`.split(`.`),u=`(?:\\d{1,4}|[IVXLCDM]+|(?:${l.join(`|`)})(?:[- ](?:${l.join(`|`)}))*)`,d=RegExp(`^(?:(?:chapter|part|book)\\s+${u}\\b|(?:prologue|epilogue|interlude|afterword|foreword|preface|introduction|acknowledg(?:e)?ments|coda)\\b)`,`i`),f=RegExp(`^${u}\\.?$`,`i`),p=/^[\s*#~•·⁂§◆◇❖✦✧†‡=_+°o0-]+$/u;function m(e){return!/[^\s\u00a0\u200b]/.test(e)}function h(e){let t=e.trim();return!t||t.length>20||/^[0o]+$/i.test(t)||/^[-–—_=]{1,2}$/.test(t)?!1:p.test(t)}let g=e=>(e.match(/[\p{L}\p{N}]+/gu)??[]).length;function _(e,t,n){let r=g(t);return r===0||r>10||/[.!?,;]$/.test(t.trim())&&!/^\w+\.$/.test(t.trim())?!1:e.kind===`heading`||e.align===`center`||e.runs.every(e=>e.bold||!e.text.trim())||n!==null&&e.runs.some(e=>e.sizePt!==null&&e.sizePt>n+1)}function v(e){if(/^\d{1,4}$/.test(e))return!0;if(/^[IVXLCDM]+$/.test(e)){let t=T(e);return t!==null&&t>0&&t<=200}return ie(e)!==null}function ee(e){let t=e.trim().split(/\s+/);if(t.length<2)return!1;let n=/^(.+?)[.:)]$/.exec(t[0]);return n&&v(n[1])?!0:/^\p{L}+$/u.test(t[0])&&v(t[1].replace(/[.:)]$/,``))}function te(e){let t=e.trim();return!t||g(t)>12||/[.!?,;]$/.test(t)?!1:d.test(t)}function y(e){if(!e.reliable.fontSize)return null;let t=/* @__PURE__ */ new Map;for(let n of e.paragraphs)for(let e of n.runs)e.sizePt&&t.set(e.sizePt,(t.get(e.sizePt)??0)+e.text.length);let n=null,r=0;for(let[e,i]of t)i>r&&([n,r]=[e,i]);return n}function b(t,n=t.paragraphs.map(e)){let r=t.paragraphs,i=y(t),a=r.map(()=>`body`);for(let e=0;e<r.length;e++){let t=r[e],o=n[e];t.part&&t.part!==`body`?a[e]=`note`:t.kind===`rule`?a[e]=`scene-break`:m(o)?a[e]=`blank`:h(o)?a[e]=`scene-break`:(t.kind===`heading`&&g(o)<=15||te(o)||(f.test(o.trim())||ee(o))&&_(t,o,i))&&(a[e]=`chapter-heading`)}for(let e=0;e<r.length;e++){if(a[e]!==`chapter-heading`)continue;let t=e+1;for(;t<r.length&&a[t]===`blank`;)t++;t<r.length&&a[t]===`body`&&_(r[t],n[t],i)&&r[e].align===r[t].align&&(a[t]=`chapter-heading`)}let o=C(a);for(let e=0;e<r.length;){if(a[e]!==`blank`){e++;continue}let t=e;for(;t<r.length&&a[t]===`blank`;)t++;let n=t-e,i=S(a,e-1),s=t<r.length?a[t]:void 0;if(x(i)&&x(s)&&(!o&&n===1||o&&n>=2))for(let n=e;n<t;n++)a[n]=`scene-break`;e=t}let s=!1,c=!1;for(let e=0;e<r.length;e++){let t=a[e];t===`chapter-heading`?(s=!0,c=!1):t===`scene-break`?s||(c=!0):t===`body`&&(s?a[e]=`chapter-opening`:c&&(a[e]=`scene-opening`),c=s=!1)}let l=a.indexOf(`chapter-heading`);if(l>0){let e=n.slice(0,l).filter(e=>!m(e)),t=e.reduce((e,t)=>e+g(t),0)/Math.max(1,e.length);if(e.length<=20&&t<=15)for(let e=0;e<l;e++)a[e]=`front-matter`}return a}function x(e){return e===`body`||e===`chapter-opening`||e===`scene-opening`}function S(e,t){for(let n=t;n>=0;n--)if(e[n]!==`blank`)return e[n]}function C(e){let t=0,n=0,r=null,i=0;for(let a of e)a===`blank`?i++:(x(a)&&x(r??void 0)&&(t++,i>0&&n++),r=a,i=0);return t>=2&&n/t>=.5}let w={I:1,V:5,X:10,L:50,C:100,D:500,M:1e3};function T(e){let t=e.toUpperCase();if(!/^[IVXLCDM]+$/.test(t))return null;let n=0;for(let e=0;e<t.length;e++){let r=w[t[e]],i=w[t[e+1]??``]??0;n+=r<i?-r:r}return n>0&&n<4e3?n:null}let ne={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19},re={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};function ie(e){let t=e.toLowerCase().split(/[- ]+/).filter(Boolean);if(!t.length)return null;let n=0;for(let e of t)if(e in ne)n+=ne[e];else if(e in re)n+=re[e];else if(e===`hundred`)n=(n||1)*100;else return null;return n||null}function ae(e){let t=e.trim(),n=RegExp(`^(?:(chapter|part|book)\\s+)?(${u})\\b`,`i`).exec(t);if(!n)return null;let r=n[1]?.toLowerCase()??`chapter`,i=n[2];if(/^\d+$/.test(i))return{value:Number(i),style:`digits`,word:r};let a=ie(i);if(a!==null)return{value:a,style:`words`,word:r};let o=T(i);return o!==null&&(n[1]||/^[IVXLCDM]+\.?$/i.test(t))?{value:o,style:`roman`,word:r}:null}function oe(e,t,n){if(t===`digits`)return String(e);if(t===`roman`){let t=[[1e3,`M`],[900,`CM`],[500,`D`],[400,`CD`],[100,`C`],[90,`XC`],[50,`L`],[40,`XL`],[10,`X`],[9,`IX`],[5,`V`],[4,`IV`],[1,`I`]],r=e,i=``;for(let[e,n]of t)for(;r>=e;)[r,i]=[r-e,i+n];return n===n.toLowerCase()?i.toLowerCase():i}let r=Object.keys(ne),i=Object.keys(re),a;if(e<20)a=r[e-1]??String(e);else if(e<100)a=i[Math.floor(e/10)-2]+(e%10?`-${r[e%10-1]}`:``);else return String(e);return n===n.toUpperCase()?a.toUpperCase():n[0]===n[0]?.toUpperCase()?a.replace(/(^|-)([a-z])/g,(e,t,n)=>t+n.toUpperCase()).replace(/-([A-Z])/g,(e,t)=>`-${t.toLowerCase()}`):a}function E(e,t=.5){let n=/* @__PURE__ */ new Map,r=0;for(let[t,i]of e)n.set(t,(n.get(t)??0)+i),r+=i;let i=null,a=0;for(let[e,t]of n)t>a&&([i,a]=[e,t]);return r>0&&a/r>=t?i:null}let se=e=>Math.round(e*2)/2;function ce(e,t,n){let r=e.paragraphs.filter((e,n)=>t[n]===`body`),i=e=>[e,1],a=[],o=[];for(let e of r)for(let t of e.runs)t.position===`normal`&&t.text.trim()&&(t.font&&a.push([t.font,t.text.length]),t.sizePt&&o.push([t.sizePt,t.text.length]));let s=[];return e.paragraphs.forEach((e,r)=>{if(t[r]!==`scene-break`)return;let i=n[r].trim();s.push([e.kind===`rule`?`(line)`:i||`(blank line)`,1])}),{bodyIndentPt:E(r.map(e=>i(se(e.indentFirstPt)))),bodySpaceAfterPt:E(r.map(e=>i(se(e.spaceAfterPt)))),bodySpaceBeforePt:e.reliable.spaceBefore?E(r.map(e=>i(se(e.spaceBeforePt??0)))):null,bodyAlign:E(r.map(e=>i(e.align))),bodyFont:E(a),bodySizePt:e.reliable.fontSize?E(o):null,blankLineSeparated:C(t),sceneBreakMarker:E(s,.01)}}function le(e,t){let n=0;for(let r=0;r<e.length;r++){let i=e[r].text.length;if(t<n+i)return{run:r,offset:t-n};n+=i}return null}function ue(e){let t=[];for(let n of e)for(let e of n.text.split(``))t.push({...n,text:e});return t}function de(e,t,n,r){let a=ue(e.runs);if(n>a.length||t>n)return e;let o=a.slice(t,n),s;if(o.length===r.length&&r.length>0)s=o.map((e,t)=>({...e,text:r[t]}));else if(!r)s=[];else{let e=o[0]??a[t-1]??a[t]??null;s=e?[{...e,text:r}]:[]}let c=[...a.slice(0,t),...s,...a.slice(n)];return{...e,runs:i(c)}}function et(e,t,n,r,a){let o=ue(e.runs);for(let e=t;e<n&&e<o.length;e++){let t=o[e];o[e]={...t,font:r??t.font,sizePt:a??t.sizePt}}return{...e,runs:i(o)}}function D(e){return e.type===`text`||e.type===`format`?[e.start,e.end]:null}function tt(e,t){if(e.paragraph!==t.paragraph||!e.fix||!t.fix)return!1;if(e.fix.type===`delete-paragraph`||t.fix.type===`delete-paragraph`)return!0;let n=e=>e.type===`paragraph`?e.props:e.type===`text`?e.paragraph:void 0,r=n(e.fix),i=n(t.fix);if(r&&i&&Object.keys(r).some(e=>e in i))return!0;if(e.fix.type===`paragraph`||t.fix.type===`paragraph`)return!1;let a=D(e.fix),o=D(t.fix);return!a||!o||e.fix.type!==t.fix.type?!1:a[0]===a[1]||o[0]===o[1]?a[0]>=o[0]&&a[0]<=o[1]||o[0]>=a[0]&&o[0]<=a[1]:a[0]<o[1]&&o[0]<a[1]}function nt(e,t){let n=e,r=!1;for(let e of t){let t=e.fix;t&&(t.type===`delete-paragraph`&&(r=!0),t.type===`paragraph`&&(n={...n,...t.props}),t.type===`text`&&t.paragraph&&(n={...n,...t.paragraph}))}let i=t.filter(e=>e.fix?.type===`text`||e.fix?.type===`format`).sort((e,t)=>D(t.fix)[0]-D(e.fix)[0]||D(t.fix)[1]-D(e.fix)[1]);for(let e of i){let t=e.fix;t.type===`text`?n=de(n,t.start,t.end,t.replacement):t.type===`format`&&(n=et(n,t.start,t.end,t.font,t.sizePt))}return{paragraph:n,deleted:r}}function rt(e,t){let n=/* @__PURE__ */ new Map;for(let e of t){if(!e.fix)continue;let t=n.get(e.paragraph)??[];t.push(e),n.set(e.paragraph,t)}if(!n.size)return e;let r=/* @__PURE__ */ new Set,i=e.paragraphs.map((e,t)=>{let i=n.get(t);if(!i)return e;let a=nt(e,i);return a.deleted&&r.add(t),a.paragraph}).filter((e,t)=>!r.has(t));return{...e,paragraphs:r.size?i.map((e,t)=>({...e,id:t})):i}}function it(e,t,n){if(n-t<2||!le(e.runs,t))return!1;let r=null,i=0,a=!0,o=[];for(let r of e.runs){let e=i;if((i+=r.text.length)<=t||e>=n)continue;let s=r.text.slice(Math.max(0,t-e),n-e);/\S/.test(s.replace(/\u00a0/g,`x`))&&(a=!1),o.push(r)}for(let e of o)if(!r)r=e;else if(e.underline!==r.underline||e.strike!==r.strike||e.link!==r.link||e.sizePt!==r.sizePt||!a&&(e.italic!==r.italic||e.bold!==r.bold||e.font!==r.font||e.position!==r.position))return!0;return!1}let at=(e,t,n,r)=>`${e}:${t}:${n}:${r}`,ot=/* @__PURE__ */ new Set(/* @__PURE__ */ `em.tis.twas.twere.twill.twould.cause.cos.coz.til.bout.cept.neath.nuff.kay.scuse.im.ave.avin.ad.ello.ow.ouse.eck.appen.ere.nother.fraid.specially.spose`.split(`.`)),O=e=>e!==void 0&&/\p{L}/u.test(e),k=e=>e!==void 0&&/\p{N}/u.test(e),A=e=>e===void 0||/[\s\u00a0\u2009\u200a\u202f]/.test(e),st=/* @__PURE__ */ new Set([`(`,`[`,`{`,`“`,`‘`,`"`,`'`,`/`,`«`,`¿`,`¡`]),ct=/* @__PURE__ */ new Set([`—`,`–`,`-`]),lt=/* @__PURE__ */ new Set([`.`,`,`,`!`,`?`,`;`,`:`,`…`,`)`,`]`,`}`,`”`,`’`,`*`,`»`]);function ut(e,t){let n=/^[\p{L}]+/u.exec(e.slice(t));return n?n[0].toLowerCase():``}function dt(e,t){let n=e[t-1],r=e[t+1],i={index:t,mark:`"`};return n===`'`?O(r)||k(r)?{...i,role:`open`,replacement:`“`,confidence:`certain`,message:`Straight quote mark at the start of a quotation: it should be “.`}:{...i,role:`close`,replacement:`”`,confidence:`certain`,message:`Straight quote mark at the end of a quotation: it should be ”.`}:A(n)||st.has(n)?A(r)?{...i,role:null,replacement:null,confidence:`uncertain`,message:`A straight quote mark on its own between spaces. Check whether it opens or closes a quotation.`}:{...i,role:`open`,replacement:`“`,confidence:`certain`,message:`Straight quote mark at the start of a quotation: it should be “.`}:k(n)?{...i,role:null,replacement:null,confidence:`uncertain`,message:`A straight quote mark after a number could be inches (″) or the end of a quotation. Check which it is.`}:ct.has(n)?O(r)||k(r)?{...i,role:`open`,replacement:`“`,confidence:`probable`,message:`Straight quote mark after a dash and before a word: probably the start of a quotation (“).`}:{...i,role:`close`,replacement:`”`,confidence:`certain`,message:`Straight quote mark ending interrupted speech: it should be ”.`}:O(n)||lt.has(n)?O(r)||k(r)?{...i,role:null,replacement:null,confidence:`uncertain`,message:`A straight quote mark with no space on either side. A space may be missing; check whether it opens or closes the quotation.`}:{...i,role:`close`,replacement:`”`,confidence:`certain`,message:`Straight quote mark at the end of a quotation: it should be ”.`}:{...i,role:null,replacement:null,confidence:`uncertain`,message:`A straight quote mark in an unusual place. Check what it should be.`}}function en(e,t,n){let r=e[t-1],i=e[t+1],a={index:t,mark:`'`};if(r===`"`&&!(O(i)||k(i)))return{...a,role:`close`,replacement:`’`,confidence:`certain`,message:`Straight quote mark at the end of a quotation: it should be ’.`};if(O(r)&&O(i))return{...a,role:`apostrophe`,replacement:`’`,confidence:`certain`,message:`Straight apostrophe: it should be ’.`};if(k(r))return O(i)&&/^s\b/i.test(e.slice(t+1))?{...a,role:`apostrophe`,replacement:`’`,confidence:`certain`,message:`Straight apostrophe: it should be ’.`}:{...a,role:null,replacement:null,confidence:`uncertain`,message:`A straight mark after a number could be feet or minutes (′) or an apostrophe. Check which it is.`};if(O(r)||lt.has(r)||ct.has(r)){if(O(i)||k(i))return ct.has(r)?{...a,role:`open`,replacement:`‘`,confidence:`probable`,message:`Straight mark after a dash and before a word: probably the start of a quotation (‘), but it could be an apostrophe for a shortened word.`}:{...a,role:null,replacement:null,confidence:`uncertain`,message:`A straight mark with no space on either side. A space may be missing; check what it should be.`};if(!O(r))return{...a,role:`close`,replacement:`’`,confidence:`certain`,message:`Straight quote mark at the end of a quotation: it should be ’.`};let e=n===`single`?`close`:`apostrophe`;return{...a,role:e,replacement:`’`,confidence:`certain`,message:`Straight mark after a word: it should be ’, whether it ends a quotation or a word such as goin’.`}}if(A(r)||st.has(r)){if(A(i))return{...a,role:null,replacement:null,confidence:`uncertain`,message:`A straight mark on its own between spaces. Check what it should be.`};let r=e.slice(t+1);if(/^\d\d(?:s\b|’s\b|'s\b|\b)/.test(r)&&!/^\d\d\d/.test(r))return{...a,role:`apostrophe`,replacement:`’`,confidence:`certain`,message:`Straight apostrophe in a shortened year such as ’90s: it should be ’, facing this way, not like an opening quote.`};if(/^n['’](?=\s|$)/.test(r))return{...a,role:`apostrophe`,replacement:`’`,confidence:`certain`,message:`Straight apostrophe in ’n’: both marks should be ’.`};let o=ut(e,t+1);if(ot.has(o)){let e=n===`double`;return{...a,role:`apostrophe`,replacement:`’`,confidence:e?`certain`:`probable`,message:e?`Straight apostrophe in a shortened word (’${o}): it should be ’, facing this way, not like an opening quote.`:`Probably the apostrophe of a shortened word (’${o}), but with single-quote dialogue it could open a quotation (‘). Check which it is.`}}return{...a,role:`open`,replacement:`‘`,confidence:`probable`,message:n===`single`?`Straight mark before a word: probably the start of a quotation (‘), but it could be an apostrophe for a shortened word such as ’ouse.`:`Straight mark before a word: probably the start of a quotation inside a quotation (‘), but it could be an apostrophe for a shortened word such as ’ouse.`}}return{...a,role:null,replacement:null,confidence:`uncertain`,message:`A straight mark in an unusual place. Check what it should be.`}}function tn(e,t){let n=[];for(let r=0;r<e.length;r++){let i=e[r];i===`"`?n.push(dt(e,r)):i===`'`&&n.push(en(e,r,t))}return n}function nn(e){return e.mark===`"`?`straight-quotes`:e.role===`apostrophe`?`straight-apostrophes`:e.role===`open`||e.role===`close`?`straight-quotes`:`straight-apostrophes`}function rn(e,t){let n=[];return e.texts.forEach((r,i)=>{if(r.includes(`"`)||r.includes(`'`))for(let a of tn(r,e.prefs.dialogueStyle))nn(a)===t&&n.push({id:at(t,i,a.index,a.index+1),check:t,paragraph:i,start:a.index,end:a.index+1,confidence:a.confidence,message:a.message,fix:a.replacement?{type:`text`,start:a.index,end:a.index+1,replacement:a.replacement}:null})}),n}let an={id:`straight-quotes`,run:e=>rn(e,`straight-quotes`)},on={id:`straight-apostrophes`,run:e=>rn(e,`straight-apostrophes`)},sn={id:`wrong-way-apostrophes`,run(e){let t=[];return e.texts.forEach((n,r)=>{for(let i=n.indexOf(`‘`);i!==-1;i=n.indexOf(`‘`,i+1)){let a=n[i-1],o=n[i+1],s=n.slice(i+1),c=null,l=`certain`;if(O(a)&&O(o))c=`An opening quote mark inside a word: it should be an apostrophe (’).`;else if(A(a)||st.has(a)){let t=ut(n,i+1);/^\d\d(?:s\b|’s\b|\b)/.test(s)&&!/^\d\d\d/.test(s)?c=`A shortened year such as ’90s takes an apostrophe (’), not an opening quote (‘).`:/^n’(?=\s|$)/.test(s)?c=`’n’ takes two apostrophes (’), not an opening quote (‘).`:ot.has(t)&&(c=`The shortened word ’${t} takes an apostrophe (’), facing this way, not an opening quote (‘).`,e.prefs.dialogueStyle===`single`&&(l=`probable`))}c&&t.push({id:at(`wrong-way-apostrophes`,r,i,i+1),check:`wrong-way-apostrophes`,paragraph:r,start:i,end:i+1,confidence:l,message:c,fix:{type:`text`,start:i,end:i+1,replacement:`’`}})}}),t}},j=e=>e!==void 0&&/\p{L}/u.test(e),M=e=>e!==void 0&&/\p{N}/u.test(e),cn=e=>j(e)||M(e),ln=e=>e===void 0||/[\s\u00a0\u2009\u200a\u202f]/.test(e),un=/* @__PURE__ */ new Set([`”`,`’`,`"`,`'`,`»`]),dn=/* @__PURE__ */ new Set([`“`,`‘`,`"`,`'`,`«`]);function N(e,t,n,r,i,a,o){let s=o===null?null:{type:`text`,start:n,end:r,replacement:o};return{id:at(e,t,n,r),check:e,paragraph:t,start:n,end:r,confidence:i,message:a,fix:s}}function P(e,t,n,r,i,a=0,o=0){return{id:at(e,t,a,o),check:e,paragraph:t,start:a,end:o,confidence:n,message:r,fix:i}}function*F(e,t){let n=new RegExp(t.source,t.flags.includes(`g`)?t.flags:`${t.flags}g`);for(let t=n.exec(e);t;t=n.exec(e))yield t,t[0].length===0&&n.lastIndex++}let er={id:`three-full-stops`,run(e){let t=[],n=e.prefs.ellipsisStyle===`character`,r=n?`…`:`. . .`;return e.texts.forEach((e,i)=>{if(e.includes(`.`)||e.includes(`…`))for(let a of F(e,/\.(?:[ \u00a0]?\.)+|…/)){let e=a[0],o=a.index,s=o+e.length;if(e===`…`){if(n)continue;t.push(N(`three-full-stops`,i,o,s,`certain`,`Your ellipsis setting uses spaced full stops (. . .).`,r));continue}let c=(e.match(/\./g)??[]).length;if(!(c<3)){if(c===3){if(e===r)continue;t.push(N(`three-full-stops`,i,o,s,`certain`,n?`Three full stops: use the ellipsis character (…).`:`Ellipsis: your setting uses spaced full stops (. . .).`,r))}else{let e=c===4?`${r}.`:null;t.push(N(`three-full-stops`,i,o,s,c===4?`probable`:`uncertain`,c===4?`Four full stops: usually an ellipsis followed by a full stop. Check it’s meant.`:`${c} full stops in a row. Check what’s meant.`,e))}}}}),t}},tr={"em-closed":`—`,"em-spaced":` — `,"en-spaced":` – `},nr={"em-closed":`an em dash with no spaces (word—word)`,"em-spaced":`an em dash with spaces (word — word)`,"en-spaced":`an en dash with spaces (word – word)`},rr={id:`dash-spacing`,run(e){let t=[],n=tr[e.prefs.dashStyle];return e.texts.forEach((r,i)=>{if(r.includes(`—`)||r.includes(`–`))for(let a of F(r,/([ \u00a0]*)([—–])([ \u00a0]*)/)){let[o,s,c,l]=a,u=a.index,d=u+o.length,f=r[u-1],p=r[d];if(f===void 0||f===`
`||dn.has(f)||p===void 0||p===`
`||un.has(p)||/[.,;:!?)]/.test(p)||c===`–`&&(!s&&!l||M(f)&&M(p))||o===n)continue;let m=cn(f)||un.has(f)||/[)\]]/.test(f),h=cn(p)||dn.has(p)||/[([]/.test(p);m&&h&&t.push(N(`dash-spacing`,i,u,d,`certain`,`Your dash setting uses ${nr[e.prefs.dashStyle]}.`,n))}}),t}},ir={id:`mixed-dashes`,run(e){let t=[],n=tr[e.prefs.dashStyle],r=n.trim();return e.texts.forEach((i,a)=>{if(i.includes(`-`)||i.includes(`–`)){for(let e of F(i,/[ \u00a0]+-{1,3}[ \u00a0]+|[ \u00a0]*-{2,3}[ \u00a0]*/)){let o=e.index,s=o+e[0].length,c=i[o-1],l=i[s];c&&l&&(M(c)&&M(l)||(cn(c)||un.has(c))&&(cn(l)||dn.has(l))&&t.push(N(`mixed-dashes`,a,o,s,`probable`,`Hyphens used as a dash. Your setting uses ${r===`—`?`an em dash`:`an en dash`} here.`,n)))}for(let e of F(i,/(?<=\p{L})-(?=[”’"'])/u))t.push(N(`mixed-dashes`,a,e.index,e.index+1,`probable`,`A hyphen ending interrupted speech: usually a dash (—).`,`—`));if(e.prefs.dashStyle!==`en-spaced`)for(let e of F(i,/(?<=\p{L})–(?=\p{L})/u))t.push(N(`mixed-dashes`,a,e.index,e.index+1,`probable`,`An en dash between two words. Your setting uses em dashes for breaks in a sentence.`,n))}}),t}},ar={id:`repeated-punctuation`,run(e){let t=[];return e.texts.forEach((e,n)=>{for(let r of F(e,/[!?]{2,}|([,;:])\1+|(?<![.…])\.\.(?!\.)|(?<![.…])[,;:][.,;:]|(?<![.…])\.[,;:]/)){let e=r[0],i=r.index,a=i+e.length;if(e!==`?!`&&e!==`!?`){if(/^[!?]+$/.test(e)){let r=new Set(e).size===1?e[0]:e[0]===`?`?`?!`:`!?`;t.push(N(`repeated-punctuation`,n,i,a,`probable`,`Repeated punctuation (${e}). One mark is usually enough.`,r))}else/^([,;:])\1+$/.test(e)?t.push(N(`repeated-punctuation`,n,i,a,`probable`,`Repeated punctuation (${e}).`,e[0])):e===`..`?t.push(N(`repeated-punctuation`,n,i,a,`uncertain`,`Two full stops: a full stop or an ellipsis was probably meant.`,null)):t.push(N(`repeated-punctuation`,n,i,a,`uncertain`,`Two different punctuation marks together (${e}). Check which one is meant.`,null))}}}),t}},or=/;(\s*)(which|who|whom|whose|because|although|whereas)\b/giu,sr={id:`semicolons`,run(e){let t=[];return e.texts.forEach((e,n)=>{for(let r of e.matchAll(or)){let i=r.index,a=r[2],o=e.slice(i+1);/^[^.!?…]*[.!?…]?/u.exec(o)[0].trimEnd().endsWith(`?`)||/^\s*who\s+(knows|cares)\b/iu.test(o)||t.push(N(`semicolons`,n,i,i+1,`probable`,`A semicolon before ‘${a.toLowerCase()}’. This is usually a comma: what follows a semicolon should be able to stand as a sentence on its own.`,`,`))}}),t}},cr=/* @__PURE__ */ new Set([`eg`,`ie`,`am`,`pm`,`vs`,`viz`,`cf`,`etc`,`al`,`ca`,`approx`,`nos`,`vol`,`fig`,`pp`,`ph`]),lr=/(?:https?:|www\.|@|\.(?:com|org|net|co|uk|io|gov|edu|info|ai|app|dev|me|ly|tv|fm|docx?|pdf|txt|jpe?g|png|gif|html?|mp3|mp4)\b)/i,ur={id:`missing-space`,run(e){let t=[];return e.texts.forEach((e,n)=>{for(let r of F(e,/[.,;:!?](?=[\p{L}“])/u)){let i=r.index,a=r[0],o=e.slice(0,i).search(/\S+$/),s=/^\S*/.exec(e.slice(i+1)),c=e.slice(o===-1?i:o,i+1+(s?.[0].length??0));if(!lr.test(c)){if(a===`.`){let t=(/[\p{L}]+$/u.exec(e.slice(0,i))?.[0]??``).toLowerCase();if(t.length===1||cr.has(t.replace(/\./g,``))||/^\p{L}\./u.test(e.slice(i+1,i+3)))continue}a===`!`&&/^!\p{L}/u.test(e.slice(i))&&ln(e[i-1])||t.push(N(`missing-space`,n,i+1,i+1,`probable`,`No space after “${a}”.`,` `))}}}),t}},dr={id:`space-before-punctuation`,run(e){let t=[];return e.texts.forEach((e,n)=>{for(let r of F(e,/[ \u00a0\u202f]+(?=[,.;:!?])/)){let i=r.index,a=i+r[0].length,o=e[i-1],s=e[a],c=e[a+1];if(o===void 0||o===`
`||!(cn(o)||un.has(o)||/[)\]]/.test(o))||s===`.`&&(c===`.`||M(c))||/[,.]/.test(s)&&j(c))continue;let l=/^ +$/.test(r[0]),u=l&&(s===`,`||s===`.`),d=u?`A space before “${s}”.`:l?`A space before “${s}”. English doesn’t usually put a space here.`:`A non-breaking space before “${s}”, as in French typesetting. English doesn’t usually put a space here.`;t.push(N(`space-before-punctuation`,n,i,a,u?`certain`:`probable`,d,``))}}),t}};function ei(e,t){let n=[];for(let t=0;t<e.length;t++){let r=e[t];r===`“`?n.push({index:t,kind:`open`,family:`double`}):r===`”`?n.push({index:t,kind:`close`,family:`double`}):r===`‘`&&!(j(e[t-1])&&j(e[t+1]))?n.push({index:t,kind:`open`,family:`single`}):r===`’`&&!j(e[t-1])&&!j(e[t+1])&&n.push({index:t,kind:`close`,family:`single`})}for(let r of tn(e,t))(r.role===`open`||r.role===`close`)&&n.push({index:r.index,kind:r.role,family:r.mark===`"`?`double`:`single`});return n.sort((e,t)=>e.index-t.index)}function ti(e,t){let n=e.trimStart();return t===`double`?/^[“"]/.test(n):/^[‘']/.test(n)}let ni={id:`unmatched-pairs`,run(e){let t=[],n=e.prefs.dialogueStyle,r=t=>{for(let n=t+1;n<e.texts.length;n++)if(!m(e.texts[n]))return e.texts[n];return``};return e.texts.forEach((e,i)=>{if(m(e))return;let a=ei(e,n);for(let o of[`double`,`single`]){let s=a.filter(e=>e.family===o);if(!s.length)continue;let c=null;for(let e of s)if(e.kind===`open`)c&&o===`double`&&t.push(P(`unmatched-pairs`,i,`uncertain`,`A new quotation opens before the last one closed. A closing quote mark may be missing.`,null,c.index,c.index+1)),c=e;else if(c)c=null;else if(o===`double`||n===`single`){if(o===`single`)continue;t.push(P(`unmatched-pairs`,i,`uncertain`,`A closing quote mark with no opening one before it in this paragraph.`,null,e.index,e.index+1))}if(c){if(n===`double`==(o===`double`)&&ti(r(i),o)||o===`single`&&n===`double`&&/’/.test(e.slice(c.index+1)))continue;t.push(P(`unmatched-pairs`,i,`uncertain`,`This quotation never closes, and the next paragraph doesn’t continue it. A closing quote mark may be missing.`,null,c.index,c.index+1))}}let o=[],s={")":`(`,"]":`[`};for(let n=0;n<e.length;n++){let r=e[n];if(r===`(`||r===`[`)o.push({index:n,ch:r});else if(r===`)`||r===`]`){if(/[:;=8]/.test(e[n-1]??``)&&r===`)`)continue;o.length&&o[o.length-1].ch===s[r]?o.pop():n<=4&&/^\s*\w{1,3}[)\]]/.test(e)||t.push(P(`unmatched-pairs`,i,`uncertain`,`A closing bracket “${r}” with no opening one.`,null,n,n+1))}}for(let e of o)t.push(P(`unmatched-pairs`,i,`uncertain`,`An opening bracket “${e.ch}” that never closes in this paragraph.`,null,e.index,e.index+1))}),t}},ri=e=>e===`body`||e===`chapter-opening`||e===`scene-opening`,ii={id:`trailing-spaces`,run(e){let t=[];return e.texts.forEach((e,n)=>{if(m(e))return;let r=/ +$/.exec(e);r&&t.push(N(`trailing-spaces`,n,r.index,e.length,`certain`,r[0].length===1?`A space at the end of the paragraph.`:`Spaces at the end of the paragraph.`,``))}),t}},ai={id:`double-spaces`,run(e){let t=[];return e.texts.forEach((e,n)=>{for(let r of F(e,/(?<=[^\s\u00a0])[ \u00a0]{2,}(?=[^\s\u00a0])/)){let e=/^ +$/.test(r[0]);t.push(N(`double-spaces`,n,r.index,r.index+r[0].length,e?`certain`:`probable`,e?r[0].length===2?`Two spaces in a row.`:`${r[0].length} spaces in a row.`:`Several spaces in a row, including a non-breaking space.`,` `))}}),t}},oi={id:`tab-indents`,run(e){let t=[],n=e.patterns.bodyIndentPt&&e.patterns.bodyIndentPt>0?e.patterns.bodyIndentPt:36;return e.manuscript.paragraphs.forEach((r,i)=>{if(!ri(e.labels[i]))return;let a=e.texts[i],o=/^[\t \u00a0]+/.exec(a);if(!o)return;let s=o[0],c=Math.abs(r.indentFirstPt)<.5;if(s===`	`&&c)t.push({...N(`tab-indents`,i,0,1,`certain`,`A tab used as an indent. It becomes a real half-inch first-line indent, which looks the same and stays put when the text is reformatted.`,``),fix:{type:`text`,start:0,end:1,replacement:``,paragraph:{indentFirstPt:36}}});else if(/^\t+$/.test(s))t.push(N(`tab-indents`,i,0,s.length,`probable`,c?`Tabs used as an indent.`:`A tab at the start of a paragraph that already has an indent.`,``));else if(s===` `)t.push(N(`tab-indents`,i,0,1,`probable`,`A space at the start of the paragraph.`,``));else{let e=c?{type:`text`,start:0,end:s.length,replacement:``,paragraph:{indentFirstPt:n}}:{type:`text`,start:0,end:s.length,replacement:``};t.push({...N(`tab-indents`,i,0,s.length,`probable`,`Spaces used as an indent. A real first-line indent lines up exactly and survives reformatting.`,``),fix:e})}}),t}},si=(e,t,n=.75)=>Math.abs(e-t)<=n,I=e=>`${Math.round(e*10)/10} pt`,ci=e=>Math.abs(e)<.05?`no space`:`${I(e)} of space`,li=e=>Math.abs(e)<.05?`none`:I(e),ui=e=>e===`body`||e===`chapter-opening`||e===`scene-opening`,di={id:`blank-paragraphs`,run(e){let t=[],{labels:n}=e,r=n.length,i=n.findIndex(e=>e!==`blank`),a=-1;for(let e=r-1;e>=0;e--)if(n[e]!==`blank`){a=e;break}if(e.patterns.blankLineSeparated){let e=n.indexOf(`blank`);e!==-1&&t.push(P(`blank-paragraphs`,e,`uncertain`,`Blank lines separate your paragraphs. Novels usually use a first-line indent with no blank lines between paragraphs, and many publishers ask for that. Nothing will change unless you decide to.`,null))}for(let o=0;o<r;){if(n[o]!==`blank`){o++;continue}let s=o;for(;s<r&&n[s]===`blank`;)s++;let c=s-o,l=o>0?n[o-1]:void 0,u=s<r?n[s]:void 0;if(o<i||i===-1)for(let e=o;e<s;e++)t.push(P(`blank-paragraphs`,e,`probable`,`A blank line at the very start of the text.`,{type:`delete-paragraph`}));else if(o>a)for(let e=o;e<s;e++)t.push(P(`blank-paragraphs`,e,`probable`,`A blank line at the very end of the text.`,{type:`delete-paragraph`}));else if(ui(l)&&ui(u)){let n=e.patterns.blankLineSeparated?2:1;for(let e=o+n;e<s;e++)t.push(P(`blank-paragraphs`,e,`probable`,c===2?`Two blank lines in a row. If this is a scene break, one blank line or a scene break marker is clearer.`:`Several blank lines in a row.`,{type:`delete-paragraph`}))}o=s}return t}},ea={id:`paragraph-spacing`,run(e){let t=[],{bodySpaceAfterPt:n,bodySpaceBeforePt:r}=e.patterns;return e.manuscript.paragraphs.forEach((i,a)=>{if(e.labels[a]!==`body`)return;let o={},s=[];n!==null&&!si(i.spaceAfterPt,n)&&(o.spaceAfterPt=n,s.push(`${ci(i.spaceAfterPt)} after it, where most paragraphs have ${li(n)}`)),r!==null&&i.spaceBeforePt!==null&&!si(i.spaceBeforePt,r)&&(o.spaceBeforePt=r,s.push(`${ci(i.spaceBeforePt)} before it, where most have ${li(r)}`)),s.length&&t.push(P(`paragraph-spacing`,a,`probable`,`This paragraph has ${s.join(`, and `)}.`,{type:`paragraph`,props:o}))}),t}},ta={id:`first-line-indent`,run(e){let t=[],n=e.patterns.bodyIndentPt;return n===null||e.manuscript.paragraphs.forEach((r,i)=>{if(e.labels[i]!==`body`||/^[\t \u00a0]/.test(e.texts[i])||si(r.indentFirstPt,n,1))return;let a=n===0?`This paragraph has a ${I(r.indentFirstPt)} first-line indent, where most have none.`:r.indentFirstPt===0?`This paragraph has no first-line indent, where most have ${I(n)}.`:`This paragraph’s first-line indent is ${I(r.indentFirstPt)}, where most have ${I(n)}.`;t.push(P(`first-line-indent`,i,`probable`,a,{type:`paragraph`,props:{indentFirstPt:n}}))}),t}},na={left:`left-aligned`,center:`centred`,right:`right-aligned`,justify:`justified`},ra={id:`alignment`,run(e){let t=[],n=e.patterns.bodyAlign;return n===null||e.manuscript.paragraphs.forEach((r,i)=>{ui(e.labels[i])&&r.align!==n&&t.push(P(`alignment`,i,`probable`,`This paragraph is ${na[r.align]}, where most are ${na[n]}.`,{type:`paragraph`,props:{align:n}}))}),t}},ia={id:`fonts`,run(e){let t=[],{bodyFont:n,bodySizePt:r}=e.patterns;return n===null&&r===null||e.manuscript.paragraphs.forEach((i,a)=>{if(!ui(e.labels[a]))return;let o=0,s=null,c=()=>{if(!s)return;let e=[];s.font&&e.push(`in ${s.font}, where the rest of the text is in ${n}`),s.size&&e.push(`${I(s.size)}, where the rest is ${I(r)}`),t.push({...P(`fonts`,a,`probable`,`This text is ${e.join(` and `)}.`,{type:`format`,start:s.start,end:s.end,...s.font?{font:n}:{},...s.size?{sizePt:r}:{}},s.start,s.end)}),s=null};for(let e of i.runs){let t=o;o+=e.text.length;let i=e.text.trim()&&e.position===`normal`?{font:n&&e.font&&e.font!==n?e.font:void 0,size:r&&e.sizePt&&!si(e.sizePt,r,.25)?e.sizePt:void 0}:null;i&&(i.font||i.size)?s&&s.end===t&&s.font===i.font&&s.size===i.size?s.end=o:(c(),s={start:t,end:o,...i}):!e.text.trim()&&s&&s.end===t?s.end=o:c()}c()}),t}},aa={left:`left-aligned`,center:`centred`,right:`right-aligned`,justify:`justified`};function oa(e){let t=[];return e.labels.forEach((n,r)=>{if(n!==`chapter-heading`)return;let i=e.texts[r];if(te(i)||ae(i)||e.manuscript.paragraphs[r].kind===`heading`){let n=t[t.length-1];if(n!==void 0&&e.labels.slice(n+1,r).every(e=>e===`blank`))return;t.push(r)}}),t}let sa={id:`chapter-headings`,run(e){let t=[],n=oa(e);if(n.length<3)return t;let r=e.manuscript.paragraphs,i=e=>r[e].runs.filter(e=>e.text.trim()).every(e=>e.bold),a=t=>e.texts[t]===e.texts[t].toUpperCase(),o=E(n.map(e=>[r[e].align,1]),.6),s=E(n.map(e=>[i(e),1]),.6),c=E(n.map(e=>[a(e),1]),.6);for(let e of n){let n=r[e];o&&n.align!==o&&t.push(P(`chapter-headings`,e,`probable`,`This chapter heading is ${aa[n.align]}, where your others are ${aa[o]}.`,{type:`paragraph`,props:{align:o}})),s!==null&&i(e)!==s&&t.push(P(`chapter-headings`,e,`uncertain`,s?`This chapter heading isn’t bold, where your others are.`:`This chapter heading is bold, where your others aren’t.`,null)),c!==null&&a(e)!==c&&t.push(P(`chapter-headings`,e,`uncertain`,c?`This chapter heading isn’t in capitals, where your others are.`:`This chapter heading is in capitals, where your others aren’t.`,null))}return t}},ca={id:`scene-breaks`,run(e){let t=[],{prefs:n}=e,r=t=>e.manuscript.paragraphs[t].kind===`rule`?`(line)`:e.texts[t].trim()||`(blank line)`,i=e.labels.map((e,t)=>e===`scene-break`?t:-1).filter(e=>e>=0).filter(t=>r(t)!==`(blank line)`||e.labels[t-1]!==`scene-break`||r(t-1)!==`(blank line)`);if(n.standardiseSceneBreaks){for(let a of i){let i=r(a);if(i===n.sceneBreakMarker)continue;if(i===`(line)`){t.push(P(`scene-breaks`,a,`uncertain`,`This scene break is a drawn line. Your marker is ${n.sceneBreakMarker}; replace the line with it if you like.`,null));continue}let o=e.texts[a];t.push({...N(`scene-breaks`,a,0,o.length,`probable`,i===`(blank line)`?`A blank line used as a scene break. Your marker, ${n.sceneBreakMarker}, can’t vanish at the bottom of a page the way a blank line can.`:`This scene break is ${i}. Your marker is ${n.sceneBreakMarker}.`,n.sceneBreakMarker),fix:{type:`text`,start:0,end:o.length,replacement:n.sceneBreakMarker,paragraph:{align:`center`}}})}return t}let a=e.patterns.sceneBreakMarker;if(!a||new Set(i.map(r)).size<2)return t;for(let n of i){let i=r(n);if(i===a)continue;let o=a!==`(line)`&&a!==`(blank line)`&&i!==`(line)`,s=e.texts[n];t.push(o?{...N(`scene-breaks`,n,0,s.length,`probable`,`This scene break is ${i}, where most of yours are ${a}.`,a),fix:{type:`text`,start:0,end:s.length,replacement:a,paragraph:{align:`center`}}}:P(`scene-breaks`,n,`uncertain`,`This scene break is ${i}, where most of yours are ${a}.`,null))}return t}},la={id:`chapter-numbering`,run(e){let t=[],n=oa(e).map(t=>({i:t,n:ae(e.texts[t])})).filter(e=>e.n!==null&&e.n.word===`chapter`);if(n.length<2)return t;let r=E(n.map(e=>[e.n.style,1]),.6),i=e=>{let t=/^(\s*(?:chapter\s+)?)([\p{L}\p{N}]+(?:-[\p{L}]+)*)/iu.exec(e);return t?{start:t[1].length,text:t[2]}:null},a=n.find(e=>e.n.style===r),o=a&&i(e.texts[a.i])?.text||`One`,s=null;for(let{i:a,n:c}of n){let n=e=>`Chapter ${e}`;if(s!==null&&c.value!==s+1){let e=c.value===s?`${n(c.value)} appears twice.`:c.value>s+1?`${n(c.value)} follows ${n(s)}. ${c.value-s===2?`Is ${n(s+1)} missing?`:`Are chapters missing?`}`:`${n(c.value)} comes after ${n(s)}, out of order.`;t.push(P(`chapter-numbering`,a,`uncertain`,e,null))}if(r&&c.style!==r){let n=i(e.texts[a]),s=n?ae(`Chapter ${n.text}`):null,l=n&&s&&s.value===c.value?{type:`text`,start:n.start,end:n.start+n.text.length,replacement:oe(c.value,r,o)}:null,u={digits:`figures (12)`,words:`words (Twelve)`,roman:`Roman numerals (XII)`};t.push({...P(`chapter-numbering`,a,`probable`,`This chapter is numbered in ${u[c.style]}, where your others use ${u[r]}.`,l,l?.start??0,l?.end??0)})}s=c.value}return t}},ua={id:`page-breaks`,run(e){let t=[],n=e.manuscript.paragraphs;if(!n.some(e=>e.pageBreakBefore))return t;let r=new Set(oa(e)),i=[...r].slice(1),a=i.filter(e=>n[e].pageBreakBefore).length,o=i.length>=2&&a/i.length>=.5;return n.forEach((n,a)=>{n.pageBreakBefore&&!r.has(a)&&e.labels[a]!==`front-matter`&&e.labels[a]!==`chapter-heading`&&t.push(P(`page-breaks`,a,`uncertain`,`A page break in the middle of a chapter.`,null)),o&&i.includes(a)&&!n.pageBreakBefore&&t.push(P(`page-breaks`,a,`uncertain`,`This chapter doesn’t start on a new page, where your others do.`,null))}),t}},da={british:1,oxford:2,american:3},eo=null;function to(e){if(!eo){eo=/* @__PURE__ */ new Map;for(let e of`abridgement			abridgment
abridgements			abridgments
accessorise		accessorize	accessorize
accessorised		accessorized	accessorized
accessorises		accessorizes	accessorizes
accessorising		accessorizing	accessorizing
accessorize	accessorise		
accessorized	accessorised		
accessorizes	accessorises		
accessorizing	accessorising		
acclimatisation		acclimatization	acclimatization
acclimatise		acclimatize	acclimatize
acclimatised		acclimatized	acclimatized
acclimatises		acclimatizes	acclimatizes
acclimatising		acclimatizing	acclimatizing
acclimatization	acclimatisation		
acclimatize	acclimatise		
acclimatized	acclimatised		
acclimatizes	acclimatises		
acclimatizing	acclimatising		
accouter	accoutre	accoutre	
accoutered	accoutred	accoutred	
accoutering	accoutreing/accoutring	accoutreing/accoutring	
accouterment	accoutrement	accoutrement	
accouterment's	accoutrement's	accoutrement's	
accouterments	accoutrements	accoutrements	
accouters	accoutres	accoutres	
accurst	accursed	accursed	
achromatise		achromatize	achromatize
achromatised		achromatized	achromatized
achromatises		achromatizes	achromatizes
achromatising		achromatizing	achromatizing
achromatize	achromatise		
achromatized	achromatised		
achromatizes	achromatises		
achromatizing	achromatising		
acknowledgment	acknowledgement	acknowledgement	
acknowledgments	acknowledgements	acknowledgements	
actualisation		actualization	actualization
actualise		actualize	actualize
actualised		actualized	actualized
actualises		actualizes	actualizes
actualising		actualizing	actualizing
actualization	actualisation		
actualize	actualise		
actualized	actualised		
actualizes	actualises		
actualizing	actualising		
adz	adze	adze	
aeolipile			eolipile
aeolipile's			eolipile's
aeolipiles			eolipiles
aeolotropic			eolotropic
aeonian			eonian
aeonism			eonism
aeonism's			eonism's
aeonisms			eonisms
aerofoil			airfoil
aerofoils			airfoils
aerogenic			erogenic
aerographies	areographies	areographies	
aerography	areography	areography	
aerography's	areography's	areography's	
aerologies	areologies	areologies	
aerology	areology	areology	
aerology's	areology's	areology's	
aerometer	areometer	areometer	
aerometers	areometers	areometers	
aeroplane			airplane
aeroplane's			airplane's
aeroplanes			airplanes
aerose			erose
aerugo			erugo
aerugos			erugos
aesthesia			esthesia
aesthesia's			esthesia's
aesthesias			esthesias
aesthetician			esthetician
aesthetician's			esthetician's
aestheticians			estheticians
aestivate			estivate
aestivated			estivated
aestivates			estivates
aestivating			estivating
aestivation			estivation
aestivation's			estivation's
aestivations			estivations
aetiologically			etiologically
aetiologies			etiologies
aetiologist			etiologist
aetiologist's			etiologists
aetiology			etiology
afterward	afterwards	afterwards	
aggrandise		aggrandize	aggrandize
aggrandised		aggrandized	aggrandized
aggrandisement		aggrandizement	aggrandizement
aggrandiser		aggrandizer	aggrandizer
aggrandiser's		aggrandizer's	aggrandizer's
aggrandisers		aggrandizers	aggrandizers
aggrandises		aggrandizes	aggrandizes
aggrandising		aggrandizing	aggrandizing
aggrandize	aggrandise		
aggrandized	aggrandised		
aggrandizement	aggrandisement		
aggrandizer	aggrandiser		
aggrandizer's	aggrandiser's		
aggrandizers	aggrandisers		
aggrandizes	aggrandises		
aggrandizing	aggrandising		
agonise		agonize	agonize
agonised		agonized	agonized
agonises		agonizes	agonizes
agonising		agonizing	agonizing
agonisingly		agonizingly	agonizingly
agonize	agonise		
agonized	agonised		
agonizes	agonises		
agonizing	agonising		
agonizingly	agonisingly		
airfoil	aerofoil	aerofoil	
airfoils	aerofoils	aerofoils	
airplane	aeroplane	aeroplane	
airplane's	aeroplane's	aeroplane's	
airplanes	aeroplanes	aeroplanes	
albumenize	albuminise	albuminize	
albumenized	albuminised	albuminized	
albumenizes	albuminises	albuminizes	
albumenizing	albuminising	albuminizing	
albuminise		albuminize	albumenize
albuminised		albuminized	albumenized
albuminises		albuminizes	albumenizes
albuminising		albuminizing	albumenizing
albuminize	albuminise		albumenize
albuminized	albuminised		albumenized
albuminizes	albuminises		albumenizes
albuminizing	albuminising		albumenizing
alchemise		alchemize	alchemize
alchemised		alchemized	alchemized
alchemises		alchemizes	alchemizes
alchemising		alchemizing	alchemizing
alchemize	alchemise		
alchemized	alchemised		
alchemizes	alchemises		
alchemizing	alchemising		
alcoholise		alcoholize	alcoholize
alcoholised		alcoholized	alcoholized
alcoholises		alcoholizes	alcoholizes
alcoholising		alcoholizing	alcoholizing
alcoholize	alcoholise		
alcoholized	alcoholised		
alcoholizes	alcoholises		
alcoholizing	alcoholising		
aline	align	align	
alined	aligned	aligned	
alinement	alignment	alignment	
alinement's	alignment's	alignment's	
alinements	alignments	alignments	
alines	aligns	aligns	
alining	aligning	aligning	
alkalinise		alkalinize	alkalinize
alkalinised		alkalinized	alkalinized
alkalinises		alkalinizes	alkalinizes
alkalinising		alkalinizing	alkalinizing
alkalinize	alkalinise		
alkalinized	alkalinised		
alkalinizes	alkalinises		
alkalinizing	alkalinising		
alkalisation		alkalization	alkalization
alkalisation's		alkalization's	alkalization's
alkalisations		alkalizations	alkalizations
alkalise		alkalize	alkalize
alkalised		alkalized	alkalized
alkalises		alkalizes	alkalizes
alkalising		alkalizing	alkalizing
alkalization	alkalisation		
alkalization's	alkalisation's		
alkalizations	alkalisations		
alkalize	alkalise		
alkalized	alkalised		
alkalizes	alkalises		
alkalizing	alkalising		
allegorise		allegorize	allegorize
allegorised		allegorized	allegorized
allegorises		allegorizes	allegorizes
allegorising		allegorizing	allegorizing
allegorize	allegorise		
allegorized	allegorised		
allegorizes	allegorises		
allegorizing	allegorising		
almanack			almanac
almanacks			almanacs
alphabetisation		alphabetization	alphabetization
alphabetisations		alphabetizations	alphabetizations
alphabetise		alphabetize	alphabetize
alphabetised		alphabetized	alphabetized
alphabetiser		alphabetizer	alphabetizer
alphabetiser's		alphabetizer's	alphabetizer's
alphabetisers		alphabetizers	alphabetizers
alphabetises		alphabetizes	alphabetizes
alphabetising		alphabetizing	alphabetizing
alphabetization	alphabetisation		
alphabetizations	alphabetisations		
alphabetize	alphabetise		
alphabetized	alphabetised		
alphabetizer	alphabetiser		
alphabetizer's	alphabetiser's		
alphabetizers	alphabetisers		
alphabetizes	alphabetises		
alphabetizing	alphabetising		
altho	although	although	
aluminise		aluminize	aluminize
aluminised		aluminized	aluminized
aluminises		aluminizes	aluminizes
aluminising		aluminizing	aluminizing
aluminize	aluminise		
aluminized	aluminised		
aluminizes	aluminises		
aluminizing	aluminising		
aluminum	aluminium	aluminium	
aluminum's	aluminium's	aluminium's	
ameba	amoeba	amoeba	
ameba's	amoeba's	amoeba's	
amebae	amoebae/amoebas	amoebae/amoebas	
amebae's	amoebae's	amoebae's	
amebas	amoebae/amoebas	amoebae/amoebas	
amebic	amoebic	amoebic	
amebocyte	amoebocyte	amoebocyte	
amebocyte's	amoebocyte's	amoebocyte's	
amebocytes	amoebocytes	amoebocytes	
ameboid	amoeboid	amoeboid	
amenorrhea	amenorrhoea	amenorrhoea	
amenorrhea's	amenorrhoea's	amenorrhoea's	
amenorrheas	amenorrhoeas	amenorrhoeas	
amenorrheic	amenorrhoeic	amenorrhoeic	
amenorrhoea			amenorrhea
amenorrhoea's			amenorrhea's
amenorrhoeas			amenorrheas
amenorrhoeic			amenorrheic
amoebocyte			amebocyte
amoebocyte's			amebocyte's
amoebocytes			amebocytes
amorist	amourist	amourist	
amorist's	amourist's	amourist's	
amorists	amourists	amourists	
amortisable		amortizable	amortizable
amortisation		amortization	amortization
amortisations		amortizations	amortizations
amortise		amortize	amortize
amortised		amortized	amortized
amortisement		amortizement	amortizement
amortisement's		amortizement's	amortizement's
amortisements		amortizements	amortizements
amortises		amortizes	amortizes
amortising		amortizing	amortizing
amortizable	amortisable		
amortization	amortisation		
amortizations	amortisations		
amortize	amortise		
amortized	amortised		
amortizement	amortisement		
amortizement's	amortisement's		
amortizements	amortisements		
amortizes	amortises		
amortizing	amortising		
amourist			amorist
amourist's			amorist's
amourists			amorists
amphitheater	amphitheatre	amphitheatre	
amphitheaters	amphitheatres	amphitheatres	
amphitheatre			amphitheater
amphitheatres			amphitheaters
amygdalae			amygdale
amygdale	amygdalae	amygdalae	
anaemia			anemia
anaemic			anemic
anaemically			anemically
anaesthesia			anesthesia
anaesthesiologist			anesthesiologist
anaesthesiologist's			anesthesiologist's
anaesthesiologists			anesthesiologists
anaesthesiology			anesthesiology
anaesthetic			anesthetic
anaesthetically			anesthetically
anaesthetics			anesthetics
anaesthetisation		anaesthetization	anesthetization
anaesthetise		anaesthetize	anesthetize
anaesthetised		anaesthetized	anesthetized
anaesthetises		anaesthetizes	anesthetizes
anaesthetising		anaesthetizing	anesthetizing
anaesthetist			anesthetist
anaesthetist's			anesthetist's
anaesthetists			anesthetists
anaesthetization	anaesthetisation		anesthetization
anaesthetize	anaesthetise		anesthetize
anaesthetized	anaesthetised		anesthetized
anaesthetizes	anaesthetises		anesthetizes
anaesthetizing	anaesthetising		anesthetizing
anagrammatise		anagrammatize	anagrammatize
anagrammatised		anagrammatized	anagrammatized
anagrammatises		anagrammatizes	anagrammatizes
anagrammatising		anagrammatizing	anagrammatizing
anagrammatize	anagrammatise		
anagrammatized	anagrammatised		
anagrammatizes	anagrammatises		
anagrammatizing	anagrammatising		
analogise		analogize	analogize
analogised		analogized	analogized
analogises		analogizes	analogizes
analogising		analogizing	analogizing
analogize	analogise		
analogized	analogised		
analogizes	analogises		
analogizing	analogising		
analysable			analyzable
analyse			analyze
analysed			analyzed
analyser			analyzer
analyser's			analyzer's
analysers			analyzers
analysing			analyzing
analyzable	analysable	analysable	
analyze	analyse	analyse	
analyzed	analysed	analysed	
analyzer	analyser	analyser	
analyzer's	analyser's	analyser's	
analyzers	analysers	analysers	
analyzes	analyses	analyses	
analyzing	analysing	analysing	
anathematise		anathematize	anathematize
anathematised		anathematized	anathematized
anathematises		anathematizes	anathematizes
anathematising		anathematizing	anathematizing
anathematize	anathematise		
anathematized	anathematised		
anathematizes	anathematises		
anathematizing	anathematising		
anatomise		anatomize	anatomize
anatomised		anatomized	anatomized
anatomises		anatomizes	anatomizes
anatomising		anatomizing	anatomizing
anatomize	anatomise		
anatomized	anatomised		
anatomizes	anatomises		
anatomizing	anatomising		
anemia	anaemia	anaemia	
anemic	anaemic	anaemic	
anemically	anaemically	anaemically	
anesthesia	anaesthesia	anaesthesia	
anesthesiologist	anaesthesiologist	anaesthesiologist	
anesthesiologist's	anaesthesiologist's	anaesthesiologist's	
anesthesiologists	anaesthesiologists	anaesthesiologists	
anesthesiology	anaesthesiology	anaesthesiology	
anesthetic	anaesthetic	anaesthetic	
anesthetically	anaesthetically	anaesthetically	
anesthetics	anaesthetics	anaesthetics	
anesthetisation	anaesthetisation	anaesthetization	anesthetization
anesthetise	anaesthetise	anaesthetize	anesthetize
anesthetised	anaesthetised	anaesthetized	anesthetized
anesthetises	anaesthetises	anaesthetizes	anesthetizes
anesthetising	anaesthetising	anaesthetizing	anesthetizing
anesthetist	anaesthetist	anaesthetist	
anesthetist's	anaesthetist's	anaesthetist's	
anesthetists	anaesthetists	anaesthetists	
anesthetization	anaesthetisation	anaesthetization	
anesthetize	anaesthetise	anaesthetize	
anesthetized	anaesthetised	anaesthetized	
anesthetizes	anaesthetises	anaesthetizes	
anesthetizing	anaesthetising	anaesthetizing	
anglicisation		anglicization	anglicization
anglicisation's		anglicization's	anglicization's
anglicisations		anglicizations	anglicizations
anglicise		anglicize	anglicize
anglicised		anglicized	anglicized
anglicises		anglicizes	anglicizes
anglicising		anglicizing	anglicizing
anglicization	anglicisation		
anglicization's	anglicisation's		
anglicizations	anglicisations		
anglicize	anglicise		
anglicized	anglicised		
anglicizes	anglicises		
anglicizing	anglicising		
animalise		animalize	animalize
animalised		animalized	animalized
animalises		animalizes	animalizes
animalising		animalizing	animalizing
animalize	animalise		
animalized	animalised		
animalizes	animalises		
animalizing	animalising		
annualised		annualized	annualized
annualized	annualised		
anodise		anodize	anodize
anodised		anodized	anodized
anodises		anodizes	anodizes
anodising		anodizing	anodizing
anodize	anodise		
anodized	anodised		
anodizes	anodises		
anodizing	anodising		
anonymise		anonymize	anonymize
anonymised		anonymized	anonymized
anonymises		anonymizes	anonymizes
anonymising		anonymizing	anonymizing
anonymize	anonymise		
anonymized	anonymised		
anonymizes	anonymises		
anonymizing	anonymising		
anoxaemia			anoxemia
anoxaemia's			anoxemias
anoxemia	anoxaemia	anoxaemia	
anoxemias	anoxaemia's	anoxaemia's	
anserinae			anserine
anserine	anserinae	anserinae	
antagonise		antagonize	antagonize
antagonised		antagonized	antagonized
antagonises		antagonizes	antagonizes
antagonising		antagonizing	antagonizing
antagonize	antagonise		
antagonized	antagonised		
antagonizes	antagonises		
antagonizing	antagonising		
anthologise		anthologize	anthologize
anthologised		anthologized	anthologized
anthologises		anthologizes	anthologizes
anthologising		anthologizing	anthologizing
anthologize	anthologise		
anthologized	anthologised		
anthologizes	anthologises		
anthologizing	anthologising		
anthropomorphise		anthropomorphize	anthropomorphize
anthropomorphised		anthropomorphized	anthropomorphized
anthropomorphises		anthropomorphizes	anthropomorphizes
anthropomorphising		anthropomorphizing	anthropomorphizing
anthropomorphize	anthropomorphise		
anthropomorphized	anthropomorphised		
anthropomorphizes	anthropomorphises		
anthropomorphizing	anthropomorphising		
antilabor	antilabour	antilabour	
antilabour			antilabor
antisepticise		antisepticize	antisepticize
antisepticised		antisepticized	antisepticized
antisepticises		antisepticizes	antisepticizes
antisepticising		antisepticizing	antisepticizing
antisepticize	antisepticise		
antisepticized	antisepticised		
antisepticizes	antisepticises		
antisepticizing	antisepticising		
aphaereses			aphereses
aphaeresis			apheresis
aphaeresis's			apheresis's
aphereses	aphaereses	aphaereses	
apheresis	aphaeresis	aphaeresis	
apheresis's	aphaeresis's	aphaeresis's	
aphorise		aphorize	aphorize
aphorised		aphorized	aphorized
aphorises		aphorizes	aphorizes
aphorising		aphorizing	aphorizing
aphorize	aphorise		
aphorized	aphorised		
aphorizes	aphorises		
aphorizing	aphorising		
apnea	apnoea	apnoea	
apnea's	apnoea's	apnoea's	
apneas	apnoeas	apnoeas	
apnoea			apnea
apnoea's			apnea's
apnoeas			apneas
apologise		apologize	apologize
apologised		apologized	apologized
apologises		apologizes	apologizes
apologising		apologizing	apologizing
apologize	apologise		
apologized	apologised		
apologizes	apologises		
apologizing	apologising		
apostatise		apostatize	apostatize
apostatised		apostatized	apostatized
apostatises		apostatizes	apostatizes
apostatising		apostatizing	apostatizing
apostatize	apostatise		
apostatized	apostatised		
apostatizes	apostatises		
apostatizing	apostatising		
apostrophise		apostrophize	apostrophize
apostrophised		apostrophized	apostrophized
apostrophises		apostrophizes	apostrophizes
apostrophising		apostrophizing	apostrophizing
apostrophize	apostrophise		
apostrophized	apostrophised		
apostrophizes	apostrophises		
apostrophizing	apostrophising		
apotheosise		apotheosize	apotheosize
apotheosised		apotheosized	apotheosized
apotheosises		apotheosizes	apotheosizes
apotheosising		apotheosizing	apotheosizing
apotheosize	apotheosise		
apotheosized	apotheosised		
apotheosizes	apotheosises		
apotheosizing	apotheosising		
appal			appall
appall	appal	appal	
appalls	appals	appals	
appals			appalls
appareled	apparelled	apparelled	
appareling	apparelling	apparelling	
apparelled			appareled
apparelling			appareling
appetiser		appetizer	appetizer
appetisers		appetizers	appetizers
appetising		appetizing	appetizing
appetisingly		appetizingly	appetizingly
appetizer	appetiser		
appetizers	appetisers		
appetizing	appetising		
appetizingly	appetisingly		
apprize	apprise		
apprized	apprised		
apprizes	apprises		
apprizing	apprising		
arbor	arbour	arbour	
arborisation		arborization	arborization
arborisation's		arborization's	arborization's
arborisations		arborizations	arborizations
arborization	arborisation		
arborization's	arborisation's		
arborizations	arborisations		
arbors	arbours	arbours	
arbour			arbor
arbours			arbors
archaise		archaize	archaize
archaised		archaized	archaized
archaises		archaizes	archaizes
archaising		archaizing	archaizing
archaize	archaise		
archaized	archaised		
archaizes	archaises		
archaizing	archaising		
archeologic	archaeologic	archaeologic	
archeological	archaeological	archaeological	
archeologist	archaeologist	archaeologist	
archeologist's	archaeologist's	archaeologist's	
archeologists	archaeologists	archaeologists	
archeology	archaeology	archaeology	
archeology's	archaeology's	archaeology's	
ardor	ardour	ardour	
ardors	ardours	ardours	
ardour			ardor
ardours			ardors
areographies			aerographies
areography			aerography
areography's			aerography's
areolae			areole
areole	areolae	areolae	
areologies			aerologies
areology			aerology
areology's			aerology's
areometer			aerometer
areometers			aerometers
armor	armour	armour	
armor's	armour's	armour's	
armored	armoured	armoured	
armorer	armourer	armourer	
armorer's	armourer's	armourer's	
armorers	armourers	armourers	
armories	armouries	armouries	
armoring	armouring	armouring	
armors	armours	armours	
armory	armoury	armoury	
armour			armor
armour's			armor's
armoured			armored
armourer			armorer
armourer's			armorer's
armourers			armorers
armouries			armories
armouring			armoring
armours			armors
armoury			armory
aromatise		aromatize	aromatize
aromatised		aromatized	aromatized
aromatises		aromatizes	aromatizes
aromatising		aromatizing	aromatizing
aromatize	aromatise		
aromatized	aromatised		
aromatizes	aromatises		
aromatizing	aromatising		
arse			ass
arse's			ass's
arsehole			asshole
arsehole's			asshole's
arseholes			assholes
arses			asses
artefact			artifact
artefact's			artifact's
artefacts			artifacts
arterialise		arterialize	arterialize
arterialised		arterialized	arterialized
arterialises		arterializes	arterializes
arterialising		arterializing	arterializing
arterialize	arterialise		
arterialized	arterialised		
arterializes	arterialises		
arterializing	arterialising		
artifact	artefact	artefact	
artifact's	artefact's	artefact's	
artifacts	artefacts	artefacts	
arytaenoid			arytenoid
arytaenoids			arytenoids
arytenoid	arytaenoid	arytaenoid	
arytenoids	arytaenoids	arytaenoids	
asafetida	asafoetida	asafoetida	
asafetida's	asafoetida's	asafoetida's	
asafetidas	asafoetidas	asafoetidas	
asafoetida			asafetida
asafoetida's			asafetida's
asafoetidas			asafetidas
ascendency	ascendancy	ascendancy	
asses	arses	arses	
asshole	arsehole	arsehole	
asshole's	arsehole's	arsehole's	
assholes	arseholes	arseholes	
atomisation		atomization	atomization
atomisation's		atomization's	atomization's
atomisations		atomizations	atomizations
atomise		atomize	atomize
atomised		atomized	atomized
atomiser		atomizer	atomizer
atomisers		atomizers	atomizers
atomises		atomizes	atomizes
atomising		atomizing	atomizing
atomization	atomisation		
atomization's	atomisation's		
atomizations	atomisations		
atomize	atomise		
atomized	atomised		
atomizer	atomiser		
atomizers	atomisers		
atomizes	atomises		
atomizing	atomising		
attemper	attempre	attempre	
attempre			attemper
attitudinise		attitudinize	attitudinize
attitudinised		attitudinized	attitudinized
attitudiniser		attitudinizer	attitudinizer
attitudiniser's		attitudinizer's	attitudinizer's
attitudinises		attitudinizes	attitudinizes
attitudinising		attitudinizing	attitudinizing
attitudinize	attitudinise		
attitudinized	attitudinised		
attitudinizer	attitudiniser		
attitudinizer's	attitudiniser's		
attitudinizes	attitudinises		
attitudinizing	attitudinising		
authorisation		authorization	authorization
authorisations		authorizations	authorizations
authorise		authorize	authorize
authorised		authorized	authorized
authorises		authorizes	authorizes
authorising		authorizing	authorizing
authorization	authorisation		
authorizations	authorisations		
authorize	authorise		
authorized	authorised		
authorizes	authorises		
authorizing	authorising		
autoionisation		autoionization	autoionization
autoionisation's		autoionization's	autoionization's
autoionization	autoionisation		
autoionization's	autoionisation's		
automatisation		automatization	automatization
automatisation's		automatization's	automatization's
automatisations		automatizations	automatizations
automatise		automatize	automatize
automatised		automatized	automatized
automatises		automatizes	automatizes
automatising		automatizing	automatizing
automatization	automatisation		
automatization's	automatisation's		
automatizations	automatisations		
automatize	automatise		
automatized	automatised		
automatizes	automatises		
automatizing	automatising		
autotomise		autotomize	autotomize
autotomised		autotomized	autotomized
autotomises		autotomizes	autotomizes
autotomising		autotomizing	autotomizing
autotomize	autotomise		
autotomized	autotomised		
autotomizes	autotomises		
autotomizing	autotomising		
ax	axe	axe	
ax's	axe's	axe's	
azotaemia			azotemia
azotemia	azotaemia	azotaemia	
azotise		azotize	azotize
azotised		azotized	azotized
azotises		azotizes	azotizes
azotising		azotizing	azotizing
azotize	azotise		
azotized	azotised		
azotizes	azotises		
azotizing	azotising		
backpedaled	backpedalled	backpedalled	
backpedaling	backpedalling	backpedalling	
backpedalled			backpedaled
backpedalling			backpedaling
bael			bel
bael's			bel's
baels			bels
baptise		baptize	baptize
baptised		baptized	baptized
baptiser		baptizer	baptizer
baptisers		baptizers	baptizers
baptises		baptizes	baptizes
baptising		baptizing	baptizing
baptize	baptise		
baptized	baptised		
baptizer	baptiser		
baptizers	baptisers		
baptizes	baptises		
baptizing	baptising		
barbarisation		barbarization	barbarization
barbarisation's		barbarization's	barbarization's
barbarisations		barbarizations	barbarizations
barbarise		barbarize	barbarize
barbarised		barbarized	barbarized
barbarises		barbarizes	barbarizes
barbarising		barbarizing	barbarizing
barbarization	barbarisation		
barbarization's	barbarisation's		
barbarizations	barbarisations		
barbarize	barbarise		
barbarized	barbarised		
barbarizes	barbarises		
barbarizing	barbarising		
barreled	barrelled	barrelled	
barreling	barrelling	barrelling	
bartisan		bartizan	bartizan
bartisans		bartizans	bartizans
bartizan	bartisan		
bartizans	bartisans		
bastardisation		bastardization	bastardization
bastardisations		bastardizations	bastardizations
bastardise		bastardize	bastardize
bastardised		bastardized	bastardized
bastardises		bastardizes	bastardizes
bastardising		bastardizing	bastardizing
bastardization	bastardisation		
bastardizations	bastardisations		
bastardize	bastardise		
bastardized	bastardised		
bastardizes	bastardises		
bastardizing	bastardising		
battleax	battleaxe	battleaxe	
battologise		battologize	battologize
battologize	battologise		
baulk			balk
baulked			balked
baulking			balking
baulks			balks
bedeviled	bedevilled	bedevilled	
bedeviling	bedevilling	bedevilling	
bedevilled			bedeviled
bedevilling			bedeviling
behavior	behaviour	behaviour	
behavioral	behavioural	behavioural	
behaviorally	behaviourally	behaviourally	
behaviorism	behaviourism	behaviourism	
behaviorist	behaviourist	behaviourist	
behaviorist's	behaviourist's	behaviourist's	
behavioristic	behaviouristic	behaviouristic	
behaviorists	behaviourists	behaviourists	
behaviors	behaviours	behaviours	
behaviour			behavior
behavioural			behavioral
behaviourally			behaviorally
behaviourism			behaviorism
behaviourist			behaviorist
behaviourist's			behaviorist's
behaviouristic			behavioristic
behaviourists			behaviorists
behaviours			behaviors
behoove	behove	behove	
behooved	behoved	behoved	
behooves	behoves	behoves	
behooving	behoving	behoving	
behove			behoove
behoved			behooved
behoves			behooves
behoving			behooving
bejeweled	bejewelled	bejewelled	
bejeweling	bejewelling	bejewelling	
bejewelled			bejeweled
bejewelling			bejeweling
bel	bael	bael	
bel's	bael's	bael's	
belabor	belabour	belabour	
belabored	belaboured	belaboured	
belaboring	belabouring	belabouring	
belabors	belabours	belabours	
belabour			belabor
belaboured			belabored
belabouring			belaboring
belabours			belabors
bels	baels	baels	
bestialise		bestialize	bestialize
bestialised		bestialized	bestialized
bestialises		bestializes	bestializes
bestialising		bestializing	bestializing
bestialize	bestialise		
bestialized	bestialised		
bestializes	bestialises		
bestializing	bestialising		
beveled	bevelled	bevelled	
beveling	bevelling	bevelling	
bevelled			beveled
bevelling			beveling
bicolor	bicolour	bicolour	
bicolour			bicolor
binging	bingeing	bingeing	
bise		bize	bize
bise's		bize's	bize's
bises		bizes	bizes
bister	bistre	bistre	
bister's	bistre's	bistre's	
bisters	bistres	bistres	
bistre			bister
bistre's			bister's
bistres			bisters
bituminise		bituminize	bituminize
bituminised		bituminized	bituminized
bituminises		bituminizes	bituminizes
bituminising		bituminizing	bituminizing
bituminize	bituminise		
bituminized	bituminised		
bituminizes	bituminises		
bituminizing	bituminising		
bize	bise		
bize's	bise's		
bizes	bises		
blamable	blameable	blameable	
borage	bourage	bourage	
borg	bourg	bourg	
botanise		botanize	botanize
botanised		botanized	botanized
botanises		botanizes	botanizes
botanising		botanizing	botanizing
botanize	botanise		
botanized	botanised		
botanizes	botanises		
botanizing	botanising		
bourage			borage
bourg			borg
bowdlerisation		bowdlerization	bowdlerization
bowdlerisations		bowdlerizations	bowdlerizations
bowdlerise		bowdlerize	bowdlerize
bowdlerised		bowdlerized	bowdlerized
bowdlerises		bowdlerizes	bowdlerizes
bowdlerising		bowdlerizing	bowdlerizing
bowdlerization	bowdlerisation		
bowdlerizations	bowdlerisations		
bowdlerize	bowdlerise		
bowdlerized	bowdlerised		
bowdlerizes	bowdlerises		
bowdlerizing	bowdlerising		
bowlder	boulder	boulder	
bowlder's	boulder's	boulder's	
bowlders	boulders	boulders	
breathalyse			breathalyze
breathalysed			breathalyzed
breathalyser			breathalyzer
breathalyser's			breathalyzer's
breathalysers			breathalyzers
breathalyses			breathalyzes
breathalysing			breathalyzing
breathalyze	breathalyse	breathalyse	
breathalyzed	breathalysed	breathalysed	
breathalyzer	breathalyser	breathalyser	
breathalyzer's	breathalyser's	breathalyser's	
breathalyzers	breathalysers	breathalysers	
breathalyzes	breathalyses	breathalyses	
breathalyzing	breathalysing	breathalysing	
brutalisation		brutalization	brutalization
brutalise		brutalize	brutalize
brutalised		brutalized	brutalized
brutalises		brutalizes	brutalizes
brutalising		brutalizing	brutalizing
brutalization	brutalisation		
brutalize	brutalise		
brutalized	brutalised		
brutalizes	brutalises		
brutalizing	brutalising		
bureaucratisation		bureaucratization	bureaucratization
bureaucratise		bureaucratize	bureaucratize
bureaucratised		bureaucratized	bureaucratized
bureaucratises		bureaucratizes	bureaucratizes
bureaucratising		bureaucratizing	bureaucratizing
bureaucratization	bureaucratisation		
bureaucratize	bureaucratise		
bureaucratized	bureaucratised		
bureaucratizes	bureaucratises		
bureaucratizing	bureaucratising		
burglarise		burglarize	burglarize
burglarised		burglarized	burglarized
burglarises		burglarizes	burglarizes
burglarising		burglarizing	burglarizing
burglarize	burglarise		
burglarized	burglarised		
burglarizes	burglarises		
burglarizing	burglarising		
burkha			burka
burkhas			burkas
burqa			burka
burqas			burkas
busheled	bushelled	bushelled	
busheling	bushelling	bushelling	
bushelled			busheled
bushelling			busheling
cacoaethes			cacoethes
cacoaethes's			cacoethes's
cacodaemon			cacodemon
cacodaemons			cacodemons
cacodemon	cacodaemon	cacodaemon	
cacodemons	cacodaemons	cacodaemons	
cacoethes	cacoaethes	cacoaethes	
cacoethes's	cacoaethes's	cacoaethes's	
cadaster	cadastre	cadastre	
cadaster's	cadastre's	cadastre's	
cadasters	cadastres	cadastres	
cadastre			cadaster
cadastre's			cadaster's
cadastres			cadasters
caecally			cecally
caecity			cecity
caesar			cesar
caespitose			cespitose
caestus			cestus
caestuses			cestuses
caesural			cesural
caliber	calibre	calibre	
calibers	calibres	calibres	
calibre			caliber
calibres			calibers
calisthenic	callisthenic	callisthenic	
calisthenics	callisthenics	callisthenics	
calk	caulk	caulk	
calked	caulked	caulked	
calking	caulk/caulking	caulk/caulking	
calkings	caulks	caulks	
calks	caulks	caulks	
calliper			caliper
callipered			calipered
callipering			calipering
callipers			calipers
callisthenic			calisthenic
callisthenics			calisthenics
camise		camize	camize
camize	camise		
canalisation		canalization	canalization
canalise		canalize	canalize
canalised		canalized	canalized
canalises		canalizes	canalizes
canalising		canalizing	canalizing
canalization	canalisation		
canalize	canalise		
canalized	canalised		
canalizes	canalises		
canalizing	canalising		
cancelable	cancellable	cancellable	
cancelate	cancellate	cancellate	
cancelation	cancellation	cancellation	
cancelations	cancellations	cancellations	
canceled	cancelled	cancelled	
canceler	canceller	canceller	
cancelers	cancellers	cancellers	
canceling	cancelling	cancelling	
canceller			canceler
cancellers			cancelers
cancellous			cancelous
cancelous	cancellous	cancellous	
candor	candour	candour	
candour			candor
cannibalisation		cannibalization	cannibalization
cannibalise		cannibalize	cannibalize
cannibalised		cannibalized	cannibalized
cannibalises		cannibalizes	cannibalizes
cannibalising		cannibalizing	cannibalizing
cannibalization	cannibalisation		
cannibalize	cannibalise		
cannibalized	cannibalised		
cannibalizes	cannibalises		
cannibalizing	cannibalising		
canonisation		canonization	canonization
canonisations		canonizations	canonizations
canonise		canonize	canonize
canonised		canonized	canonized
canonises		canonizes	canonizes
canonising		canonizing	canonizing
canonization	canonisation		
canonizations	canonisations		
canonize	canonise		
canonized	canonised		
canonizes	canonises		
canonizing	canonising		
cantaloup	cantaloupe	cantaloupe	
cantaloups	cantaloupes	cantaloupes	
capitalisation		capitalization	capitalization
capitalise		capitalize	capitalize
capitalised		capitalized	capitalized
capitalises		capitalizes	capitalizes
capitalising		capitalizing	capitalizing
capitalization	capitalisation		
capitalize	capitalise		
capitalized	capitalised		
capitalizes	capitalises		
capitalizing	capitalising		
caponise		caponize	caponize
caponised		caponized	caponized
caponises		caponizes	caponizes
caponising		caponizing	caponizing
caponize	caponise		
caponized	caponised		
caponizes	caponises		
caponizing	caponising		
capsulise		capsulize	capsulize
capsulised		capsulized	capsulized
capsulises		capsulizes	capsulizes
capsulising		capsulizing	capsulizing
capsulize	capsulise		
capsulized	capsulised		
capsulizes	capsulises		
capsulizing	capsulising		
caramelisation		caramelization	caramelization
caramelisation's		caramelization's	caramelization's
caramelisations		caramelizations	caramelizations
caramelise		caramelize	caramelize
caramelised		caramelized	caramelized
caramelises		caramelizes	caramelizes
caramelising		caramelizing	caramelizing
caramelization	caramelisation		
caramelization's	caramelisation's		
caramelizations	caramelisations		
caramelize	caramelise		
caramelized	caramelised		
caramelizes	caramelises		
caramelizing	caramelising		
carbolise		carbolize	carbolize
carbolised		carbolized	carbolized
carbolises		carbolizes	carbolizes
carbolising		carbolizing	carbolizing
carbolize	carbolise		
carbolized	carbolised		
carbolizes	carbolises		
carbolizing	carbolising		
carbonisation		carbonization	carbonization
carbonisation's		carbonization's	carbonization's
carbonisations		carbonizations	carbonizations
carbonise		carbonize	carbonize
carbonised		carbonized	carbonized
carbonises		carbonizes	carbonizes
carbonising		carbonizing	carbonizing
carbonization	carbonisation		
carbonization's	carbonisation's		
carbonizations	carbonisations		
carbonize	carbonise		
carbonized	carbonised		
carbonizes	carbonises		
carbonizing	carbonising		
carburetor	carburettor	carburettor	
carburetors	carburettors	carburettors	
carburetter			carburetor
carburetters			carburetors
carburettor			carburetor
carburettors			carburetors
carburisation		carburization	carburization
carburisation's		carburization's	carburization's
carburisations		carburizations	carburizations
carburise		carburize	carburize
carburised		carburized	carburized
carburises		carburizes	carburizes
carburising		carburizing	carburizing
carburization	carburisation		
carburization's	carburisation's		
carburizations	carburisations		
carburize	carburise		
carburized	carburised		
carburizes	carburises		
carburizing	carburising		
cardiae			cardie
cardie	cardiae	cardiae	
caroled	carolled	carolled	
caroler	caroller	caroller	
caroler's	caroller's	caroller's	
carolers	carollers	carollers	
caroling	carolling	carolling	
carolled			caroled
caroller			caroler
caroller's			caroler's
carollers			carolers
carolling			caroling
cartelisation		cartelization	cartelization
cartelisation's		cartelization's	cartelization's
cartelisations		cartelizations	cartelizations
cartelise		cartelize	cartelize
cartelised		cartelized	cartelized
cartelises		cartelizes	cartelizes
cartelising		cartelizing	cartelizing
cartelization	cartelisation		
cartelization's	cartelisation's		
cartelizations	cartelisations		
cartelize	cartelise		
cartelized	cartelised		
cartelizes	cartelises		
cartelizing	cartelising		
casualisation		casualization	casualization
casualization	casualisation		
catalog	catalogue	catalogue	
catalog's	catalogue's	catalogue's	
cataloged	catalogued	catalogued	
cataloger	cataloguer	cataloguer	
cataloger's	cataloguer's	cataloguer's	
catalogers	cataloguers	cataloguers	
cataloging	cataloguing	cataloguing	
catalogs	catalogues	catalogues	
cataloguer			cataloger
cataloguer's			cataloger's
cataloguers			catalogers
catalyse			catalyze
catalysed			catalyzed
catalyser			catalyzer
catalyser's			catalyzer's
catalysers			catalyzers
catalysing			catalyzing
catalyze	catalyse	catalyse	
catalyzed	catalysed	catalysed	
catalyzer	catalyser	catalyser	
catalyzer's	catalyser's	catalyser's	
catalyzers	catalysers	catalysers	
catalyzes	catalyses	catalyses	
catalyzing	catalysing	catalysing	
catechise		catechize	catechize
catechised		catechized	catechized
catechiser		catechizer	catechizer
catechiser's		catechizer's	catechizer's
catechisers		catechizers	catechizers
catechises		catechizes	catechizes
catechising		catechizing	catechizing
catechize	catechise		
catechized	catechised		
catechizer	catechiser		
catechizer's	catechiser's		
catechizers	catechisers		
catechizes	catechises		
catechizing	catechising		
categorisation		categorization	categorization
categorisation's		categorization's	categorization's
categorisations		categorizations	categorizations
categorise		categorize	categorize
categorised		categorized	categorized
categorises		categorizes	categorizes
categorising		categorizing	categorizing
categorization	categorisation		
categorization's	categorisation's		
categorizations	categorisations		
categorize	categorise		
categorized	categorised		
categorizes	categorises		
categorizing	categorising		
catheterisation		catheterization	catheterization
catheterisation's		catheterization's	catheterization's
catheterisations		catheterizations	catheterizations
catheterise		catheterize	catheterize
catheterised		catheterized	catheterized
catheterises		catheterizes	catheterizes
catheterising		catheterizing	catheterizing
catheterization	catheterisation		
catheterization's	catheterisation's		
catheterizations	catheterisations		
catheterize	catheterise		
catheterized	catheterised		
catheterizes	catheterises		
catheterizing	catheterising		
catholicise		catholicize	catholicize
catholicised		catholicized	catholicized
catholicises		catholicizes	catholicizes
catholicising		catholicizing	catholicizing
catholicize	catholicise		
catholicized	catholicised		
catholicizes	catholicises		
catholicizing	catholicising		
cauterisation		cauterization	cauterization
cauterise		cauterize	cauterize
cauterised		cauterized	cauterized
cauterises		cauterizes	cauterizes
cauterising		cauterizing	cauterizing
cauterization	cauterisation		
cauterize	cauterise		
cauterized	cauterised		
cauterizes	cauterises		
cauterizing	cauterising		
caviled	cavilled	cavilled	
caviler	caviller	caviller	
caviler's	caviller's	caviller's	
cavilers	cavillers	cavillers	
caviling	cavilling	cavilling	
cavilled			caviled
caviller			caviler
caviller's			caviler's
cavillers			cavilers
cavilling			caviling
cecally	caecally	caecally	
cecity	caecity	caecity	
celiac	coeliac	coeliac	
celiotomy	coeliotomy	coeliotomy	
celom	coelom	coelom	
celom's	coelom's	coelom's	
celomata	coelomata	coelomata	
celoms	coeloms	coeloms	
cenacle	coenacle	coenacle	
cenacles	coenacle's	coenacle's	
cenesthesia	coenesthesia	coenesthesia	
cenesthesia's	coenesthesia's	coenesthesia's	
cenesthesias	coenesthesias	coenesthesias	
center	centre	centre	
center's	centre's	centre's	
centerboard	centreboard	centreboard	
centerboards	centreboards	centreboards	
centered	centred	centred	
centerfold	centrefold	centrefold	
centerfolds	centrefolds	centrefolds	
centering	centreing/centring	centreing/centring	
centering's	centring's	centring's	
centerings	centrings	centrings	
centerpiece	centrepiece	centrepiece	
centerpieces	centrepieces	centrepieces	
centers	centres	centres	
centigramme			centigram
centigrammes			centigrams
centiliter	centilitre	centilitre	
centiliters	centilitres	centilitres	
centimeter	centimetre	centimetre	
centimeters	centimetres	centimetres	
centralisation		centralization	centralization
centralise		centralize	centralize
centralised		centralized	centralized
centraliser		centralizer	centralizer
centralisers		centralizers	centralizers
centralises		centralizes	centralizes
centralising		centralizing	centralizing
centralization	centralisation		
centralize	centralise		
centralized	centralised		
centralizer	centraliser		
centralizers	centralisers		
centralizes	centralises		
centralizing	centralising		
centre			center
centre's			center's
centreboard			centerboard
centreboards			centerboards
centred			centered
centrefold			centerfold
centrefolds			centerfolds
centreing			centering
centrepiece			centerpiece
centrepieces			centerpieces
centres			centers
centring			centering
centring's			centering's
centrings			centerings
cephalisation		cephalization	cephalization
cephalisation's		cephalization's	cephalization's
cephalisations		cephalizations	cephalizations
cephalization	cephalisation		
cephalization's	cephalisation's		
cephalizations	cephalisations		
cere	cree	cree	
cere's	cree's	cree's	
cered	creed	creed	
ceres	crees	crees	
cering	creeing	creeing	
cesar	caesar	caesar	
cesium	caesium	caesium	
cesiums	caesiums	caesiums	
cespitose	caespitose	caespitose	
cestus	caestus	caestus	
cestuses	caestuses	caestuses	
cesural	caesural	caesural	
chaetopod			chetopod
channeled	channelled	channelled	
channeling	channelling	channelling	
channelisation		channelization	channelization
channelise		channelize	channelize
channelised		channelized	channelized
channelises		channelizes	channelizes
channelising		channelizing	channelizing
channelization	channelisation		
channelize	channelise		
channelized	channelised		
channelizes	channelises		
channelizing	channelising		
channelled			channeled
channelling			channeling
characterisation		characterization	characterization
characterisations		characterizations	characterizations
characterise		characterize	characterize
characterised		characterized	characterized
characteriser		characterizer	characterizer
characteriser's		characterizer's	characterizer's
characterisers		characterizers	characterizers
characterises		characterizes	characterizes
characterising		characterizing	characterizing
characterization	characterisation		
characterizations	characterisations		
characterize	characterise		
characterized	characterised		
characterizer	characteriser		
characterizer's	characteriser's		
characterizers	characterisers		
characterizes	characterises		
characterizing	characterising		
checkbook	chequebook	chequebook	
checkbooks	chequebooks	chequebooks	
checkerboard	chequerboard	chequerboard	
checkerboards	chequerboards	chequerboards	
cheerly	cherely	cherely	
cheque			check
chequebook			checkbook
chequebooks			checkbooks
chequer			checker
chequer's			checker's
chequerboard			checkerboard
chequerboards			checkerboards
chequered			checkered
chequering			checkering
chequers			checkers
cheques			checks
cherely			cheerly
chetopod	chaetopod	chaetopod	
chile	chilli	chilli	
chile's	chilli's	chilli's	
chiles	chillies/chillis	chillies/chillis	
chili	chilli	chilli	
chili's	chilli's	chilli's	
chilies	chillies/chillis	chillies/chillis	
chilis	chillies/chillis	chillies/chillis	
chiseled	chiselled	chiselled	
chiseler	chiseller	chiseller	
chiseler's	chiseller's	chiseller's	
chiselers	chisellers	chisellers	
chiseling	chiselling	chiselling	
cicatrise		cicatrize	cicatrize
cicatrised		cicatrized	cicatrized
cicatrises		cicatrizes	cicatrizes
cicatrising		cicatrizing	cicatrizing
cicatrize	cicatrise		
cicatrized	cicatrised		
cicatrizes	cicatrises		
cicatrizing	cicatrising		
cigaret	cigarette	cigarette	
cigaret's	cigarette's	cigarette's	
cigarets	cigarettes	cigarettes	
cinchonise		cinchonize	cinchonize
cinchonised		cinchonized	cinchonized
cinchonises		cinchonizes	cinchonizes
cinchonising		cinchonizing	cinchonizing
cinchonize	cinchonise		
cinchonized	cinchonised		
cinchonizes	cinchonises		
cinchonizing	cinchonising		
cinematise		cinematize	cinematize
cinematize	cinematise		
circularisation		circularization	circularization
circularisation's		circularization's	circularization's
circularisations		circularizations	circularizations
circularise		circularize	circularize
circularised		circularized	circularized
circulariser		circularizer	circularizer
circulariser's		circularizer's	circularizer's
circularisers		circularizers	circularizers
circularises		circularizes	circularizes
circularising		circularizing	circularizing
circularization	circularisation		
circularization's	circularisation's		
circularizations	circularisations		
circularize	circularise		
circularized	circularised		
circularizer	circulariser		
circularizer's	circulariser's		
circularizers	circularisers		
circularizes	circularises		
circularizing	circularising		
civilisation		civilization	civilization
civilisation's		civilization's	civilization's
civilisations		civilizations	civilizations
civilise		civilize	civilize
civilised		civilized	civilized
civiliser		civilizer	civilizer
civiliser's		civilizer's	civilizer's
civilisers		civilizers	civilizers
civilises		civilizes	civilizes
civilising		civilizing	civilizing
civilization	civilisation		
civilization's	civilisation's		
civilizations	civilisations		
civilize	civilise		
civilized	civilised		
civilizer	civiliser		
civilizer's	civiliser's		
civilizers	civilisers		
civilizes	civilises		
civilizing	civilising		
clamor	clamour	clamour	
clamored	clamoured	clamoured	
clamoring	clamouring	clamouring	
clamors	clamours	clamours	
clamour			clamor
clamoured			clamored
clamouring			clamoring
clamours			clamors
clangor	clangour	clangour	
clangour			clangor
clarinetist	clarinettist	clarinettist	
clarinetist's	clarinettist's	clarinettist's	
clarinetists	clarinettists	clarinettists	
classicise		classicize	classicize
classicised		classicized	classicized
classicises		classicizes	classicizes
classicising		classicizing	classicizing
classicize	classicise		
classicized	classicised		
classicizes	classicises		
classicizing	classicising		
cocainise		cocainize	cocainize
cocainised		cocainized	cocainized
cocainises		cocainizes	cocainizes
cocainising		cocainizing	cocainizing
cocainize	cocainise		
cocainized	cocainised		
cocainizes	cocainises		
cocainizing	cocainising		
coeliac			celiac
coeliotomy			celiotomy
coelom			celom
coelom's			celom's
coelomata			celomata
coeloms			celoms
coenacle			cenacle
coenacle's			cenacles
coenesthesia			cenesthesia
coenesthesia's			cenesthesia's
coenesthesias			cenesthesias
coenobite			cenobite
coenobite's			cenobite's
coenobites			cenobites
coenobitic			cenobitic
coenobitical			cenobitical
cognisable		cognizable	cognizable
cognisance		cognizance	cognizance
cognisant		cognizant	cognizant
cognise		cognize	cognize
cognised		cognized	cognized
cognises		cognizes	cognizes
cognising		cognizing	cognizing
cognizable	cognisable		
cognizance	cognisance		
cognizant	cognisant		
cognize	cognise		
cognized	cognised		
cognizes	cognises		
cognizing	cognising		
collateralise		collateralize	collateralize
collateralize	collateralise		
collectivisation		collectivization	collectivization
collectivise		collectivize	collectivize
collectivised		collectivized	collectivized
collectivises		collectivizes	collectivizes
collectivising		collectivizing	collectivizing
collectivization	collectivisation		
collectivize	collectivise		
collectivized	collectivised		
collectivizes	collectivises		
collectivizing	collectivising		
colonisation		colonization	colonization
colonisations		colonizations	colonizations
colonise		colonize	colonize
colonised		colonized	colonized
coloniser		colonizer	colonizer
coloniser's		colonizer's	colonizer's
colonisers		colonizers	colonizers
colonises		colonizes	colonizes
colonising		colonizing	colonizing
colonization	colonisation		
colonizations	colonisations		
colonize	colonise		
colonized	colonised		
colonizer	coloniser		
colonizer's	coloniser's		
colonizers	colonisers		
colonizes	colonises		
colonizing	colonising		
color	colour	colour	
color's	colour's	colour's	
colorable	colourable	colourable	
colorant	colourant	colourant	
colorants	colourants	colourants	
colorblind	colourblind	colourblind	
colorblindness	colourblindness	colourblindness	
colorcast	colourcast	colourcast	
colorcast's	colourcast's	colourcast's	
colorcasting	colourcasting	colourcasting	
colorcasts	colourcasts	colourcasts	
colorectal	colourectal	colourectal	
colored	coloured	coloured	
coloreds	coloureds	coloureds	
colorer	colourer	colourer	
colorer's	colourer's	colourer's	
colorers	colourers	colourers	
colorfast	colourfast	colourfast	
colorfastness	colourfastness	colourfastness	
colorful	colourful	colourful	
colorfully	colourfully	colourfully	
colorfulness	colourfulness	colourfulness	
coloring	colouring	colouring	
colorings	colourings	colourings	
colorist	colourist	colourist	
colorist's	colourist's	colourist's	
coloristic	colouristic	colouristic	
colorists	colourists	colourists	
colorization	colourisation	colourization	
colorize	colourise	colourize	
colorized	colourised	colourized	
colorizes	colourises	colourizes	
colorizing	colourising	colourizing	
colorless	colourless	colourless	
colorlessly	colourlessly	colourlessly	
colorlessness	colourlessness	colourlessness	
colors	colours	colours	
colors's	colours's	colours's	
colorway	colourway	colourway	
colorways	colourways	colourways	
colour			color
colour's			color's
colourable			colorable
colourant			colorant
colourants			colorants
colouration			coloration
colourblind			colorblind
colourblindness			colorblindness
colourcast			colorcast
colourcast's			colorcast's
colourcasting			colorcasting
colourcasts			colorcasts
colourectal			colorectal
coloured			colored
coloureds			coloreds
colourer			colorer
colourer's			colorer's
colourers			colorers
colourfast			colorfast
colourfastness			colorfastness
colourful			colorful
colourfully			colorfully
colourfulness			colorfulness
colouring			coloring
colourings			colorings
colourisation		colourization	colorization
colourise		colourize	colorize
colourised		colourized	colorized
colourises		colourizes	colorizes
colourising		colourizing	colorizing
colourist			colorist
colourist's			colorist's
colouristic			coloristic
colourists			colorists
colourization	colourisation		colorization
colourize	colourise		colorize
colourized	colourised		colorized
colourizes	colourises		colorizes
colourizing	colourising		colorizing
colourless			colorless
colourlessly			colorlessly
colourlessness			colorlessness
colours			colors
colours's			colors's
colourway			colorway
colourways			colorways
commercialisation		commercialization	commercialization
commercialise		commercialize	commercialize
commercialised		commercialized	commercialized
commercialises		commercializes	commercializes
commercialising		commercializing	commercializing
commercialization	commercialisation		
commercialize	commercialise		
commercialized	commercialised		
commercializes	commercialises		
commercializing	commercialising		
communalise		communalize	communalize
communalised		communalized	communalized
communalises		communalizes	communalizes
communalising		communalizing	communalizing
communalize	communalise		
communalized	communalised		
communalizes	communalises		
communalizing	communalising		
communisation		communization	communization
communisation's		communization's	communization's
communisations		communizations	communizations
communise		communize	communize
communised		communized	communized
communises		communizes	communizes
communising		communizing	communizing
communization	communisation		
communization's	communisation's		
communizations	communisations		
communize	communise		
communized	communised		
communizes	communises		
communizing	communising		
compartmentalisation		compartmentalization	compartmentalization
compartmentalise		compartmentalize	compartmentalize
compartmentalised		compartmentalized	compartmentalized
compartmentalises		compartmentalizes	compartmentalizes
compartmentalising		compartmentalizing	compartmentalizing
compartmentalization	compartmentalisation		
compartmentalize	compartmentalise		
compartmentalized	compartmentalised		
compartmentalizes	compartmentalises		
compartmentalizing	compartmentalising		
complementiser		complementizer	complementizer
complementiser's		complementizers	complementizers
complementizer	complementiser		
complementizers	complementiser's		
comprisable		comprizable	comprizable
comprizable	comprisable		
computerisation		computerization	computerization
computerise		computerize	computerize
computerised		computerized	computerized
computerises		computerizes	computerizes
computerising		computerizing	computerizing
computerization	computerisation		
computerize	computerise		
computerized	computerised		
computerizes	computerises		
computerizing	computerising		
concenter	concentre	concentre	
concentered	concentred	concentred	
concentering	concentring	concentring	
concenters	concentres	concentres	
concentre			concenter
concentred			concentered
concentres			concenters
concentring			concentering
conceptualisation		conceptualization	conceptualization
conceptualisations		conceptualizations	conceptualizations
conceptualise		conceptualize	conceptualize
conceptualised		conceptualized	conceptualized
conceptualises		conceptualizes	conceptualizes
conceptualising		conceptualizing	conceptualizing
conceptualization	conceptualisation		
conceptualizations	conceptualisations		
conceptualize	conceptualise		
conceptualized	conceptualised		
conceptualizes	conceptualises		
conceptualizing	conceptualising		
concertise		concertize	concertize
concertised		concertized	concertized
concertises		concertizes	concertizes
concertising		concertizing	concertizing
concertize	concertise		
concertized	concertised		
concertizes	concertises		
concertizing	concertising		
concretise		concretize	concretize
concretised		concretized	concretized
concretises		concretizes	concretizes
concretising		concretizing	concretizing
concretize	concretise		
concretized	concretised		
concretizes	concretises		
concretizing	concretising		
connecter	connector	connector	
connecter's	connector's	connector's	
connecters	connectors	connectors	
connectible	connectable	connectable	
connexion			connection
connexion's			connection's
connexions			connections
containerisation		containerization	containerization
containerise		containerize	containerize
containerised		containerized	containerized
containerises		containerizes	containerizes
containerising		containerizing	containerizing
containerization	containerisation		
containerize	containerise		
containerized	containerised		
containerizes	containerises		
containerizing	containerising		
contemporise		contemporize	contemporize
contemporised		contemporized	contemporized
contemporises		contemporizes	contemporizes
contemporising		contemporizing	contemporizing
contemporize	contemporise		
contemporized	contemporised		
contemporizes	contemporises		
contemporizing	contemporising		
contextualisation		contextualization	contextualization
contextualisations		contextualizations	contextualizations
contextualise		contextualize	contextualize
contextualised		contextualized	contextualized
contextualises		contextualizes	contextualizes
contextualising		contextualizing	contextualizing
contextualization	contextualisation		
contextualizations	contextualisations		
contextualize	contextualise		
contextualized	contextualised		
contextualizes	contextualises		
contextualizing	contextualising		
conventionalisation		conventionalization	conventionalization
conventionalisation's		conventionalization's	conventionalization's
conventionalisations		conventionalizations	conventionalizations
conventionalise		conventionalize	conventionalize
conventionalised		conventionalized	conventionalized
conventionalises		conventionalizes	conventionalizes
conventionalising		conventionalizing	conventionalizing
conventionalization	conventionalisation		
conventionalization's	conventionalisation's		
conventionalizations	conventionalisations		
conventionalize	conventionalise		
conventionalized	conventionalised		
conventionalizes	conventionalises		
conventionalizing	conventionalising		
cooky	cookie	cookie	
cooky's	cookie's	cookie's	
copolymerise		copolymerize	copolymerize
copolymerised		copolymerized	copolymerized
copolymerises		copolymerizes	copolymerizes
copolymerising		copolymerizing	copolymerizing
copolymerize	copolymerise		
copolymerized	copolymerised		
copolymerizes	copolymerises		
copolymerizing	copolymerising		
coranto	couranto	couranto	
corantoes	courantoes/courantos	courantoes/courantos	
corantos	courantoes/courantos	courantoes/courantos	
cosied			cozied
cosier			cozier
cosies			cozies
cosiest			coziest
cosily			cozily
cosiness			coziness
cosmopolitanise		cosmopolitanize	cosmopolitanize
cosmopolitanised		cosmopolitanized	cosmopolitanized
cosmopolitanises		cosmopolitanizes	cosmopolitanizes
cosmopolitanising		cosmopolitanizing	cosmopolitanizing
cosmopolitanize	cosmopolitanise		
cosmopolitanized	cosmopolitanised		
cosmopolitanizes	cosmopolitanises		
cosmopolitanizing	cosmopolitanising		
costumier	costumire	costumire	
costumire			costumier
cosy			cozy
cosy's			cozy's
cosying			cozying
councillor			councilor
councillor's			councilor's
councillors			councilors
councillorship			councilorship
councillorship's			councilorship's
councillorships			councilorships
councilor	councillor	councillor	
councilor's	councillor's	councillor's	
councilors	councillors	councillors	
councilorship	councillorship	councillorship	
councilorship's	councillorship's	councillorship's	
councilorships	councillorships	councillorships	
counseled	counselled	counselled	
counseling	counselling	counselling	
counselings	counsellings	counsellings	
counselled			counseled
counselling			counseling
counsellings			counselings
counsellor			counselor
counsellor's			counselor's
counsellors			counselors
counsellorship			counselorship
counsellorship's			counselorship's
counsellorships			counselorships
counselor	counsellor	counsellor	
counselor's	counsellor's	counsellor's	
counselors	counsellors	counsellors	
counselorship	counsellorship	counsellorship	
counselorship's	counsellorship's	counsellorship's	
counselorships	counsellorships	counsellorships	
couranto			coranto
courantoes			corantoes/corantos
courantos			corantoes/corantos
cozies	cosies	cosies	
cozily	cosily	cosily	
coziness	cosiness	cosiness	
cozy	cosy	cosy	
cozy's	cosy's	cosy's	
cree			cere
cree's			cere's
creeing			cering
crees			ceres
crenellate			crenelate
crenellated			crenelated
crenellates			crenelates
crenellating			crenelating
crenellation			crenelation
crenellations			crenelations
creolisation		creolization	creolization
creolisations		creolizations	creolizations
creolise		creolize	creolize
creolised		creolized	creolized
creolises		creolizes	creolizes
creolising		creolizing	creolizing
creolization	creolisation		
creolizations	creolisations		
creolize	creolise		
creolized	creolised		
creolizes	creolises		
creolizing	creolising		
criminalisation		criminalization	criminalization
criminalisation's		criminalization's	criminalization's
criminalisations		criminalizations	criminalizations
criminalise		criminalize	criminalize
criminalised		criminalized	criminalized
criminalises		criminalizes	criminalizes
criminalising		criminalizing	criminalizing
criminalization	criminalisation		
criminalization's	criminalisation's		
criminalizations	criminalisations		
criminalize	criminalise		
criminalized	criminalised		
criminalizes	criminalises		
criminalizing	criminalising		
criticisable		criticizable	criticizable
criticise		criticize	criticize
criticised		criticized	criticized
criticiser		criticizer	criticizer
criticisers		criticizers	criticizers
criticises		criticizes	criticizes
criticising		criticizing	criticizing
criticizable	criticisable		
criticize	criticise		
criticized	criticised		
criticizer	criticiser		
criticizers	criticisers		
criticizes	criticises		
criticizing	criticising		
crueler	crueller	crueller	
cruelest	cruellest	cruellest	
crueller			crueler
cruellest			cruelest
crystalize	crystallise	crystallize	
crystalized	crystallised	crystallized	
crystalizes	crystallises	crystallizes	
crystalizing	crystallising	crystallizing	
crystallisation		crystallization	crystallization
crystallise		crystallize	crystallize
crystallised		crystallized	crystallized
crystallises		crystallizes	crystallizes
crystallising		crystallizing	crystallizing
crystallization	crystallisation		
crystallize	crystallise		
crystallized	crystallised		
crystallizes	crystallises		
crystallizing	crystallising		
cudgeled	cudgelled	cudgelled	
cudgeling	cudgelling	cudgelling	
cudgelled			cudgeled
cudgelling			cudgeling
cupelation	cupellation	cupellation	
cupellation			cupelation
cupule	cupulae	cupulae	
curarise		curarize	curarize
curarised		curarized	curarized
curarises		curarizes	curarizes
curarising		curarizing	curarizing
curarize	curarise		
curarized	curarised		
curarizes	curarises		
curarizing	curarising		
customisable		customizable	customizable
customisation		customization	customization
customisations		customizations	customizations
customise		customize	customize
customised		customized	customized
customises		customizes	customizes
customising		customizing	customizing
customizable	customisable		
customization	customisation		
customizations	customisations		
customize	customise		
customized	customised		
customizes	customises		
customizing	customising		
cutinise		cutinize	cutinize
cutinised		cutinized	cutinized
cutinises		cutinizes	cutinizes
cutinising		cutinizing	cutinizing
cutinize	cutinise		
cutinized	cutinised		
cutinizes	cutinises		
cutinizing	cutinising		
cymae			cyme
cyme	cymae	cymae	
cypher			cipher
cypher's			cipher's
cyphered			ciphered
cyphering			ciphering
cyphers			ciphers
daedal			dedal
daeva			deva
decagramme			dekagram
decagramme's			dekagram's
decagrammes			dekagrams
decaliter	decalitre	decalitre	
decaliter's	decalitre's	decalitre's	
decaliters	decalitres	decalitres	
decameter	decametre	decametre	
decameter's	decametre's	decametre's	
decameters	decametres	decametres	
decarbonise		decarbonize	decarbonize
decarbonised		decarbonized	decarbonized
decarbonises		decarbonizes	decarbonizes
decarbonising		decarbonizing	decarbonizing
decarbonize	decarbonise		
decarbonized	decarbonised		
decarbonizes	decarbonises		
decarbonizing	decarbonising		
decarburise		decarburize	decarburize
decarburised		decarburized	decarburized
decarburises		decarburizes	decarburizes
decarburising		decarburizing	decarburizing
decarburize	decarburise		
decarburized	decarburised		
decarburizes	decarburises		
decarburizing	decarburising		
decentralisation		decentralization	decentralization
decentralise		decentralize	decentralize
decentralised		decentralized	decentralized
decentralises		decentralizes	decentralizes
decentralising		decentralizing	decentralizing
decentralization	decentralisation		
decentralize	decentralise		
decentralized	decentralised		
decentralizes	decentralises		
decentralizing	decentralising		
decigramme			decigram
decigramme's			decigram's
decigrammes			decigrams
deciliter	decilitre	decilitre	
deciliters	decilitres	decilitres	
decilitre			deciliter
decilitres			deciliters
decimalisation		decimalization	decimalization
decimalisation's		decimalization's	decimalization's
decimalisations		decimalizations	decimalizations
decimalise		decimalize	decimalize
decimalised		decimalized	decimalized
decimalises		decimalizes	decimalizes
decimalising		decimalizing	decimalizing
decimalization	decimalisation		
decimalization's	decimalisation's		
decimalizations	decimalisations		
decimalize	decimalise		
decimalized	decimalised		
decimalizes	decimalises		
decimalizing	decimalising		
decimeter	decimetre	decimetre	
decimeters	decimetres	decimetres	
decimetre			decimeter
decimetres			decimeters
decolonisation		decolonization	decolonization
decolonise		decolonize	decolonize
decolonised		decolonized	decolonized
decolonises		decolonizes	decolonizes
decolonising		decolonizing	decolonizing
decolonization	decolonisation		
decolonize	decolonise		
decolonized	decolonised		
decolonizes	decolonises		
decolonizing	decolonising		
decolorant	decolourant	decolourant	
decolorants	decolourants	decolourants	
decolorize	decolourise	decolourize	
decolorized	decolourised	decolourized	
decolorizes	decolourises	decolourizes	
decolorizing	decolourising	decolourizing	
decolourant			decolorant
decolourants			decolorants
decolourise		decolourize	decolorize
decolourised		decolourized	decolorized
decolourises		decolourizes	decolorizes
decolourising		decolourizing	decolorizing
decolourize	decolourise		decolorize
decolourized	decolourised		decolorized
decolourizes	decolourises		decolorizes
decolourizing	decolourising		decolorizing
decriminalisation		decriminalization	decriminalization
decriminalise		decriminalize	decriminalize
decriminalised		decriminalized	decriminalized
decriminalises		decriminalizes	decriminalizes
decriminalising		decriminalizing	decriminalizing
decriminalization	decriminalisation		
decriminalize	decriminalise		
decriminalized	decriminalised		
decriminalizes	decriminalises		
decriminalizing	decriminalising		
dedal	daedal	daedal	
defence			defense
defence's			defense's
defenced			defensed
defenceless			defenseless
defencelessly			defenselessly
defencelessness			defenselessness
defenceman			defenseman
defenceman's			defenseman's
defencemen			defensemen
defences			defenses
defencing			defensing
defense	defence	defence	
defense's	defence's	defence's	
defensed	defenced	defenced	
defenseless	defenceless	defenceless	
defenselessly	defencelessly	defencelessly	
defenselessness	defencelessness	defencelessness	
defenseman	defenceman	defenceman	
defenseman's	defenceman's	defenceman's	
defensemen	defencemen	defencemen	
defenses	defences	defences	
defensing	defencing	defencing	
dehumanisation		dehumanization	dehumanization
dehumanise		dehumanize	dehumanize
dehumanised		dehumanized	dehumanized
dehumanises		dehumanizes	dehumanizes
dehumanising		dehumanizing	dehumanizing
dehumanization	dehumanisation		
dehumanize	dehumanise		
dehumanized	dehumanised		
dehumanizes	dehumanises		
dehumanizing	dehumanising		
dehypnotise		dehypnotize	dehypnotize
dehypnotised		dehypnotized	dehypnotized
dehypnotises		dehypnotizes	dehypnotizes
dehypnotising		dehypnotizing	dehypnotizing
dehypnotize	dehypnotise		
dehypnotized	dehypnotised		
dehypnotizes	dehypnotises		
dehypnotizing	dehypnotising		
deionise		deionize	deionize
deionised		deionized	deionized
deionises		deionizes	deionizes
deionising		deionizing	deionizing
deionize	deionise		
deionized	deionised		
deionizes	deionises		
deionizing	deionising		
dekagram	decagram	decagram	
dekagram's	decagram's	decagram's	
dekagrams	decagrams	decagrams	
dekaliter	decalitre	decalitre	
dekaliter's	decalitre's	decalitre's	
dekaliters	decalitres	decalitres	
dekameter	decametre	decametre	
dekameter's	decametre's	decametre's	
dekameters	decametres	decametres	
delocalise		delocalize	delocalize
delocalised		delocalized	delocalized
delocalises		delocalizes	delocalizes
delocalising		delocalizing	delocalizing
delocalize	delocalise		
delocalized	delocalised		
delocalizes	delocalises		
delocalizing	delocalising		
demagnetisation		demagnetization	demagnetization
demagnetise		demagnetize	demagnetize
demagnetised		demagnetized	demagnetized
demagnetiser		demagnetizer	demagnetizer
demagnetiser's		demagnetizer's	demagnetizer's
demagnetisers		demagnetizers	demagnetizers
demagnetises		demagnetizes	demagnetizes
demagnetising		demagnetizing	demagnetizing
demagnetization	demagnetisation		
demagnetize	demagnetise		
demagnetized	demagnetised		
demagnetizer	demagnetiser		
demagnetizer's	demagnetiser's		
demagnetizers	demagnetisers		
demagnetizes	demagnetises		
demagnetizing	demagnetising		
demagog	demagogue	demagogue	
demagog's	demagogue's	demagogue's	
demagogry	demagoguery	demagoguery	
demagogs	demagogues	demagogues	
demasculinise		demasculinize	demasculinize
demasculinize	demasculinise		
dematerialise		dematerialize	dematerialize
dematerialised		dematerialized	dematerialized
dematerialises		dematerializes	dematerializes
dematerialising		dematerializing	dematerializing
dematerialize	dematerialise		
dematerialized	dematerialised		
dematerializes	dematerialises		
dematerializing	dematerialising		
demeanor	demeanour	demeanour	
demeanour			demeanor
demilitarisation		demilitarization	demilitarization
demilitarise		demilitarize	demilitarize
demilitarised		demilitarized	demilitarized
demilitarises		demilitarizes	demilitarizes
demilitarising		demilitarizing	demilitarizing
demilitarization	demilitarisation		
demilitarize	demilitarise		
demilitarized	demilitarised		
demilitarizes	demilitarises		
demilitarizing	demilitarising		
demineralisation		demineralization	demineralization
demineralisation's		demineralization's	demineralization's
demineralisations		demineralizations	demineralizations
demineralise		demineralize	demineralize
demineralised		demineralized	demineralized
demineraliser		demineralizer	demineralizer
demineralises		demineralizes	demineralizes
demineralising		demineralizing	demineralizing
demineralization	demineralisation		
demineralization's	demineralisation's		
demineralizations	demineralisations		
demineralize	demineralise		
demineralized	demineralised		
demineralizer	demineraliser		
demineralizes	demineralises		
demineralizing	demineralising		
demobilisation		demobilization	demobilization
demobilise		demobilize	demobilize
demobilised		demobilized	demobilized
demobilises		demobilizes	demobilizes
demobilising		demobilizing	demobilizing
demobilization	demobilisation		
demobilize	demobilise		
demobilized	demobilised		
demobilizes	demobilises		
demobilizing	demobilising		
democratisation		democratization	democratization
democratise		democratize	democratize
democratised		democratized	democratized
democratises		democratizes	democratizes
democratising		democratizing	democratizing
democratization	democratisation		
democratize	democratise		
democratized	democratised		
democratizes	democratises		
democratizing	democratising		
demonetisation		demonetization	demonetization
demonetise		demonetize	demonetize
demonetised		demonetized	demonetized
demonetises		demonetizes	demonetizes
demonetising		demonetizing	demonetizing
demonetization	demonetisation		
demonetize	demonetise		
demonetized	demonetised		
demonetizes	demonetises		
demonetizing	demonetising		
demonisation		demonization	demonization
demonise		demonize	demonize
demonised		demonized	demonized
demonises		demonizes	demonizes
demonising		demonizing	demonizing
demonization	demonisation		
demonize	demonise		
demonized	demonised		
demonizes	demonises		
demonizing	demonising		
demoralisation		demoralization	demoralization
demoralise		demoralize	demoralize
demoralised		demoralized	demoralized
demoraliser		demoralizer	demoralizer
demoraliser's		demoralizer's	demoralizer's
demoralisers		demoralizers	demoralizers
demoralises		demoralizes	demoralizes
demoralising		demoralizing	demoralizing
demoralization	demoralisation		
demoralize	demoralise		
demoralized	demoralised		
demoralizer	demoraliser		
demoralizer's	demoraliser's		
demoralizers	demoralisers		
demoralizes	demoralises		
demoralizing	demoralising		
demythologisation		demythologization	demythologization
demythologisation's		demythologization's	demythologization's
demythologisations		demythologizations	demythologizations
demythologise		demythologize	demythologize
demythologised		demythologized	demythologized
demythologises		demythologizes	demythologizes
demythologising		demythologizing	demythologizing
demythologization	demythologisation		
demythologization's	demythologisation's		
demythologizations	demythologisations		
demythologize	demythologise		
demythologized	demythologised		
demythologizes	demythologises		
demythologizing	demythologising		
denationalisation		denationalization	denationalization
denationalisation's		denationalization's	denationalization's
denationalisations		denationalizations	denationalizations
denationalise		denationalize	denationalize
denationalised		denationalized	denationalized
denationalises		denationalizes	denationalizes
denationalising		denationalizing	denationalizing
denationalization	denationalisation		
denationalization's	denationalisation's		
denationalizations	denationalisations		
denationalize	denationalise		
denationalized	denationalised		
denationalizes	denationalises		
denationalizing	denationalising		
denaturalise		denaturalize	denaturalize
denaturalised		denaturalized	denaturalized
denaturalises		denaturalizes	denaturalizes
denaturalising		denaturalizing	denaturalizing
denaturalize	denaturalise		
denaturalized	denaturalised		
denaturalizes	denaturalises		
denaturalizing	denaturalising		
dentin	dentine	dentine	
denuclearise		denuclearize	denuclearize
denuclearised		denuclearized	denuclearized
denuclearises		denuclearizes	denuclearizes
denuclearising		denuclearizing	denuclearizing
denuclearize	denuclearise		
denuclearized	denuclearised		
denuclearizes	denuclearises		
denuclearizing	denuclearising		
deodorisation		deodorization	deodorization
deodorise		deodorize	deodorize
deodorised		deodorized	deodorized
deodoriser		deodorizer	deodorizer
deodorisers		deodorizers	deodorizers
deodorises		deodorizes	deodorizes
deodorising		deodorizing	deodorizing
deodorization	deodorisation		
deodorize	deodorise		
deodorized	deodorised		
deodorizer	deodoriser		
deodorizers	deodorisers		
deodorizes	deodorises		
deodorizing	deodorising		
deoxidise		deoxidize	deoxidize
deoxidised		deoxidized	deoxidized
deoxidises		deoxidizes	deoxidizes
deoxidising		deoxidizing	deoxidizing
deoxidize	deoxidise		
deoxidized	deoxidised		
deoxidizes	deoxidises		
deoxidizing	deoxidising		
departmentalisation		departmentalization	departmentalization
departmentalise		departmentalize	departmentalize
departmentalised		departmentalized	departmentalized
departmentalises		departmentalizes	departmentalizes
departmentalising		departmentalizing	departmentalizing
departmentalization	departmentalisation		
departmentalize	departmentalise		
departmentalized	departmentalised		
departmentalizes	departmentalises		
departmentalizing	departmentalising		
dependance	dependence	dependence	
dependant			dependent
dependant's			dependent's
dependants			dependents
depersonalisation		depersonalization	depersonalization
depersonalisation's		depersonalization's	depersonalization's
depersonalisations		depersonalizations	depersonalizations
depersonalise		depersonalize	depersonalize
depersonalised		depersonalized	depersonalized
depersonalises		depersonalizes	depersonalizes
depersonalising		depersonalizing	depersonalizing
depersonalization	depersonalisation		
depersonalization's	depersonalisation's		
depersonalizations	depersonalisations		
depersonalize	depersonalise		
depersonalized	depersonalised		
depersonalizes	depersonalises		
depersonalizing	depersonalising		
depolarisation		depolarization	depolarization
depolarisations		depolarizations	depolarizations
depolarise		depolarize	depolarize
depolarised		depolarized	depolarized
depolarises		depolarizes	depolarizes
depolarising		depolarizing	depolarizing
depolarization	depolarisation		
depolarizations	depolarisations		
depolarize	depolarise		
depolarized	depolarised		
depolarizes	depolarises		
depolarizing	depolarising		
depoliticisation		depoliticization	depoliticization
depoliticise		depoliticize	depoliticize
depoliticised		depoliticized	depoliticized
depoliticises		depoliticizes	depoliticizes
depoliticising		depoliticizing	depoliticizing
depoliticization	depoliticisation		
depoliticize	depoliticise		
depoliticized	depoliticised		
depoliticizes	depoliticises		
depoliticizing	depoliticising		
depolymerise		depolymerize	depolymerize
depolymerised		depolymerized	depolymerized
depolymerises		depolymerizes	depolymerizes
depolymerising		depolymerizing	depolymerizing
depolymerize	depolymerise		
depolymerized	depolymerised		
depolymerizes	depolymerises		
depolymerizing	depolymerising		
depressurisation		depressurization	depressurization
depressurise		depressurize	depressurize
depressurised		depressurized	depressurized
depressurises		depressurizes	depressurizes
depressurising		depressurizing	depressurizing
depressurization	depressurisation		
depressurize	depressurise		
depressurized	depressurised		
depressurizes	depressurises		
depressurizing	depressurising		
deputise		deputize	deputize
deputised		deputized	deputized
deputises		deputizes	deputizes
deputising		deputizing	deputizing
deputize	deputise		
deputized	deputised		
deputizes	deputises		
deputizing	deputising		
desalinisation		desalinization	desalinization
desalinise		desalinize	desalinize
desalinised		desalinized	desalinized
desalinises		desalinizes	desalinizes
desalinising		desalinizing	desalinizing
desalinization	desalinisation		
desalinize	desalinise		
desalinized	desalinised		
desalinizes	desalinises		
desalinizing	desalinising		
descendent's	descendant's	descendant's	
descendents	descendants	descendants	
desensitisation		desensitization	desensitization
desensitise		desensitize	desensitize
desensitised		desensitized	desensitized
desensitiser		desensitizer	desensitizer
desensitiser's		desensitizer's	desensitizer's
desensitisers		desensitizers	desensitizers
desensitises		desensitizes	desensitizes
desensitising		desensitizing	desensitizing
desensitization	desensitisation		
desensitize	desensitise		
desensitized	desensitised		
desensitizer	desensitiser		
desensitizer's	desensitiser's		
desensitizers	desensitisers		
desensitizes	desensitises		
desensitizing	desensitising		
desexualise		desexualize	desexualize
desexualised		desexualized	desexualized
desexualises		desexualizes	desexualizes
desexualising		desexualizing	desexualizing
desexualize	desexualise		
desexualized	desexualised		
desexualizes	desexualises		
desexualizing	desexualising		
destabilisation		destabilization	destabilization
destabilise		destabilize	destabilize
destabilised		destabilized	destabilized
destabilises		destabilizes	destabilizes
destabilising		destabilizing	destabilizing
destabilization	destabilisation		
destabilize	destabilise		
destabilized	destabilised		
destabilizes	destabilises		
destabilizing	destabilising		
desulfurize	desulphurise	desulphurize	
desulfurized	desulphurised	desulphurized	
desulfurizes	desulphurises	desulphurizes	
desulfurizing	desulphurising	desulphurizing	
desulphurise		desulphurize	desulfurize
desulphurised		desulphurized	desulfurized
desulphurises		desulphurizes	desulfurizes
desulphurising		desulphurizing	desulfurizing
desulphurize	desulphurise		desulfurize
desulphurized	desulphurised		desulfurized
desulphurizes	desulphurises		desulfurizes
desulphurizing	desulphurising		desulfurizing
detribalise		detribalize	detribalize
detribalised		detribalized	detribalized
detribalises		detribalizes	detribalizes
detribalising		detribalizing	detribalizing
detribalize	detribalise		
detribalized	detribalised		
detribalizes	detribalises		
detribalizing	detribalising		
deva	daeva	daeva	
deviled	devilled	devilled	
deviling	devilling	devilling	
devilled			deviled
devilling			deviling
devitalise		devitalize	devitalize
devitalised		devitalized	devitalized
devitalises		devitalizes	devitalizes
devitalising		devitalizing	devitalizing
devitalize	devitalise		
devitalized	devitalised		
devitalizes	devitalises		
devitalizing	devitalising		
diabolise		diabolize	diabolize
diabolised		diabolized	diabolized
diabolises		diabolizes	diabolizes
diabolising		diabolizing	diabolizing
diabolize	diabolise		
diabolized	diabolised		
diabolizes	diabolises		
diabolizing	diabolising		
dialed	dialled	dialled	
dialer	dialler	dialler	
dialer's	dialler's	dialler's	
dialers	diallers	diallers	
dialing	dialling	dialling	
dialled			dialed
dialler			dialer
dialler's			dialer's
diallers			dialers
dialling			dialing
dialogise		dialogize	dialogize
dialogised		dialogized	dialogized
dialogises		dialogizes	dialogizes
dialogising		dialogizing	dialogizing
dialogize	dialogise		
dialogized	dialogised		
dialogizes	dialogises		
dialogizing	dialogising		
dialogs	dialogues	dialogues	
dialyse			dialyze
dialysed			dialyzed
dialyser			dialyzer
dialyser's			dialyzer's
dialysers			dialyzers
dialysing			dialyzing
dialyze	dialyse	dialyse	
dialyzed	dialysed	dialysed	
dialyzer	dialyser	dialyser	
dialyzer's	dialyser's	dialyser's	
dialyzers	dialysers	dialysers	
dialyzes	dialyses	dialyses	
dialyzing	dialysing	dialysing	
diarrhea	diarrhoea	diarrhoea	
diarrheal	diarrhoeal	diarrhoeal	
diarrheic	diarrhoeic	diarrhoeic	
diarrhoea			diarrhea
diarrhoeal			diarrheal
diarrhoeic			diarrheic
dichotomise		dichotomize	dichotomize
dichotomised		dichotomized	dichotomized
dichotomises		dichotomizes	dichotomizes
dichotomising		dichotomizing	dichotomizing
dichotomize	dichotomise		
dichotomized	dichotomised		
dichotomizes	dichotomises		
dichotomizing	dichotomising		
diecious	dioecious	dioecious	
dieselise		dieselize	dieselize
dieselised		dieselized	dieselized
dieselises		dieselizes	dieselizes
dieselising		dieselizing	dieselizing
dieselize	dieselise		
dieselized	dieselised		
dieselizes	dieselises		
dieselizing	dieselising		
digitalise		digitalize	digitalize
digitalised		digitalized	digitalized
digitalising		digitalizing	digitalizing
digitalize	digitalise		
digitalized	digitalised		
digitalizing	digitalising		
digitisation		digitization	digitization
digitisation's		digitization's	digitization's
digitisations		digitizations	digitizations
digitise		digitize	digitize
digitised		digitized	digitized
digitises		digitizes	digitizes
digitising		digitizing	digitizing
digitization	digitisation		
digitization's	digitisation's		
digitizations	digitisations		
digitize	digitise		
digitized	digitised		
digitizes	digitises		
digitizing	digitising		
diopter	dioptre	dioptre	
diopter's	dioptre's	dioptre's	
diopters	dioptres	dioptres	
dioptre			diopter
dioptre's			diopter's
dioptres			diopters
diphthongise		diphthongize	diphthongize
diphthongised		diphthongized	diphthongized
diphthongises		diphthongizes	diphthongizes
diphthongising		diphthongizing	diphthongizing
diphthongize	diphthongise		
diphthongized	diphthongised		
diphthongizes	diphthongises		
diphthongizing	diphthongising		
discolor	discolour	discolour	
discolored	discoloured	discoloured	
discoloring	discolouring	discolouring	
discolors	discolours	discolours	
discolour			discolor
discolouration			discoloration
discolourations			discolorations
discoloured			discolored
discolouring			discoloring
discolours			discolors
disemboweled	disembowelled	disembowelled	
disemboweling	disembowelling	disembowelling	
disembowelled			disemboweled
disembowelling			disemboweling
disfavor	disfavour	disfavour	
disfavored	disfavoured	disfavoured	
disfavoring	disfavouring	disfavouring	
disfavors	disfavours	disfavours	
disfavour			disfavor
disfavoured			disfavored
disfavouring			disfavoring
disfavours			disfavors
disheveled	dishevelled	dishevelled	
disheveling	dishevelling	dishevelling	
dishevelled			disheveled
dishevelling			disheveling
dishonor	dishonour	dishonour	
dishonorable	dishonourable	dishonourable	
dishonorably	dishonourably	dishonourably	
dishonored	dishonoured	dishonoured	
dishonoring	dishonouring	dishonouring	
dishonors	dishonours	dishonours	
dishonour			dishonor
dishonourable			dishonorable
dishonourably			dishonorably
dishonoured			dishonored
dishonouring			dishonoring
dishonours			dishonors
disillusionise		disillusionize	disillusionize
disillusionised		disillusionized	disillusionized
disillusionises		disillusionizes	disillusionizes
disillusionising		disillusionizing	disillusionizing
disillusionize	disillusionise		
disillusionized	disillusionised		
disillusionizes	disillusionises		
disillusionizing	disillusionising		
disorganisation		disorganization	disorganization
disorganise		disorganize	disorganize
disorganised		disorganized	disorganized
disorganises		disorganizes	disorganizes
disorganising		disorganizing	disorganizing
disorganization	disorganisation		
disorganize	disorganise		
disorganized	disorganised		
disorganizes	disorganises		
disorganizing	disorganising		
disseise		disseize	disseize
disseised		disseized	disseized
disseises		disseizes	disseizes
disseisin			disseizin
disseisin's			disseizin's
disseising		disseizing	disseizing
disseisins			disseizins
disseize	disseise		
disseized	disseised		
disseizes	disseises		
disseizin	disseisin	disseisin	
disseizin's	disseisin's	disseisin's	
disseizing	disseising		
disseizins	disseisins	disseisins	
distill	distil	distil	
distills	distils	distils	
divinise		divinize	divinize
divinised		divinized	divinized
divinises		divinizes	divinizes
divinising		divinizing	divinizing
divinize	divinise		
divinized	divinised		
divinizes	divinises		
divinizing	divinising		
dogmatise		dogmatize	dogmatize
dogmatised		dogmatized	dogmatized
dogmatises		dogmatizes	dogmatizes
dogmatising		dogmatizing	dogmatizing
dogmatize	dogmatise		
dogmatized	dogmatised		
dogmatizes	dogmatises		
dogmatizing	dogmatising		
dollarisation		dollarization	dollarization
dollarisations		dollarizations	dollarizations
dollarization	dollarisation		
dollarizations	dollarisations		
dolor	dolour	dolour	
dolors	dolours	dolours	
dolour			dolor
dolours			dolors
donut	doughnut	doughnut	
donut's	doughnut's	doughnut's	
donuts	doughnuts	doughnuts	
dora	doura	doura	
doura			dora
doweled	dowelled	dowelled	
doweling	dowelling	dowelling	
dowelled			doweled
dowelling			doweling
downdraft	downdraught	downdraught	
downdraught			downdraft
dracaena			dracena
dracaenas			dracenas
dracena	dracaena	dracaena	
dracenas	dracaenas	dracaenas	
draftier	draughtier	draughtier	
draftiest	draughtiest	draughtiest	
draftily	draughtily	draughtily	
draftiness	draughtiness	draughtiness	
draftsman	draughtsman	draughtsman	
draftsman's	draughtsman's	draughtsman's	
draftsmanship	draughtsmanship	draughtsmanship	
draftsmen	draughtsmen	draughtsmen	
draftsmen's	draughtsmen's	draughtsmen's	
draftsperson	draughtsperson	draughtsperson	
draftswoman	draughtswoman	draughtswoman	
draftswomen	draughtswomen	draughtswomen	
drafty	draughty	draughty	
dramatisation		dramatization	dramatization
dramatisations		dramatizations	dramatizations
dramatise		dramatize	dramatize
dramatised		dramatized	dramatized
dramatises		dramatizes	dramatizes
dramatising		dramatizing	dramatizing
dramatization	dramatisation		
dramatizations	dramatisations		
dramatize	dramatise		
dramatized	dramatised		
dramatizes	dramatises		
dramatizing	dramatising		
draught			draft
draught's			draft's
draughted			drafted
draughtier			draftier
draughtiest			draftiest
draughtily			draftily
draughtiness			draftiness
draughting			drafting
draughts			drafts
draughtsman			draftsman
draughtsman's			draftsman's
draughtsmanship			draftsmanship
draughtsmen			draftsmen
draughtsmen's			draftsmen's
draughtsperson			draftsperson
draughtswoman			draftswoman
draughtswomen			draftswomen
draughty			drafty
dreamt			dreamed
driveled	drivelled	drivelled	
driveler	driveller	driveller	
driveler's	driveller's	driveller's	
drivelers	drivellers	drivellers	
driveling	drivelling	drivelling	
drivelled			driveled
driveller			driveler
driveller's			driveler's
drivellers			drivelers
drivelling			driveling
dueled	duelled	duelled	
dueler	dueller	dueller	
dueler's	dueller's	dueller's	
duelers	duellers	duellers	
dueling	duelling	duelling	
duelist	duellist	duellist	
duelist's	duellist's	duellist's	
duelists	duellists	duellists	
duelled			dueled
dueller			dueler
dueller's			dueler's
duellers			duelers
duelling			dueling
duellist			duelist
duellist's			duelist's
duellists			duelists
dyspnea	dyspnoea	dyspnoea	
dyspnea's	dyspnoea's	dyspnoea's	
dyspneas	dyspnoeas	dyspnoeas	
dyspnoea			dyspnea
dyspnoea's			dyspnea's
dyspnoeas			dyspneas
ebonise		ebonize	ebonize
ebonised		ebonized	ebonized
ebonises		ebonizes	ebonizes
ebonising		ebonizing	ebonizing
ebonize	ebonise		
ebonized	ebonised		
ebonizes	ebonises		
ebonizing	ebonising		
economise		economize	economize
economised		economized	economized
economiser		economizer	economizer
economiser's		economizer's	economizer's
economisers		economizers	economizers
economises		economizes	economizes
economising		economizing	economizing
economize	economise		
economized	economised		
economizer	economiser		
economizer's	economiser's		
economizers	economisers		
economizes	economises		
economizing	economising		
ecus	oecus	oecus	
edema	oedema	oedema	
edematous	oedematous	oedematous	
edile	aedile	aedile	
edile's	aedile's	aedile's	
ediles	aediles	aediles	
editorialisation		editorialization	editorialization
editorialisation's		editorialization's	editorialization's
editorialisations		editorializations	editorializations
editorialise		editorialize	editorialize
editorialised		editorialized	editorialized
editorialiser		editorializer	editorializer
editorialiser's		editorializers	editorializers
editorialises		editorializes	editorializes
editorialising		editorializing	editorializing
editorialization	editorialisation		
editorialization's	editorialisation's		
editorializations	editorialisations		
editorialize	editorialise		
editorialized	editorialised		
editorializer	editorialiser		
editorializers	editorialiser's		
editorializes	editorialises		
editorializing	editorialising		
effeminise		effeminize	effeminize
effeminised		effeminized	effeminized
effeminises		effeminizes	effeminizes
effeminising		effeminizing	effeminizing
effeminize	effeminise		
effeminized	effeminised		
effeminizes	effeminises		
effeminizing	effeminising		
egis	aegis	aegis	
egotise		egotize	egotize
egotised		egotized	egotized
egotises		egotizes	egotizes
egotising		egotizing	egotizing
egotize	egotise		
egotized	egotised		
egotizes	egotises		
egotizing	egotising		
elaeoptene			eleoptene
elaeoptene's			eleoptene's
elasticise		elasticize	elasticize
elasticised		elasticized	elasticized
elasticises		elasticizes	elasticizes
elasticising		elasticizing	elasticizing
elasticize	elasticise		
elasticized	elasticised		
elasticizes	elasticises		
elasticizing	elasticising		
electrolyse			electrolyze
electrolysed			electrolyzed
electrolysing			electrolyzing
electrolyze	electrolyse	electrolyse	
electrolyzed	electrolysed	electrolysed	
electrolyzes	electrolyses	electrolyses	
electrolyzing	electrolysing	electrolysing	
elegise		elegize	elegize
elegised		elegized	elegized
elegises		elegizes	elegizes
elegising		elegizing	elegizing
elegize	elegise		
elegized	elegised		
elegizes	elegises		
elegizing	elegising		
eleoptene	elaeoptene	elaeoptene	
eleoptene's	elaeoptene's	elaeoptene's	
emblematise		emblematize	emblematize
emblematised		emblematized	emblematized
emblematises		emblematizes	emblematizes
emblematising		emblematizing	emblematizing
emblematize	emblematise		
emblematized	emblematised		
emblematizes	emblematises		
emblematizing	emblematising		
embolisation		embolization	embolization
embolization	embolisation		
emboweled	embowelled	embowelled	
emboweling	embowelling	embowelling	
embowelled			emboweled
embowelling			emboweling
emotionalise		emotionalize	emotionalize
emotionalised		emotionalized	emotionalized
emotionalises		emotionalizes	emotionalizes
emotionalising		emotionalizing	emotionalizing
emotionalize	emotionalise		
emotionalized	emotionalised		
emotionalizes	emotionalises		
emotionalizing	emotionalising		
empaneled	impanelled	impanelled	
empaneling	impanelling	impanelling	
empanelled			impaneled
empanelling			impaneling
empathise		empathize	empathize
empathised		empathized	empathized
empathises		empathizes	empathizes
empathising		empathizing	empathizing
empathize	empathise		
empathized	empathised		
empathizes	empathises		
empathizing	empathising		
emphasise		emphasize	emphasize
emphasised		emphasized	emphasized
emphasises		emphasizes	emphasizes
emphasising		emphasizing	emphasizing
emphasize	emphasise		
emphasized	emphasised		
emphasizes	emphasises		
emphasizing	emphasising		
employe	employee	employee	
employe's	employee's	employee's	
employes	employees	employees	
enameled	enamelled	enamelled	
enameler	enameller	enameller	
enamelers	enamellers	enamellers	
enameling	enamelling	enamelling	
enamelled			enameled
enameller			enameler
enamellers			enamelers
enamelling			enameling
enamor	enamour	enamour	
enamored	enamoured	enamoured	
enamored's	enamoured's	enamoured's	
enamoreds	enamoureds	enamoureds	
enamoring	enamouring	enamouring	
enamors	enamours	enamours	
enamour			enamor
enamoured			enamored
enamoured's			enamored's
enamoureds			enamoreds
enamouring			enamoring
enamours			enamors
encarnalise		encarnalize	encarnalize
encarnalised		encarnalized	encarnalized
encarnalises		encarnalizes	encarnalizes
encarnalising		encarnalizing	encarnalizing
encarnalize	encarnalise		
encarnalized	encarnalised		
encarnalizes	encarnalises		
encarnalizing	encarnalising		
endameba	endamoeba	endamoeba	
endamebas	endamoebas	endamoebas	
endamoeba			endameba
endamoebas			endamebas
endeavor	endeavour	endeavour	
endeavor's	endeavour's	endeavour's	
endeavored	endeavoured	endeavoured	
endeavoring	endeavouring	endeavouring	
endeavors	endeavours	endeavours	
endeavour			endeavor
endeavour's			endeavor's
endeavoured			endeavored
endeavouring			endeavoring
endeavours			endeavors
energise		energize	energize
energised		energized	energized
energiser		energizer	energizer
energiser's		energizer's	energizer's
energisers		energizers	energizers
energises		energizes	energizes
energising		energizing	energizing
energize	energise		
energized	energised		
energizer	energiser		
energizer's	energiser's		
energizers	energisers		
energizes	energises		
energizing	energising		
enologist	oenologist	oenologist	
enologist's	oenologist's	oenologist's	
enologists	oenologists	oenologists	
enquire		inquire	inquire
enquired		inquired	inquired
enquires		inquires	inquires
enquiries		inquiries	inquiries
enquiring		inquiring	inquiring
enquiry		inquiry	inquiry
enquiry's		inquiry's	inquiry's
enrol			enroll
enroll	enrol	enrol	
enrollment	enrolment	enrolment	
enrollment's	enrolment's	enrolment's	
enrollments	enrolments	enrolments	
enrolls	enrols	enrols	
enrolment			enrollment
enrolment's			enrollment's
enrolments			enrollments
enrols			enrolls
ensepulcher	ensepulchre	ensepulchre	
ensepulcher's	ensepulchre's	ensepulchre's	
ensepulcherred	ensepulchred	ensepulchred	
ensepulcherring	ensepulchring	ensepulchring	
ensepulchers	ensepulchres	ensepulchres	
ensepulchre			ensepulcher
ensepulchre's			ensepulcher's
ensepulchred			ensepulcherred
ensepulchres			ensepulchers
ensepulchring			ensepulcherring
enthral			enthrall
enthrall	enthral	enthral	
enthrallment	enthralment	enthralment	
enthralls	enthrals	enthrals	
enthralment			enthrallment
enthrals			enthralls
entomologise		entomologize	entomologize
entomologised		entomologized	entomologized
entomologises		entomologizes	entomologizes
entomologising		entomologizing	entomologizing
entomologize	entomologise		
entomologized	entomologised		
entomologizes	entomologises		
entomologizing	entomologising		
eolipile	aeolipile	aeolipile	
eolipile's	aeolipile's	aeolipile's	
eolipiles	aeolipiles	aeolipiles	
eolotropic	aeolotropic	aeolotropic	
eonian	aeonian	aeonian	
eonism	aeonism	aeonism	
eonism's	aeonism's	aeonism's	
eonisms	aeonisms	aeonisms	
epaulet	epaulette	epaulette	
epaulets	epaulettes	epaulettes	
epicenter	epicentre	epicentre	
epicenters	epicentres	epicentres	
epicentre			epicenter
epicentres			epicenters
epigaeal			epigeal
epigaeous			epigeous
epigeal	epigaeal	epigaeal	
epigeous	epigaeous	epigaeous	
epigrammatise		epigrammatize	epigrammatize
epigrammatised		epigrammatized	epigrammatized
epigrammatises		epigrammatizes	epigrammatizes
epigrammatising		epigrammatizing	epigrammatizing
epigrammatize	epigrammatise		
epigrammatized	epigrammatised		
epigrammatizes	epigrammatises		
epigrammatizing	epigrammatising		
epilog	epilogue	epilogue	
epilogs	epilogues	epilogues	
epitomise		epitomize	epitomize
epitomised		epitomized	epitomized
epitomises		epitomizes	epitomizes
epitomising		epitomizing	epitomizing
epitomize	epitomise		
epitomized	epitomised		
epitomizes	epitomises		
epitomizing	epitomising		
equaled	equalled	equalled	
equaling	equalling	equalling	
equalisation		equalization	equalization
equalise		equalize	equalize
equalised		equalized	equalized
equaliser		equalizer	equalizer
equaliser's		equalizer's	equalizer's
equalisers		equalizers	equalizers
equalises		equalizes	equalizes
equalising		equalizing	equalizing
equalization	equalisation		
equalize	equalise		
equalized	equalised		
equalizer	equaliser		
equalizer's	equaliser's		
equalizers	equalisers		
equalizes	equalises		
equalizing	equalising		
equalled			equaled
equalling			equaling
erogenic	aerogenic	aerogenic	
erose	aerose	aerose	
ersh	resh	resh	
ert	ret	ret	
erugo	aerugo	aerugo	
erugos	aerugos	aerugos	
esophagi	oesophagi	oesophagi	
esophagitis	oesophagitis	oesophagitis	
esophagus	oesophagus	oesophagus	
esophaguses	oesophagi	oesophagi	
essentialise		essentialize	essentialize
essentialize	essentialise		
esthesia	aesthesia	aesthesia	
esthesia's	aesthesia's	aesthesia's	
esthesias	aesthesias	aesthesias	
esthete	aesthete	aesthete	
esthete's	aesthete's	aesthete's	
esthetes	aesthetes	aesthetes	
esthetic	aesthetic	aesthetic	
esthetician	aesthetician	aesthetician	
esthetician's	aesthetician's	aesthetician's	
estheticians	aestheticians	aestheticians	
esthetics	aesthetics	aesthetics	
estival	aestival	aestival	
estivate	aestivate	aestivate	
estivated	aestivated	aestivated	
estivates	aestivates	aestivates	
estivating	aestivating	aestivating	
estivation	aestivation	aestivation	
estivation's	aestivation's	aestivation's	
estivations	aestivations	aestivations	
estradiol	oestradiol	oestradiol	
estradiol's	oestradiol's	oestradiol's	
estradiols	oestradiols	oestradiols	
estrin	oestrin	oestrin	
estrin's	oestrin's	oestrin's	
estrins	oestrins	oestrins	
estriol	oestriol	oestriol	
estriol's	oestriol's	oestriol's	
estriols	oestriols	oestriols	
estrogen	oestrogen	oestrogen	
estrogen's	oestrogen's	oestrogen's	
estrogenic	oestrogenic	oestrogenic	
estrogens	oestrogens	oestrogens	
estrone	oestrone	oestrone	
estrone's	oestrone's	oestrone's	
estrones	oestrones	oestrones	
estrous	oestrous	oestrous	
estrum	oestrum	oestrum	
estrums	oestrums	oestrums	
estrus	oestrus	oestrus	
estruses	oestruses	oestruses	
eternalise		eternalize	eternalize
eternalised		eternalized	eternalized
eternalises		eternalizes	eternalizes
eternalising		eternalizing	eternalizing
eternalize	eternalise		
eternalized	eternalised		
eternalizes	eternalises		
eternalizing	eternalising		
eternise		eternize	eternize
eternised		eternized	eternized
eternises		eternizes	eternizes
eternising		eternizing	eternizing
eternize	eternise		
eternized	eternised		
eternizes	eternises		
eternizing	eternising		
etherealise		etherealize	etherealize
etherealised		etherealized	etherealized
etherealises		etherealizes	etherealizes
etherealising		etherealizing	etherealizing
etherealize	etherealise		
etherealized	etherealised		
etherealizes	etherealises		
etherealizing	etherealising		
etherise		etherize	etherize
etherised		etherized	etherized
etherises		etherizes	etherizes
etherising		etherizing	etherizing
etherize	etherise		
etherized	etherised		
etherizes	etherises		
etherizing	etherising		
ethicise		ethicize	ethicize
ethicised		ethicized	ethicized
ethicises		ethicizes	ethicizes
ethicising		ethicizing	ethicizing
ethicize	ethicise		
ethicized	ethicised		
ethicizes	ethicises		
ethicizing	ethicising		
etiologically	aetiologically	aetiologically	
etiologies	aetiologies	aetiologies	
etiologist	aetiologist	aetiologist	
etiologists	aetiologist's	aetiologist's	
etiology	aetiology	aetiology	
etymologise		etymologize	etymologize
etymologised		etymologized	etymologized
etymologises		etymologizes	etymologizes
etymologising		etymologizing	etymologizing
etymologize	etymologise		
etymologized	etymologised		
etymologizes	etymologises		
etymologizing	etymologising		
eudaemon			eudemon
eudaemonia			eudemonia
eudaemonism			eudemonism
eudaemonisms			eudemonisms
eudaemons			eudemons
eudemon	eudaemon	eudaemon	
eudemonia	eudaemonia	eudaemonia	
eudemonism	eudaemonism	eudaemonism	
eudemonisms	eudaemonisms	eudaemonisms	
eudemons	eudaemons	eudaemons	
euhemerise		euhemerize	euhemerize
euhemerised		euhemerized	euhemerized
euhemerises		euhemerizes	euhemerizes
euhemerising		euhemerizing	euhemerizing
euhemerize	euhemerise		
euhemerized	euhemerised		
euhemerizes	euhemerises		
euhemerizing	euhemerising		
eulogise		eulogize	eulogize
eulogised		eulogized	eulogized
eulogiser		eulogizer	eulogizer
eulogisers		eulogizers	eulogizers
eulogises		eulogizes	eulogizes
eulogising		eulogizing	eulogizing
eulogize	eulogise		
eulogized	eulogised		
eulogizer	eulogiser		
eulogizers	eulogisers		
eulogizes	eulogises		
eulogizing	eulogising		
eunuchise		eunuchize	eunuchize
eunuchised		eunuchized	eunuchized
eunuchises		eunuchizes	eunuchizes
eunuchising		eunuchizing	eunuchizing
eunuchize	eunuchise		
eunuchized	eunuchised		
eunuchizes	eunuchises		
eunuchizing	eunuchising		
euphemise		euphemize	euphemize
euphemised		euphemized	euphemized
euphemises		euphemizes	euphemizes
euphemising		euphemizing	euphemizing
euphemize	euphemise		
euphemized	euphemised		
euphemizes	euphemises		
euphemizing	euphemising		
euphonise		euphonize	euphonize
euphonised		euphonized	euphonized
euphonises		euphonizes	euphonizes
euphonising		euphonizing	euphonizing
euphonize	euphonise		
euphonized	euphonised		
euphonizes	euphonises		
euphonizing	euphonising		
evangelisation		evangelization	evangelization
evangelisation's		evangelization's	evangelization's
evangelisations		evangelizations	evangelizations
evangelise		evangelize	evangelize
evangelised		evangelized	evangelized
evangeliser		evangelizer	evangelizer
evangeliser's		evangelizer's	evangelizer's
evangelisers		evangelizers	evangelizers
evangelises		evangelizes	evangelizes
evangelising		evangelizing	evangelizing
evangelization	evangelisation		
evangelization's	evangelisation's		
evangelizations	evangelisations		
evangelize	evangelise		
evangelized	evangelised		
evangelizer	evangeliser		
evangelizer's	evangeliser's		
evangelizers	evangelisers		
evangelizes	evangelises		
evangelizing	evangelising		
eviler	eviller	eviller	
evilest	evillest	evillest	
eviller			eviler
evillest			evilest
exorcise		exorcize	
exorcised		exorcized	
exorcises		exorcizes	
exorcising		exorcizing	
exorcize	exorcise		
exorcized	exorcised		
exorcizes	exorcises		
exorcizing	exorcising		
experimentalise		experimentalize	experimentalize
experimentalised		experimentalized	experimentalized
experimentalises		experimentalizes	experimentalizes
experimentalising		experimentalizing	experimentalizing
experimentalize	experimentalise		
experimentalized	experimentalised		
experimentalizes	experimentalises		
experimentalizing	experimentalising		
exsiccatae			exsiccate
exsiccate	exsiccatae	exsiccatae	
extemporisation		extemporization	extemporization
extemporise		extemporize	extemporize
extemporised		extemporized	extemporized
extemporises		extemporizes	extemporizes
extemporising		extemporizing	extemporizing
extemporization	extemporisation		
extemporize	extemporise		
extemporized	extemporised		
extemporizes	extemporises		
extemporizing	extemporising		
exteriorise		exteriorize	exteriorize
exteriorised		exteriorized	exteriorized
exteriorises		exteriorizes	exteriorizes
exteriorising		exteriorizing	exteriorizing
exteriorize	exteriorise		
exteriorized	exteriorised		
exteriorizes	exteriorises		
exteriorizing	exteriorising		
externalisation		externalization	externalization
externalisations		externalizations	externalizations
externalise		externalize	externalize
externalised		externalized	externalized
externalises		externalizes	externalizes
externalising		externalizing	externalizing
externalization	externalisation		
externalizations	externalisations		
externalize	externalise		
externalized	externalised		
externalizes	externalises		
externalizing	externalising		
extoll	extol	extol	
extolls	extols	extols	
eyrie			aerie
eyries			aeries
factorisation		factorization	factorization
factorisation's		factorization's	factorization's
factorisations		factorizations	factorizations
factorise		factorize	factorize
factorised		factorized	factorized
factorises		factorizes	factorizes
factorising		factorizing	factorizing
factorization	factorisation		
factorization's	factorisation's		
factorizations	factorisations		
factorize	factorise		
factorized	factorised		
factorizes	factorises		
factorizing	factorising		
faecal			fecal
faeces			feces
faecula			fecula
faeculence			feculence
fagot	faggot	faggot	
fagot's	faggot's	faggot's	
fagots	faggots	faggots	
faitor	faitour	faitour	
faitors	faitours	faitours	
faitour			faitor
faitours			faitors
familiarisation		familiarization	familiarization
familiarise		familiarize	familiarize
familiarised		familiarized	familiarized
familiarises		familiarizes	familiarizes
familiarising		familiarizing	familiarizing
familiarization	familiarisation		
familiarize	familiarise		
familiarized	familiarised		
familiarizes	familiarises		
familiarizing	familiarising		
fanaticise		fanaticize	fanaticize
fanaticised		fanaticized	fanaticized
fanaticises		fanaticizes	fanaticizes
fanaticising		fanaticizing	fanaticizing
fanaticize	fanaticise		
fanaticized	fanaticised		
fanaticizes	fanaticises		
fanaticizing	fanaticising		
fantasise		fantasize	fantasize
fantasised		fantasized	fantasized
fantasiser		fantasizer	fantasizer
fantasises		fantasizes	fantasizes
fantasising		fantasizing	fantasizing
fantasize	fantasise		
fantasized	fantasised		
fantasizer	fantasiser		
fantasizes	fantasises		
fantasizing	fantasising		
faradise		faradize	faradize
faradised		faradized	faradized
faradises		faradizes	faradizes
faradising		faradizing	faradizing
faradize	faradise		
faradized	faradised		
faradizes	faradises		
faradizing	faradising		
favor	favour	favour	
favorable	favourable	favourable	
favorableness	favourableness	favourableness	
favorableness's	favourableness's	favourableness's	
favorablenesses	favourablenesses	favourablenesses	
favorably	favourably	favourably	
favored	favoured	favoured	
favorer	favourer	favourer	
favorer's	favourer's	favourer's	
favorers	favourers	favourers	
favoring	favouring	favouring	
favorite	favourite	favourite	
favorite's	favourite's	favourite's	
favorites	favourites	favourites	
favoritism	favouritism	favouritism	
favors	favours	favours	
favour			favor
favourable			favorable
favourableness			favorableness
favourableness's			favorableness's
favourablenesses			favorablenesses
favourably			favorably
favoured			favored
favourer			favorer
favourer's			favorer's
favourers			favorers
favouring			favoring
favourite			favorite
favourite's			favorite's
favourites			favorites
favouritism			favoritism
favours			favors
fecal	faecal	faecal	
feces	faeces	faeces	
fecula	faecula	faecula	
feculence	faeculence	faeculence	
federalisation		federalization	federalization
federalise		federalize	federalize
federalised		federalized	federalized
federalises		federalizes	federalizes
federalising		federalizing	federalizing
federalization	federalisation		
federalize	federalise		
federalized	federalised		
federalizes	federalises		
federalizing	federalising		
feer	fere	fere	
feers	feres	feres	
feminisation		feminization	feminization
feminisation's		feminization's	feminization's
feminisations		feminizations	feminizations
feminise		feminize	feminize
feminised		feminized	feminized
feminises		feminizes	feminizes
feminising		feminizing	feminizing
feminization	feminisation		
feminization's	feminisation's		
feminizations	feminisations		
feminize	feminise		
feminized	feminised		
feminizes	feminises		
feminizing	feminising		
fere			feer
feres			feers
ferity	freity	freity	
fertilisable		fertilizable	fertilizable
fertilisation		fertilization	fertilization
fertilise		fertilize	fertilize
fertilised		fertilized	fertilized
fertiliser		fertilizer	fertilizer
fertilisers		fertilizers	fertilizers
fertilises		fertilizes	fertilizes
fertilising		fertilizing	fertilizing
fertilizable	fertilisable		
fertilization	fertilisation		
fertilize	fertilise		
fertilized	fertilised		
fertilizer	fertiliser		
fertilizers	fertilisers		
fertilizes	fertilises		
fertilizing	fertilising		
fervor	fervour	fervour	
fervour			fervor
fetich	fetish	fetish	
fetiches	fetishes	fetishes	
fetiparous	foetiparous	foetiparous	
fetishise		fetishize	fetishize
fetishised		fetishized	fetishized
fetishises		fetishizes	fetishizes
fetishising		fetishizing	fetishizing
fetishize	fetishise		
fetishized	fetishised		
fetishizes	fetishises		
fetishizing	fetishising		
fetor	foetor	foetor	
fetor's	foetor's	foetor's	
fetors	foetors	foetors	
feudalisation		feudalization	feudalization
feudalisation's		feudalization's	feudalization's
feudalisations		feudalizations	feudalizations
feudalise		feudalize	feudalize
feudalised		feudalized	feudalized
feudalises		feudalizes	feudalizes
feudalising		feudalizing	feudalizing
feudalization	feudalisation		
feudalization's	feudalisation's		
feudalizations	feudalisations		
feudalize	feudalise		
feudalized	feudalised		
feudalizes	feudalises		
feudalizing	feudalising		
fiber	fibre	fibre	
fiber's	fibre's	fibre's	
fiberboard	fibreboard	fibreboard	
fibered	fibred	fibred	
fiberfill	fibrefill	fibrefill	
fiberglass	fibreglass	fibreglass	
fibers	fibres	fibres	
fibre			fiber
fibre's			fiber's
fibreboard			fiberboard
fibred			fibered
fibrefill			fiberfill
fibreglass			fiberglass
fibres			fibers
fictionalisation		fictionalization	fictionalization
fictionalisations		fictionalizations	fictionalizations
fictionalise		fictionalize	fictionalize
fictionalised		fictionalized	fictionalized
fictionalises		fictionalizes	fictionalizes
fictionalising		fictionalizing	fictionalizing
fictionalization	fictionalisation		
fictionalizations	fictionalisations		
fictionalize	fictionalise		
fictionalized	fictionalised		
fictionalizes	fictionalises		
fictionalizing	fictionalising		
finalisation		finalization	finalization
finalise		finalize	finalize
finalised		finalized	finalized
finalises		finalizes	finalizes
finalising		finalizing	finalizing
finalization	finalisation		
finalize	finalise		
finalized	finalised		
finalizes	finalises		
finalizing	finalising		
flanneled	flannelled	flannelled	
flannelet	flannelette	flannelette	
flanneling	flannelling	flannelling	
flannelled			flanneled
flannelling			flanneling
flautist			flutist
flautist's			flutist's
flautists			flutists
flavor	flavour	flavour	
flavored	flavoured	flavoured	
flavorful	flavourful	flavourful	
flavoring	flavouring	flavouring	
flavorings	flavourings	flavourings	
flavorless	flavourless	flavourless	
flavors	flavours	flavours	
flavorsome	flavoursome	flavoursome	
flavory	flavoury	flavoury	
flavour			flavor
flavoured			flavored
flavourful			flavorful
flavouring			flavoring
flavourings			flavorings
flavourless			flavorless
flavours			flavors
flavoursome			flavorsome
flavoury			flavory
fluidise		fluidize	fluidize
fluidised		fluidized	fluidized
fluidises		fluidizes	fluidizes
fluidising		fluidizing	fluidizing
fluidize	fluidise		
fluidized	fluidised		
fluidizes	fluidises		
fluidizing	fluidising		
flutist	flautist	flautist	
flutist's	flautist's	flautist's	
flutists	flautists	flautists	
focalisation		focalization	focalization
focalisation's		focalization's	focalization's
focalisations		focalizations	focalizations
focalise		focalize	focalize
focalised		focalized	focalized
focalises		focalizes	focalizes
focalising		focalizing	focalizing
focalization	focalisation		
focalization's	focalisation's		
focalizations	focalisations		
focalize	focalise		
focalized	focalised		
focalizes	focalises		
focalizing	focalising		
foetal			fetal
foetation			fetation
foetation's			fetations
foeticide			feticide
foeticide's			feticide's
foeticides			feticides
foetid			fetid
foetiparous			fetiparous
foetor			fetor
foetor's			fetor's
foetors			fetors
foetus			fetus
foetus's			fetus's
foetuses			fetuses
fogey			fogy
fogey's			fogy's
fogeys			fogies
fontanel	fontanelle	fontanelle	
fontanels	fontanelles	fontanelles	
forb	fourb	fourb	
formae			forme
formalisation		formalization	formalization
formalisations		formalizations	formalizations
formalise		formalize	formalize
formalised		formalized	formalized
formalises		formalizes	formalizes
formalising		formalizing	formalizing
formalization	formalisation		
formalizations	formalisations		
formalize	formalise		
formalized	formalised		
formalizes	formalises		
formalizing	formalising		
forme	formae	formae	
formularise		formularize	formularize
formularised		formularized	formularized
formularises		formularizes	formularizes
formularising		formularizing	formularizing
formularize	formularise		
formularized	formularised		
formularizes	formularises		
formularizing	formularising		
fossae			fosse
fosse	fossae	fossae	
fossilisation		fossilization	fossilization
fossilise		fossilize	fossilize
fossilised		fossilized	fossilized
fossilises		fossilizes	fossilizes
fossilising		fossilizing	fossilizing
fossilization	fossilisation		
fossilize	fossilise		
fossilized	fossilised		
fossilizes	fossilises		
fossilizing	fossilising		
fourb			forb
fractionise		fractionize	fractionize
fractionised		fractionized	fractionized
fractionises		fractionizes	fractionizes
fractionising		fractionizing	fractionizing
fractionize	fractionise		
fractionized	fractionised		
fractionizes	fractionises		
fractionizing	fractionising		
fraena			frena
fraenula			frenula/frenulums
fraenulum			frenulum
fraenulum's			frenulum's
fraenum			frenum
fraenum's			frenum's
fraenums			frenums
frambesia	framboesia	framboesia	
frambesia's	framboesia's	framboesia's	
frambesias	framboesias	framboesias	
framboesia			frambesia
framboesia's			frambesia's
framboesias			frambesias
fraternisation		fraternization	fraternization
fraternise		fraternize	fraternize
fraternised		fraternized	fraternized
fraterniser		fraternizer	fraternizer
fraternisers		fraternizers	fraternizers
fraternises		fraternizes	fraternizes
fraternising		fraternizing	fraternizing
fraternization	fraternisation		
fraternize	fraternise		
fraternized	fraternised		
fraternizer	fraterniser		
fraternizers	fraternisers		
fraternizes	fraternises		
fraternizing	fraternising		
freity			ferity
frena	fraena	fraena	
frenula	fraenula	fraenula	
frenulum	fraenulum	fraenulum	
frenulum's	fraenulum's	fraenulum's	
frenulums	fraenula	fraenula	
frenum	fraenum	fraenum	
frenum's	fraenum's	fraenum's	
frenums	fraenums	fraenums	
frise		frize	frize
frises		frizes	frizes
frisette		frizette	frizette
frisette's		frizette's	frizette's
frisettes		frizettes	frizettes
frivoled	frivolled	frivolled	
frivoling	frivolling	frivolling	
frivolled			frivoled
frivolling			frivoling
frize	frise		
frizes	frises		
frizette	frisette		
frizette's	frisette's		
frizettes	frisettes		
fueled	fuelled	fuelled	
fueler	fueller	fueller	
fueler's	fueller's	fueller's	
fuelers	fuellers	fuellers	
fueling	fuelling	fuelling	
fuelled			fueled
fueller			fueler
fueller's			fueler's
fuellers			fuelers
fuelling			fueling
fulfil			fulfill
fulfill	fulfil	fulfil	
fulfillment	fulfilment	fulfilment	
fulfillment's	fulfilment's	fulfilment's	
fulfills	fulfils	fulfils	
fulfilment			fulfillment
fulfilment's			fulfillment's
fulfils			fulfills
fulgor	fulgour	fulgour	
fulgors	fulgours	fulgours	
fulgour			fulgor
fulgours			fulgors
funneled	funnelled	funnelled	
funneling	funnelling	funnelling	
funnelled			funneled
funnelling			funneling
furor	furore	furore	
furore			furor
furores			furors
furors	furores	furores	
fuze	fuse	fuse	
fuzed	fused	fused	
fuzes	fuses	fuses	
fuzing	fusing	fusing	
gage	gauge	gauge	
gage's	gauge's	gauge's	
gaged	gauged	gauged	
gages	gauges	gauges	
gaging	gauging	gauging	
galvanisation		galvanization	galvanization
galvanise		galvanize	galvanize
galvanised		galvanized	galvanized
galvaniser		galvanizer	galvanizer
galvaniser's		galvanizer's	galvanizer's
galvanisers		galvanizers	galvanizers
galvanises		galvanizes	galvanizes
galvanising		galvanizing	galvanizing
galvanization	galvanisation		
galvanize	galvanise		
galvanized	galvanised		
galvanizer	galvaniser		
galvanizer's	galvaniser's		
galvanizers	galvanisers		
galvanizes	galvanises		
galvanizing	galvanising		
gamboled	gambolled	gambolled	
gamboling	gambolling	gambolling	
gambolled			gamboled
gambolling			gamboling
gaol			jail
gaol's			jail's
gaoled			jailed
gaoler			jailer
gaoler's			jailer's
gaolers			jailers
gaoling			jailing
gaols			jails
gasses	gases	gases	
gauffer	gauffre	gauffre	
gauffre			gauffer
gelatinise		gelatinize	gelatinize
gelatinised		gelatinized	gelatinized
gelatinises		gelatinizes	gelatinizes
gelatinising		gelatinizing	gelatinizing
gelatinize	gelatinise		
gelatinized	gelatinised		
gelatinizes	gelatinises		
gelatinizing	gelatinising		
gemology	gemmology	gemmology	
genealogise		genealogize	genealogize
genealogised		genealogized	genealogized
genealogises		genealogizes	genealogizes
genealogising		genealogizing	genealogizing
genealogize	genealogise		
genealogized	genealogised		
genealogizes	genealogises		
genealogizing	genealogising		
generalisation		generalization	generalization
generalisations		generalizations	generalizations
generalise		generalize	generalize
generalised		generalized	generalized
generalises		generalizes	generalizes
generalising		generalizing	generalizing
generalization	generalisation		
generalizations	generalisations		
generalize	generalise		
generalized	generalised		
generalizes	generalises		
generalizing	generalising		
geologise		geologize	geologize
geologised		geologized	geologized
geologises		geologizes	geologizes
geologising		geologizing	geologizing
geologize	geologise		
geologized	geologised		
geologizes	geologises		
geologizing	geologising		
geometrise		geometrize	geometrize
geometrised		geometrized	geometrized
geometrises		geometrizes	geometrizes
geometrising		geometrizing	geometrizing
geometrize	geometrise		
geometrized	geometrised		
geometrizes	geometrises		
geometrizing	geometrising		
gerenuk	greenuk	greenuk	
gey	goey	goey	
ghettoisation		ghettoization	ghettoization
ghettoisation's		ghettoization's	ghettoization's
ghettoisations		ghettoizations	ghettoizations
ghettoise		ghettoize	ghettoize
ghettoised		ghettoized	ghettoized
ghettoises		ghettoizes	ghettoizes
ghettoising		ghettoizing	ghettoizing
ghettoization	ghettoisation		
ghettoization's	ghettoisation's		
ghettoizations	ghettoisations		
ghettoize	ghettoise		
ghettoized	ghettoised		
ghettoizes	ghettoises		
ghettoizing	ghettoising		
gigagramme			gigagram
gigagrammes			gigagrams
gigameter	gigametre	gigametre	
gigameters	gigametres	gigametres	
gigametre			gigameter
gigametres			gigameters
glamor	glamour	glamour	
glamorisation		glamorization	glamorization
glamorise		glamorize	glamorize
glamorised		glamorized	glamorized
glamoriser		glamorizer	glamorizer
glamoriser's		glamorizer's	glamorizer's
glamorisers		glamorizers	glamorizers
glamorises		glamorizes	glamorizes
glamorising		glamorizing	glamorizing
glamorization	glamorisation		
glamorize	glamorise		
glamorized	glamorised		
glamorizer	glamoriser		
glamorizer's	glamoriser's		
glamorizers	glamorisers		
glamorizes	glamorises		
glamorizing	glamorising		
glamors	glamours	glamours	
glamourization	glamorisation	glamorization	
glamourize	glamorise		
glamourized	glamorised		
glamourizer	glamoriser	glamorizer	
glamourizer's	glamoriser's	glamorizer's	
glamourizers	glamorisers	glamorizers	
glamourizes	glamorises		
glamourizing	glamorising		
glebae			glebe
glebe	glebae	glebae	
globalisation		globalization	globalization
globalisation's		globalization's	globalization's
globalise		globalize	globalize
globalised		globalized	globalized
globalises		globalizes	globalizes
globalising		globalizing	globalizing
globalization	globalisation		
globalization's	globalisation's		
globalize	globalise		
globalized	globalised		
globalizes	globalises		
globalizing	globalising		
glutaeal			gluteal
glutaei			glutei
glutaeus			gluteus
glutei	glutaei	glutaei	
gluteus	glutaeus	glutaeus	
gluttonise		gluttonize	gluttonize
gluttonised		gluttonized	gluttonized
gluttonises		gluttonizes	gluttonizes
gluttonising		gluttonizing	gluttonizing
gluttonize	gluttonise		
gluttonized	gluttonised		
gluttonizes	gluttonises		
gluttonizing	gluttonising		
glycerin	glycerine	glycerine	
goey			gey
goiter	goitre	goitre	
goiters	goitres	goitres	
goitre			goiter
goitres			goiters
gonorrhea	gonorrhoea	gonorrhoea	
gonorrheal	gonorrhoeal	gonorrhoeal	
gonorrhoea			gonorrhea
gonorrhoeal			gonorrheal
goodby	goodbye	goodbye	
goodbys	goodbyes	goodbyes	
gora	goura	goura	
gormandise		gormandize	gormandize
gormandised		gormandized	gormandized
gormandiser		gormandizer	gormandizer
gormandisers		gormandizers	gormandizers
gormandises		gormandizes	gormandizes
gormandising		gormandizing	gormandizing
gormandism	gourmandism	gourmandism	
gormandism's	gourmandism's	gourmandism's	
gormandisms	gourmandisms	gourmandisms	
gormandize	gormandise		
gormandized	gormandised		
gormandizer	gormandiser		
gormandizers	gormandisers		
gormandizes	gormandises		
gormandizing	gormandising		
goura			gora
gourmandise		gourmandize	gourmandize
gourmandised		gourmandized	gourmandized
gourmandises		gourmandizes	gourmandizes
gourmandising		gourmandizing	gourmandizing
gourmandism			gormandism
gourmandism's			gormandism's
gourmandisms			gormandisms
gourmandize	gourmandise		
gourmandized	gourmandised		
gourmandizes	gourmandises		
gourmandizing	gourmandising		
gramme			gram
grammes			grams
grangerise		grangerize	grangerize
grangerised		grangerized	grangerized
grangerises		grangerizes	grangerizes
grangerising		grangerizing	grangerizing
grangerize	grangerise		
grangerized	grangerised		
grangerizes	grangerises		
grangerizing	grangerising		
graphitise		graphitize	graphitize
graphitised		graphitized	graphitized
graphitises		graphitizes	graphitizes
graphitising		graphitizing	graphitizing
graphitize	graphitise		
graphitized	graphitised		
graphitizes	graphitises		
graphitizing	graphitising		
graveled	gravelled	gravelled	
graveling	gravelling	gravelling	
gravelled			graveled
gravelling			graveling
gray	grey	grey	
gray's	grey's	grey's	
grayed	greyed	greyed	
grayer	greyer	greyer	
grayest	greyest	greyest	
graying	greying	greying	
grayish	greyish	greyish	
grayness	greyness	greyness	
grays	greys	greys	
greenuk			gerenuk
greyish			grayish
greyness			grayness
groveled	grovelled	grovelled	
groveler	groveller	groveller	
groveler's	groveller's	groveller's	
grovelers	grovellers	grovellers	
groveling	grovelling	grovelling	
grovelingly	grovellingly	grovellingly	
grovelled			groveled
groveller			groveler
groveller's			groveler's
grovellers			grovelers
grovelling			groveling
grovellingly			grovelingly
groyne			groin
groynes			groins
grueling	gruelling	gruelling	
gruelingly	gruellingly	gruellingly	
gruelling			grueling
gruellingly			gruelingly
gutturalise		gutturalize	gutturalize
gutturalised		gutturalized	gutturalized
gutturalises		gutturalizes	gutturalizes
gutturalising		gutturalizing	gutturalizing
gutturalize	gutturalise		
gutturalized	gutturalised		
gutturalizes	gutturalises		
gutturalizing	gutturalising		
gynaecic			gynecic
gynaecocracies			gynecocracies
gynaecocracy			gynecocracy
gynaecocracy's			gynecocracy's
gynaecoid			gynecoid
gynaecologic			gynecologic
gynaecological			gynecological
gynaecologist			gynecologist
gynaecologist's			gynecologist's
gynaecologists			gynecologists
gynaecology			gynecology
gynaecomastia			gynecomastia
gynaecomastia's			gynecomastia's
gynaecomastias			gynecomastias
gynecic	gynaecic	gynaecic	
gynecocracies	gynaecocracies	gynaecocracies	
gynecocracy	gynaecocracy	gynaecocracy	
gynecocracy's	gynaecocracy's	gynaecocracy's	
gynecoid	gynaecoid	gynaecoid	
gynecologic	gynaecologic	gynaecologic	
gynecological	gynaecological	gynaecological	
gynecologist	gynaecologist	gynaecologist	
gynecologist's	gynaecologist's	gynaecologist's	
gynecologists	gynaecologists	gynaecologists	
gynecology	gynaecology	gynaecology	
gynecomastia	gynaecomastia	gynaecomastia	
gynecomastia's	gynaecomastia's	gynaecomastia's	
gynecomastias	gynaecomastias	gynaecomastias	
gyrostabiliser		gyrostabilizer	gyrostabilizer
gyrostabiliser's		gyrostabilizer's	gyrostabilizer's
gyrostabilisers		gyrostabilizers	gyrostabilizers
gyrostabilizer	gyrostabiliser		
gyrostabilizer's	gyrostabiliser's		
gyrostabilizers	gyrostabilisers		
haem			heme
haemachrome			hemachrome
haemachrome's			hemachrome's
haemagglutinate			hemagglutinate
haemal			hemal
haemangioma			hemangioma
haemangioma's			hemangioma's
haemangiomas			hemangiomas
haematic			hematic
haematin			hematin
haematin's			hematin's
haematinic			hematinic
haematinic's			hematinic's
haematinics			hematinics
haematins			hematins
haematite			hematite
haematites			hematites
haematoblast			hematoblast
haematoblast's			hematoblast's
haematoblasts			hematoblasts
haematocele			hematocele
haematoceles			hematocele's
haematocryal			hematocryal
haematogeneses			hematogeneses
haematogenesis			hematogenesis
haematogenesis's			hematogenesis's
haematogenous			hematogenous
haematoid			hematoid
haematologic			hematologic
haematological			hematological
haematologist			hematologist
haematologist's			hematologist's
haematologists			hematologists
haematology			hematology
haematoma			hematoma
haematoma's			hematoma's
haematomas			hematomas
haematomata			hematomata
haematopoieses			hematopoieses
haematopoiesis			hematopoiesis
haematosis			hematosis
haematosis's			hematosis's
haematothermal			hematothermal
haematoxylin			hematoxylin
haematoxylin's			hematoxylin's
haematoxylins			hematoxylins
haematozoa			hematozoa
haematozoon			hematozoon
haematozoon's			hematozoon's
haematuria			hematuria
haematuria's			hematuria's
haematurias			hematurias
haemic			hemic
haemin			hemin
haemin's			hemin's
haemins			hemins
haemocyte			hemocyte
haemocyte's			hemocyte's
haemocytes			hemocytes
haemodialyses			hemodialyses
haemodialysis			hemodialysis
haemodialysis's			hemodialysis's
haemoglobin			hemoglobin
haemoid			hemoid
haemolysin			hemolysin
haemolysin's			hemolysin's
haemolysis			hemolysis
haemophilia			hemophilia
haemophiliac			hemophiliac
haemophiliac's			hemophiliac's
haemophiliacs			hemophiliacs
haemophilic			hemophilic
haemorrhage			hemorrhage
haemorrhaged			hemorrhaged
haemorrhages			hemorrhages
haemorrhaging			hemorrhaging
haemorrhoid			hemorrhoid
haemorrhoidal			hemorrhoidal
haemorrhoidectomy			hemorrhoidectomy
haemorrhoidectomy's			hemorrhoidectomies
haemorrhoids			hemorrhoids
haemostases			hemostases
haemostasis			hemostasis
haemostasis's			hemostasis's
haemostatic			hemostatic
haeredes			heredes
handseled	handselled	handselled	
handseling	handselling	handselling	
handselled			handseled
handselling			handseling
hanseled	hanselled	hanselled	
hanseling	hanselling	hanselling	
hanselled			hanseled
hanselling			hanseling
harbor	harbour	harbour	
harbor's	harbour's	harbour's	
harborage	harbourage	harbourage	
harborage's	harbourage's	harbourage's	
harborages	harbourages	harbourages	
harbored	harboured	harboured	
harborer	harbourer	harbourer	
harborer's	harbourer's	harbourer's	
harborers	harbourers	harbourers	
harboring	harbouring	harbouring	
harbors	harbours	harbours	
harbour			harbor
harbour's			harbor's
harbourage			harborage
harbourage's			harborage's
harbourages			harborages
harboured			harbored
harbourer			harborer
harbourer's			harborer's
harbourers			harborers
harbouring			harboring
harbours			harbors
harmonisation		harmonization	harmonization
harmonise		harmonize	harmonize
harmonised		harmonized	harmonized
harmoniser		harmonizer	harmonizer
harmoniser's		harmonizer's	harmonizer's
harmonisers		harmonizers	harmonizers
harmonises		harmonizes	harmonizes
harmonising		harmonizing	harmonizing
harmonization	harmonisation		
harmonize	harmonise		
harmonized	harmonised		
harmonizer	harmoniser		
harmonizer's	harmoniser's		
harmonizers	harmonisers		
harmonizes	harmonises		
harmonizing	harmonising		
hatcheled	hatchelled	hatchelled	
hatcheling	hatchelling	hatchelling	
hatchelled			hatcheled
hatchelling			hatcheling
heathenise		heathenize	heathenize
heathenised		heathenized	heathenized
heathenises		heathenizes	heathenizes
heathenising		heathenizing	heathenizing
heathenize	heathenise		
heathenized	heathenised		
heathenizes	heathenises		
heathenizing	heathenising		
hectogramme			hectogram
hectogrammes			hectograms
hectoliter	hectolitre	hectolitre	
hectoliter's	hectolitre's	hectolitre's	
hectoliters	hectolitres	hectolitres	
hectolitre			hectoliter
hectolitre's			hectoliter's
hectolitres			hectoliters
hectometer	hectometre	hectometre	
hectometers	hectometres	hectometres	
hectometre			hectometer
hectometres			hectometers
hemachrome	haemachrome	haemachrome	
hemachrome's	haemachrome's	haemachrome's	
hemagglutinate	haemagglutinate	haemagglutinate	
hemal	haemal	haemal	
hemangioma	haemangioma	haemangioma	
hemangioma's	haemangioma's	haemangioma's	
hemangiomas	haemangiomas	haemangiomas	
hematic	haematic	haematic	
hematin	haematin	haematin	
hematin's	haematin's	haematin's	
hematinic	haematinic	haematinic	
hematinic's	haematinic's	haematinic's	
hematinics	haematinics	haematinics	
hematins	haematins	haematins	
hematite	haematite	haematite	
hematites	haematites	haematites	
hematoblast	haematoblast	haematoblast	
hematoblast's	haematoblast's	haematoblast's	
hematoblasts	haematoblasts	haematoblasts	
hematocele	haematocele	haematocele	
hematocele's	haematoceles	haematoceles	
hematocryal	haematocryal	haematocryal	
hematogeneses	haematogeneses	haematogeneses	
hematogenesis	haematogenesis	haematogenesis	
hematogenesis's	haematogenesis's	haematogenesis's	
hematogenous	haematogenous	haematogenous	
hematoid	haematoid	haematoid	
hematologic	haematologic	haematologic	
hematological	haematological	haematological	
hematologist	haematologist	haematologist	
hematologist's	haematologist's	haematologist's	
hematologists	haematologists	haematologists	
hematology	haematology	haematology	
hematoma	haematoma	haematoma	
hematoma's	haematoma's	haematoma's	
hematomas	haematomas	haematomas	
hematomata	haematomata	haematomata	
hematopoieses	haematopoieses	haematopoieses	
hematopoiesis	haematopoiesis	haematopoiesis	
hematosis	haematosis	haematosis	
hematosis's	haematosis's	haematosis's	
hematothermal	haematothermal	haematothermal	
hematoxylin	haematoxylin	haematoxylin	
hematoxylin's	haematoxylin's	haematoxylin's	
hematoxylins	haematoxylins	haematoxylins	
hematozoa	haematozoa	haematozoa	
hematozoon	haematozoon	haematozoon	
hematozoon's	haematozoon's	haematozoon's	
hematuria	haematuria	haematuria	
hematuria's	haematuria's	haematuria's	
hematurias	haematurias	haematurias	
heme	haem	haem	
hemic	haemic	haemic	
hemin	haemin	haemin	
hemin's	haemin's	haemin's	
hemins	haemins	haemins	
hemocyte	haemocyte	haemocyte	
hemocyte's	haemocyte's	haemocyte's	
hemocytes	haemocytes	haemocytes	
hemodialyses	haemodialyses	haemodialyses	
hemodialysis	haemodialysis	haemodialysis	
hemodialysis's	haemodialysis's	haemodialysis's	
hemoglobin	haemoglobin	haemoglobin	
hemoid	haemoid	haemoid	
hemolysin	haemolysin	haemolysin	
hemolysin's	haemolysin's	haemolysin's	
hemolysis	haemolysis	haemolysis	
hemophilia	haemophilia	haemophilia	
hemophiliac	haemophiliac	haemophiliac	
hemophiliac's	haemophiliac's	haemophiliac's	
hemophiliacs	haemophiliacs	haemophiliacs	
hemophilic	haemophilic	haemophilic	
hemorrhage	haemorrhage	haemorrhage	
hemorrhaged	haemorrhaged	haemorrhaged	
hemorrhages	haemorrhages	haemorrhages	
hemorrhaging	haemorrhaging	haemorrhaging	
hemorrhoid	haemorrhoid	haemorrhoid	
hemorrhoidal	haemorrhoidal	haemorrhoidal	
hemorrhoidectomies	haemorrhoidectomy's	haemorrhoidectomy's	
hemorrhoidectomy	haemorrhoidectomy	haemorrhoidectomy	
hemorrhoids	haemorrhoids	haemorrhoids	
hemostases	haemostases	haemostases	
hemostasis	haemostasis	haemostasis	
hemostasis's	haemostasis's	haemostasis's	
hemostatic	haemostatic	haemostatic	
heredes	haeredes	haeredes	
hetaerism			heterism
heterecious	heteroecious	heteroecious	
heterism	hetaerism	hetaerism	
heteroecious			heterecious
hiccupped	hiccuped	hiccuped	hiccuped
hiccupping	hiccuping	hiccuping	hiccuping
hierarchise		hierarchize	hierarchize
hierarchize	hierarchise		
homoeopath			homeopath
homoeopath's			homeopath's
homoeopathic			homeopathic
homoeopathically			homeopathically
homoeopathist			homeopathist
homoeopathist's			homeopathist's
homoeopathists			homeopathists
homoeopaths			homeopaths
homoeopathy			homeopathy
homoeopathy's			homeopathy's
homoeostasis			homeostasis
homoeostatic			homeostatic
homogenisation		homogenization	homogenization
homogenise		homogenize	homogenize
homogenised		homogenized	homogenized
homogeniser		homogenizer	homogenizer
homogeniser's		homogenizer's	homogenizer's
homogenisers		homogenizers	homogenizers
homogenises		homogenizes	homogenizes
homogenising		homogenizing	homogenizing
homogenization	homogenisation		
homogenize	homogenise		
homogenized	homogenised		
homogenizer	homogeniser		
homogenizer's	homogeniser's		
homogenizers	homogenisers		
homogenizes	homogenises		
homogenizing	homogenising		
homolog	homologue	homologue	
homolog's	homologue's	homologue's	
homologise		homologize	homologize
homologised		homologized	homologized
homologises		homologizes	homologizes
homologising		homologizing	homologizing
homologize	homologise		
homologized	homologised		
homologizes	homologises		
homologizing	homologising		
homologs	homologues	homologues	
honor	honour	honour	
honor's	honour's	honour's	
honorable	honourable	honourable	
honorableness	honourableness	honourableness	
honorably	honourably	honourably	
honored	honoured	honoured	
honoree	honouree	honouree	
honoree's	honouree's	honouree's	
honorees	honourees	honourees	
honorer	honourer	honourer	
honorers	honourers	honourers	
honoring	honouring	honouring	
honors	honours	honours	
honour			honor
honour's			honor's
honourable			honorable
honourableness			honorableness
honourably			honorably
honoured			honored
honouree			honoree
honouree's			honoree's
honourees			honorees
honourer			honorer
honourers			honorers
honouring			honoring
honours			honors
hoorah	hurrah	hurrah	
hoorahed	hurrahed	hurrahed	
hoorahing	hurrahing	hurrahing	
hoorahs	hurrahs	hurrahs	
hospitalisation		hospitalization	hospitalization
hospitalisations		hospitalizations	hospitalizations
hospitalise		hospitalize	hospitalize
hospitalised		hospitalized	hospitalized
hospitalises		hospitalizes	hospitalizes
hospitalising		hospitalizing	hospitalizing
hospitalization	hospitalisation		
hospitalizations	hospitalisations		
hospitalize	hospitalise		
hospitalized	hospitalised		
hospitalizes	hospitalises		
hospitalizing	hospitalising		
houseled	houselled	houselled	
houseling	houselling	houselling	
houselled			houseled
houselling			houseling
humanisation		humanization	humanization
humanise		humanize	humanize
humanised		humanized	humanized
humaniser		humanizer	humanizer
humanisers		humanizers	humanizers
humanises		humanizes	humanizes
humanising		humanizing	humanizing
humanization	humanisation		
humanize	humanise		
humanized	humanised		
humanizer	humaniser		
humanizers	humanisers		
humanizes	humanises		
humanizing	humanising		
humor	humour	humour	
humored	humoured	humoured	
humoring	humouring	humouring	
humorless	humourless	humourless	
humorlessness	humourlessness	humourlessness	
humors	humours	humours	
humour			humor
humoured			humored
humouring			humoring
humourless			humorless
humourlessness			humorlessness
humours			humors
hybridisation		hybridization	hybridization
hybridise		hybridize	hybridize
hybridised		hybridized	hybridized
hybridiser		hybridizer	hybridizer
hybridiser's		hybridizer's	hybridizer's
hybridisers		hybridizers	hybridizers
hybridises		hybridizes	hybridizes
hybridising		hybridizing	hybridizing
hybridization	hybridisation		
hybridize	hybridise		
hybridized	hybridised		
hybridizer	hybridiser		
hybridizer's	hybridiser's		
hybridizers	hybridisers		
hybridizes	hybridises		
hybridizing	hybridising		
hydrocele	hydrocoele	hydrocoele	
hydrocoele			hydrocele
hydrogenise		hydrogenize	hydrogenize
hydrogenised		hydrogenized	hydrogenized
hydrogenises		hydrogenizes	hydrogenizes
hydrogenising		hydrogenizing	hydrogenizing
hydrogenize	hydrogenise		
hydrogenized	hydrogenised		
hydrogenizes	hydrogenises		
hydrogenizing	hydrogenising		
hydrolysate		hydrolyzate	hydrolyzate
hydrolysates		hydrolyzates	hydrolyzates
hydrolysation		hydrolyzation	hydrolyzation
hydrolysation's		hydrolyzations	hydrolyzations
hydrolyse			hydrolyze
hydrolysed			hydrolyzed
hydrolysing			hydrolyzing
hydrolyzate	hydrolysate		
hydrolyzates	hydrolysates		
hydrolyzation	hydrolysation		
hydrolyzations	hydrolysation's		
hydrolyze	hydrolyse	hydrolyse	
hydrolyzed	hydrolysed	hydrolysed	
hydrolyzes	hydrolyses	hydrolyses	
hydrolyzing	hydrolysing	hydrolysing	
hypaesthesia			hypesthesia
hypaesthesia's			hypesthesia's
hypaesthesias			hypesthesias
hypaethral			hypethral
hyperaemia			hyperemia
hyperaemia's			hyperemia's
hyperaemias			hyperemias
hyperaesthesia			hyperesthesia
hyperaesthesia's			hyperesthesia's
hyperaesthesias			hyperesthesias
hyperbolise		hyperbolize	hyperbolize
hyperbolised		hyperbolized	hyperbolized
hyperbolises		hyperbolizes	hyperbolizes
hyperbolising		hyperbolizing	hyperbolizing
hyperbolize	hyperbolise		
hyperbolized	hyperbolised		
hyperbolizes	hyperbolises		
hyperbolizing	hyperbolising		
hyperemia	hyperaemia	hyperaemia	
hyperemia's	hyperaemia's	hyperaemia's	
hyperemias	hyperaemias	hyperaemias	
hyperesthesia	hyperaesthesia	hyperaesthesia	
hyperesthesia's	hyperaesthesia's	hyperaesthesia's	
hyperesthesias	hyperaesthesias	hyperaesthesias	
hyperglycaemic			hyperglycemic
hyperglycemic	hyperglycaemic	hyperglycaemic	
hypersensitise		hypersensitize	hypersensitize
hypersensitised		hypersensitized	hypersensitized
hypersensitises		hypersensitizes	hypersensitizes
hypersensitising		hypersensitizing	hypersensitizing
hypersensitize	hypersensitise		
hypersensitized	hypersensitised		
hypersensitizes	hypersensitises		
hypersensitizing	hypersensitising		
hypesthesia	hypaesthesia	hypaesthesia	
hypesthesia's	hypaesthesia's	hypaesthesia's	
hypesthesias	hypaesthesias	hypaesthesias	
hypethral	hypaethral	hypaethral	
hypnotisable		hypnotizable	hypnotizable
hypnotisation		hypnotization	hypnotization
hypnotisation's		hypnotization's	hypnotization's
hypnotise		hypnotize	hypnotize
hypnotised		hypnotized	hypnotized
hypnotiser		hypnotizer	hypnotizer
hypnotiser's		hypnotizer's	hypnotizer's
hypnotisers		hypnotizers	hypnotizers
hypnotises		hypnotizes	hypnotizes
hypnotising		hypnotizing	hypnotizing
hypnotizable	hypnotisable		
hypnotization	hypnotisation		
hypnotization's	hypnotisation's		
hypnotize	hypnotise		
hypnotized	hypnotised		
hypnotizer	hypnotiser		
hypnotizer's	hypnotiser's		
hypnotizers	hypnotisers		
hypnotizes	hypnotises		
hypnotizing	hypnotising		
hypocenter	hypocentre	hypocentre	
hypocenter's	hypocentre's	hypocentre's	
hypocenters	hypocentres	hypocentres	
hypocentre			hypocenter
hypocentre's			hypocenter's
hypocentres			hypocenters
hypogaea			hypogea
hypogaeal			hypogeal
hypogaeous			hypogeous
hypogaeum			hypogeum
hypogea	hypogaea	hypogaea	
hypogeal	hypogaeal	hypogaeal	
hypogeous	hypogaeous	hypogaeous	
hypogeum	hypogaeum	hypogaeum	
hyposensitise		hyposensitize	hyposensitize
hyposensitize	hyposensitise		
hypostasise		hypostasize	hypostasize
hypostasised		hypostasized	hypostasized
hypostasises		hypostasizes	hypostasizes
hypostasising		hypostasizing	hypostasizing
hypostasize	hypostasise		
hypostasized	hypostasised		
hypostasizes	hypostasises		
hypostasizing	hypostasising		
hypostatise		hypostatize	hypostatize
hypostatised		hypostatized	hypostatized
hypostatises		hypostatizes	hypostatizes
hypostatising		hypostatizing	hypostatizing
hypostatize	hypostatise		
hypostatized	hypostatised		
hypostatizes	hypostatises		
hypostatizing	hypostatising		
hypothesise		hypothesize	hypothesize
hypothesised		hypothesized	hypothesized
hypothesises		hypothesizes	hypothesizes
hypothesising		hypothesizing	hypothesizing
hypothesize	hypothesise		
hypothesized	hypothesised		
hypothesizes	hypothesises		
hypothesizing	hypothesising		
hypoxaemia			hypoxemia
hypoxaemias			hypoxemias
hypoxemia	hypoxaemia	hypoxaemia	
hypoxemias	hypoxaemias	hypoxaemias	
hysterectomise		hysterectomize	hysterectomize
hysterectomised		hysterectomized	hysterectomized
hysterectomises		hysterectomizes	hysterectomizes
hysterectomising		hysterectomizing	hysterectomizing
hysterectomize	hysterectomise		
hysterectomized	hysterectomised		
hysterectomizes	hysterectomises		
hysterectomizing	hysterectomising		
idealisation		idealization	idealization
idealisations		idealizations	idealizations
idealise		idealize	idealize
idealised		idealized	idealized
idealiser		idealizer	idealizer
idealiser's		idealizer's	idealizer's
idealisers		idealizers	idealizers
idealises		idealizes	idealizes
idealising		idealizing	idealizing
idealization	idealisation		
idealizations	idealisations		
idealize	idealise		
idealized	idealised		
idealizer	idealiser		
idealizer's	idealiser's		
idealizers	idealisers		
idealizes	idealises		
idealizing	idealising		
idolatrise		idolatrize	idolatrize
idolatrised		idolatrized	idolatrized
idolatrises		idolatrizes	idolatrizes
idolatrising		idolatrizing	idolatrizing
idolatrize	idolatrise		
idolatrized	idolatrised		
idolatrizes	idolatrises		
idolatrizing	idolatrising		
idolisation		idolization	idolization
idolise		idolize	idolize
idolised		idolized	idolized
idoliser		idolizer	idolizer
idoliser's		idolizer's	idolizer's
idolisers		idolizers	idolizers
idolises		idolizes	idolizes
idolising		idolizing	idolizing
idolization	idolisation		
idolize	idolise		
idolized	idolised		
idolizer	idoliser		
idolizer's	idoliser's		
idolizers	idolisers		
idolizes	idolises		
idolizing	idolising		
illegalise		illegalize	illegalize
illegalised		illegalized	illegalized
illegalises		illegalizes	illegalizes
illegalising		illegalizing	illegalizing
illegalize	illegalise		
illegalized	illegalised		
illegalizes	illegalises		
illegalizing	illegalising		
imbedment	embedment	embedment	
imbedments	embedments	embedments	
immaterialise		immaterialize	immaterialize
immaterialised		immaterialized	immaterialized
immaterialises		immaterializes	immaterializes
immaterialising		immaterializing	immaterializing
immaterialize	immaterialise		
immaterialized	immaterialised		
immaterializes	immaterialises		
immaterializing	immaterialising		
immobilisation		immobilization	immobilization
immobilise		immobilize	immobilize
immobilised		immobilized	immobilized
immobiliser		immobilizer	immobilizer
immobilisers		immobilizers	immobilizers
immobilises		immobilizes	immobilizes
immobilising		immobilizing	immobilizing
immobilization	immobilisation		
immobilize	immobilise		
immobilized	immobilised		
immobilizer	immobiliser		
immobilizers	immobilisers		
immobilizes	immobilises		
immobilizing	immobilising		
immortalise		immortalize	immortalize
immortalised		immortalized	immortalized
immortalises		immortalizes	immortalizes
immortalising		immortalizing	immortalizing
immortalize	immortalise		
immortalized	immortalised		
immortalizes	immortalises		
immortalizing	immortalising		
immunisation		immunization	immunization
immunisations		immunizations	immunizations
immunise		immunize	immunize
immunised		immunized	immunized
immunises		immunizes	immunizes
immunising		immunizing	immunizing
immunization	immunisation		
immunizations	immunisations		
immunize	immunise		
immunized	immunised		
immunizes	immunises		
immunizing	immunising		
impaneled	impanelled	impanelled	
impaneling	impanelling	impanelling	
impanelled			impaneled
impanelling			impaneling
imperiled	imperilled	imperilled	
imperiling	imperilling	imperilling	
imperilled			imperiled
imperilling			imperiling
imperscriptible	imprescriptible	imprescriptible	
impersonalise		impersonalize	impersonalize
impersonalised		impersonalized	impersonalized
impersonalises		impersonalizes	impersonalizes
impersonalising		impersonalizing	impersonalizing
impersonalize	impersonalise		
impersonalized	impersonalised		
impersonalizes	impersonalises		
impersonalizing	impersonalising		
imprescriptible			imperscriptible
incentivisation		incentivization	incentivization
incentivise		incentivize	incentivize
incentivised		incentivized	incentivized
incentivises		incentivizes	incentivizes
incentivising		incentivizing	incentivizing
incentivization	incentivisation		
incentivize	incentivise		
incentivized	incentivised		
incentivizes	incentivises		
incentivizing	incentivising		
incerate	increate	increate	
inclose	enclose	enclose	
inclosed	enclosed	enclosed	
incloses	encloses	encloses	
inclosing	enclosing	enclosing	
incognisant		incognizant	incognizant
incognizant	incognisant		
increate			incerate
indigenae			indigene
indigene	indigenae	indigenae	
individualisation		individualization	individualization
individualise		individualize	individualize
individualised		individualized	individualized
individualises		individualizes	individualizes
individualising		individualizing	individualizing
individualization	individualisation		
individualize	individualise		
individualized	individualised		
individualizes	individualises		
individualizing	individualising		
indraft	indraught	indraught	
indraft's	indraught's	indraught's	
indrafts	indraughts	indraughts	
indraught			indraft
indraught's			indraft's
indraughts			indrafts
industrialisation		industrialization	industrialization
industrialise		industrialize	industrialize
industrialised		industrialized	industrialized
industrialises		industrializes	industrializes
industrialising		industrializing	industrializing
industrialization	industrialisation		
industrialize	industrialise		
industrialized	industrialised		
industrializes	industrialises		
industrializing	industrialising		
inflexion			inflection
inflexions			inflections
initialed	initialled	initialled	
initialing	initialling	initialling	
initialisation		initialization	initialization
initialisation's		initialization's	initialization's
initialisations		initializations	initializations
initialise		initialize	initialize
initialised		initialized	initialized
initialises		initializes	initializes
initialising		initializing	initializing
initialization	initialisation		
initialization's	initialisation's		
initializations	initialisations		
initialize	initialise		
initialized	initialised		
initializes	initialises		
initializing	initialising		
initialled			initialed
initialling			initialing
insolubilise		insolubilize	insolubilize
insolubilised		insolubilized	insolubilized
insolubilises		insolubilizes	insolubilizes
insolubilising		insolubilizing	insolubilizing
insolubilize	insolubilise		
insolubilized	insolubilised		
insolubilizes	insolubilises		
insolubilizing	insolubilising		
instal			install
installment	instalment	instalment	
installments	instalments	instalments	
instalment			installment
instalments			installments
instals			installs
instil			instill
instils			instills
institutionalisation		institutionalization	institutionalization
institutionalise		institutionalize	institutionalize
institutionalised		institutionalized	institutionalized
institutionalises		institutionalizes	institutionalizes
institutionalising		institutionalizing	institutionalizing
institutionalization	institutionalisation		
institutionalize	institutionalise		
institutionalized	institutionalised		
institutionalizes	institutionalises		
institutionalizing	institutionalising		
intellectualisation		intellectualization	intellectualization
intellectualisation's		intellectualization's	intellectualization's
intellectualisations		intellectualizations	intellectualizations
intellectualise		intellectualize	intellectualize
intellectualised		intellectualized	intellectualized
intellectualises		intellectualizes	intellectualizes
intellectualising		intellectualizing	intellectualizing
intellectualization	intellectualisation		
intellectualization's	intellectualisation's		
intellectualizations	intellectualisations		
intellectualize	intellectualise		
intellectualized	intellectualised		
intellectualizes	intellectualises		
intellectualizing	intellectualising		
interiorise		interiorize	interiorize
interiorised		interiorized	interiorized
interiorises		interiorizes	interiorizes
interiorising		interiorizing	interiorizing
interiorize	interiorise		
interiorized	interiorised		
interiorizes	interiorises		
interiorizing	interiorising		
internalisation		internalization	internalization
internalise		internalize	internalize
internalised		internalized	internalized
internalises		internalizes	internalizes
internalising		internalizing	internalizing
internalization	internalisation		
internalize	internalise		
internalized	internalised		
internalizes	internalises		
internalizing	internalising		
internationalisation		internationalization	internationalization
internationalisation's		internationalization's	internationalization's
internationalisations		internationalizations	internationalizations
internationalise		internationalize	internationalize
internationalised		internationalized	internationalized
internationalises		internationalizes	internationalizes
internationalising		internationalizing	internationalizing
internationalization	internationalisation		
internationalization's	internationalisation's		
internationalizations	internationalisations		
internationalize	internationalise		
internationalized	internationalised		
internationalizes	internationalises		
internationalizing	internationalising		
inthrall			enthrall
inthralled			enthralled
inthralling			enthralling
inthralls			enthralls
iodise		iodize	iodize
iodised		iodized	iodized
iodises		iodizes	iodizes
iodising		iodizing	iodizing
iodize	iodise		
iodized	iodised		
iodizes	iodises		
iodizing	iodising		
ionisable		ionizable	ionizable
ionisation		ionization	ionization
ionise		ionize	ionize
ionised		ionized	ionized
ioniser		ionizer	ionizer
ionisers		ionizers	ionizers
ionises		ionizes	ionizes
ionising		ionizing	ionizing
ionizable	ionisable		
ionization	ionisation		
ionize	ionise		
ionized	ionised		
ionizes	ionises		
ionizing	ionising		
ipomea	ipomoea	ipomoea	
ipomoea			ipomea
iridise		iridize	iridize
iridised		iridized	iridized
iridises		iridizes	iridizes
iridising		iridizing	iridizing
iridize	iridise		
iridized	iridised		
iridizes	iridises		
iridizing	iridising		
irrationalise		irrationalize	irrationalize
irrationalised		irrationalized	irrationalized
irrationalises		irrationalizes	irrationalizes
irrationalising		irrationalizing	irrationalizing
irrationalize	irrationalise		
irrationalized	irrationalised		
irrationalizes	irrationalises		
irrationalizing	irrationalising		
ischaemia			ischemia
ischaemia's			ischemia's
ischaemias			ischemias
ischaemic			ischemic
ischemia	ischaemia	ischaemia	
ischemia's	ischaemia's	ischaemia's	
ischemias	ischaemias	ischaemias	
ischemic	ischaemic	ischaemic	
isochronise		isochronize	isochronize
isochronised		isochronized	isochronized
isochronises		isochronizes	isochronizes
isochronising		isochronizing	isochronizing
isochronize	isochronise		
isochronized	isochronised		
isochronizes	isochronises		
isochronizing	isochronising		
isomerise		isomerize	isomerize
isomerised		isomerized	isomerized
isomerises		isomerizes	isomerizes
isomerising		isomerizing	isomerizing
isomerize	isomerise		
isomerized	isomerised		
isomerizes	isomerises		
isomerizing	isomerising		
italicisation		italicization	italicization
italicise		italicize	italicize
italicised		italicized	italicized
italicises		italicizes	italicizes
italicising		italicizing	italicizing
italicization	italicisation		
italicize	italicise		
italicized	italicised		
italicizes	italicises		
italicizing	italicising		
itemisation		itemization	itemization
itemise		itemize	itemize
itemised		itemized	itemized
itemiser		itemizer	itemizer
itemiser's		itemizer's	itemizer's
itemisers		itemizers	itemizers
itemises		itemizes	itemizes
itemising		itemizing	itemizing
itemization	itemisation		
itemize	itemise		
itemized	itemised		
itemizer	itemiser		
itemizer's	itemiser's		
itemizers	itemisers		
itemizes	itemises		
itemizing	itemising		
jailor	jailer	jailer	
jailor's	jailer's	jailer's	
jailors	jailers	jailers	
jargonise		jargonize	jargonize
jargonised		jargonized	jargonized
jargonises		jargonizes	jargonizes
jargonising		jargonizing	jargonizing
jargonize	jargonise		
jargonized	jargonised		
jargonizes	jargonises		
jargonizing	jargonising		
jeopardise		jeopardize	jeopardize
jeopardised		jeopardized	jeopardized
jeopardises		jeopardizes	jeopardizes
jeopardising		jeopardizing	jeopardizing
jeopardize	jeopardise		
jeopardized	jeopardised		
jeopardizes	jeopardises		
jeopardizing	jeopardising		
jeweled	jewelled	jewelled	
jeweler	jeweller	jeweller	
jeweler's	jeweller's	jeweller's	
jewelers	jewellers	jewellers	
jeweling	jewelling	jewelling	
jewelled			jeweled
jeweller			jeweler
jeweller's			jeweler's
jewelleries			jewelries
jewellers			jewelers
jewellery			jewelry
jewellery's			jewelry's
jewelling			jeweling
jewelries	jewelleries	jewelleries	
jewelry	jewellery	jewellery	
jewelry's	jewellery's	jewellery's	
journalise		journalize	journalize
journalised		journalized	journalized
journalises		journalizes	journalizes
journalising		journalizing	journalizing
journalize	journalise		
journalized	journalised		
journalizes	journalises		
journalizing	journalising		
judgement			judgment
judgements			judgments
juvenilise		juvenilize	juvenilize
juvenilize	juvenilise		
kaed			ked
ked	kaed	kaed	
kenneled	kennelled	kennelled	
kenneling	kennelling	kennelling	
kennelled			kenneled
kennelling			kenneling
keratinise		keratinize	keratinize
keratinised		keratinized	keratinized
keratinises		keratinizes	keratinizes
keratinising		keratinizing	keratinizing
keratinize	keratinise		
keratinized	keratinised		
keratinizes	keratinises		
keratinizing	keratinising		
kerb			curb
kerbed			curbed
kerbing			curbing
kerbs			curbs
kidnaped	kidnapped	kidnapped	
kidnaper	kidnapper	kidnapper	
kidnaper's	kidnapper's	kidnapper's	
kidnapers	kidnappers	kidnappers	
kidnaping	kidnapping	kidnapping	
kidnapings	kidnappings	kidnappings	
kilogramme			kilogram
kilogrammes			kilograms
kiloliter	kilolitre	kilolitre	
kiloliters	kilolitres	kilolitres	
kilolitre			kiloliter
kilolitres			kiloliters
kilometer	kilometre	kilometre	
kilometers	kilometres	kilometres	
kilometre			kilometer
kilometres			kilometers
kinaesthesia			kinesthesia
kinaesthesia's			kinesthesia's
kinaesthesias			kinesthesias
kinaesthetic			kinesthetic
kindergartner	kindergartener	kindergartener	
kindergartner's	kindergartener's	kindergartener's	
kindergartners	kindergarteners	kindergarteners	
kinesthesia	kinaesthesia	kinaesthesia	
kinesthesia's	kinaesthesia's	kinaesthesia's	
kinesthesias	kinaesthesias	kinaesthesias	
kinesthetic	kinaesthetic	kinaesthetic	
kyanise		kyanize	kyanize
kyanised		kyanized	kyanized
kyanises		kyanizes	kyanizes
kyanising		kyanizing	kyanizing
kyanize	kyanise		
kyanized	kyanised		
kyanizes	kyanises		
kyanizing	kyanising		
labeled	labelled	labelled	
labeler	labeller	labeller	
labeler's	labeller's	labeller's	
labelers	labellers	labellers	
labeling	labelling	labelling	
labelled			labeled
labeller			labeler
labeller's			labeler's
labellers			labelers
labelling			labeling
labialise		labialize	labialize
labialised		labialized	labialized
labialises		labializes	labializes
labialising		labializing	labializing
labialize	labialise		
labialized	labialised		
labializes	labialises		
labializing	labialising		
labiatae			labiate
labiate	labiatae	labiatae	
labor	labour	labour	
labor's	labour's	labour's	
labored	laboured	laboured	
laborer	labourer	labourer	
laborer's	labourer's	labourer's	
laborers	labourers	labourers	
laboring	labouring	labouring	
labors	labours	labours	
laborsaving	laboursaving	laboursaving	
labour			labor
labour's			labor's
laboured			labored
labourer			laborer
labourer's			laborer's
labourers			laborers
labouring			laboring
labours			labors
laboursaving			laborsaving
lackluster	lacklustre	lacklustre	
lacklustre			lackluster
laevigate			levigate
laevigated			levigated
laevigates			levigates
laevigating			levigating
laevogyrate			levogyrate
laevorotation			levorotation
laevorotation's			levorotation's
laevorotations			levorotations
laevorotatory			levorotatory
laevulose			levulose
laevulose's			levulose's
laevuloses			levuloses
laicise		laicize	laicize
laicised		laicized	laicized
laicises		laicizes	laicizes
laicising		laicizing	laicizing
laicize	laicise		
laicized	laicised		
laicizes	laicises		
laicizing	laicising		
lapeled	lapelled	lapelled	
lapelled			lapeled
lasagne			lasagna
lasagnes			lasagnas
learnt			learned
legalisation		legalization	legalization
legalise		legalize	legalize
legalised		legalized	legalized
legalises		legalizes	legalizes
legalising		legalizing	legalizing
legalization	legalisation		
legalize	legalise		
legalized	legalised		
legalizes	legalises		
legalizing	legalising		
leggin	legging	legging	
leggins	leggings	leggings	
legitimatise		legitimatize	legitimatize
legitimatised		legitimatized	legitimatized
legitimatises		legitimatizes	legitimatizes
legitimatising		legitimatizing	legitimatizing
legitimatize	legitimatise		
legitimatized	legitimatised		
legitimatizes	legitimatises		
legitimatizing	legitimatising		
legitimisation		legitimization	legitimization
legitimise		legitimize	legitimize
legitimised		legitimized	legitimized
legitimises		legitimizes	legitimizes
legitimising		legitimizing	legitimizing
legitimization	legitimisation		
legitimize	legitimise		
legitimized	legitimised		
legitimizes	legitimises		
legitimizing	legitimising		
leporidae			leporide
leporide	leporidae	leporidae	
leukaemia			leukemia
leukemia	leukaemia	leukaemia	
leukorrhea	leukorrhoea	leukorrhoea	
leukorrhoea			leukorrhea
leveled	levelled	levelled	
leveler	leveller	leveller	
leveler's	leveller's	leveller's	
levelers	levellers	levellers	
leveling	levelling	levelling	
levelled			leveled
leveller			leveler
leveller's			leveler's
levellers			levelers
levelling			leveling
levigate	laevigate	laevigate	
levigated	laevigated	laevigated	
levigates	laevigates	laevigates	
levigating	laevigating	laevigating	
levogyrate	laevogyrate	laevogyrate	
levorotation	laevorotation	laevorotation	
levorotation's	laevorotation's	laevorotation's	
levorotations	laevorotations	laevorotations	
levorotatory	laevorotatory	laevorotatory	
levulose	laevulose	laevulose	
levulose's	laevulose's	laevulose's	
levuloses	laevuloses	laevuloses	
libelant	libellant	libellant	
libelant's	libellant's	libellant's	
libelants	libellants	libellants	
libeled	libelled	libelled	
libelee	libellee	libellee	
libelee's	libellee's	libellee's	
libelees	libellees	libellees	
libeler	libeller	libeller	
libeler's	libeller's	libeller's	
libelers	libellers	libellers	
libeling	libelling	libelling	
libellant			libelant
libellant's			libelant's
libellants			libelants
libelled			libeled
libellee			libelee
libellee's			libelee's
libellees			libelees
libeller			libeler
libeller's			libeler's
libellers			libelers
libelling			libeling
libellous			libelous
libellously			libelously
libelous	libellous	libellous	
libelously	libellously	libellously	
liberalisation		liberalization	liberalization
liberalisation's		liberalization's	liberalization's
liberalisations		liberalizations	liberalizations
liberalise		liberalize	liberalize
liberalised		liberalized	liberalized
liberalises		liberalizes	liberalizes
liberalising		liberalizing	liberalizing
liberalization	liberalisation		
liberalization's	liberalisation's		
liberalizations	liberalisations		
liberalize	liberalise		
liberalized	liberalised		
liberalizes	liberalises		
liberalizing	liberalising		
licence			license
licenced			licensed
licences			licenses
licencing			licensing
licorice	liquorice	liquorice	
licorices	liquorices	liquorices	
ligulae			ligule
ligule	ligulae	ligulae	
likability	likeability	likeability	
likableness	likeableness	likeableness	
linearise		linearize	linearize
linearize	linearise		
lionisation		lionization	lionization
lionise		lionize	lionize
lionised		lionized	lionized
lioniser		lionizer	lionizer
lioniser's		lionizer's	lionizer's
lionisers		lionizers	lionizers
lionises		lionizes	lionizes
lionising		lionizing	lionizing
lionization	lionisation		
lionize	lionise		
lionized	lionised		
lionizer	lioniser		
lionizer's	lioniser's		
lionizers	lionisers		
lionizes	lionises		
lionizing	lionising		
liquidise		liquidize	liquidize
liquidised		liquidized	liquidized
liquidiser		liquidizer	liquidizer
liquidisers		liquidizers	liquidizers
liquidises		liquidizes	liquidizes
liquidising		liquidizing	liquidizing
liquidize	liquidise		
liquidized	liquidised		
liquidizer	liquidiser		
liquidizers	liquidisers		
liquidizes	liquidises		
liquidizing	liquidising		
liquifier	liquefier	liquefier	
liquifiers	liquefiers	liquefiers	
liquorice			licorice
liquorices			licorices
lissomeness	lissomness	lissomness	
lissomenesses	lissomnesses	lissomnesses	
liter	litre	litre	
literalise		literalize	literalize
literalised		literalized	literalized
literalises		literalizes	literalizes
literalising		literalizing	literalizing
literalize	literalise		
literalized	literalised		
literalizes	literalises		
literalizing	literalising		
liters	litres	litres	
livable	liveable	liveable	
lobotomise		lobotomize	lobotomize
lobotomised		lobotomized	lobotomized
lobotomises		lobotomizes	lobotomizes
lobotomising		lobotomizing	lobotomizing
lobotomize	lobotomise		
lobotomized	lobotomised		
lobotomizes	lobotomises		
lobotomizing	lobotomising		
localisation		localization	localization
localisations		localizations	localizations
localise		localize	localize
localised		localized	localized
localises		localizes	localizes
localising		localizing	localizing
localization	localisation		
localizations	localisations		
localize	localise		
localized	localised		
localizes	localises		
localizing	localising		
lodicule	lodiculae	lodiculae	
logicise		logicize	logicize
logicised		logicized	logicized
logicises		logicizes	logicizes
logicising		logicizing	logicizing
logicize	logicise		
logicized	logicised		
logicizes	logicises		
logicizing	logicising		
logorrhea	logorrhoea	logorrhoea	
logorrhea's	logorrhoea's	logorrhoea's	
logorrheas	logorrhoeas	logorrhoeas	
logorrhoea			logorrhea
logorrhoea's			logorrhea's
logorrhoeas			logorrheas
longaevous			longevous
longevous	longaevous	longaevous	
lory	loury	loury	
loury			lory
louver	louvre	louvre	
louvered	louvred	louvred	
louvers	louvres	louvres	
louvre			louver
louvred			louvered
louvres			louvers
lovaebility	lovability	lovability	
loveableness	lovableness	lovableness	
loveably	lovably	lovably	
lunulae			lunule
lunule	lunulae	lunulae	
lupines	lupins	lupins	
luster	lustre	lustre	
lustering	lustring	lustring	
lustering's	lustrings	lustrings	
lusterless	lustreless	lustreless	
lusterware	lustreware	lustreware	
lusterware's	lustreware's	lustreware's	
lusterwares	lustrewares	lustrewares	
lustreless			lusterless
lustreware			lusterware
lustreware's			lusterware's
lustrewares			lusterwares
lyophilise		lyophilize	lyophilize
lyophilised		lyophilized	lyophilized
lyophilises		lyophilizes	lyophilizes
lyophilising		lyophilizing	lyophilizing
lyophilize	lyophilise		
lyophilized	lyophilised		
lyophilizes	lyophilises		
lyophilizing	lyophilising		
macadamise		macadamize	macadamize
macadamised		macadamized	macadamized
macadamises		macadamizes	macadamizes
macadamising		macadamizing	macadamizing
macadamize	macadamise		
macadamized	macadamised		
macadamizes	macadamises		
macadamizing	macadamising		
maculae			macule
macule	maculae	maculae	
magnetisable		magnetizable	magnetizable
magnetisation		magnetization	magnetization
magnetise		magnetize	magnetize
magnetised		magnetized	magnetized
magnetiser		magnetizer	magnetizer
magnetiser's		magnetizer's	magnetizer's
magnetisers		magnetizers	magnetizers
magnetises		magnetizes	magnetizes
magnetising		magnetizing	magnetizing
magnetizable	magnetisable		
magnetization	magnetisation		
magnetize	magnetise		
magnetized	magnetised		
magnetizer	magnetiser		
magnetizer's	magnetiser's		
magnetizers	magnetisers		
magnetizes	magnetises		
magnetizing	magnetising		
maiger	maigre	maigre	
maigre			maiger
majusculae			majuscule
majuscule	majusculae	majusculae	
malodor	malodour	malodour	
malodor's	malodour's	malodour's	
malodorousness	malodourousness	malodourousness	
malodors	malodours	malodours	
malodour			malodor
malodour's			malodor's
malodourousness			malodorousness
malodours			malodors
maneuver	manoeuvre	manoeuvre	
maneuverability	manoeuvrability	manoeuvrability	
maneuverable	manoeuvrable	manoeuvrable	
maneuvered	manoeuvred	manoeuvred	
maneuvering	manoeuvring	manoeuvring	
maneuverings	manoeuvrings	manoeuvrings	
maneuvers	manoeuvres	manoeuvres	
manila	manilla	manilla	
manoeuver	manoeuvre	manoeuvre	maneuver
manoeuvered	manoeuvred	manoeuvred	maneuvered
manoeuvering	manoeuvring	manoeuvring	maneuvering
manoeuverings	manoeuvrings	manoeuvrings	maneuverings
manoeuvers	manoeuvres	manoeuvres	maneuvers
manoeuvrability			maneuverability
manoeuvrable			maneuverable
manoeuvre			maneuver
manoeuvred			maneuvered
manoeuvres			maneuvers
manoeuvring			maneuvering
manoeuvrings			maneuverings
marbleise		marbleize	marbleize
marbleised		marbleized	marbleized
marbleises		marbleizes	marbleizes
marbleising		marbleizing	marbleizing
marbleize	marbleise		
marbleized	marbleised		
marbleizes	marbleises		
marbleizing	marbleising		
margaritae			margarite
margarite	margaritae	margaritae	
marginalisation		marginalization	marginalization
marginalise		marginalize	marginalize
marginalised		marginalized	marginalized
marginalises		marginalizes	marginalizes
marginalising		marginalizing	marginalizing
marginalization	marginalisation		
marginalize	marginalise		
marginalized	marginalised		
marginalizes	marginalises		
marginalizing	marginalising		
marshaled	marshalled	marshalled	
marshaling	marshalling	marshalling	
marshall	marshal	marshal	
marshalls	marshals	marshals	
martyrisation		martyrization	martyrization
martyrisation's		martyrization's	martyrization's
martyrisations		martyrizations	martyrizations
martyrise		martyrize	martyrize
martyrised		martyrized	martyrized
martyrises		martyrizes	martyrizes
martyrising		martyrizing	martyrizing
martyrization	martyrisation		
martyrization's	martyrisation's		
martyrizations	martyrisations		
martyrize	martyrise		
martyrized	martyrised		
martyrizes	martyrises		
martyrizing	martyrising		
marveled	marvelled	marvelled	
marveling	marvelling	marvelling	
marvelled			marveled
marvelling			marveling
marvellous			marvelous
marvellously			marvelously
marvellousness			marvelousness
marvellousness's			marvelousness's
marvellousnesses			marvelousnesses
marvelous	marvellous	marvellous	
marvelously	marvellously	marvellously	
marvelousness	marvellousness	marvellousness	
marvelousness's	marvellousness's	marvellousness's	
marvelousnesses	marvellousnesses	marvellousnesses	
masculinise		masculinize	masculinize
masculinised		masculinized	masculinized
masculinises		masculinizes	masculinizes
masculinising		masculinizing	masculinizing
masculinize	masculinise		
masculinized	masculinised		
masculinizes	masculinises		
masculinizing	masculinising		
materialisation		materialization	materialization
materialise		materialize	materialize
materialised		materialized	materialized
materialises		materializes	materializes
materialising		materializing	materializing
materialization	materialisation		
materialize	materialise		
materialized	materialised		
materializes	materialises		
materializing	materialising		
maters	matres	matres	
math	maths	maths	
maths			math
matres			maters
matronise		matronize	matronize
matronised		matronized	matronized
matronises		matronizes	matronizes
matronising		matronizing	matronizing
matronize	matronise		
matronized	matronised		
matronizes	matronises		
matronizing	matronising		
mauger	maugre	maugre	
maugre			mauger
maximisation		maximization	maximization
maximise		maximize	maximize
maximised		maximized	maximized
maximiser		maximizer	maximizer
maximiser's		maximizer's	maximizer's
maximisers		maximizers	maximizers
maximises		maximizes	maximizes
maximising		maximizing	maximizing
maximization	maximisation		
maximize	maximise		
maximized	maximised		
maximizer	maximiser		
maximizer's	maximiser's		
maximizers	maximisers		
maximizes	maximises		
maximizing	maximising		
meager	meagre	meagre	
meagerly	meagrely	meagrely	
meagerness	meagreness	meagreness	
meagerrer	meagrer	meagrer	
meagerrest	meagrest	meagrest	
meagre			meager
meagrely			meagerly
meagreness			meagerness
meagrer			meagerrer
meagrest			meagerrest
mechanisation		mechanization	mechanization
mechanise		mechanize	mechanize
mechanised		mechanized	mechanized
mechaniser		mechanizer	mechanizer
mechaniser's		mechanizer's	mechanizer's
mechanisers		mechanizers	mechanizers
mechanises		mechanizes	mechanizes
mechanising		mechanizing	mechanizing
mechanization	mechanisation		
mechanize	mechanise		
mechanized	mechanised		
mechanizer	mechaniser		
mechanizer's	mechaniser's		
mechanizers	mechanisers		
mechanizes	mechanises		
mechanizing	mechanising		
medaled	medalled	medalled	
medaling	medalling	medalling	
medalist	medallist	medallist	
medalist's	medallist's	medallist's	
medalists	medallists	medallists	
medalled			medaled
medalling			medaling
medallist			medalist
medallist's			medalist's
medallists			medalists
mediaevalism			medievalism
mediaevalism's			medievalism's
mediaevalisms			medievalisms
mediatise		mediatize	mediatize
mediatised		mediatized	mediatized
mediatises		mediatizes	mediatizes
mediatising		mediatizing	mediatizing
mediatize	mediatise		
mediatized	mediatised		
mediatizes	mediatises		
mediatizing	mediatising		
medievalism	mediaevalism	mediaevalism	
medievalism's	mediaevalism's	mediaevalism's	
medievalisms	mediaevalisms	mediaevalisms	
medievally	mediaevally	mediaevally	
megagramme			megagram
megagrammes			megagrams
megameter	megametre	megametre	
megameters	megametres	megametres	
megametre			megameter
megametres			megameters
melodise		melodize	melodize
melodised		melodized	melodized
melodises		melodizes	melodizes
melodising		melodizing	melodizing
melodize	melodise		
melodized	melodised		
melodizes	melodises		
melodizing	melodising		
melodramatise		melodramatize	melodramatize
melodramatised		melodramatized	melodramatized
melodramatises		melodramatizes	melodramatizes
melodramatising		melodramatizing	melodramatizing
melodramatize	melodramatise		
melodramatized	melodramatised		
melodramatizes	melodramatises		
melodramatizing	melodramatising		
memorialise		memorialize	memorialize
memorialised		memorialized	memorialized
memorialises		memorializes	memorializes
memorialising		memorializing	memorializing
memorialize	memorialise		
memorialized	memorialised		
memorializes	memorialises		
memorializing	memorialising		
memorisation		memorization	memorization
memorise		memorize	memorize
memorised		memorized	memorized
memoriser		memorizer	memorizer
memoriser's		memorizer's	memorizer's
memorisers		memorizers	memorizers
memorises		memorizes	memorizes
memorising		memorizing	memorizing
memorization	memorisation		
memorize	memorise		
memorized	memorised		
memorizer	memoriser		
memorizer's	memoriser's		
memorizers	memorisers		
memorizes	memorises		
memorizing	memorising		
menad	maenad	maenad	
menad's	maenad's	maenad's	
menadic	maenadic	maenadic	
menads	maenads	maenads	
mercerisation		mercerization	mercerization
mercerisation's		mercerization's	mercerization's
mercerisations		mercerizations	mercerizations
mercerise		mercerize	mercerize
mercerised		mercerized	mercerized
mercerises		mercerizes	mercerizes
mercerising		mercerizing	mercerizing
mercerization	mercerisation		
mercerization's	mercerisation's		
mercerizations	mercerisations		
mercerize	mercerise		
mercerized	mercerised		
mercerizes	mercerises		
mercerizing	mercerising		
mercurialise		mercurialize	mercurialize
mercurialised		mercurialized	mercurialized
mercurialises		mercurializes	mercurializes
mercurialising		mercurializing	mercurializing
mercurialize	mercurialise		
mercurialized	mercurialised		
mercurializes	mercurialises		
mercurializing	mercurialising		
mesmerisation		mesmerization	mesmerization
mesmerisation's		mesmerization's	mesmerization's
mesmerisations		mesmerizations	mesmerizations
mesmerise		mesmerize	mesmerize
mesmerised		mesmerized	mesmerized
mesmeriser		mesmerizer	mesmerizer
mesmeriser's		mesmerizer's	mesmerizer's
mesmerisers		mesmerizers	mesmerizers
mesmerises		mesmerizes	mesmerizes
mesmerising		mesmerizing	mesmerizing
mesmerization	mesmerisation		
mesmerization's	mesmerisation's		
mesmerizations	mesmerisations		
mesmerize	mesmerise		
mesmerized	mesmerised		
mesmerizer	mesmeriser		
mesmerizer's	mesmeriser's		
mesmerizers	mesmerisers		
mesmerizes	mesmerises		
mesmerizing	mesmerising		
mesoglea	mesogloea	mesogloea	
mesogleas	mesogloeas	mesogloeas	
mesogloea			mesoglea
mesogloeas			mesogleas
metabolise		metabolize	metabolize
metabolised		metabolized	metabolized
metabolises		metabolizes	metabolizes
metabolising		metabolizing	metabolizing
metabolize	metabolise		
metabolized	metabolised		
metabolizes	metabolises		
metabolizing	metabolising		
metacenter	metacentre	metacentre	
metacenter's	metacentre's	metacentre's	
metacenters	metacentres	metacentres	
metacentre			metacenter
metacentre's			metacenter's
metacentres			metacenters
metaled	metalled	metalled	
metalize	metallise	metallize	
metalized	metallised	metallized	
metalizes	metallises	metallizes	
metalizing	metallising	metallizing	
metalled			metaled
metallise		metallize	metalize
metallised		metallized	metalized
metallises		metallizes	metalizes
metallising		metallizing	metalizing
metallize	metallise		metalize
metallized	metallised		metalized
metallizes	metallises		metalizes
metallizing	metallising		metalizing
metastasise		metastasize	metastasize
metastasised		metastasized	metastasized
metastasises		metastasizes	metastasizes
metastasising		metastasizing	metastasizing
metastasize	metastasise		
metastasized	metastasised		
metastasizes	metastasises		
metastasizing	metastasising		
metathesise		metathesize	metathesize
metathesised		metathesized	metathesized
metathesises		metathesizes	metathesizes
metathesising		metathesizing	metathesizing
metathesize	metathesise		
metathesized	metathesised		
metathesizes	metathesises		
metathesizing	metathesising		
meter's	metre's	metre's	
methaemoglobin			methemoglobin
methemoglobin	methaemoglobin	methaemoglobin	
methodise		methodize	methodize
methodised		methodized	methodized
methodises		methodizes	methodizes
methodising		methodizing	methodizing
methodize	methodise		
methodized	methodised		
methodizes	methodises		
methodizing	methodising		
metopae			metope
metope	metopae	metopae	
metricise		metricize	metricize
metricised		metricized	metricized
metricises		metricizes	metricizes
metricising		metricizing	metricizing
metricize	metricise		
metricized	metricised		
metricizes	metricises		
metricizing	metricising		
micellae			micelle
micelle	micellae	micellae	
microgramme			microgram
micrometre			micrometer
micrometres			micrometers
micromillimeter	micromillimetre	micromillimetre	
micromillimeter's	micromillimetre's	micromillimetre's	
micromillimeters	micromillimetres	micromillimetres	
micromillimetre			micromillimeter
micromillimetre's			micromillimeter's
micromillimetres			micromillimeters
microminiaturisation		microminiaturization	microminiaturization
microminiaturisation's		microminiaturization's	microminiaturization's
microminiaturisations		microminiaturizations	microminiaturizations
microminiaturization	microminiaturisation		
microminiaturization's	microminiaturisation's		
microminiaturizations	microminiaturisations		
micropalaeontologies			micropaleontologies
micropalaeontology			micropaleontology
micropalaeontology's			micropaleontology's
micropaleontologies	micropalaeontologies	micropalaeontologies	
micropaleontology	micropalaeontology	micropalaeontology	
micropaleontology's	micropalaeontology's	micropalaeontology's	
militarisation		militarization	militarization
militarise		militarize	militarize
militarised		militarized	militarized
militarises		militarizes	militarizes
militarising		militarizing	militarizing
militarization	militarisation		
militarize	militarise		
militarized	militarised		
militarizes	militarises		
militarizing	militarising		
milligramme			milligram
milligrammes			milligrams
milliliter	millilitre	millilitre	
milliliters	millilitres	millilitres	
millilitre			milliliter
millilitres			milliliters
millimeter	millimetre	millimetre	
millimeters	millimetres	millimetres	
millimetre			millimeter
millimetres			millimeters
mineralisation		mineralization	mineralization
mineralisation's		mineralization's	mineralization's
mineralisations		mineralizations	mineralizations
mineralise		mineralize	mineralize
mineralised		mineralized	mineralized
mineralises		mineralizes	mineralizes
mineralising		mineralizing	mineralizing
mineralization	mineralisation		
mineralization's	mineralisation's		
mineralizations	mineralisations		
mineralize	mineralise		
mineralized	mineralised		
mineralizes	mineralises		
mineralizing	mineralising		
miniaturisation		miniaturization	miniaturization
miniaturise		miniaturize	miniaturize
miniaturised		miniaturized	miniaturized
miniaturises		miniaturizes	miniaturizes
miniaturising		miniaturizing	miniaturizing
miniaturization	miniaturisation		
miniaturize	miniaturise		
miniaturized	miniaturised		
miniaturizes	miniaturises		
miniaturizing	miniaturising		
minibusses	minibuses	minibuses	
minimisation		minimization	minimization
minimise		minimize	minimize
minimised		minimized	minimized
minimiser		minimizer	minimizer
minimiser's		minimizer's	minimizer's
minimisers		minimizers	minimizers
minimises		minimizes	minimizes
minimising		minimizing	minimizing
minimization	minimisation		
minimize	minimise		
minimized	minimised		
minimizer	minimiser		
minimizer's	minimiser's		
minimizers	minimisers		
minimizes	minimises		
minimizing	minimising		
misadvise		misadvize	misadvize
misadvize	misadvise		
misalphabetise		misalphabetize	misalphabetize
misalphabetize	misalphabetise		
misbehavior	misbehaviour	misbehaviour	
misbehaviour			misbehavior
mischaracterise		mischaracterize	mischaracterize
mischaracterize	mischaracterise		
misdemeanor	misdemeanour	misdemeanour	
misdemeanors	misdemeanours	misdemeanours	
misdemeanour			misdemeanor
misdemeanours			misdemeanors
mise		mize	mize
misjudgement			misjudgment
misjudgements			misjudgments
mislabeled	mislabelled	mislabelled	
mislabeling	mislabelling	mislabelling	
mislabelled			mislabeled
mislabelling			mislabeling
miter	mitre	mitre	
miter's	mitre's	mitre's	
mitered	mitred	mitred	
mitering	mitring	mitring	
miters	mitres	mitres	
miterwort	mitrewort	mitrewort	
miterwort's	mitrewort's	mitrewort's	
miterworts	mitreworts	mitreworts	
mitre			miter
mitre's			miter's
mitred			mitered
mitres			miters
mitrewort			miterwort
mitrewort's			miterwort's
mitreworts			miterworts
mitring			mitering
mize	mise		
mobilisation		mobilization	mobilization
mobilisations		mobilizations	mobilizations
mobilise		mobilize	mobilize
mobilised		mobilized	mobilized
mobiliser		mobilizer	mobilizer
mobilisers		mobilizers	mobilizers
mobilises		mobilizes	mobilizes
mobilising		mobilizing	mobilizing
mobilization	mobilisation		
mobilizations	mobilisations		
mobilize	mobilise		
mobilized	mobilised		
mobilizer	mobiliser		
mobilizers	mobilisers		
mobilizes	mobilises		
mobilizing	mobilising		
modeled	modelled	modelled	
modeler	modeller	modeller	
modeler's	modeller's	modeller's	
modelers	modellers	modellers	
modeling	modelling	modelling	
modelings	modellings	modellings	
modelled			modeled
modeller			modeler
modeller's			modeler's
modellers			modelers
modelling			modeling
modellings			modelings
modernisation		modernization	modernization
modernisation's		modernization's	modernization's
modernisations		modernizations	modernizations
modernise		modernize	modernize
modernised		modernized	modernized
moderniser		modernizer	modernizer
modernisers		modernizers	modernizers
modernises		modernizes	modernizes
modernising		modernizing	modernizing
modernization	modernisation		
modernization's	modernisation's		
modernizations	modernisations		
modernize	modernise		
modernized	modernised		
modernizer	moderniser		
modernizers	modernisers		
modernizes	modernises		
modernizing	modernising		
modularisation		modularization	modularization
modularization	modularisation		
moisturise		moisturize	moisturize
moisturised		moisturized	moisturized
moisturiser		moisturizer	moisturizer
moisturisers		moisturizers	moisturizers
moisturises		moisturizes	moisturizes
moisturising		moisturizing	moisturizing
moisturize	moisturise		
moisturized	moisturised		
moisturizer	moisturiser		
moisturizers	moisturisers		
moisturizes	moisturises		
moisturizing	moisturising		
mold	mould	mould	
mold's	mould's	mould's	
molded	moulded	moulded	
molder	moulder	moulder	
moldered	mouldered	mouldered	
moldering	mouldering	mouldering	
molders	moulders	moulders	
moldier	mouldier	mouldier	
moldiest	mouldiest	mouldiest	
molding	moulding	moulding	
molding's	moulding's	moulding's	
moldings	mouldings	mouldings	
molds	moulds	moulds	
moldy	mouldy	mouldy	
mollusk	mollusc	mollusc	
mollusk's	mollusc's	mollusc's	
molluskan	molluscan	molluscan	
molluskans	molluscans	molluscans	
mollusks	molluscs	molluscs	
molt	moult	moult	
molted	moulted	moulted	
molting	moulting	moulting	
molts	moults	moults	
mom	mum	mum	
mom's	mum's	mum's	
moms	mums	mums	
monecious	monoecious	monoecious	
monetisation		monetization	monetization
monetisation's		monetization's	monetization's
monetisations		monetizations	monetizations
monetise		monetize	monetize
monetised		monetized	monetized
monetises		monetizes	monetizes
monetising		monetizing	monetizing
monetization	monetisation		
monetization's	monetisation's		
monetizations	monetisations		
monetize	monetise		
monetized	monetised		
monetizes	monetises		
monetizing	monetising		
mongrelise		mongrelize	mongrelize
mongrelised		mongrelized	mongrelized
mongrelises		mongrelizes	mongrelizes
mongrelising		mongrelizing	mongrelizing
mongrelize	mongrelise		
mongrelized	mongrelised		
mongrelizes	mongrelises		
mongrelizing	mongrelising		
monolog	monologue	monologue	
monologs	monologues	monologues	
monometalism	monometallism	monometallism	
monometallism			monometalism
monopolisation		monopolization	monopolization
monopolise		monopolize	monopolize
monopolised		monopolized	monopolized
monopoliser		monopolizer	monopolizer
monopoliser's		monopolizer's	monopolizer's
monopolisers		monopolizers	monopolizers
monopolises		monopolizes	monopolizes
monopolising		monopolizing	monopolizing
monopolization	monopolisation		
monopolize	monopolise		
monopolized	monopolised		
monopolizer	monopoliser		
monopolizer's	monopoliser's		
monopolizers	monopolisers		
monopolizes	monopolises		
monopolizing	monopolising		
monumentalise		monumentalize	monumentalize
monumentalised		monumentalized	monumentalized
monumentalises		monumentalizes	monumentalizes
monumentalising		monumentalizing	monumentalizing
monumentalize	monumentalise		
monumentalized	monumentalised		
monumentalizes	monumentalises		
monumentalizing	monumentalising		
moralisation		moralization	moralization
moralise		moralize	moralize
moralised		moralized	moralized
moraliser		moralizer	moralizer
moralisers		moralizers	moralizers
moralises		moralizes	moralizes
moralising		moralizing	moralizing
moralisingly		moralizingly	moralizingly
moralization	moralisation		
moralize	moralise		
moralized	moralised		
moralizer	moraliser		
moralizers	moralisers		
moralizes	moralises		
moralizing	moralising		
moralizingly	moralisingly		
motorisation		motorization	motorization
motorise		motorize	motorize
motorised		motorized	motorized
motorises		motorizes	motorizes
motorising		motorizing	motorizing
motorization	motorisation		
motorize	motorise		
motorized	motorised		
motorizes	motorises		
motorizing	motorising		
mould			mold
mould's			mold's
moulded			molded
moulder			molder
mouldered			moldered
mouldering			moldering
moulders			molders
mouldier			moldier
mouldiest			moldiest
moulding			molding
moulding's			molding's
mouldings			moldings
moulds			molds
mouldy			moldy
moult			molt
moulted			molted
moulting			molting
moults			molts
moustache			mustache
moustached			mustached
moustaches			mustaches
moveability	movability	movability	
mucosae			mucose
mucose	mucosae	mucosae	
multicolor	multicolour	multicolour	
multicolored	multicoloured	multicoloured	
multicolour			multicolor
multicoloured			multicolored
mum's			mom's
mums			moms
municipalise		municipalize	municipalize
municipalised		municipalized	municipalized
municipalises		municipalizes	municipalizes
municipalising		municipalizing	municipalizing
municipalize	municipalise		
municipalized	municipalised		
municipalizes	municipalises		
municipalizing	municipalising		
mustache	moustache	moustache	
mustached	moustached	moustached	
mustaches	moustaches	moustaches	
mutualise		mutualize	mutualize
mutualised		mutualized	mutualized
mutualises		mutualizes	mutualizes
mutualising		mutualizing	mutualizing
mutualize	mutualise		
mutualized	mutualised		
mutualizes	mutualises		
mutualizing	mutualising		
myriameter	myriametre	myriametre	
myriametre			myriameter
mythicise		mythicize	mythicize
mythicised		mythicized	mythicized
mythicises		mythicizes	mythicizes
mythicising		mythicizing	mythicizing
mythicize	mythicise		
mythicized	mythicised		
mythicizes	mythicises		
mythicizing	mythicising		
mythologise		mythologize	mythologize
mythologised		mythologized	mythologized
mythologises		mythologizes	mythologizes
mythologising		mythologizing	mythologizing
mythologize	mythologise		
mythologized	mythologised		
mythologizes	mythologises		
mythologizing	mythologising		
mythopeic	mythopoeic	mythopoeic	
mythopoeic			mythopeic
myxedema	myxoedema	myxoedema	
myxedema's	myxoedema's	myxoedema's	
myxedemas	myxoedemas	myxoedemas	
myxoedema			myxedema
myxoedema's			myxedema's
myxoedemas			myxedemas
nanogrammes			nanograms
nanometer	nanometre	nanometre	
nanometer's	nanometre's	nanometre's	
nanometers	nanometres	nanometres	
nanometre			nanometer
nanometre's			nanometer's
nanometres			nanometers
narcotisation		narcotization	narcotization
narcotise		narcotize	narcotize
narcotised		narcotized	narcotized
narcotises		narcotizes	narcotizes
narcotising		narcotizing	narcotizing
narcotization	narcotisation		
narcotize	narcotise		
narcotized	narcotised		
narcotizes	narcotises		
narcotizing	narcotising		
nasalisation		nasalization	nasalization
nasalise		nasalize	nasalize
nasalised		nasalized	nasalized
nasalises		nasalizes	nasalizes
nasalising		nasalizing	nasalizing
nasalization	nasalisation		
nasalize	nasalise		
nasalized	nasalised		
nasalizes	nasalises		
nasalizing	nasalising		
nationalisation		nationalization	nationalization
nationalisations		nationalizations	nationalizations
nationalise		nationalize	nationalize
nationalised		nationalized	nationalized
nationaliser		nationalizer	nationalizer
nationaliser's		nationalizer's	nationalizer's
nationalisers		nationalizers	nationalizers
nationalises		nationalizes	nationalizes
nationalising		nationalizing	nationalizing
nationalization	nationalisation		
nationalizations	nationalisations		
nationalize	nationalise		
nationalized	nationalised		
nationalizer	nationaliser		
nationalizer's	nationaliser's		
nationalizers	nationalisers		
nationalizes	nationalises		
nationalizing	nationalising		
naturalisation		naturalization	naturalization
naturalise		naturalize	naturalize
naturalised		naturalized	naturalized
naturalises		naturalizes	naturalizes
naturalising		naturalizing	naturalizing
naturalization	naturalisation		
naturalize	naturalise		
naturalized	naturalised		
naturalizes	naturalises		
naturalizing	naturalising		
naught	nought	nought	
naughts	noughts	noughts	
nebulisation		nebulization	nebulization
nebulisation's		nebulization's	nebulization's
nebulisations		nebulizations	nebulizations
nebulise		nebulize	nebulize
nebulised		nebulized	nebulized
nebuliser		nebulizer	nebulizer
nebuliser's		nebulizer's	nebulizer's
nebulisers		nebulizers	nebulizers
nebulises		nebulizes	nebulizes
nebulising		nebulizing	nebulizing
nebulization	nebulisation		
nebulization's	nebulisation's		
nebulizations	nebulisations		
nebulize	nebulise		
nebulized	nebulised		
nebulizer	nebuliser		
nebulizer's	nebuliser's		
nebulizers	nebulisers		
nebulizes	nebulises		
nebulizing	nebulising		
neglig	negligee	negligee	
negligs	negligees	negligees	
neighbor	neighbour	neighbour	
neighbor's	neighbour's	neighbour's	
neighbored	neighboured	neighboured	
neighborhood	neighbourhood	neighbourhood	
neighborhood's	neighbourhood's	neighbourhood's	
neighborhoods	neighbourhoods	neighbourhoods	
neighboring	neighbouring	neighbouring	
neighborings	neighbourings	neighbourings	
neighborliness	neighbourliness	neighbourliness	
neighborly	neighbourly	neighbourly	
neighbors	neighbours	neighbours	
neighbour			neighbor
neighbour's			neighbor's
neighboured			neighbored
neighbourhood			neighborhood
neighbourhood's			neighborhood's
neighbourhoods			neighborhoods
neighbouring			neighboring
neighbourings			neighborings
neighbourliness			neighborliness
neighbourly			neighborly
neighbours			neighbors
neologise		neologize	neologize
neologised		neologized	neologized
neologises		neologizes	neologizes
neologising		neologizing	neologizing
neologize	neologise		
neologized	neologised		
neologizes	neologises		
neologizing	neologising		
neoterise		neoterize	neoterize
neoterised		neoterized	neoterized
neoterises		neoterizes	neoterizes
neoterising		neoterizing	neoterizing
neoterize	neoterise		
neoterized	neoterised		
neoterizes	neoterises		
neoterizing	neoterising		
nett			net
nett's			net's
netts			nets
neurocele	neurocoele	neurocoele	
neurocoele			neurocele
neutralisation		neutralization	neutralization
neutralise		neutralize	neutralize
neutralised		neutralized	neutralized
neutraliser		neutralizer	neutralizer
neutralisers		neutralizers	neutralizers
neutralises		neutralizes	neutralizes
neutralising		neutralizing	neutralizing
neutralization	neutralisation		
neutralize	neutralise		
neutralized	neutralised		
neutralizer	neutraliser		
neutralizers	neutralisers		
neutralizes	neutralises		
neutralizing	neutralising		
nite	night	night	
nite's	night's	night's	
niter	nitre	nitre	
nites	nights	nights	
nitre			niter
nitrogenise		nitrogenize	nitrogenize
nitrogenised		nitrogenized	nitrogenized
nitrogenises		nitrogenizes	nitrogenizes
nitrogenising		nitrogenizing	nitrogenizing
nitrogenize	nitrogenise		
nitrogenized	nitrogenised		
nitrogenizes	nitrogenises		
nitrogenizing	nitrogenising		
nitroglycerin	nitroglycerine	nitroglycerine	
nomadise		nomadize	nomadize
nomadised		nomadized	nomadized
nomadises		nomadizes	nomadizes
nomadising		nomadizing	nomadizing
nomadize	nomadise		
nomadized	nomadised		
nomadizes	nomadises		
nomadizing	nomadising		
nominalisation		nominalization	nominalization
nominalisations		nominalizations	nominalizations
nominalise		nominalize	nominalize
nominalised		nominalized	nominalized
nominalises		nominalizes	nominalizes
nominalising		nominalizing	nominalizing
nominalization	nominalisation		
nominalizations	nominalisations		
nominalize	nominalise		
nominalized	nominalised		
nominalizes	nominalises		
nominalizing	nominalising		
nonfulfillment	nonfulfilment	nonfulfilment	
nonfulfillment's	nonfulfilment's	nonfulfilment's	
nonfulfillments	nonfulfilments	nonfulfilments	
nonfulfilment			nonfulfillment
nonfulfilment's			nonfulfillment's
nonfulfilments			nonfulfillments
nonionising		nonionizing	nonionizing
nonionizing	nonionising		
nonsympathiser		nonsympathizer	nonsympathizer
nonsympathisers		nonsympathizers	nonsympathizers
nonsympathizer	nonsympathiser		
nonsympathizers	nonsympathisers		
normalisation		normalization	normalization
normalisations		normalizations	normalizations
normalise		normalize	normalize
normalised		normalized	normalized
normaliser		normalizer	normalizer
normaliser's		normalizer's	normalizer's
normalisers		normalizers	normalizers
normalises		normalizes	normalizes
normalising		normalizing	normalizing
normalization	normalisation		
normalizations	normalisations		
normalize	normalise		
normalized	normalised		
normalizer	normaliser		
normalizer's	normaliser's		
normalizers	normalisers		
normalizes	normalises		
normalizing	normalising		
nosey			nosy
notarisation		notarization	notarization
notarise		notarize	notarize
notarised		notarized	notarized
notarises		notarizes	notarizes
notarising		notarizing	notarizing
notarization	notarisation		
notarize	notarise		
notarized	notarised		
notarizes	notarises		
notarizing	notarising		
novelisation		novelization	novelization
novelisations		novelizations	novelizations
novelise		novelize	novelize
novelised		novelized	novelized
novelises		novelizes	novelizes
novelising		novelizing	novelizing
novelization	novelisation		
novelizations	novelisations		
novelize	novelise		
novelized	novelised		
novelizes	novelises		
novelizing	novelising		
novenae			novenas/novene
novene	novenae/novenas	novenae/novenas	
nymphaeum			nympheum
nympheum	nymphaeum	nymphaeum	
obelise		obelize	obelize
obelised		obelized	obelized
obelises		obelizes	obelizes
obelising		obelizing	obelizing
obelize	obelise		
obelized	obelised		
obelizes	obelises		
obelizing	obelising		
objectivise		objectivize	objectivize
objectivised		objectivized	objectivized
objectivises		objectivizes	objectivizes
objectivising		objectivizing	objectivizing
objectivize	objectivise		
objectivized	objectivised		
objectivizes	objectivises		
objectivizing	objectivising		
ocher	ochre	ochre	
ocherous	ochreous	ochreous	
ochery	ochrey	ochrey	
ochre			ocher
ochrey			ochery
odor	odour	odour	
odored	odoured	odoured	
odorless	odourless	odourless	
odors	odours	odours	
odour			odor
odoured			odored
odourless			odorless
odours			odors
oecus			ecus
oedema			edema
oedematous			edematous
oenologist			enologist
oenologist's			enologist's
oenologists			enologists
oesophagi			esophagi
oesophagitis			esophagitis
oesophagus			esophagus
oesophaguses			esophagi
oestradiol			estradiol
oestradiol's			estradiol's
oestradiols			estradiols
oestrin			estrin
oestrin's			estrin's
oestrins			estrins
oestriol			estriol
oestriol's			estriol's
oestriols			estriols
oestrogen			estrogen
oestrogen's			estrogen's
oestrogenic			estrogenic
oestrogens			estrogens
oestrone			estrone
oestrone's			estrone's
oestrones			estrones
oestrous			estrous
oestrum			estrum
oestrums			estrums
oestrus			estrus
oestruses			estruses
offence			offense
offence's			offense's
offenceless			offenseless
offences			offenses
offense	offence	offence	
offense's	offence's	offence's	
offenseless	offenceless	offenceless	
offenses	offences	offences	
omber	ombre	ombre	
omber's	ombre's	ombre's	
ombers	ombres	ombres	
ombre			omber
ombre's			omber's
ombres			ombers
omelet	omelette	omelette	
omelets	omelettes	omelettes	
onward	onwards		
onwards		onward	
optimisation		optimization	optimization
optimisations		optimizations	optimizations
optimise		optimize	optimize
optimised		optimized	optimized
optimiser		optimizer	optimizer
optimises		optimizes	optimizes
optimising		optimizing	optimizing
optimization	optimisation		
optimizations	optimisations		
optimize	optimise		
optimized	optimised		
optimizer	optimiser		
optimizes	optimises		
optimizing	optimising		
organdy	organdie	organdie	
organisation		organization	organization
organisation's		organization's	organization's
organisational		organizational	organizational
organisationally		organizationally	organizationally
organisations		organizations	organizations
organise		organize	organize
organised		organized	organized
organiser		organizer	organizer
organiser's		organizer's	organizer's
organisers		organizers	organizers
organises		organizes	organizes
organising		organizing	organizing
organization	organisation		
organization's	organisation's		
organizational	organisational		
organizationally	organisationally		
organizations	organisations		
organize	organise		
organized	organised		
organizer	organiser		
organizer's	organiser's		
organizers	organisers		
organizes	organises		
organizing	organising		
orientalise		orientalize	orientalize
orientalised		orientalized	orientalized
orientalises		orientalizes	orientalizes
orientalising		orientalizing	orientalizing
orientalize	orientalise		
orientalized	orientalised		
orientalizes	orientalises		
orientalizing	orientalising		
orthographise		orthographize	orthographize
orthographize	orthographise		
orthopaedic			orthopedic
orthopaedically			orthopedically
orthopaedics			orthopedics
orthopaedist			orthopedist
orthopaedist's			orthopedist's
orthopaedists			orthopedists
orthopedic	orthopaedic	orthopaedic	
orthopedically	orthopaedically	orthopaedically	
orthopedics	orthopaedics	orthopaedics	
orthopedist	orthopaedist	orthopaedist	
orthopedist's	orthopaedist's	orthopaedist's	
orthopedists	orthopaedists	orthopaedists	
ostracise		ostracize	ostracize
ostracised		ostracized	ostracized
ostracises		ostracizes	ostracizes
ostracising		ostracizing	ostracizing
ostracize	ostracise		
ostracized	ostracised		
ostracizes	ostracises		
ostracizing	ostracising		
outmaneuver	outmanoeuvre	outmanoeuvre	
outmaneuvered	outmanoeuvred	outmanoeuvred	
outmaneuvering	outmanoeuvring	outmanoeuvring	
outmaneuvers	outmanoeuvres	outmanoeuvres	
outmanoeuvre			outmaneuver
outmanoeuvred			outmaneuvered
outmanoeuvres			outmaneuvers
outmanoeuvring			outmaneuvering
overanalyse			overanalyze
overanalyze	overanalyse	overanalyse	
overcapitalise		overcapitalize	overcapitalize
overcapitalised		overcapitalized	overcapitalized
overcapitalises		overcapitalizes	overcapitalizes
overcapitalising		overcapitalizing	overcapitalizing
overcapitalize	overcapitalise		
overcapitalized	overcapitalised		
overcapitalizes	overcapitalises		
overcapitalizing	overcapitalising		
overdramatise		overdramatize	overdramatize
overdramatised		overdramatized	overdramatized
overdramatises		overdramatizes	overdramatizes
overdramatising		overdramatizing	overdramatizing
overdramatize	overdramatise		
overdramatized	overdramatised		
overdramatizes	overdramatises		
overdramatizing	overdramatising		
overemphasise		overemphasize	overemphasize
overemphasised		overemphasized	overemphasized
overemphasises		overemphasizes	overemphasizes
overemphasising		overemphasizing	overemphasizing
overemphasize	overemphasise		
overemphasized	overemphasised		
overemphasizes	overemphasises		
overemphasizing	overemphasising		
overgeneralise		overgeneralize	overgeneralize
overgeneralised		overgeneralized	overgeneralized
overgeneralises		overgeneralizes	overgeneralizes
overgeneralising		overgeneralizing	overgeneralizing
overgeneralize	overgeneralise		
overgeneralized	overgeneralised		
overgeneralizes	overgeneralises		
overgeneralizing	overgeneralising		
overindustrialise		overindustrialize	overindustrialize
overindustrialize	overindustrialise		
overspecialisation		overspecialization	overspecialization
overspecialise		overspecialize	overspecialize
overspecialised		overspecialized	overspecialized
overspecialises		overspecializes	overspecializes
overspecialising		overspecializing	overspecializing
overspecialization	overspecialisation		
overspecialize	overspecialise		
overspecialized	overspecialised		
overspecializes	overspecialises		
overspecializing	overspecialising		
oxidisable		oxidizable	oxidizable
oxidisation		oxidization	oxidization
oxidise		oxidize	oxidize
oxidised		oxidized	oxidized
oxidiser		oxidizer	oxidizer
oxidisers		oxidizers	oxidizers
oxidises		oxidizes	oxidizes
oxidising		oxidizing	oxidizing
oxidizable	oxidisable		
oxidization	oxidisation		
oxidize	oxidise		
oxidized	oxidised		
oxidizer	oxidiser		
oxidizers	oxidisers		
oxidizes	oxidises		
oxidizing	oxidising		
ozonise		ozonize	ozonize
ozonised		ozonized	ozonized
ozonises		ozonizes	ozonizes
ozonising		ozonizing	ozonizing
ozonize	ozonise		
ozonized	ozonised		
ozonizes	ozonises		
ozonizing	ozonising		
paederastic			pederastic
paediatric			pediatric
paediatrician			pediatrician
paediatrician's			pediatrician's
paediatricians			pediatricians
paediatrics			pediatrics
paedogeneses			pedogeneses
paedogenesis			pedogenesis
paedological			pedological
paedologies			pedologies
paedologist			pedologist
paedologists			pedologists
paedology			pedology
paedology's			pedology's
paedophile			pedophile
paedophile's			pedophile's
paedophiles			pedophiles
paedophilia			pedophilia
paedophilias			pedophilias
paedophilic			pedophilic
paganise		paganize	paganize
paganised		paganized	paganized
paganises		paganizes	paganizes
paganising		paganizing	paganizing
paganize	paganise		
paganized	paganised		
paganizes	paganises		
paganizing	paganising		
pajama	pyjama	pyjama	
pajama's	pyjama's	pyjama's	
pajamas	pyjamas	pyjamas	
palaeethnology			paleethnology
palaeobiologies			paleobiologies
palaeobiologist			paleobiologist
palaeobiologist's			paleobiologist's
palaeobiologists			paleobiologists
palaeobiology			paleobiology
palaeobiology's			paleobiology's
palaeobotanies			paleobotanies
palaeobotany			paleobotany
palaeobotany's			paleobotany's
palaeoclimatologies			paleoclimatologies
palaeoclimatology			paleoclimatology
palaeoclimatology's			paleoclimatology's
palaeoecologies			paleoecologies
palaeoecology			paleoecology
palaeoecology's			paleoecology's
palaeogeographies			paleogeographies
palaeogeography			paleogeography
palaeographic			paleographic
palaeographical			paleographical
palaeolith			paleolith
palaeolith's			paleolith's
palaeolithic			paleolithic
palaeoliths			paleoliths
palaeontographies			paleontographies
palaeontography			paleontography
palaeontography's			paleontography's
palaeontologic			paleontologic
palaeontological			paleontological
palaeontologist			paleontologist
palaeontologist's			paleontologist's
palaeontologists			paleontologists
palaeontology			paleontology
palaeontology's			paleontology's
palaeopsychology			paleopsychology
palaeozoologies			paleozoologies
palaeozoology			paleozoology
palaeozoology's			paleozoology's
palaestra			palestra
palaestra's			palestra's
palaestrae			palestrae
palaestras			palestras
palatalisation		palatalization	palatalization
palatalise		palatalize	palatalize
palatalised		palatalized	palatalized
palatalises		palatalizes	palatalizes
palatalising		palatalizing	palatalizing
palatalization	palatalisation		
palatalize	palatalise		
palatalized	palatalised		
palatalizes	palatalises		
palatalizing	palatalising		
paleethnology	palaeethnology	palaeethnology	
paleobiologies	palaeobiologies	palaeobiologies	
paleobiologist	palaeobiologist	palaeobiologist	
paleobiologist's	palaeobiologist's	palaeobiologist's	
paleobiologists	palaeobiologists	palaeobiologists	
paleobiology	palaeobiology	palaeobiology	
paleobiology's	palaeobiology's	palaeobiology's	
paleobotanies	palaeobotanies	palaeobotanies	
paleobotany	palaeobotany	palaeobotany	
paleobotany's	palaeobotany's	palaeobotany's	
paleoclimatologies	palaeoclimatologies	palaeoclimatologies	
paleoclimatology	palaeoclimatology	palaeoclimatology	
paleoclimatology's	palaeoclimatology's	palaeoclimatology's	
paleoecologies	palaeoecologies	palaeoecologies	
paleoecology	palaeoecology	palaeoecology	
paleoecology's	palaeoecology's	palaeoecology's	
paleogeographies	palaeogeographies	palaeogeographies	
paleogeography	palaeogeography	palaeogeography	
paleographic	palaeographic	palaeographic	
paleographical	palaeographical	palaeographical	
paleolith	palaeolith	palaeolith	
paleolith's	palaeolith's	palaeolith's	
paleolithic	palaeolithic	palaeolithic	
paleoliths	palaeoliths	palaeoliths	
paleontographies	palaeontographies	palaeontographies	
paleontography	palaeontography	palaeontography	
paleontography's	palaeontography's	palaeontography's	
paleontologic	palaeontologic	palaeontologic	
paleontological	palaeontological	palaeontological	
paleontologist	palaeontologist	palaeontologist	
paleontologist's	palaeontologist's	palaeontologist's	
paleontologists	palaeontologists	palaeontologists	
paleontology	palaeontology	palaeontology	
paleontology's	palaeontology's	palaeontology's	
paleopsychology	palaeopsychology	palaeopsychology	
paleozoologies	palaeozoologies	palaeozoologies	
paleozoology	palaeozoology	palaeozoology	
paleozoology's	palaeozoology's	palaeozoology's	
palestra	palaestra	palaestra	
palestra's	palaestra's	palaestra's	
palestrae	palaestrae	palaestrae	
palestras	palaestras	palaestras	
pandora	pandoura	pandoura	
pandoura			pandora
panegyrise		panegyrize	panegyrize
panegyrised		panegyrized	panegyrized
panegyrises		panegyrizes	panegyrizes
panegyrising		panegyrizing	panegyrizing
panegyrize	panegyrise		
panegyrized	panegyrised		
panegyrizes	panegyrises		
panegyrizing	panegyrising		
paneled	panelled	panelled	
paneling	panelling	panelling	
panelings	panellings	panellings	
panelist	panellist	panellist	
panelist's	panellist's	panellist's	
panelists	panellists	panellists	
panelled			paneled
panelling			paneling
panellings			panelings
panellist			panelist
panellist's			panelist's
panellists			panelists
papule	papulae	papulae	
parabolise		parabolize	parabolize
parabolised		parabolized	parabolized
parabolises		parabolizes	parabolizes
parabolising		parabolizing	parabolizing
parabolize	parabolise		
parabolized	parabolised		
parabolizes	parabolises		
parabolizing	parabolising		
paraesthesia			paresthesia
paraesthesia's			paresthesia's
paraesthesias			paresthesias
parallelisation		parallelization	parallelization
parallelisation's		parallelizations	parallelizations
parallelise		parallelize	parallelize
parallelised		parallelized	parallelized
parallelises		parallelizes	parallelizes
parallelising		parallelizing	parallelizing
parallelization	parallelisation		
parallelizations	parallelisation's		
parallelize	parallelise		
parallelized	parallelised		
parallelizes	parallelises		
parallelizing	parallelising		
paralyse			paralyze
paralysed			paralyzed
paralysing			paralyzing
paralysingly			paralyzingly
paralyze	paralyse	paralyse	
paralyzed	paralysed	paralysed	
paralyzes	paralyses	paralyses	
paralyzing	paralysing	paralysing	
paralyzingly	paralysingly	paralysingly	
parameterise		parameterize	parameterize
parameterised		parameterized	parameterized
parameterises		parameterizes	parameterizes
parameterising		parameterizing	parameterizing
parameterize	parameterise		
parameterized	parameterised		
parameterizes	parameterises		
parameterizing	parameterising		
paraselenae			paraselene
paraselene	paraselenae	paraselenae	
parasitise		parasitize	parasitize
parasitised		parasitized	parasitized
parasitises		parasitizes	parasitizes
parasitising		parasitizing	parasitizing
parasitize	parasitise		
parasitized	parasitised		
parasitizes	parasitises		
parasitizing	parasitising		
parceled	parcelled	parcelled	
parceling	parcelling	parcelling	
parceling's	parcelling's	parcelling's	
parcelled			parceled
parcelling			parceling
parcelling's			parceling's
parenthesise		parenthesize	parenthesize
parenthesised		parenthesized	parenthesized
parenthesises		parenthesizes	parenthesizes
parenthesising		parenthesizing	parenthesizing
parenthesize	parenthesise		
parenthesized	parenthesised		
parenthesizes	parenthesises		
parenthesizing	parenthesising		
paresthesia	paraesthesia	paraesthesia	
paresthesia's	paraesthesia's	paraesthesia's	
paresthesias	paraesthesias	paraesthesias	
parlor	parlour	parlour	
parlor's	parlour's	parlour's	
parlormaid	parlourmaid	parlourmaid	
parlormaid's	parlourmaid's	parlourmaid's	
parlormaids	parlourmaids	parlourmaids	
parlors	parlours	parlours	
parlour			parlor
parlour's			parlor's
parlourmaid			parlormaid
parlourmaid's			parlormaid's
parlourmaids			parlormaids
parlours			parlors
particolored	particoloured	particoloured	
particoloured			particolored
particularisation		particularization	particularization
particularise		particularize	particularize
particularised		particularized	particularized
particularises		particularizes	particularizes
particularising		particularizing	particularizing
particularization	particularisation		
particularize	particularise		
particularized	particularised		
particularizes	particularises		
particularizing	particularising		
passivisation		passivization	passivization
passivization	passivisation		
pasteurisation		pasteurization	pasteurization
pasteurise		pasteurize	pasteurize
pasteurised		pasteurized	pasteurized
pasteuriser		pasteurizer	pasteurizer
pasteurisers		pasteurizers	pasteurizers
pasteurises		pasteurizes	pasteurizes
pasteurising		pasteurizing	pasteurizing
pasteurization	pasteurisation		
pasteurize	pasteurise		
pasteurized	pasteurised		
pasteurizer	pasteuriser		
pasteurizers	pasteurisers		
pasteurizes	pasteurises		
pasteurizing	pasteurising		
pastoralise		pastoralize	pastoralize
pastoralises		pastoralizes	pastoralizes
pastoralize	pastoralise		
pastoralizes	pastoralises		
patinae			patinas/patine
patine	patinae/patinas	patinae/patinas	
patronisation		patronization	patronization
patronisation's		patronization's	patronization's
patronisations		patronizations	patronizations
patronise		patronize	patronize
patronised		patronized	patronized
patroniser		patronizer	patronizer
patronisers		patronizers	patronizers
patronises		patronizes	patronizes
patronising		patronizing	patronizing
patronisingly		patronizingly	patronizingly
patronization	patronisation		
patronization's	patronisation's		
patronizations	patronisations		
patronize	patronise		
patronized	patronised		
patronizer	patroniser		
patronizers	patronisers		
patronizes	patronises		
patronizing	patronising		
patronizingly	patronisingly		
pauperise		pauperize	pauperize
pauperised		pauperized	pauperized
pauperises		pauperizes	pauperizes
pauperising		pauperizing	pauperizing
pauperize	pauperise		
pauperized	pauperised		
pauperizes	pauperises		
pauperizing	pauperising		
pe	poe	poe	
pectise		pectize	pectize
pectised		pectized	pectized
pectises		pectizes	pectizes
pectising		pectizing	pectizing
pectize	pectise		
pectized	pectised		
pectizes	pectises		
pectizing	pectising		
peculiarise		peculiarize	peculiarize
peculiarised		peculiarized	peculiarized
peculiarises		peculiarizes	peculiarizes
peculiarising		peculiarizing	peculiarizing
peculiarize	peculiarise		
peculiarized	peculiarised		
peculiarizes	peculiarises		
peculiarizing	peculiarising		
pedagog	pedagogue	pedagogue	
pedagog's	pedagogue's	pedagogue's	
pedagogs	pedagogues	pedagogues	
pedaled	pedalled	pedalled	
pedaling	pedalling	pedalling	
pedalled			pedaled
pedalling			pedaling
peddler	pedlar	pedlar	
peddler's	pedlar's	pedlar's	
peddlers	pedlars	pedlars	
pederastic	paederastic	paederastic	
pedestrianisation		pedestrianization	pedestrianization
pedestrianisation's		pedestrianization's	pedestrianization's
pedestrianisations		pedestrianizations	pedestrianizations
pedestrianise		pedestrianize	pedestrianize
pedestrianised		pedestrianized	pedestrianized
pedestrianises		pedestrianizes	pedestrianizes
pedestrianising		pedestrianizing	pedestrianizing
pedestrianization	pedestrianisation		
pedestrianization's	pedestrianisation's		
pedestrianizations	pedestrianisations		
pedestrianize	pedestrianise		
pedestrianized	pedestrianised		
pedestrianizes	pedestrianises		
pedestrianizing	pedestrianising		
pediatric	paediatric	paediatric	
pediatrician	paediatrician	paediatrician	
pediatrician's	paediatrician's	paediatrician's	
pediatricians	paediatricians	paediatricians	
pediatrics	paediatrics	paediatrics	
pediatrist	paediatrician	paediatrician	
pediatrist's	paediatrician's	paediatrician's	
pediatrists	paediatricians	paediatricians	
pedogeneses	paedogeneses	paedogeneses	
pedogenesis	paedogenesis	paedogenesis	
pedological	paedological	paedological	
pedologist	paedologist	paedologist	
pedologists	paedologists	paedologists	
pedophile	paedophile	paedophile	
pedophile's	paedophile's	paedophile's	
pedophiles	paedophiles	paedophiles	
pedophilia	paedophilia	paedophilia	
pedophilias	paedophilias	paedophilias	
pedophilic	paedophilic	paedophilic	
pelletise		pelletize	pelletize
pelletised		pelletized	pelletized
pelletises		pelletizes	pelletizes
pelletising		pelletizing	pelletizing
pelletize	pelletise		
pelletized	pelletised		
pelletizes	pelletises		
pelletizing	pelletising		
penalisation		penalization	penalization
penalise		penalize	penalize
penalised		penalized	penalized
penalises		penalizes	penalizes
penalising		penalizing	penalizing
penalization	penalisation		
penalize	penalise		
penalized	penalised		
penalizes	penalises		
penalizing	penalising		
penciled	pencilled	pencilled	
penciling	pencilling	pencilling	
pencilled			penciled
pencilling			penciling
penne	pennae	pennae	
peptise		peptize	peptize
peptised		peptized	peptized
peptises		peptizes	peptizes
peptising		peptizing	peptizing
peptize	peptise		
peptized	peptised		
peptizes	peptises		
peptizing	peptising		
peptonise		peptonize	peptonize
peptonised		peptonized	peptonized
peptonises		peptonizes	peptonizes
peptonising		peptonizing	peptonizing
peptonize	peptonise		
peptonized	peptonised		
peptonizes	peptonises		
peptonizing	peptonising		
peracid	preacid	preacid	
perambulatory	preambulatory	preambulatory	
performative	preformative	preformative	
pericopae			pericope
pericope	pericopae	pericopae	
periled	perilled	perilled	
periling	perilling	perilling	
perilled			periled
perilling			periling
periodisation		periodization	periodization
periodisation's		periodization's	periodization's
periodisations		periodizations	periodizations
periodization	periodisation		
periodization's	periodisation's		
periodizations	periodisations		
peroxidise		peroxidize	peroxidize
peroxidised		peroxidized	peroxidized
peroxidises		peroxidizes	peroxidizes
peroxidising		peroxidizing	peroxidizing
peroxidize	peroxidise		
peroxidized	peroxidised		
peroxidizes	peroxidises		
peroxidizing	peroxidising		
perse	prese	prese	
perses	preses	preses	
personalisation		personalization	personalization
personalisation's		personalization's	personalization's
personalisations		personalizations	personalizations
personalise		personalize	personalize
personalised		personalized	personalized
personalises		personalizes	personalizes
personalising		personalizing	personalizing
personalization	personalisation		
personalization's	personalisation's		
personalizations	personalisations		
personalize	personalise		
personalized	personalised		
personalizes	personalises		
personalizing	personalising		
perv	prev	prev	
perve	preve	preve	
perved	preved	preved	
perves	preves	preves	
perving	preving	preving	
perviousness	previousness	previousness	
perviousnesses	previousnesses	previousnesses	
petaled	petalled	petalled	
petalled			petaled
phaenologies			phenologies
phaenology			phenology
phenologies	phaenologies	phaenologies	
phenology	phaenology	phaenology	
philanthropise		philanthropize	philanthropize
philanthropised		philanthropized	philanthropized
philanthropises		philanthropizes	philanthropizes
philanthropising		philanthropizing	philanthropizing
philanthropize	philanthropise		
philanthropized	philanthropised		
philanthropizes	philanthropises		
philanthropizing	philanthropising		
philosophise		philosophize	philosophize
philosophised		philosophized	philosophized
philosophiser		philosophizer	philosophizer
philosophiser's		philosophizer's	philosophizer's
philosophisers		philosophizers	philosophizers
philosophises		philosophizes	philosophizes
philosophising		philosophizing	philosophizing
philosophize	philosophise		
philosophized	philosophised		
philosophizer	philosophiser		
philosophizer's	philosophiser's		
philosophizers	philosophisers		
philosophizes	philosophises		
philosophizing	philosophising		
philter	philtre	philtre	
philters	philtres	philtres	
philtre			philter
philtres			philters
phlebotomise		phlebotomize	phlebotomize
phlebotomised		phlebotomized	phlebotomized
phlebotomises		phlebotomizes	phlebotomizes
phlebotomising		phlebotomizing	phlebotomizing
phlebotomize	phlebotomise		
phlebotomized	phlebotomised		
phlebotomizes	phlebotomises		
phlebotomizing	phlebotomising		
phlyctaena			phlyctena
phlyctaena's			phlyctena's
phlyctaenae			phlyctenae
phlyctena	phlyctaena	phlyctaena	
phlyctena's	phlyctaena's	phlyctaena's	
phlyctenae	phlyctaenae	phlyctaenae	
phosphatise		phosphatize	phosphatize
phosphatised		phosphatized	phosphatized
phosphatises		phosphatizes	phosphatizes
phosphatising		phosphatizing	phosphatizing
phosphatize	phosphatise		
phosphatized	phosphatised		
phosphatizes	phosphatises		
phosphatizing	phosphatising		
photosensitise		photosensitize	photosensitize
photosensitised		photosensitized	photosensitized
photosensitises		photosensitizes	photosensitizes
photosensitising		photosensitizing	photosensitizing
photosensitize	photosensitise		
photosensitized	photosensitised		
photosensitizes	photosensitises		
photosensitizing	photosensitising		
photosynthesise		photosynthesize	photosynthesize
photosynthesised		photosynthesized	photosynthesized
photosynthesises			photosyntheses/photosynthesizes
photosynthesising		photosynthesizing	photosynthesizing
photosynthesize	photosynthesise		
photosynthesized	photosynthesised		
photosynthesizes	photosynthesises		
photosynthesizing	photosynthesising		
piaster	piastre	piastre	
piasters	piastres	piastres	
piastre			piaster
piastres			piasters
pickax	pickaxe	pickaxe	
picturise		picturize	picturize
picturised		picturized	picturized
picturises		picturizes	picturizes
picturising		picturizing	picturizing
picturize	picturise		
picturized	picturised		
picturizes	picturises		
picturizing	picturising		
pilgrimise		pilgrimize	pilgrimize
pilgrimised		pilgrimized	pilgrimized
pilgrimises		pilgrimizes	pilgrimizes
pilgrimising		pilgrimizing	pilgrimizing
pilgrimize	pilgrimise		
pilgrimized	pilgrimised		
pilgrimizes	pilgrimises		
pilgrimizing	pilgrimising		
pinnulae			pinnule
pinnule	pinnulae	pinnulae	
piscinae			piscine
piscine	piscinae	piscinae	
plagae			plage
plage	plagae	plagae	
plagiarise		plagiarize	plagiarize
plagiarised		plagiarized	plagiarized
plagiariser		plagiarizer	plagiarizer
plagiariser's		plagiarizer's	plagiarizer's
plagiarisers		plagiarizers	plagiarizers
plagiarises		plagiarizes	plagiarizes
plagiarising		plagiarizing	plagiarizing
plagiarize	plagiarise		
plagiarized	plagiarised		
plagiarizer	plagiariser		
plagiarizer's	plagiariser's		
plagiarizers	plagiarisers		
plagiarizes	plagiarises		
plagiarizing	plagiarising		
plasmolyzes	plasmolyses	plasmolyses	
plasticise		plasticize	plasticize
plasticised		plasticized	plasticized
plasticiser		plasticizer	plasticizer
plasticiser's		plasticizer's	plasticizer's
plasticisers		plasticizers	plasticizers
plasticises		plasticizes	plasticizes
plasticising		plasticizing	plasticizing
plasticize	plasticise		
plasticized	plasticised		
plasticizer	plasticiser		
plasticizer's	plasticiser's		
plasticizers	plasticisers		
plasticizes	plasticises		
plasticizing	plasticising		
platinise		platinize	platinize
platinised		platinized	platinized
platinises		platinizes	platinizes
platinising		platinizing	platinizing
platinize	platinise		
platinized	platinised		
platinizes	platinises		
platinizing	platinising		
platitudinise		platitudinize	platitudinize
platitudinised		platitudinized	platitudinized
platitudinises		platitudinizes	platitudinizes
platitudinising		platitudinizing	platitudinizing
platitudinize	platitudinise		
platitudinized	platitudinised		
platitudinizes	platitudinises		
platitudinizing	platitudinising		
plough			plow
ploughable			plowable
ploughboy			plowboy
ploughboy's			plowboy's
ploughboys			plowboys
ploughed			plowed
plougher			plower
plougher's			plower's
ploughers			plowers
ploughing			plowing
ploughings			plowing's
ploughman			plowman
ploughman's			plowman's
ploughmen			plowmen
ploughmen's			plowmen's
ploughs			plows
ploughshare			plowshare
ploughshares			plowshares
plow	plough	plough	
plowable	ploughable	ploughable	
plowboy	ploughboy	ploughboy	
plowboy's	ploughboy's	ploughboy's	
plowboys	ploughboys	ploughboys	
plowed	ploughed	ploughed	
plower	plougher	plougher	
plower's	plougher's	plougher's	
plowers	ploughers	ploughers	
plowing	ploughing	ploughing	
plowing's	ploughings	ploughings	
plowman	ploughman	ploughman	
plowman's	ploughman's	ploughman's	
plowmen	ploughmen	ploughmen	
plowmen's	ploughmen's	ploughmen's	
plows	ploughs	ploughs	
plowshare	ploughshare	ploughshare	
plowshares	ploughshares	ploughshares	
plumule	plumulae	plumulae	
pluralisation		pluralization	pluralization
pluralise		pluralize	pluralize
pluralised		pluralized	pluralized
pluralises		pluralizes	pluralizes
pluralising		pluralizing	pluralizing
pluralization	pluralisation		
pluralize	pluralise		
pluralized	pluralised		
pluralizes	pluralises		
pluralizing	pluralising		
poe			pe
poeticise		poeticize	poeticize
poeticised		poeticized	poeticized
poeticises		poeticizes	poeticizes
poeticising		poeticizing	poeticizing
poeticize	poeticise		
poeticized	poeticised		
poeticizes	poeticises		
poeticizing	poeticising		
poetise		poetize	poetize
poetised		poetized	poetized
poetises		poetizes	poetizes
poetising		poetizing	poetizing
poetize	poetise		
poetized	poetised		
poetizes	poetises		
poetizing	poetising		
polarisabilities		polarizabilities	polarizabilities
polarisability		polarizability	polarizability
polarisability's		polarizability's	polarizability's
polarisable		polarizable	polarizable
polarisation		polarization	polarization
polarisations		polarizations	polarizations
polarise		polarize	polarize
polarised		polarized	polarized
polariser		polarizer	polarizer
polariser's		polarizer's	polarizer's
polarisers		polarizers	polarizers
polarises		polarizes	polarizes
polarising		polarizing	polarizing
polarizabilities	polarisabilities		
polarizability	polarisability		
polarizability's	polarisability's		
polarizable	polarisable		
polarization	polarisation		
polarizations	polarisations		
polarize	polarise		
polarized	polarised		
polarizer	polariser		
polarizer's	polariser's		
polarizers	polarisers		
polarizes	polarises		
polarizing	polarising		
polemicise		polemicize	polemicize
polemicised		polemicized	polemicized
polemicises		polemicizes	polemicizes
polemicising		polemicizing	polemicizing
polemicize	polemicise		
polemicized	polemicised		
polemicizes	polemicises		
polemicizing	polemicising		
politicisation		politicization	politicization
politicise		politicize	politicize
politicised		politicized	politicized
politicises		politicizes	politicizes
politicising		politicizing	politicizing
politicization	politicisation		
politicize	politicise		
politicized	politicised		
politicizes	politicises		
politicizing	politicising		
pollinise		pollinize	pollinize
pollinised		pollinized	pollinized
pollinises		pollinizes	pollinizes
pollinising		pollinizing	pollinizing
pollinize	pollinise		
pollinized	pollinised		
pollinizes	pollinises		
pollinizing	pollinising		
polycythaemia			polycythemia
polycythaemias			polycythemias
polycythemia	polycythaemia	polycythaemia	
polycythemias	polycythaemias	polycythaemias	
polymerisation		polymerization	polymerization
polymerise		polymerize	polymerize
polymerised		polymerized	polymerized
polymerises		polymerizes	polymerizes
polymerising		polymerizing	polymerizing
polymerization	polymerisation		
polymerize	polymerise		
polymerized	polymerised		
polymerizes	polymerises		
polymerizing	polymerising		
pommeled	pommelled	pommelled	
pommeling	pommelling	pommelling	
pommelled			pommeled
pommelling			pommeling
poplitaeal			popliteal
popliteal	poplitaeal	poplitaeal	
popularisation		popularization	popularization
popularisations		popularizations	popularizations
popularise		popularize	popularize
popularised		popularized	popularized
populariser		popularizer	popularizer
populariser's		popularizer's	popularizer's
popularisers		popularizers	popularizers
popularises		popularizes	popularizes
popularising		popularizing	popularizing
popularization	popularisation		
popularizations	popularisations		
popularize	popularise		
popularized	popularised		
popularizer	populariser		
popularizer's	populariser's		
popularizers	popularisers		
popularizes	popularises		
popularizing	popularising		
porer	pourer	pourer	
porers	pourers	pourers	
posturise		posturize	posturize
posturised		posturized	posturized
posturises		posturizes	posturizes
posturising		posturizing	posturizing
posturize	posturise		
posturized	posturised		
posturizes	posturises		
posturizing	posturising		
pourer			porer
pourers			porers
practiced	practised	practised	
practicer	practiser	practiser	
practicer's	practiser's	practiser's	
practicers	practisers	practisers	
practiser			practicer
practiser's			practicer's
practisers			practicers
praedial			predial
praefectorial			prefectorial
praelect			prelect
praelected			prelected
praelecting			prelecting
praelects			prelects
praemaxilla			premaxilla
praemunire			premunire
praepositor			prepositor
preacid			peracid
preaemptor			preemptor
preaemptor's			preemptors
preaexistent			preexistent
preambulatory			perambulatory
precancelation	precancellation	precancellation	
precivilisation		precivilization	precivilization
precivilisation's		precivilization's	precivilization's
precivilization	precivilisation		
precivilization's	precivilisation's		
preconise		preconize	preconize
preconised		preconized	preconized
preconises		preconizes	preconizes
preconising		preconizing	preconizing
preconize	preconise		
preconized	preconised		
preconizes	preconises		
preconizing	preconising		
predial	praedial	praedial	
preemptor	preaemptor	preaemptor	
preemptors	preaemptor's	preaemptor's	
preexistent	preaexistent	preaexistent	
prefectorial	praefectorial	praefectorial	
preformative			performative
prejudgement			prejudgment
prejudgements			prejudgments
prelect	praelect	praelect	
prelected	praelected	praelected	
prelecting	praelecting	praelecting	
prelects	praelects	praelects	
premaxilla	praemaxilla	praemaxilla	
premial	proemial	proemial	
premunire	praemunire	praemunire	
prenomen	praenomen	praenomen	
prenomen's	praenomen's	praenomen's	
prenomens	praenomens	praenomens	
prepositor	praepositor	praepositor	
preprogram	preprogramme	preprogramme	
preprogramme			preprogram
prese			perse
preses			perses
presidia	presidiums	presidiums	
pressurisation		pressurization	pressurization
pressurise		pressurize	pressurize
pressurised		pressurized	pressurized
pressuriser		pressurizer	pressurizer
pressurisers		pressurizers	pressurizers
pressurises		pressurizes	pressurizes
pressurising		pressurizing	pressurizing
pressurization	pressurisation		
pressurize	pressurise		
pressurized	pressurised		
pressurizer	pressuriser		
pressurizers	pressurisers		
pressurizes	pressurises		
pressurizing	pressurising		
pretence			pretense
pretences			pretenses
pretense	pretence	pretence	
pretenses	pretences	pretences	
preterit	preterite	preterite	
preterits	preterites	preterites	
prev			perv
preve			perve
preved			perved
preves			perves
preving			perving
previousness			perviousness
previousnesses			perviousnesses
previse		previze	previze
previze	previse		
prevue	preview	preview	
prevues	previews	previews	
primaeval			primeval
primaevally			primevally
prioritisation		prioritization	prioritization
prioritisation's		prioritization's	prioritization's
prioritisations		prioritizations	prioritizations
prioritise		prioritize	prioritize
prioritised		prioritized	prioritized
prioritises		prioritizes	prioritizes
prioritising		prioritizing	prioritizing
prioritization	prioritisation		
prioritization's	prioritisation's		
prioritizations	prioritisations		
prioritize	prioritise		
prioritized	prioritised		
prioritizes	prioritises		
prioritizing	prioritising		
prise			prize
prised			prized
prises			prizes
prising			prizing
privatisation		privatization	privatization
privatisations		privatizations	privatizations
privatise		privatize	privatize
privatised		privatized	privatized
privatises		privatizes	privatizes
privatising		privatizing	privatizing
privatization	privatisation		
privatizations	privatisations		
privatize	privatise		
privatized	privatised		
privatizes	privatises		
privatizing	privatising		
proemial			premial
professionalisation		professionalization	professionalization
professionalisation's		professionalization's	professionalization's
professionalisations		professionalizations	professionalizations
professionalise		professionalize	professionalize
professionalised		professionalized	professionalized
professionalises		professionalizes	professionalizes
professionalising		professionalizing	professionalizing
professionalization	professionalisation		
professionalization's	professionalisation's		
professionalizations	professionalisations		
professionalize	professionalise		
professionalized	professionalised		
professionalizes	professionalises		
professionalizing	professionalising		
programed	programmed	programmed	
programer	programmer	programmer	
programer's	programmer's	programmer's	
programers	programmers	programmers	
programing	programming	programming	
programme's			program's
prolog	prologue	prologue	
prolog's	prologue's	prologue's	
prologise		prologize	prologize
prologised		prologized	prologized
prologises		prologizes	prologizes
prologising		prologizing	prologizing
prologize	prologise		
prologized	prologised		
prologizes	prologises		
prologizing	prologising		
prologs	prologues	prologues	
propagandise		propagandize	propagandize
propagandised		propagandized	propagandized
propagandises		propagandizes	propagandizes
propagandising		propagandizing	propagandizing
propagandize	propagandise		
propagandized	propagandised		
propagandizes	propagandises		
propagandizing	propagandising		
propraetor			propretor
propraetor's			propretor's
propraetors			propretors
propretor	propraetor	propraetor	
propretor's	propraetor's	propraetor's	
propretors	propraetors	propraetors	
proselytisation		proselytization	proselytization
proselytisation's		proselytization's	proselytization's
proselytisations		proselytizations	proselytizations
proselytise		proselytize	proselytize
proselytised		proselytized	proselytized
proselytiser		proselytizer	proselytizer
proselytisers		proselytizers	proselytizers
proselytises		proselytizes	proselytizes
proselytising		proselytizing	proselytizing
proselytization	proselytisation		
proselytization's	proselytisation's		
proselytizations	proselytisations		
proselytize	proselytise		
proselytized	proselytised		
proselytizer	proselytiser		
proselytizers	proselytisers		
proselytizes	proselytises		
proselytizing	proselytising		
prosopopeia	prosopopoeia	prosopopoeia	
prosopopeias	prosopopoeias	prosopopoeias	
provincialisation		provincialization	provincialization
provincialisation's		provincialization's	provincialization's
provincialisations		provincializations	provincializations
provincialization	provincialisation		
provincialization's	provincialisation's		
provincializations	provincialisations		
psychoanalyse			psychoanalyze
psychoanalysed			psychoanalyzed
psychoanalyses			psychoanalyzes
psychoanalysing			psychoanalyzing
psychoanalyze	psychoanalyse	psychoanalyse	
psychoanalyzed	psychoanalysed	psychoanalysed	
psychoanalyzes	psychoanalyses	psychoanalyses	
psychoanalyzing	psychoanalysing	psychoanalysing	
psychologise		psychologize	psychologize
psychologised		psychologized	psychologized
psychologises		psychologizes	psychologizes
psychologising		psychologizing	psychologizing
psychologize	psychologise		
psychologized	psychologised		
psychologizes	psychologises		
psychologizing	psychologising		
publicise		publicize	publicize
publicised		publicized	publicized
publicises		publicizes	publicizes
publicising		publicizing	publicizing
publicize	publicise		
publicized	publicised		
publicizes	publicises		
publicizing	publicising		
pulverisation		pulverization	pulverization
pulverise		pulverize	pulverize
pulverised		pulverized	pulverized
pulverises		pulverizes	pulverizes
pulverising		pulverizing	pulverizing
pulverization	pulverisation		
pulverize	pulverise		
pulverized	pulverised		
pulverizes	pulverises		
pulverizing	pulverising		
pummeled	pummelled	pummelled	
pummeling	pummelling	pummelling	
pummelled			pummeled
pummelling			pummeling
pyaemia			pyemia
pyaemia's			pyemia's
pyaemias			pyemias
pyemia	pyaemia	pyaemia	
pyemia's	pyaemia's	pyaemia's	
pyemias	pyaemias	pyaemias	
pygmaean			pygmean
pygmean	pygmaean	pygmaean	
pyjama			pajama
pyjama's			pajama's
pyjamas			pajamas
pyorrhea	pyorrhoea	pyorrhoea	
pyorrheal	pyorrhoeal	pyorrhoeal	
pyorrhoea			pyorrhea
pyorrhoeal			pyorrheal
quaestionaries			questionaries
quaestionary			questionary
quantisation		quantization	quantization
quantisation's		quantization's	quantization's
quantisations		quantizations	quantizations
quantise		quantize	quantize
quantised		quantized	quantized
quantises		quantizes	quantizes
quantising		quantizing	quantizing
quantization	quantisation		
quantization's	quantisation's		
quantizations	quantisations		
quantize	quantise		
quantized	quantised		
quantizes	quantises		
quantizing	quantising		
quarreled	quarrelled	quarrelled	
quarreler	quarreller	quarreller	
quarreler's	quarreller's	quarreller's	
quarrelers	quarrellers	quarrellers	
quarreling	quarrelling	quarrelling	
quarrelled			quarreled
quarreller			quarreler
quarreller's			quarreler's
quarrellers			quarrelers
quarrelling			quarreling
questionaries	quaestionaries	quaestionaries	
questionary	quaestionary	quaestionary	
questor	quaestor	quaestor	
questor's	quaestor's	quaestor's	
questors	quaestors	quaestors	
queueing			queuing
racialisation		racialization	racialization
racialisation's		racialization's	racialization's
racialise		racialize	racialize
racialization	racialisation		
racialization's	racialisation's		
racialize	racialise		
radicalisation		radicalization	radicalization
radicalise		radicalize	radicalize
radicalised		radicalized	radicalized
radicalises		radicalizes	radicalizes
radicalising		radicalizing	radicalizing
radicalization	radicalisation		
radicalize	radicalise		
radicalized	radicalised		
radicalizes	radicalises		
radicalizing	radicalising		
rancor	rancour	rancour	
rancour			rancor
randomisation		randomization	randomization
randomise		randomize	randomize
randomised		randomized	randomized
randomises		randomizes	randomizes
randomising		randomizing	randomizing
randomization	randomisation		
randomize	randomise		
randomized	randomised		
randomizes	randomises		
randomizing	randomising		
rationalisation		rationalization	rationalization
rationalisations		rationalizations	rationalizations
rationalise		rationalize	rationalize
rationalised		rationalized	rationalized
rationaliser		rationalizer	rationalizer
rationaliser's		rationalizer's	rationalizer's
rationalisers		rationalizers	rationalizers
rationalises		rationalizes	rationalizes
rationalising		rationalizing	rationalizing
rationalization	rationalisation		
rationalizations	rationalisations		
rationalize	rationalise		
rationalized	rationalised		
rationalizer	rationaliser		
rationalizer's	rationaliser's		
rationalizers	rationalisers		
rationalizes	rationalises		
rationalizing	rationalising		
ratitae			ratite
ratite	ratitae	ratitae	
raveled	ravelled	ravelled	
raveler	raveller	raveller	
raveler's	raveller's	raveller's	
ravelers	ravellers	ravellers	
raveling	ravelling	ravelling	
raveling's	ravelling's	ravelling's	
ravelings	ravellings	ravellings	
ravelled			raveled
raveller			raveler
raveller's			raveler's
ravellers			ravelers
ravelling			raveling
ravelling's			raveling's
ravellings			ravelings
reaentrance			reentrance
reaentrance's			reentrances
realisable		realizable	realizable
realisables		realizables	realizables
realisation		realization	realization
realisations		realizations	realizations
realise		realize	realize
realised		realized	realized
realises		realizes	realizes
realising		realizing	realizing
realizable	realisable		
realizables	realisables		
realization	realisation		
realizations	realisations		
realize	realise		
realized	realised		
realizes	realises		
realizing	realising		
reanalyse			reanalyze
reanalysed			reanalyzed
reanalysing			reanalyzing
reanalyze	reanalyse	reanalyse	
reanalyzed	reanalysed	reanalysed	
reanalyzes	reanalyses	reanalyses	
reanalyzing	reanalysing	reanalysing	
reauthorisation		reauthorization	reauthorization
reauthorisation's		reauthorization's	reauthorization's
reauthorisations		reauthorizations	reauthorizations
reauthorise		reauthorize	reauthorize
reauthorises		reauthorizes	reauthorizes
reauthorization	reauthorisation		
reauthorization's	reauthorisation's		
reauthorizations	reauthorisations		
reauthorize	reauthorise		
reauthorizes	reauthorises		
rebaptise		rebaptize	rebaptize
rebaptised		rebaptized	rebaptized
rebaptises		rebaptizes	rebaptizes
rebaptising		rebaptizing	rebaptizing
rebaptize	rebaptise		
rebaptized	rebaptised		
rebaptizes	rebaptises		
rebaptizing	rebaptising		
recapitalisation		recapitalization	recapitalization
recapitalise		recapitalize	recapitalize
recapitalised		recapitalized	recapitalized
recapitalises		recapitalizes	recapitalizes
recapitalising		recapitalizing	recapitalizing
recapitalization	recapitalisation		
recapitalize	recapitalise		
recapitalized	recapitalised		
recapitalizes	recapitalises		
recapitalizing	recapitalising		
recognisable		recognizable	recognizable
recognisably		recognizably	recognizably
recognisance		recognizance	recognizance
recognisances		recognizances	recognizances
recognise		recognize	recognize
recognised		recognized	recognized
recogniser		recognizer	recognizer
recognises		recognizes	recognizes
recognising		recognizing	recognizing
recognizable	recognisable		
recognizably	recognisably		
recognizance	recognisance		
recognizances	recognisances		
recognize	recognise		
recognized	recognised		
recognizer	recogniser		
recognizes	recognises		
recognizing	recognising		
recolonisation		recolonization	recolonization
recolonise		recolonize	recolonize
recolonised		recolonized	recolonized
recolonises		recolonizes	recolonizes
recolonising		recolonizing	recolonizing
recolonization	recolonisation		
recolonize	recolonise		
recolonized	recolonised		
recolonizes	recolonises		
recolonizing	recolonising		
recolor	recolour	recolour	
recolored	recoloured	recoloured	
recoloring	recolouring	recolouring	
recolors	recolours	recolours	
recolour			recolor
recoloured			recolored
recolouring			recoloring
recolours			recolors
reconnoiter	reconnoitre	reconnoitre	
reconnoitered	reconnoitred	reconnoitred	
reconnoiterer	reconnoitrer	reconnoitrer	
reconnoiterer's	reconnoitrer's	reconnoitrer's	
reconnoiterers	reconnoitrers	reconnoitrers	
reconnoitering	reconnoitring	reconnoitring	
reconnoiters	reconnoitres	reconnoitres	
reconnoitre			reconnoiter
reconnoitred			reconnoitered
reconnoitrer			reconnoiterer
reconnoitrer's			reconnoiterer's
reconnoitrers			reconnoiterers
reconnoitres			reconnoiters
reconnoitring			reconnoitering
recrystallise		recrystallize	recrystallize
recrystallised		recrystallized	recrystallized
recrystallises		recrystallizes	recrystallizes
recrystallising		recrystallizing	recrystallizing
recrystallize	recrystallise		
recrystallized	recrystallised		
recrystallizes	recrystallises		
recrystallizing	recrystallising		
redialed	redialled	redialled	
redialing	redialling	redialling	
redialled			redialed
redialling			redialing
reemphasise		reemphasize	reemphasize
reemphasised		reemphasized	reemphasized
reemphasises		reemphasizes	reemphasizes
reemphasising		reemphasizing	reemphasizing
reemphasize	reemphasise		
reemphasized	reemphasised		
reemphasizes	reemphasises		
reemphasizing	reemphasising		
reenforce	reinforce	reinforce	
reenforced	reinforced	reinforced	
reenforces	reinforces	reinforces	
reenforcing	reinforcing	reinforcing	
reentrance	reaentrance	reaentrance	
reentrances	reaentrance's	reaentrance's	
refueled	refuelled	refuelled	
refueling	refuelling	refuelling	
refuelled			refueled
refuelling			refueling
regularisation		regularization	regularization
regularise		regularize	regularize
regularised		regularized	regularized
regularises		regularizes	regularizes
regularising		regularizing	regularizing
regularization	regularisation		
regularize	regularise		
regularized	regularised		
regularizes	regularises		
regularizing	regularising		
reinitialise		reinitialize	reinitialize
reinitialised		reinitialized	reinitialized
reinitialize	reinitialise		
reinitialized	reinitialised		
relabeled	relabelled	relabelled	
relabeling	relabelling	relabelling	
relabelled			relabeled
relabelling			relabeling
relativise		relativize	relativize
relativised		relativized	relativized
relativises		relativizes	relativizes
relativising		relativizing	relativizing
relativize	relativise		
relativized	relativised		
relativizes	relativises		
relativizing	relativising		
remilitarise		remilitarize	remilitarize
remilitarised		remilitarized	remilitarized
remilitarises		remilitarizes	remilitarizes
remilitarising		remilitarizing	remilitarizing
remilitarize	remilitarise		
remilitarized	remilitarised		
remilitarizes	remilitarises		
remilitarizing	remilitarising		
remodeled	remodelled	remodelled	
remodeling	remodelling	remodelling	
remodelled			remodeled
remodelling			remodeling
remold	remould	remould	
remolded	remoulded	remoulded	
remolding	remoulding	remoulding	
remolds	remoulds	remoulds	
remonetise		remonetize	remonetize
remonetised		remonetized	remonetized
remonetises		remonetizes	remonetizes
remonetising		remonetizing	remonetizing
remonetize	remonetise		
remonetized	remonetised		
remonetizes	remonetises		
remonetizing	remonetising		
remould			remold
remoulded			remolded
remoulding			remolding
remoulds			remolds
rencontre			rencounter
rencounter	rencontre	rencontre	
reorganisation		reorganization	reorganization
reorganisations		reorganizations	reorganizations
reorganise		reorganize	reorganize
reorganised		reorganized	reorganized
reorganises		reorganizes	reorganizes
reorganising		reorganizing	reorganizing
reorganization	reorganisation		
reorganizations	reorganisations		
reorganize	reorganise		
reorganized	reorganised		
reorganizes	reorganises		
reorganizing	reorganising		
reprogramme			reprogram
republicanise		republicanize	republicanize
republicanised		republicanized	republicanized
republicanises		republicanizes	republicanizes
republicanising		republicanizing	republicanizing
republicanize	republicanise		
republicanized	republicanised		
republicanizes	republicanises		
republicanizing	republicanising		
resh			ersh
reshes	reshoes	reshoes	
resynthesise		resynthesize	resynthesize
resynthesize	resynthesise		
ret			ert
reveled	revelled	revelled	
reveler	reveller	reveller	
reveler's	reveller's	reveller's	
revelers	revellers	revellers	
reveling	revelling	revelling	
revelled			reveled
reveller			reveler
reveller's			reveler's
revellers			revelers
revelling			reveling
revitalisation		revitalization	revitalization
revitalise		revitalize	revitalize
revitalised		revitalized	revitalized
revitalises		revitalizes	revitalizes
revitalising		revitalizing	revitalizing
revitalization	revitalisation		
revitalize	revitalise		
revitalized	revitalised		
revitalizes	revitalises		
revitalizing	revitalising		
revolutionise		revolutionize	revolutionize
revolutionised		revolutionized	revolutionized
revolutioniser		revolutionizer	revolutionizer
revolutioniser's		revolutionizer's	revolutionizer's
revolutionisers		revolutionizers	revolutionizers
revolutionises		revolutionizes	revolutionizes
revolutionising		revolutionizing	revolutionizing
revolutionize	revolutionise		
revolutionized	revolutionised		
revolutionizer	revolutioniser		
revolutionizer's	revolutioniser's		
revolutionizers	revolutionisers		
revolutionizes	revolutionises		
revolutionizing	revolutionising		
rhapsodise		rhapsodize	rhapsodize
rhapsodised		rhapsodized	rhapsodized
rhapsodises		rhapsodizes	rhapsodizes
rhapsodising		rhapsodizing	rhapsodizing
rhapsodize	rhapsodise		
rhapsodized	rhapsodised		
rhapsodizes	rhapsodises		
rhapsodizing	rhapsodising		
rigor	rigour	rigour	
rigorism	rigourism	rigourism	
rigorism's	rigourism's	rigourism's	
rigorist	rigourist	rigourist	
rigorists	rigourist's	rigourist's	
rigors	rigours	rigours	
rigour			rigor
rigourism			rigorism
rigourism's			rigorism's
rigourist			rigorist
rigourist's			rigorists
rigours			rigors
ritualise		ritualize	ritualize
ritualised		ritualized	ritualized
ritualises		ritualizes	ritualizes
ritualising		ritualizing	ritualizing
ritualize	ritualise		
ritualized	ritualised		
ritualizes	ritualises		
ritualizing	ritualising		
rivaled	rivalled	rivalled	
rivaling	rivalling	rivalling	
rivalled			rivaled
rivalling			rivaling
robotise		robotize	robotize
robotised		robotized	robotized
robotises		robotizes	robotizes
robotising		robotizing	robotizing
robotize	robotise		
robotized	robotised		
robotizes	robotises		
robotizing	robotising		
romanise		romanize	romanize
romanised		romanized	romanized
romanises		romanizes	romanizes
romanising		romanizing	romanizing
romanize	romanise		
romanized	romanised		
romanizes	romanises		
romanizing	romanising		
romanticise		romanticize	romanticize
romanticised		romanticized	romanticized
romanticises		romanticizes	romanticizes
romanticising		romanticizing	romanticizing
romanticize	romanticise		
romanticized	romanticised		
romanticizes	romanticises		
romanticizing	romanticising		
rouble			ruble
rouble's			ruble's
roubles			rubles
routinise		routinize	routinize
routinised		routinized	routinized
routinises		routinizes	routinizes
routinising		routinizing	routinizing
routinize	routinise		
routinized	routinised		
routinizes	routinises		
routinizing	routinising		
roweled	rowelled	rowelled	
roweling	rowelling	rowelling	
rowelled			roweled
rowelling			roweling
rubberise		rubberize	rubberize
rubberised		rubberized	rubberized
rubberises		rubberizes	rubberizes
rubberising		rubberizing	rubberizing
rubberize	rubberise		
rubberized	rubberised		
rubberizes	rubberises		
rubberizing	rubberising		
ruble	rouble	rouble	
ruble's	rouble's	rouble's	
rubles	roubles	roubles	
ruggedise		ruggedize	ruggedize
ruggedised		ruggedized	ruggedized
ruggedises		ruggedizes	ruggedizes
ruggedising		ruggedizing	ruggedizing
ruggedize	ruggedise		
ruggedized	ruggedised		
ruggedizes	ruggedises		
ruggedizing	ruggedising		
rumor	rumour	rumour	
rumor's	rumour's	rumour's	
rumored	rumoured	rumoured	
rumoring	rumouring	rumouring	
rumormonger	rumourmonger	rumourmonger	
rumormonger's	rumourmonger's	rumourmonger's	
rumormongers	rumourmongers	rumourmongers	
rumors	rumours	rumours	
rumour			rumor
rumour's			rumor's
rumoured			rumored
rumouring			rumoring
rumourmonger			rumormonger
rumourmonger's			rumormonger's
rumourmongers			rumormongers
rumours			rumors
ruralise		ruralize	ruralize
ruralised		ruralized	ruralized
ruralises		ruralizes	ruralizes
ruralising		ruralizing	ruralizing
ruralize	ruralise		
ruralized	ruralised		
ruralizes	ruralises		
ruralizing	ruralising		
saber	sabre	sabre	
saber's	sabre's	sabre's	
sabers	sabres	sabres	
sabertooth	sabretooth	sabretooth	
sabretooth			sabertooth
sae			se
saeta			seta
sake's	saki's	saki's	
sakes	sakis	sakis	
salable	saleable	saleable	
salinisation		salinization	salinization
salinise		salinize	salinize
salinization	salinisation		
salinize	salinise		
saltpeter	saltpetre	saltpetre	
saltpetre			saltpeter
sandaled	sandalled	sandalled	
sandalled			sandaled
sanitise		sanitize	sanitize
sanitised		sanitized	sanitized
sanitiser		sanitizer	sanitizer
sanitiser's		sanitizer's	sanitizer's
sanitisers		sanitizers	sanitizers
sanitises		sanitizes	sanitizes
sanitising		sanitizing	sanitizing
sanitize	sanitise		
sanitized	sanitised		
sanitizer	sanitiser		
sanitizer's	sanitiser's		
sanitizers	sanitisers		
sanitizes	sanitises		
sanitizing	sanitising		
sapor	sapour	sapour	
sapors	sapours	sapours	
sapour			sapor
sapours			sapors
satirisation		satirization	satirization
satirise		satirize	satirize
satirised		satirized	satirized
satirises		satirizes	satirizes
satirising		satirizing	satirizing
satirization	satirisation		
satirize	satirise		
satirized	satirised		
satirizes	satirises		
satirizing	satirising		
savior	saviour	saviour	
savior's	saviour's	saviour's	
saviors	saviours	saviours	
saviour			savior
saviour's			savior's
saviours			saviors
savor	savour	savour	
savored	savoured	savoured	
savorer	savourer	savourer	
savorer's	savourer's	savourer's	
savorers	savourers	savourers	
savorier	savourier	savourier	
savories	savouries	savouries	
savoriest	savouriest	savouriest	
savorily	savourily	savourily	
savoriness	savouriness	savouriness	
savoring	savouring	savouring	
savorless	savourless	savourless	
savors	savours	savours	
savory	savoury	savoury	
savour			savor
savoured			savored
savourer			savorer
savourer's			savorer's
savourers			savorers
savourier			savorier
savouries			savories
savouriest			savoriest
savourily			savorily
savouriness			savoriness
savouring			savoring
savourless			savorless
savours			savors
savoury			savory
scandalisation		scandalization	scandalization
scandalisation's		scandalization's	scandalization's
scandalisations		scandalizations	scandalizations
scandalise		scandalize	scandalize
scandalised		scandalized	scandalized
scandaliser		scandalizer	scandalizer
scandaliser's		scandalizer's	scandalizer's
scandalisers		scandalizers	scandalizers
scandalises		scandalizes	scandalizes
scandalising		scandalizing	scandalizing
scandalization	scandalisation		
scandalization's	scandalisation's		
scandalizations	scandalisations		
scandalize	scandalise		
scandalized	scandalised		
scandalizer	scandaliser		
scandalizer's	scandaliser's		
scandalizers	scandalisers		
scandalizes	scandalises		
scandalizing	scandalising		
scepter	sceptre	sceptre	
sceptered	sceptred	sceptred	
scepters	sceptres	sceptres	
sceptic			skeptic
sceptic's			skeptic's
sceptical			skeptical
sceptically			skeptically
scepticism			skepticism
sceptics			skeptics
sceptre			scepter
sceptred			sceptered
sceptres			scepters
schematisation		schematization	schematization
schematisation's		schematization's	schematization's
schematisations		schematizations	schematizations
schematise		schematize	schematize
schematised		schematized	schematized
schematises		schematizes	schematizes
schematising		schematizing	schematizing
schematization	schematisation		
schematization's	schematisation's		
schematizations	schematisations		
schematize	schematise		
schematized	schematised		
schematizes	schematises		
schematizing	schematising		
sclerae			sclere
sclere	sclerae	sclerae	
scrutinisation		scrutinization	scrutinization
scrutinisation's		scrutinization's	scrutinization's
scrutinise		scrutinize	scrutinize
scrutinised		scrutinized	scrutinized
scrutiniser		scrutinizer	scrutinizer
scrutiniser's		scrutinizer's	scrutinizer's
scrutinisers		scrutinizers	scrutinizers
scrutinises		scrutinizes	scrutinizes
scrutinising		scrutinizing	scrutinizing
scrutinization	scrutinisation		
scrutinization's	scrutinisation's		
scrutinize	scrutinise		
scrutinized	scrutinised		
scrutinizer	scrutiniser		
scrutinizer's	scrutiniser's		
scrutinizers	scrutinisers		
scrutinizes	scrutinises		
scrutinizing	scrutinising		
se	sae	sae	
seborrhea	seborrhoea	seborrhoea	
seborrheic	seborrhoeic	seborrhoeic	
seborrhoea			seborrhea
seborrhoeic			seborrheic
sectarianise		sectarianize	sectarianize
sectarianised		sectarianized	sectarianized
sectarianises		sectarianizes	sectarianizes
sectarianising		sectarianizing	sectarianizing
sectarianize	sectarianise		
sectarianized	sectarianised		
sectarianizes	sectarianises		
sectarianizing	sectarianising		
sectionalise		sectionalize	sectionalize
sectionalised		sectionalized	sectionalized
sectionalises		sectionalizes	sectionalizes
sectionalising		sectionalizing	sectionalizing
sectionalize	sectionalise		
sectionalized	sectionalised		
sectionalizes	sectionalises		
sectionalizing	sectionalising		
secularisation		secularization	secularization
secularise		secularize	secularize
secularised		secularized	secularized
seculariser		secularizer	secularizer
seculariser's		secularizer's	secularizer's
secularisers		secularizers	secularizers
secularises		secularizes	secularizes
secularising		secularizing	secularizing
secularization	secularisation		
secularize	secularise		
secularized	secularised		
secularizer	seculariser		
secularizer's	seculariser's		
secularizers	secularisers		
secularizes	secularises		
secularizing	secularising		
seisable		seizable	seizable
seiser		seizer	seizer
seiser's		seizer's	seizer's
seisers		seizers	seizers
seisin		seizin	seizin
seisin's		seizin's	seizin's
seisins		seizins	seizins
seizable	seisable		
seizer	seiser		
seizer's	seiser's		
seizers	seisers		
seizin	seisin		
seizin's	seisin's		
seizins	seisins		
semicivilised		semicivilized	semicivilized
semicivilized	semicivilised		
sensationalise		sensationalize	sensationalize
sensationalised		sensationalized	sensationalized
sensationalises		sensationalizes	sensationalizes
sensationalising		sensationalizing	sensationalizing
sensationalize	sensationalise		
sensationalized	sensationalised		
sensationalizes	sensationalises		
sensationalizing	sensationalising		
sensitisation		sensitization	sensitization
sensitise		sensitize	sensitize
sensitised		sensitized	sensitized
sensitises		sensitizes	sensitizes
sensitising		sensitizing	sensitizing
sensitization	sensitisation		
sensitize	sensitise		
sensitized	sensitised		
sensitizes	sensitises		
sensitizing	sensitising		
sensualise		sensualize	sensualize
sensualised		sensualized	sensualized
sensualises		sensualizes	sensualizes
sensualising		sensualizing	sensualizing
sensualize	sensualise		
sensualized	sensualised		
sensualizes	sensualises		
sensualizing	sensualising		
sentimentalisation		sentimentalization	sentimentalization
sentimentalise		sentimentalize	sentimentalize
sentimentalised		sentimentalized	sentimentalized
sentimentalises		sentimentalizes	sentimentalizes
sentimentalising		sentimentalizing	sentimentalizing
sentimentalization	sentimentalisation		
sentimentalize	sentimentalise		
sentimentalized	sentimentalised		
sentimentalizes	sentimentalises		
sentimentalizing	sentimentalising		
sepaled	sepalled	sepalled	
sepalled			sepaled
septicaemia			septicemia
septicaemic			septicemic
septicemia	septicaemia	septicaemia	
septicemic	septicaemic	septicaemic	
sepulcher	sepulchre	sepulchre	
sepulchered	sepulchred	sepulchred	
sepulchering	sepulchring	sepulchring	
sepulchers	sepulchres	sepulchres	
sepulchre			sepulcher
sepulchred			sepulchered
sepulchres			sepulchers
sepulchring			sepulchering
serialisable		serializable	serializable
serialisation		serialization	serialization
serialisations		serializations	serializations
serialise		serialize	serialize
serialised		serialized	serialized
serialises		serializes	serializes
serialising		serializing	serializing
serializable	serialisable		
serialization	serialisation		
serializations	serialisations		
serialize	serialise		
serialized	serialised		
serializes	serialises		
serializing	serialising		
sermonise		sermonize	sermonize
sermonised		sermonized	sermonized
sermoniser		sermonizer	sermonizer
sermoniser's		sermonizer's	sermonizer's
sermonisers		sermonizers	sermonizers
sermonises		sermonizes	sermonizes
sermonising		sermonizing	sermonizing
sermonize	sermonise		
sermonized	sermonised		
sermonizer	sermoniser		
sermonizer's	sermoniser's		
sermonizers	sermonisers		
sermonizes	sermonises		
sermonizing	sermonising		
seta	saeta	saeta	
sexualisation		sexualization	sexualization
sexualisation's		sexualization's	sexualization's
sexualisations		sexualizations	sexualizations
sexualise		sexualize	sexualize
sexualised		sexualized	sexualized
sexualises		sexualizes	sexualizes
sexualising		sexualizing	sexualizing
sexualization	sexualisation		
sexualization's	sexualisation's		
sexualizations	sexualisations		
sexualize	sexualise		
sexualized	sexualised		
sexualizes	sexualises		
sexualizing	sexualising		
shaikh	sheikh	sheikh	
shaikh's	sheikh's	sheikh's	
shaikhs	sheikhs	sheikhs	
sher	shoer	shoer	
shoer			sher
shoveled	shovelled	shovelled	
shoveler	shoveller	shoveller	
shoveler's	shoveller's	shoveller's	
shovelers	shovellers	shovellers	
shoveling	shovelling	shovelling	
shovelled			shoveled
shoveller			shoveler
shoveller's			shoveler's
shovellers			shovelers
shovelling			shoveling
shriveled	shrivelled	shrivelled	
shriveling	shrivelling	shrivelling	
shrivelled			shriveled
shrivelling			shriveling
signaled	signalled	signalled	
signaler	signaller	signaller	
signaler's	signaller's	signaller's	
signalers	signallers	signallers	
signaling	signalling	signalling	
signalisation		signalization	signalization
signalise		signalize	signalize
signalised		signalized	signalized
signalises		signalizes	signalizes
signalising		signalizing	signalizing
signalization	signalisation		
signalize	signalise		
signalized	signalised		
signalizes	signalises		
signalizing	signalising		
signalled			signaled
signaller			signaler
signaller's			signaler's
signallers			signalers
signalling			signaling
siliquae			silique
silique	siliquae	siliquae	
simonise		simonize	simonize
simonize	simonise		
singularise		singularize	singularize
singularised		singularized	singularized
singularises		singularizes	singularizes
singularising		singularizing	singularizing
singularize	singularise		
singularized	singularised		
singularizes	singularises		
singularizing	singularising		
sirup	syrup	syrup	
sirups	syrups	syrups	
sizably	sizeably	sizeably	
skeptic	sceptic	sceptic	
skeptic's	sceptic's	sceptic's	
skeptical	sceptical	sceptical	
skeptically	sceptically	sceptically	
skepticism	scepticism	scepticism	
skeptics	sceptics	sceptics	
skilful			skillful
skilfully			skillfully
skilfulness			skillfulness
skillful	skilful	skilful	
skillfully	skilfully	skilfully	
skillfulness	skilfulness	skilfulness	
slenderise		slenderize	slenderize
slenderised		slenderized	slenderized
slenderises		slenderizes	slenderizes
slenderising		slenderizing	slenderizing
slenderize	slenderise		
slenderized	slenderised		
slenderizes	slenderises		
slenderizing	slenderising		
slier	slyer	slyer	
sliest	slyest	slyest	
smidge	smidgen	smidgen	
smidges	smidgens	smidgens	
smolder	smoulder	smoulder	
smoldered	smouldered	smouldered	
smoldering	smouldering	smouldering	
smolders	smoulders	smoulders	
sniveled	snivelled	snivelled	
sniveler	sniveller	sniveller	
sniveler's	sniveller's	sniveller's	
snivelers	snivellers	snivellers	
sniveling	snivelling	snivelling	
snivelled			sniveled
sniveller			sniveler
sniveller's			sniveler's
snivellers			snivelers
snivelling			sniveling
snorkeled	snorkelled	snorkelled	
snorkeling	snorkelling	snorkelling	
snorkelled			snorkeled
snorkelling			snorkeling
snowplough			snowplow
snowploughed			snowplowed
snowploughing			snowplowing
snowploughs			snowplows
snowplow	snowplough	snowplough	
snowplowed	snowploughed	snowploughed	
snowplowing	snowploughing	snowploughing	
snowplows	snowploughs	snowploughs	
socialisation		socialization	socialization
socialise		socialize	socialize
socialised		socialized	socialized
socialiser		socializer	socializer
socialiser's		socializers	socializers
socialises		socializes	socializes
socialising		socializing	socializing
socialization	socialisation		
socialize	socialise		
socialized	socialised		
socializer	socialiser		
socializers	socialiser's		
socializes	socialises		
socializing	socialising		
sodomise		sodomize	sodomize
sodomised		sodomized	sodomized
sodomises		sodomizes	sodomizes
sodomising		sodomizing	sodomizing
sodomize	sodomise		
sodomized	sodomised		
sodomizes	sodomises		
sodomizing	sodomising		
solarise		solarize	solarize
solarised		solarized	solarized
solarises		solarizes	solarizes
solarising		solarizing	solarizing
solarize	solarise		
solarized	solarised		
solarizes	solarises		
solarizing	solarising		
solemnisation		solemnization	solemnization
solemnise		solemnize	solemnize
solemnised		solemnized	solemnized
solemnises		solemnizes	solemnizes
solemnising		solemnizing	solemnizing
solemnization	solemnisation		
solemnize	solemnise		
solemnized	solemnised		
solemnizes	solemnises		
solemnizing	solemnising		
soliloquise		soliloquize	soliloquize
soliloquised		soliloquized	soliloquized
soliloquises		soliloquizes	soliloquizes
soliloquising		soliloquizing	soliloquizing
soliloquize	soliloquise		
soliloquized	soliloquised		
soliloquizes	soliloquises		
soliloquizing	soliloquising		
solmisation		solmization	solmization
solmisation's		solmization's	solmization's
solmisations		solmizations	solmizations
solmization	solmisation		
solmization's	solmisation's		
solmizations	solmisations		
solubilise		solubilize	solubilize
solubilised		solubilized	solubilized
solubilises		solubilizes	solubilizes
solubilising		solubilizing	solubilizing
solubilize	solubilise		
solubilized	solubilised		
solubilizes	solubilises		
solubilizing	solubilising		
somber	sombre	sombre	
somberly	sombrely	sombrely	
somberness	sombreness	sombreness	
sordine	sourdine	sourdine	
sordines	sourdines	sourdines	
sourdine			sordine
sourdines			sordines
sovietise		sovietize	sovietize
sovietised		sovietized	sovietized
sovietises		sovietizes	sovietizes
sovietising		sovietizing	sovietizing
sovietize	sovietise		
sovietized	sovietised		
sovietizes	sovietises		
sovietizing	sovietising		
specialisation		specialization	specialization
specialisations		specializations	specializations
specialise		specialize	specialize
specialised		specialized	specialized
specialises		specializes	specializes
specialising		specializing	specializing
specialities			specialties
speciality			specialty
specialization	specialisation		
specializations	specialisations		
specialize	specialise		
specialized	specialised		
specializes	specialises		
specializing	specialising		
specialties	specialities	specialities	
specialty	speciality	speciality	
specter	spectre	spectre	
specter's	spectre's	spectre's	
specters	spectres	spectres	
spectre			specter
spectre's			specter's
spectres			specters
spelaean			spelean
spelean	spelaean	spelaean	
spelt			spelled
spinule	spinulae	spinulae	
spiraled	spiralled	spiralled	
spiraling	spiralling	spiralling	
spiralled			spiraled
spiralling			spiraling
spirea	spiraea	spiraea	
spireas	spiraeas	spiraeas	
spiritualise		spiritualize	spiritualize
spiritualised		spiritualized	spiritualized
spiritualises		spiritualizes	spiritualizes
spiritualising		spiritualizing	spiritualizing
spiritualize	spiritualise		
spiritualized	spiritualised		
spiritualizes	spiritualises		
spiritualizing	spiritualising		
spirochaete			spirochete
spirochaete's			spirochete's
spirochaetes			spirochetes
spirochaetoses			spirochetoses
spirochaetosis			spirochetosis
spirochaetosis's			spirochetosis's
spirochete	spirochaete	spirochaete	
spirochete's	spirochaete's	spirochaete's	
spirochetes	spirochaetes	spirochaetes	
spirochetoses	spirochaetoses	spirochaetoses	
spirochetosis	spirochaetosis	spirochaetosis	
spirochetosis's	spirochaetosis's	spirochaetosis's	
splendor	splendour	splendour	
splendors	splendours	splendours	
splendour			splendor
splendours			splendors
spoilt			spoiled
squirreled	squirrelled	squirrelled	
squirreling	squirrelling	squirrelling	
squirrelled			squirreled
squirrelling			squirreling
stabilisation		stabilization	stabilization
stabilise		stabilize	stabilize
stabilised		stabilized	stabilized
stabiliser		stabilizer	stabilizer
stabilisers		stabilizers	stabilizers
stabilises		stabilizes	stabilizes
stabilising		stabilizing	stabilizing
stabilization	stabilisation		
stabilize	stabilise		
stabilized	stabilised		
stabilizer	stabiliser		
stabilizers	stabilisers		
stabilizes	stabilises		
stabilizing	stabilising		
standardisation		standardization	standardization
standardisations		standardizations	standardizations
standardise		standardize	standardize
standardised		standardized	standardized
standardises		standardizes	standardizes
standardising		standardizing	standardizing
standardization	standardisation		
standardizations	standardisations		
standardize	standardise		
standardized	standardised		
standardizes	standardises		
standardizing	standardising		
stelae			stele
stele	stelae	stelae	
stenciled	stencilled	stencilled	
stenciling	stencilling	stencilling	
stencilled			stenciled
stencilling			stenciling
stentor	stentour	stentour	
stentors	stentours	stentours	
stentour			stentor
stentours			stentors
stere	stree	stree	
sterilisation		sterilization	sterilization
sterilisations		sterilizations	sterilizations
sterilise		sterilize	sterilize
sterilised		sterilized	sterilized
steriliser		sterilizer	sterilizer
sterilisers		sterilizers	sterilizers
sterilises		sterilizes	sterilizes
sterilising		sterilizing	sterilizing
sterilization	sterilisation		
sterilizations	sterilisations		
sterilize	sterilise		
sterilized	sterilised		
sterilizer	steriliser		
sterilizers	sterilisers		
sterilizes	sterilises		
sterilizing	sterilising		
stigmatisation		stigmatization	stigmatization
stigmatise		stigmatize	stigmatize
stigmatised		stigmatized	stigmatized
stigmatises		stigmatizes	stigmatizes
stigmatising		stigmatizing	stigmatizing
stigmatization	stigmatisation		
stigmatize	stigmatise		
stigmatized	stigmatised		
stigmatizes	stigmatises		
stigmatizing	stigmatising		
stilbestrol	stilboestrol	stilboestrol	
stilbestrol's	stilboestrol's	stilboestrol's	
stilbestrols	stilboestrols	stilboestrols	
stilboestrol			stilbestrol
stilboestrol's			stilbestrol's
stilboestrols			stilbestrols
stipulae			stipule
stipule	stipulae	stipulae	
stomodaeum			stomodeum
stomodaeum's			stomodeum's
stomodaeums			stomodeums
stomodeum	stomodaeum	stomodaeum	
stomodeum's	stomodaeum's	stomodaeum's	
stomodeums	stomodaeums	stomodaeums	
stoor			stor
stor	stour	stour	
stour			stor
stree			stere
strobile	strobilae	strobilae	
stylisation		stylization	stylization
stylisation's		stylization's	stylization's
stylisations		stylizations	stylizations
stylise		stylize	stylize
stylised		stylized	stylized
stylises		stylizes	stylizes
stylising		stylizing	stylizing
stylization	stylisation		
stylization's	stylisation's		
stylizations	stylisations		
stylize	stylise		
stylized	stylised		
stylizes	stylises		
stylizing	stylising		
subduer	subdure	subdure	
subdure			subduer
subminiaturise		subminiaturize	subminiaturize
subminiaturised		subminiaturized	subminiaturized
subminiaturises		subminiaturizes	subminiaturizes
subminiaturising		subminiaturizing	subminiaturizing
subminiaturize	subminiaturise		
subminiaturized	subminiaturised		
subminiaturizes	subminiaturises		
subminiaturizing	subminiaturising		
subsidisation		subsidization	subsidization
subsidise		subsidize	subsidize
subsidised		subsidized	subsidized
subsidiser		subsidizer	subsidizer
subsidiser's		subsidizer's	subsidizer's
subsidisers		subsidizers	subsidizers
subsidises		subsidizes	subsidizes
subsidising		subsidizing	subsidizing
subsidization	subsidisation		
subsidize	subsidise		
subsidized	subsidised		
subsidizer	subsidiser		
subsidizer's	subsidiser's		
subsidizers	subsidisers		
subsidizes	subsidises		
subsidizing	subsidising		
subspecialise		subspecialize	subspecialize
subspecialities			subspecialties
subspeciality			subspecialty
subspeciality's			subspecialty's
subspecialize	subspecialise		
subspecialties	subspecialities	subspecialities	
subspecialty	subspeciality	subspeciality	
subspecialty's	subspeciality's	subspeciality's	
substantialise		substantialize	substantialize
substantialised		substantialized	substantialized
substantialises		substantializes	substantializes
substantialising		substantializing	substantializing
substantialize	substantialise		
substantialized	substantialised		
substantializes	substantialises		
substantializing	substantialising		
subtilise		subtilize	subtilize
subtilised		subtilized	subtilized
subtilises		subtilizes	subtilizes
subtilising		subtilizing	subtilizing
subtilize	subtilise		
subtilized	subtilised		
subtilizes	subtilises		
subtilizing	subtilising		
subtotaled	subtotalled	subtotalled	
subtotaling	subtotalling	subtotalling	
subtotalled			subtotaled
subtotalling			subtotaling
suburbanise		suburbanize	suburbanize
suburbanised		suburbanized	suburbanized
suburbanises		suburbanizes	suburbanizes
suburbanising		suburbanizing	suburbanizing
suburbanize	suburbanise		
suburbanized	suburbanised		
suburbanizes	suburbanises		
suburbanizing	suburbanising		
succor	succour	succour	
succored	succoured	succoured	
succoring	succouring	succouring	
succorless	succourless	succourless	
succors	succours	succours	
succour			succor
succoured			succored
succouring			succoring
succourless			succorless
succours			succors
sulfate	sulphate	sulphate	
sulfates	sulphates	sulphates	
sulfatise		sulfatize	sulfatize
sulfatises		sulfatizes	sulfatizes
sulfatize	sulfatise		
sulfatizes	sulfatises		
sulfide	sulphide	sulphide	
sulfides	sulphides	sulphides	
sulfuric	sulphuric	sulphuric	
sulfurize	sulphurise	sulphurize	
sulfurized	sulphurised	sulphurized	
sulfurizes	sulphurises	sulphurizes	
sulfurizing	sulphurising	sulphurizing	
sulfurous	sulphurous	sulphurous	
sulphate			sulfate
sulphates			sulfates
sulphide			sulfide
sulphides			sulfides
sulphur			sulfur
sulphured			sulfured
sulphuric			sulfuric
sulphuring			sulfuring
sulphurise		sulphurize	sulfurize
sulphurised		sulphurized	sulfurized
sulphurises		sulphurizes	sulfurizes
sulphurising		sulphurizing	sulfurizing
sulphurize	sulphurise		sulfurize
sulphurized	sulphurised		sulfurized
sulphurizes	sulphurises		sulfurizes
sulphurizing	sulphurising		sulfurizing
sulphurous			sulfurous
sulphurs			sulfurs
summarisation		summarization	summarization
summarisation's		summarization's	summarization's
summarisations		summarizations	summarizations
summarise		summarize	summarize
summarised		summarized	summarized
summarises		summarizes	summarizes
summarising		summarizing	summarizing
summarization	summarisation		
summarization's	summarisation's		
summarizations	summarisations		
summarize	summarise		
summarized	summarised		
summarizes	summarises		
summarizing	summarising		
superfetation	superfoetation	superfoetation	
superfetations	superfoetations	superfoetations	
superfoetation			superfetation
superfoetations			superfetations
surprisal		surprizal	surprizal
surprizal	surprisal		
sweep-stake	sweepstake	sweepstake	
swiveled	swivelled	swivelled	
swiveling	swivelling	swivelling	
swivelled			swiveled
swivelling			swiveling
syllabise		syllabize	syllabize
syllabised		syllabized	syllabized
syllabises		syllabizes	syllabizes
syllabising		syllabizing	syllabizing
syllabize	syllabise		
syllabized	syllabised		
syllabizes	syllabises		
syllabizing	syllabising		
syllogise		syllogize	syllogize
syllogised		syllogized	syllogized
syllogises		syllogizes	syllogizes
syllogising		syllogizing	syllogizing
syllogize	syllogise		
syllogized	syllogised		
syllogizes	syllogises		
syllogizing	syllogising		
symbolisation		symbolization	symbolization
symbolise		symbolize	symbolize
symbolised		symbolized	symbolized
symbolises		symbolizes	symbolizes
symbolising		symbolizing	symbolizing
symbolization	symbolisation		
symbolize	symbolise		
symbolized	symbolised		
symbolizes	symbolises		
symbolizing	symbolising		
symmetricly	symmetrically	symmetrically	
symmetrise		symmetrize	symmetrize
symmetrised		symmetrized	symmetrized
symmetrises		symmetrizes	symmetrizes
symmetrising		symmetrizing	symmetrizing
symmetrize	symmetrise		
symmetrized	symmetrised		
symmetrizes	symmetrises		
symmetrizing	symmetrising		
sympathise		sympathize	sympathize
sympathised		sympathized	sympathized
sympathiser		sympathizer	sympathizer
sympathiser's		sympathizer's	sympathizer's
sympathisers		sympathizers	sympathizers
sympathises		sympathizes	sympathizes
sympathising		sympathizing	sympathizing
sympathize	sympathise		
sympathized	sympathised		
sympathizer	sympathiser		
sympathizer's	sympathiser's		
sympathizers	sympathisers		
sympathizes	sympathises		
sympathizing	sympathising		
symphonise		symphonize	symphonize
symphonize	symphonise		
synaereses			synereses
synaeresis			syneresis
synaeresis's			syneresis's
synaesthesia			synesthesia
synaesthesia's			synesthesia's
synaesthesias			synesthesias
synchronisation		synchronization	synchronization
synchronisations		synchronizations	synchronizations
synchronise		synchronize	synchronize
synchronised		synchronized	synchronized
synchroniser		synchronizer	synchronizer
synchroniser's		synchronizer's	synchronizer's
synchronisers		synchronizers	synchronizers
synchronises		synchronizes	synchronizes
synchronising		synchronizing	synchronizing
synchronization	synchronisation		
synchronizations	synchronisations		
synchronize	synchronise		
synchronized	synchronised		
synchronizer	synchroniser		
synchronizer's	synchroniser's		
synchronizers	synchronisers		
synchronizes	synchronises		
synchronizing	synchronising		
syncretise		syncretize	syncretize
syncretised		syncretized	syncretized
syncretises		syncretizes	syncretizes
syncretising		syncretizing	syncretizing
syncretize	syncretise		
syncretized	syncretised		
syncretizes	syncretises		
syncretizing	syncretising		
synecious	synoecious	synoecious	
synecologies	synoecologies	synoecologies	
synecology	synoecology	synoecology	
synereses	synaereses	synaereses	
syneresis	synaeresis	synaeresis	
syneresis's	synaeresis's	synaeresis's	
synesthesia	synaesthesia	synaesthesia	
synesthesia's	synaesthesia's	synaesthesia's	
synesthesias	synaesthesias	synaesthesias	
synoecious			synecious
synoecologies			synecologies
synoecology			synecology
synonymise		synonymize	synonymize
synonymised		synonymized	synonymized
synonymises		synonymizes	synonymizes
synonymising		synonymizing	synonymizing
synonymize	synonymise		
synonymized	synonymised		
synonymizes	synonymises		
synonymizing	synonymising		
synopsise		synopsize	synopsize
synopsised		synopsized	synopsized
synopsises		synopsizes	synopsizes
synopsising		synopsizing	synopsizing
synopsize	synopsise		
synopsized	synopsised		
synopsizes	synopsises		
synopsizing	synopsising		
synthesise		synthesize	synthesize
synthesised		synthesized	synthesized
synthesiser			synthesizer
synthesiser's			synthesizer's
synthesisers			synthesizers
synthesises			syntheses/synthesizes
synthesising		synthesizing	synthesizing
synthesize	synthesise		
synthesized	synthesised		
synthesizes	synthesises		
synthesizing	synthesising		
synthetize	synthesise		synthesize
synthetized	synthesised		synthesized
synthetizes	synthesises		synthesizes
synthetizing	synthesising		synthesizing
syphon			siphon
syphon's			siphon's
syphoned			siphoned
syphoning			siphoning
syphonophore			siphonophore
syphonophore's			siphonophores
syphonostele			siphonostele
syphonostele's			siphonosteles
syphons			siphons
systematisation		systematization	systematization
systematise		systematize	systematize
systematised		systematized	systematized
systematises		systematizes	systematizes
systematising		systematizing	systematizing
systematization	systematisation		
systematize	systematise		
systematized	systematised		
systematizes	systematises		
systematizing	systematising		
systemise		systemize	systemize
systemised		systemized	systemized
systemises		systemizes	systemizes
systemising		systemizing	systemizing
systemize	systemise		
systemized	systemised		
systemizes	systemises		
systemizing	systemising		
taboret	tabouret	tabouret	
taboret's	tabouret's	tabouret's	
taborets	tabourets	tabourets	
tabouret			taboret
tabouret's			taboret's
tabourets			taborets
tae			te
taenia			tenia
taenia's			tenia's
taeniacide			teniacide
taeniacide's			teniacide's
taeniacides			teniacides
taeniafuge			teniafuge
taeniafuge's			teniafuge's
taeniafuges			teniafuges
taenias			tenias
taeniases			teniases
taeniasis			teniasis
taeniasis's			teniasis's
taes			tes
tamboura			tambura
tamboura's			tambura's
tambouras			tamburas
tantalisation		tantalization	tantalization
tantalise		tantalize	tantalize
tantalised		tantalized	tantalized
tantaliser		tantalizer	tantalizer
tantaliser's		tantalizer's	tantalizer's
tantalisers		tantalizers	tantalizers
tantalises		tantalizes	tantalizes
tantalising		tantalizing	tantalizing
tantalisingly		tantalizingly	tantalizingly
tantalization	tantalisation		
tantalize	tantalise		
tantalized	tantalised		
tantalizer	tantaliser		
tantalizer's	tantaliser's		
tantalizers	tantalisers		
tantalizes	tantalises		
tantalizing	tantalising		
tantalizingly	tantalisingly		
tasseled	tasselled	tasselled	
tasseling	tasselling	tasselling	
tasselled			tasseled
tasselling			tasseling
tautologise		tautologize	tautologize
tautologised		tautologized	tautologized
tautologises		tautologizes	tautologizes
tautologising		tautologizing	tautologizing
tautologize	tautologise		
tautologized	tautologised		
tautologizes	tautologises		
tautologizing	tautologising		
te	tae	tae	
teaseller	teaseler	teaseler	
teaseller's	teaseler's	teaseler's	
teasellers	teaselers	teaselers	
technicolour			technicolor
teetotaler	teetotaller	teetotaller	
teetotaler's	teetotaller's	teetotaller's	
teetotalers	teetotallers	teetotallers	
teetotaller			teetotaler
teetotaller's			teetotaler's
teetotallers			teetotalers
telaesthesia			telesthesia
telaesthesia's			telesthesia's
telaesthesias			telesthesias
tele	telae	telae	
telesthesia	telaesthesia	telaesthesia	
telesthesia's	telaesthesia's	telaesthesia's	
telesthesias	telaesthesias	telaesthesias	
tellurise		tellurize	tellurize
tellurised		tellurized	tellurized
tellurises		tellurizes	tellurizes
tellurising		tellurizing	tellurizing
tellurize	tellurise		
tellurized	tellurised		
tellurizes	tellurises		
tellurizing	tellurising		
temporisation		temporization	temporization
temporisation's		temporization's	temporization's
temporisations		temporizations	temporizations
temporise		temporize	temporize
temporised		temporized	temporized
temporiser		temporizer	temporizer
temporiser's		temporizer's	temporizer's
temporisers		temporizers	temporizers
temporises		temporizes	temporizes
temporising		temporizing	temporizing
temporization	temporisation		
temporization's	temporisation's		
temporizations	temporisations		
temporize	temporise		
temporized	temporised		
temporizer	temporiser		
temporizer's	temporiser's		
temporizers	temporisers		
temporizes	temporises		
temporizing	temporising		
tenderisation		tenderization	tenderization
tenderisation's		tenderization's	tenderization's
tenderisations		tenderizations	tenderizations
tenderise		tenderize	tenderize
tenderised		tenderized	tenderized
tenderiser		tenderizer	tenderizer
tenderisers		tenderizers	tenderizers
tenderises		tenderizes	tenderizes
tenderising		tenderizing	tenderizing
tenderization	tenderisation		
tenderization's	tenderisation's		
tenderizations	tenderisations		
tenderize	tenderise		
tenderized	tenderised		
tenderizer	tenderiser		
tenderizers	tenderisers		
tenderizes	tenderises		
tenderizing	tenderising		
tenia	taenia	taenia	
tenia's	taenia's	taenia's	
teniacide	taeniacide	taeniacide	
teniacide's	taeniacide's	taeniacide's	
teniacides	taeniacides	taeniacides	
teniafuge	taeniafuge	taeniafuge	
teniafuge's	taeniafuge's	taeniafuge's	
teniafuges	taeniafuges	taeniafuges	
tenias	taenias	taenias	
teniases	taeniases	taeniases	
teniasis	taeniasis	taeniasis	
teniasis's	taeniasis's	taeniasis's	
terf	tref	tref	
territorialise		territorialize	territorialize
territorialised		territorialized	territorialized
territorialises		territorializes	territorializes
territorialising		territorializing	territorializing
territorialize	territorialise		
territorialized	territorialised		
territorializes	territorialises		
territorializing	territorialising		
terrorisation		terrorization	terrorization
terrorisation's		terrorization's	terrorization's
terrorisations		terrorizations	terrorizations
terrorise		terrorize	terrorize
terrorised		terrorized	terrorized
terroriser		terrorizer	terrorizer
terroriser's		terrorizer's	terrorizer's
terrorisers		terrorizers	terrorizers
terrorises		terrorizes	terrorizes
terrorising		terrorizing	terrorizing
terrorization	terrorisation		
terrorization's	terrorisation's		
terrorizations	terrorisations		
terrorize	terrorise		
terrorized	terrorised		
terrorizer	terroriser		
terrorizer's	terroriser's		
terrorizers	terrorisers		
terrorizes	terrorises		
terrorizing	terrorising		
tes	taes	taes	
tetanise		tetanize	tetanize
tetanised		tetanized	tetanized
tetanises		tetanizes	tetanizes
tetanising		tetanizing	tetanizing
tetanize	tetanise		
tetanized	tetanised		
tetanizes	tetanises		
tetanizing	tetanising		
theater	theatre	theatre	
theater's	theatre's	theatre's	
theatergoer	theatregoer	theatregoer	
theatergoer's	theatregoer's	theatregoer's	
theatergoers	theatregoers	theatregoers	
theatergoing	theatregoing	theatregoing	
theatergoing's	theatregoing's	theatregoing's	
theatergoings	theatregoings	theatregoings	
theaters	theatres	theatres	
theatre			theater
theatre's			theater's
theatregoer			theatergoer
theatregoer's			theatergoer's
theatregoers			theatergoers
theatregoing			theatergoing
theatregoing's			theatergoing's
theatregoings			theatergoings
theatres			theaters
theatricalise		theatricalize	theatricalize
theatricalised		theatricalized	theatricalized
theatricalises		theatricalizes	theatricalizes
theatricalising		theatricalizing	theatricalizing
theatricalize	theatricalise		
theatricalized	theatricalised		
theatricalizes	theatricalises		
theatricalizing	theatricalising		
theologise		theologize	theologize
theologised		theologized	theologized
theologises		theologizes	theologizes
theologising		theologizing	theologizing
theologize	theologise		
theologized	theologised		
theologizes	theologises		
theologizing	theologising		
theorise		theorize	theorize
theorised		theorized	theorized
theoriser		theorizer	theorizer
theoriser's		theorizer's	theorizer's
theorisers		theorizers	theorizers
theorises		theorizes	theorizes
theorising		theorizing	theorizing
theorize	theorise		
theorized	theorised		
theorizer	theoriser		
theorizer's	theoriser's		
theorizers	theorisers		
theorizes	theorises		
theorizing	theorising		
therap	threap	threap	
thermae			therme
therme	thermae	thermae	
thermesthesia	thermaesthesia	thermaesthesia	
thermesthesia's	thermaesthesia's	thermaesthesia's	
thermosiphon	thermosyphon	thermosyphon	
thermosiphon's	thermosyphon's	thermosyphon's	
thermosiphons	thermosyphons	thermosyphons	
thermosyphon			thermosiphon
thermosyphon's			thermosiphon's
thermosyphons			thermosiphons
threap			therap
thru	through	through	
tidbit	titbit	titbit	
tidbits	titbits	titbits	
tinseled	tinselled	tinselled	
tinseling	tinselling	tinselling	
tinselled			tinseled
tinselling			tinseling
tire's	tyre's	tyre's	
titer	titre	titre	
titer's	titre's	titre's	
titers	titres	titres	
titre			titer
titre's			titer's
titres			titers
tittuped	tittupped	tittupped	
tittuping	tittupping	tittupping	
tittupped			tittuped
tittupping			tittuping
totaled	totalled	totalled	
totaling	totalling	totalling	
totalisator			totalizator
totalisators			totalizators
totaliser		totalizer	totalizer
totaliser's		totalizer's	totalizer's
totalisers		totalizers	totalizers
totalizator	totalisator	totalisator	
totalizators	totalisators	totalisators	
totalizer	totaliser		
totalizer's	totaliser's		
totalizers	totalisers		
totalled			totaled
totalling			totaling
toweled	towelled	towelled	
toweling	towelling	towelling	
towelings	towellings	towellings	
towelled			toweled
towelling			toweling
towellings			towelings
toxaemia			toxemia
toxaemic			toxemic
toxemia	toxaemia	toxaemia	
toxemic	toxaemic	toxaemic	
trabeculae			trabecule
trabecule	trabeculae	trabeculae	
trammeled	trammelled	trammelled	
trammeler	trammeller	trammeller	
trammeler's	trammeller's	trammeller's	
trammelers	trammellers	trammellers	
trammeling	trammelling	trammelling	
trammelled			trammeled
trammeller			trammeler
trammeller's			trammeler's
trammellers			trammelers
trammelling			trammeling
tranquilisation		tranquilization	tranquilization
tranquilisation's		tranquilization's	tranquilization's
tranquilisations		tranquilizations	tranquilizations
tranquilization	tranquilisation		
tranquilization's	tranquilisation's		
tranquilizations	tranquilisations		
tranquilize	tranquillise	tranquillize	
tranquilized	tranquillised	tranquillized	
tranquilizer	tranquilliser	tranquillizer	
tranquilizers	tranquillisers	tranquillizers	
tranquilizes	tranquillises	tranquillizes	
tranquilizing	tranquillising	tranquillizing	
tranquillise		tranquillize	tranquilize
tranquillised		tranquillized	tranquilized
tranquilliser		tranquillizer	tranquilizer
tranquillisers		tranquillizers	tranquilizers
tranquillises		tranquillizes	tranquilizes
tranquillising		tranquillizing	tranquilizing
tranquillize	tranquillise		
tranquillized	tranquillised		
tranquillizer	tranquilliser		
tranquillizers	tranquillisers		
tranquillizes	tranquillises		
tranquillizing	tranquillising		
transcendentalise		transcendentalize	transcendentalize
transcendentalised		transcendentalized	transcendentalized
transcendentalises		transcendentalizes	transcendentalizes
transcendentalising		transcendentalizing	transcendentalizing
transcendentalize	transcendentalise		
transcendentalized	transcendentalised		
transcendentalizes	transcendentalises		
transcendentalizing	transcendentalising		
transistorise		transistorize	transistorize
transistorised		transistorized	transistorized
transistorises		transistorizes	transistorizes
transistorising		transistorizing	transistorizing
transistorize	transistorise		
transistorized	transistorised		
transistorizes	transistorises		
transistorizing	transistorising		
traumatise		traumatize	traumatize
traumatised		traumatized	traumatized
traumatises		traumatizes	traumatizes
traumatising		traumatizing	traumatizing
traumatize	traumatise		
traumatized	traumatised		
traumatizes	traumatises		
traumatizing	traumatising		
traveled	travelled	travelled	
traveler	traveller	traveller	
traveler's	traveller's	traveller's	
travelers	travellers	travellers	
traveling	travelling	travelling	
travelings	travellings	travellings	
travelled			traveled
traveller			traveler
traveller's			traveler's
travellers			travelers
travelling			traveling
travellings			travelings
travelog	travelogue	travelogue	
travelogs	travelogues	travelogues	
tref			terf
trialed	trialled	trialled	
trialing	trialling	trialling	
trialled			trialed
trialling			trialing
trichinise		trichinize	trichinize
trichinised		trichinized	trichinized
trichinises		trichinizes	trichinizes
trichinising		trichinizing	trichinizing
trichinize	trichinise		
trichinized	trichinised		
trichinizes	trichinises		
trichinizing	trichinising		
trichlorethylene	trichloroethylene	trichloroethylene	
trichlorethylenes	trichloroethylenes	trichloroethylenes	
trichloroethylene			trichlorethylene
trichloroethylenes			trichlorethylenes
tricolor	tricolour	tricolour	
tricolored	tricoloured	tricoloured	
tricolors	tricolours	tricolours	
tricolour			tricolor
tricoloured			tricolored
tricolours			tricolors
triecious	trioecious	trioecious	
trioecious			triecious
trivialisation		trivialization	trivialization
trivialisations		trivializations	trivializations
trivialise		trivialize	trivialize
trivialised		trivialized	trivialized
trivialises		trivializes	trivializes
trivialising		trivializing	trivializing
trivialization	trivialisation		
trivializations	trivialisations		
trivialize	trivialise		
trivialized	trivialised		
trivializes	trivialises		
trivializing	trivialising		
trollies	trolleys	trolleys	
trolly	trolley	trolley	
trolly's	trolley's	trolley's	
tropaeolin			tropeolin
tropaeolin's			tropeolin's
tropeolin	tropaeolin	tropaeolin	
tropeolin's	tropaeolin's	tropaeolin's	
tropicalise		tropicalize	tropicalize
tropicalised		tropicalized	tropicalized
tropicalises		tropicalizes	tropicalizes
tropicalising		tropicalizing	tropicalizing
tropicalize	tropicalise		
tropicalized	tropicalised		
tropicalizes	tropicalises		
tropicalizing	tropicalising		
troweled	trowelled	trowelled	
troweling	trowelling	trowelling	
trowelled			troweled
trowelling			troweling
tularaemia			tularemia
tularemia	tularaemia	tularaemia	
tumor	tumour	tumour	
tumor's	tumour's	tumour's	
tumors	tumours	tumours	
tumour			tumor
tumour's			tumor's
tumours			tumors
tunneled	tunnelled	tunnelled	
tunneler	tunneller	tunneller	
tunnelers	tunnellers	tunnellers	
tunneling	tunnelling	tunnelling	
tunnelled			tunneled
tunneller			tunneler
tunnellers			tunnelers
tunnelling			tunneling
tyrannise		tyrannize	tyrannize
tyrannised		tyrannized	tyrannized
tyranniser		tyrannizer	tyrannizer
tyranniser's		tyrannizer's	tyrannizer's
tyrannisers		tyrannizers	tyrannizers
tyrannises		tyrannizes	tyrannizes
tyrannising		tyrannizing	tyrannizing
tyrannize	tyrannise		
tyrannized	tyrannised		
tyrannizer	tyranniser		
tyrannizer's	tyranniser's		
tyrannizers	tyrannisers		
tyrannizes	tyrannises		
tyrannizing	tyrannising		
tyre			tire
tyre's			tire's
unacclimatised		unacclimatized	unacclimatized
unacclimatized	unacclimatised		
unalphabetised		unalphabetized	unalphabetized
unalphabetized	unalphabetised		
unappetising		unappetizing	unappetizing
unappetizing	unappetising		
unarmored	unarmoured	unarmoured	
unarmoured			unarmored
unauthorised		unauthorized	unauthorized
unauthorized	unauthorised		
unbaptised		unbaptized	unbaptized
unbaptized	unbaptised		
uncanceled	uncancelled	uncancelled	
uncapitalised		uncapitalized	uncapitalized
uncapitalized	uncapitalised		
uncivilised		uncivilized	uncivilized
uncivilized	uncivilised		
uncolored	uncoloured	uncoloured	
uncoloured			uncolored
uncrystallised		uncrystallized	uncrystallized
uncrystallized	uncrystallised		
underemphasise		underemphasize	underemphasize
underemphasised		underemphasized	underemphasized
underemphasises		underemphasizes	underemphasizes
underemphasising		underemphasizing	underemphasizing
underemphasize	underemphasise		
underemphasized	underemphasised		
underemphasizes	underemphasises		
underemphasizing	underemphasising		
underutilisation		underutilization	underutilization
underutilisation's		underutilization's	underutilization's
underutilisations		underutilizations	underutilizations
underutilised		underutilized	underutilized
underutilization	underutilisation		
underutilization's	underutilisation's		
underutilizations	underutilisations		
underutilized	underutilised		
unequaled	unequalled	unequalled	
unequalled			unequaled
unfavorable	unfavourable	unfavourable	
unfavorably	unfavourably	unfavourably	
unfavourable			unfavorable
unfavourably			unfavorably
unfertilised		unfertilized	unfertilized
unfertilized	unfertilised		
unflavored	unflavoured	unflavoured	
unflavoured			unflavored
unhonored	unhonoured	unhonoured	
unhonoured			unhonored
uniformise		uniformize	uniformize
uniformised		uniformized	uniformized
uniformises		uniformizes	uniformizes
uniformising		uniformizing	uniformizing
uniformize	uniformise		
uniformized	uniformised		
uniformizes	uniformises		
uniformizing	uniformising		
uninitialised		uninitialized	uninitialized
uninitialized	uninitialised		
unionisation		unionization	unionization
unionise		unionize	unionize
unionised		unionized	unionized
unioniser		unionizer	unionizer
unionisers		unionizers	unionizers
unionises		unionizes	unionizes
unionising		unionizing	unionizing
unionization	unionisation		
unionize	unionise		
unionized	unionised		
unionizer	unioniser		
unionizers	unionisers		
unionizes	unionises		
unionizing	unionising		
unitise		unitize	unitize
unitised		unitized	unitized
unitises		unitizes	unitizes
unitising		unitizing	unitizing
unitize	unitise		
unitized	unitised		
unitizes	unitises		
unitizing	unitising		
universalisation		universalization	universalization
universalisation's		universalization's	universalization's
universalisations		universalizations	universalizations
universalise		universalize	universalize
universalised		universalized	universalized
universalises		universalizes	universalizes
universalising		universalizing	universalizing
universalization	universalisation		
universalization's	universalisation's		
universalizations	universalisations		
universalize	universalise		
universalized	universalised		
universalizes	universalises		
universalizing	universalising		
unkenneled	unkennelled	unkennelled	
unkenneling	unkennelling	unkennelling	
unkennelled			unkenneled
unkennelling			unkenneling
unlabeled	unlabelled	unlabelled	
unlabelled			unlabeled
unlearnt			unlearned
unmemorised		unmemorized	unmemorized
unmemorized	unmemorised		
unnaturalised		unnaturalized	unnaturalized
unnaturalized	unnaturalised		
unneighborly	unneighbourly	unneighbourly	
unneighbourly			unneighborly
unorganised		unorganized	unorganized
unorganized	unorganised		
unpasteurised		unpasteurized	unpasteurized
unpasteurized	unpasteurised		
unpracticed	unpractised	unpractised	
unpractised			unpracticed
unraveled	unravelled	unravelled	
unraveling	unravelling	unravelling	
unravelled			unraveled
unravelling			unraveling
unrealisable		unrealizable	unrealizable
unrealised		unrealized	unrealized
unrealizable	unrealisable		
unrealized	unrealised		
unrecognisable		unrecognizable	unrecognizable
unrecognisably		unrecognizably	unrecognizably
unrecognised		unrecognized	unrecognized
unrecognizable	unrecognisable		
unrecognizably	unrecognisably		
unrecognized	unrecognised		
unrivaled	unrivalled	unrivalled	
unrivalled			unrivaled
unsavorily	unsavourily	unsavourily	
unsavoriness	unsavouriness	unsavouriness	
unsavoriness's	unsavouriness's	unsavouriness's	
unsavorinesses	unsavourinesses	unsavourinesses	
unsavory	unsavoury	unsavoury	
unsavourily			unsavorily
unsavouriness			unsavoriness
unsavouriness's			unsavoriness's
unsavourinesses			unsavorinesses
unsavoury			unsavory
unspecialised		unspecialized	unspecialized
unspecialized	unspecialised		
untrammeled	untrammelled	untrammelled	
untrammelled			untrammeled
unutilised		unutilized	unutilized
unutilized	unutilised		
updraft	updraught	updraught	
updrafts	updraughts	updraughts	
updraught			updraft
updraughts			updrafts
uraemia			uremia
uraemias			uremias
uraemic			uremic
urbanisation		urbanization	urbanization
urbanise		urbanize	urbanize
urbanised		urbanized	urbanized
urbanises		urbanizes	urbanizes
urbanising		urbanizing	urbanizing
urbanization	urbanisation		
urbanize	urbanise		
urbanized	urbanised		
urbanizes	urbanises		
urbanizing	urbanising		
uremia	uraemia	uraemia	
uremias	uraemias	uraemias	
uremic	uraemic	uraemic	
useability	usability	usability	
utilisable		utilizable	utilizable
utilisation		utilization	utilization
utilise		utilize	utilize
utilised		utilized	utilized
utiliser		utilizer	utilizer
utiliser's		utilizer's	utilizer's
utilisers		utilizers	utilizers
utilises		utilizes	utilizes
utilising		utilizing	utilizing
utilizable	utilisable		
utilization	utilisation		
utilize	utilise		
utilized	utilised		
utilizer	utiliser		
utilizer's	utiliser's		
utilizers	utilisers		
utilizes	utilises		
utilizing	utilising		
valor	valour	valour	
valorisation		valorization	valorization
valorisation's		valorization's	valorization's
valorisations		valorizations	valorizations
valorise		valorize	valorize
valorised		valorized	valorized
valorises		valorizes	valorizes
valorising		valorizing	valorizing
valorization	valorisation		
valorization's	valorisation's		
valorizations	valorisations		
valorize	valorise		
valorized	valorised		
valorizes	valorises		
valorizing	valorising		
valour			valor
valvulae			valvule
valvule	valvulae	valvulae	
vandalise		vandalize	vandalize
vandalised		vandalized	vandalized
vandalises		vandalizes	vandalizes
vandalising		vandalizing	vandalizing
vandalize	vandalise		
vandalized	vandalised		
vandalizes	vandalises		
vandalizing	vandalising		
vapor	vapour	vapour	
vaporific	vapourific	vapourific	
vaporimeter	vapourimeter	vapourimeter	
vaporimeters	vapourimeter's	vapourimeter's	
vaporing	vapouring	vapouring	
vaporing's	vapouring's	vapouring's	
vaporings	vapourings	vapourings	
vaporisation		vaporization	vaporization
vaporise		vaporize	vaporize
vaporised		vaporized	vaporized
vaporiser		vaporizer	vaporizer
vaporisers		vaporizers	vaporizers
vaporises		vaporizes	vaporizes
vaporish	vapourish	vapourish	
vaporising		vaporizing	vaporizing
vaporization	vaporisation		
vaporize	vaporise		
vaporized	vaporised		
vaporizer	vaporiser		
vaporizers	vaporisers		
vaporizes	vaporises		
vaporizing	vaporising		
vaporously	vapourously	vapourously	
vapors	vapours	vapours	
vaporware	vapourware	vapourware	
vapory	vapoury	vapoury	
vapour			vapor
vapourific			vaporific
vapourimeter			vaporimeter
vapourimeter's			vaporimeters
vapouring			vaporing
vapouring's			vaporing's
vapourings			vaporings
vapourish			vaporish
vapourously			vaporously
vapours			vapors
vapourware			vaporware
vapoury			vapory
varicolored	varicoloured	varicoloured	
varicoloured			varicolored
vasectomise		vasectomize	vasectomize
vasectomize	vasectomise		
vassalise		vassalize	vassalize
vassalised		vassalized	vassalized
vassalises		vassalizes	vassalizes
vassalising		vassalizing	vassalizing
vassalize	vassalise		
vassalized	vassalised		
vassalizes	vassalises		
vassalizing	vassalising		
veery	verey	verey	
velarise		velarize	velarize
velarised		velarized	velarized
velarises		velarizes	velarizes
velarising		velarizing	velarizing
velarize	velarise		
velarized	velarised		
velarizes	velarises		
velarizing	velarising		
vender	vendor	vendor	
vender's	vendor's	vendor's	
venders	vendors	vendors	
venter	ventre	ventre	
venters	ventres	ventres	
ventre			venter
ventres			venters
ventriloquise		ventriloquize	ventriloquize
ventriloquised		ventriloquized	ventriloquized
ventriloquises		ventriloquizes	ventriloquizes
ventriloquising		ventriloquizing	ventriloquizing
ventriloquize	ventriloquise		
ventriloquized	ventriloquised		
ventriloquizes	ventriloquises		
ventriloquizing	ventriloquising		
venulae			venule
venule	venulae	venulae	
verbalisation		verbalization	verbalization
verbalise		verbalize	verbalize
verbalised		verbalized	verbalized
verbaliser		verbalizer	verbalizer
verbaliser's		verbalizer's	verbalizer's
verbalisers		verbalizers	verbalizers
verbalises		verbalizes	verbalizes
verbalising		verbalizing	verbalizing
verbalization	verbalisation		
verbalize	verbalise		
verbalized	verbalised		
verbalizer	verbaliser		
verbalizer's	verbaliser's		
verbalizers	verbalisers		
verbalizes	verbalises		
verbalizing	verbalising		
verey			veery
vernacularise		vernacularize	vernacularize
vernacularised		vernacularized	vernacularized
vernacularises		vernacularizes	vernacularizes
vernacularising		vernacularizing	vernacularizing
vernacularize	vernacularise		
vernacularized	vernacularised		
vernacularizes	vernacularises		
vernacularizing	vernacularising		
vernalise		vernalize	vernalize
vernalised		vernalized	vernalized
vernalises		vernalizes	vernalizes
vernalising		vernalizing	vernalizing
vernalize	vernalise		
vernalized	vernalised		
vernalizes	vernalises		
vernalizing	vernalising		
versicolor	versicolour	versicolour	
versicolour			versicolor
veter	vetoer	vetoer	
veter's	vetoers	vetoers	
vetoer			veter
vetoers			veter's
victimisation		victimization	victimization
victimise		victimize	victimize
victimised		victimized	victimized
victimiser		victimizer	victimizer
victimiser's		victimizer's	victimizer's
victimisers		victimizers	victimizers
victimises		victimizes	victimizes
victimising		victimizing	victimizing
victimization	victimisation		
victimize	victimise		
victimized	victimised		
victimizer	victimiser		
victimizer's	victimiser's		
victimizers	victimisers		
victimizes	victimises		
victimizing	victimising		
victualage	victuallage	victuallage	
victualage's	victuallage's	victuallage's	
victualages	victuallages	victuallages	
victualed	victualled	victualled	
victualer	victualler	victualler	
victualer's	victualler's	victualler's	
victualers	victuallers	victuallers	
victualing	victualling	victualling	
victuallage			victualage
victuallage's			victualage's
victuallages			victualages
victualled			victualed
victualler			victualer
victualler's			victualer's
victuallers			victualers
victualling			victualing
vier	vire	vire	
viers	vires	vires	
vigor	vigour	vigour	
vigorless	vigourless	vigourless	
vigour			vigor
vigourless			vigorless
vire			vier
vires			viers
virtualisation			virtualization
virtualization	virtualisation	virtualisation	
visard		vizard	vizard
visards		vizards	vizards
visualisation		visualization	visualization
visualisations		visualizations	visualizations
visualise		visualize	visualize
visualised		visualized	visualized
visualiser		visualizer	visualizer
visualiser's		visualizer's	visualizer's
visualisers		visualizers	visualizers
visualises		visualizes	visualizes
visualising		visualizing	visualizing
visualization	visualisation		
visualizations	visualisations		
visualize	visualise		
visualized	visualised		
visualizer	visualiser		
visualizer's	visualiser's		
visualizers	visualisers		
visualizes	visualises		
visualizing	visualising		
vitalisation		vitalization	vitalization
vitalise		vitalize	vitalize
vitalised		vitalized	vitalized
vitaliser		vitalizer	vitalizer
vitaliser's		vitalizer's	vitalizer's
vitalisers		vitalizers	vitalizers
vitalises		vitalizes	vitalizes
vitalising		vitalizing	vitalizing
vitalization	vitalisation		
vitalize	vitalise		
vitalized	vitalised		
vitalizer	vitaliser		
vitalizer's	vitaliser's		
vitalizers	vitalisers		
vitalizes	vitalises		
vitalizing	vitalising		
vitriolise		vitriolize	vitriolize
vitriolised		vitriolized	vitriolized
vitriolises		vitriolizes	vitriolizes
vitriolising		vitriolizing	vitriolizing
vitriolize	vitriolise		
vitriolized	vitriolised		
vitriolizes	vitriolises		
vitriolizing	vitriolising		
vizard	visard		
vizards	visards		
vocalisation		vocalization	vocalization
vocalisations		vocalizations	vocalizations
vocalise		vocalize	vocalize
vocalised		vocalized	vocalized
vocaliser		vocalizer	vocalizer
vocaliser's		vocalizer's	vocalizer's
vocalisers		vocalizers	vocalizers
vocalises		vocalizes	vocalizes
vocalising		vocalizing	vocalizing
vocalization	vocalisation		
vocalizations	vocalisations		
vocalize	vocalise		
vocalized	vocalised		
vocalizer	vocaliser		
vocalizer's	vocaliser's		
vocalizers	vocalisers		
vocalizes	vocalises		
vocalizing	vocalising		
volatilisation		volatilization	volatilization
volatilisation's		volatilization's	volatilization's
volatilisations		volatilizations	volatilizations
volatilise		volatilize	volatilize
volatilised		volatilized	volatilized
volatilises		volatilizes	volatilizes
volatilising		volatilizing	volatilizing
volatilization	volatilisation		
volatilization's	volatilisation's		
volatilizations	volatilisations		
volatilize	volatilise		
volatilized	volatilised		
volatilizes	volatilises		
volatilizing	volatilising		
vowelise		vowelize	vowelize
vowelised		vowelized	vowelized
vowelises		vowelizes	vowelizes
vowelising		vowelizing	vowelizing
vowelize	vowelise		
vowelized	vowelised		
vowelizes	vowelises		
vowelizing	vowelising		
vulcanisable		vulcanizable	vulcanizable
vulcanisation		vulcanization	vulcanization
vulcanise		vulcanize	vulcanize
vulcanised		vulcanized	vulcanized
vulcaniser		vulcanizer	vulcanizer
vulcaniser's		vulcanizer's	vulcanizer's
vulcanisers		vulcanizers	vulcanizers
vulcanises		vulcanizes	vulcanizes
vulcanising		vulcanizing	vulcanizing
vulcanizable	vulcanisable		
vulcanization	vulcanisation		
vulcanize	vulcanise		
vulcanized	vulcanised		
vulcanizer	vulcaniser		
vulcanizer's	vulcaniser's		
vulcanizers	vulcanisers		
vulcanizes	vulcanises		
vulcanizing	vulcanising		
vulgarisation		vulgarization	vulgarization
vulgarise		vulgarize	vulgarize
vulgarised		vulgarized	vulgarized
vulgariser		vulgarizer	vulgarizer
vulgariser's		vulgarizer's	vulgarizer's
vulgarisers		vulgarizers	vulgarizers
vulgarises		vulgarizes	vulgarizes
vulgarising		vulgarizing	vulgarizing
vulgarization	vulgarisation		
vulgarize	vulgarise		
vulgarized	vulgarised		
vulgarizer	vulgariser		
vulgarizer's	vulgariser's		
vulgarizers	vulgarisers		
vulgarizes	vulgarises		
vulgarizing	vulgarising		
waggon			wagon
waggon's			wagon's
waggoner			wagoner
waggoner's			wagoner's
waggoners			wagoners
waggonette			wagonette
waggonette's			wagonette's
waggonettes			wagonettes
waggons			wagons
watercolor	watercolour	watercolour	
watercolor's	watercolour's	watercolour's	
watercolored	watercoloured	watercoloured	
watercoloring	watercolouring	watercolouring	
watercolorist	watercolourist	watercolourist	
watercolorist's	watercolourist's	watercolourist's	
watercolorists	watercolourists	watercolourists	
watercolors	watercolours	watercolours	
watercolour			watercolor
watercolour's			watercolor's
watercoloured			watercolored
watercolouring			watercoloring
watercolourist			watercolorist
watercolourist's			watercolorist's
watercolourists			watercolorists
watercolours			watercolors
weaseled	weaselled	weaselled	
weaseling	weaselling	weaselling	
weaselled			weaseled
weaselling			weaseling
weatherise		weatherize	weatherize
weatherised		weatherized	weatherized
weatherises		weatherizes	weatherizes
weatherising		weatherizing	weatherizing
weatherize	weatherise		
weatherized	weatherised		
weatherizes	weatherises		
weatherizing	weatherising		
westernisation		westernization	westernization
westernise		westernize	westernize
westernised		westernized	westernized
westernises		westernizes	westernizes
westernising		westernizing	westernizing
westernization	westernisation		
westernize	westernise		
westernized	westernised		
westernizes	westernises		
westernizing	westernising		
whiskey	whisky	whisky	
whiskey's	whisky's	whisky's	
whiskeys	whiskies	whiskies	
wilfully			willfully
willful	wilful	wilful	
willfully	wilfully	wilfully	
willfulness	wilfulness	wilfulness	
winterisation		winterization	winterization
winterisation's		winterization's	winterization's
winterisations		winterizations	winterizations
winterise		winterize	winterize
winterised		winterized	winterized
winterises		winterizes	winterizes
winterising		winterizing	winterizing
winterization	winterisation		
winterization's	winterisation's		
winterizations	winterisations		
winterize	winterise		
winterized	winterised		
winterizes	winterises		
winterizing	winterising		
wisen		wizen	wizen
wizen	wisen		
womanise		womanize	womanize
womanised		womanized	womanized
womaniser		womanizer	womanizer
womaniser's		womanizer's	womanizer's
womanisers		womanizers	womanizers
womanises		womanizes	womanizes
womanising		womanizing	womanizing
womanize	womanise		
womanized	womanised		
womanizer	womaniser		
womanizer's	womaniser's		
womanizers	womanisers		
womanizes	womanises		
womanizing	womanising		
woolen	woollen	woollen	
woolens	woollens	woollens	
woollen			woolen
woollens			woolens
worshiped	worshipped	worshipped	
worshiper	worshipper	worshipper	
worshiper's	worshipper's	worshipper's	
worshipers	worshippers	worshippers	
worshiping	worshipping	worshipping	
worshipped			worshiped
worshipper			worshiper
worshipper's			worshiper's
worshippers			worshipers
worshipping			worshiping
yodeled	yodelled	yodelled	
yodeler	yodeller	yodeller	
yodeler's	yodeller's	yodeller's	
yodelers	yodellers	yodellers	
yodeling	yodelling	yodelling	
yodelled			yodeled
yodeller			yodeler
yodeller's			yodeler's
yodellers			yodelers
yodelling			yodeling
yoghourt			yogurt
yoghourt's			yogurt's
yoghourts			yogurts
yoghurt			yogurt
yoghurt's			yogurt's
yoghurts			yogurts
yogourt	yogurt	yogurt	yogurt
yogourt's	yogurt's	yogurt's	yogurt's
yogourts	yogurts	yogurts	yogurts
zaffer	zaffre	zaffre	
zaffers	zaffres	zaffres	
zaffre			zaffer
zaffres			zaffers
zooglea	zoogloea	zoogloea	
zoogleas	zoogloeas	zoogloeas	
zoogloea			zooglea
zoogloeas			zoogleas`.split(`
`)){let t=e.split(`	`);eo.set(t[0],{fields:t})}}return eo.get(e)}function no(e,t){let n=to(e.toLowerCase().replace(/’/g,`'`))?.fields[da[t]];return n?n.split(`/`):null}function ro(e,t){let n=e.includes(`’`)?t.replace(/'/g,`’`):t,r=e.replace(/[^\p{L}]/gu,``);return r.length>1&&r===r.toUpperCase()?n=n.toUpperCase():/^\p{Lu}/u.test(e)&&(n=n.charAt(0).toUpperCase()+n.slice(1)),n}function io(e,t){let n=e.slice(0,t).replace(/[\s\u00a0“‘"'(\[—–-]+$/u,``);return n===``||/[.!?…:]$/.test(n)}function ao(e,t,n){let r=t.map(e=>`“${e}”`).join(` or `);return n===`american`?`“${e}” is a British spelling. American English uses ${r}.`:n===`oxford`&&no(e,`british`)===null?`“${e}” is the -ise spelling. Oxford spelling uses ${r}.`:`“${e}” is an American spelling. British English uses ${r}.`}let oo={id:`spelling`,run(e){let t=e.prefs.spelling;if(!t||t===`off`)return[];let n=[];return e.texts.forEach((e,r)=>{if(!m(e))for(let i of F(e,/\p{L}+(?:['’]\p{L}+)*/u)){let a=i[0],o=e[i.index-1],s=e[i.index+a.length];if(o&&/[\p{L}\p{N}_@/.]/u.test(o)&&!(o===`.`&&/\s/.test(e[i.index-2]??` `))||s&&/[\p{N}_@/]/u.test(s))continue;let c=no(a,t);if(!c)continue;let l=a.length>1&&a===a.toUpperCase();if(/^\p{Lu}/u.test(a)&&!l&&!io(e,i.index))continue;let u=c.map(e=>ro(a,e)),d=u.length===1;n.push(N(`spelling`,r,i.index,i.index+a.length,d?`probable`:`uncertain`,ao(a,u,t),d?u[0]:null))}}),n}},so=/* @__PURE__ */ new Set(/* @__PURE__ */ `had.that.is.very.no.yes.so.now.there.well.oh.ah.ha.ho.he.hey.la.bye.night.tut.tsk.knock.chop.really.more.come.go.run.please.never.far.round.over.on.in.up.out.off.by.down.and.again.faster.higher.louder.closer.murmur.tick.pom.boo.aye.sh.shh`.split(`.`)),co={id:`repeated-words`,run(e){let t=[];return e.texts.forEach((e,n)=>{for(let r of e.matchAll(/(?<![\p{L}\p{N}'’-])(\p{L}+)([ \u00a0]+)(\p{L}+)(?![\p{L}\p{N}'’-])/gu)){let[,e,i,a]=r;if(e.toLowerCase()!==a.toLowerCase()||so.has(e.toLowerCase()))continue;let o=e=>e[0]!==e[0].toLowerCase();if(o(e)&&o(a)||e.length===1&&!/^[aI]$/i.test(e))continue;let s=r.index+e.length;t.push(N(`repeated-words`,n,s,s+i.length+a.length,`probable`,`‘${e} ${a}’: the same word twice in a row.`,``))}}),t}},lo={"​":`zero-width space`,"⁠":`word joiner`,"﻿":`zero-width no-break space`,"­":`soft hyphen`,"‎":`left-to-right mark`,"‏":`right-to-left mark`,"‪":`direction mark`,"‫":`direction mark`,"‬":`direction mark`,"‭":`direction mark`,"‮":`direction mark`,"⁦":`direction mark`,"⁧":`direction mark`,"⁨":`direction mark`,"⁩":`direction mark`},uo=/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/u,es=/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/u,ts={id:`invisible-characters`,run(e){let t=[],n=e.manuscript.source===`paste`;return e.texts.forEach((e,r)=>{let i=es.test(e.replace(/\ufeff/g,``));for(let a of e.matchAll(/[\u200b\u2060\ufeff\u00ad\u200e\u200f\u202a-\u202e\u2066-\u2069]+/gu)){let e=a[0];if(!n&&/^\u00ad+$/.test(e)||i&&uo.test(e))continue;let o=[...new Set([...e].map(e=>lo[e]))],s=o.length===1?`An invisible character (a ${o[0]})`:`Invisible characters (${o.join(`, `)})`;t.push(N(`invisible-characters`,r,a.index,a.index+e.length,`certain`,`${s}, usually from copying text out of a web page or PDF. It can cause odd breaks and spacing when the book is typeset.`,``))}}),t}},ns={id:`quote-spaces`,run(e){let t=[];return e.texts.forEach((e,n)=>{let r=(e,r,i)=>t.push(N(`quote-spaces`,n,e,r,`probable`,`A space ${i}.`,``));for(let t of e.matchAll(/[“‘]([ \u00a0]+)(?=[\p{L}\p{N}…—–])/gu))t.index>0&&!/[\s([—–-]/u.test(e[t.index-1])||r(t.index+1,t.index+1+t[1].length,`after an opening quote`);for(let t of e.matchAll(/(?<=[\p{L}\p{N}.,!?…—–])([ \u00a0]+)”/gu))r(t.index,t.index+t[1].length,`before a closing quote`);for(let t of e.matchAll(/(?<=[\p{L}.,!?…—–])([ \u00a0]+)’(?=[\s.,;:!?—–]|$)/gu))r(t.index,t.index+t[1].length,`before a closing quote`)}),t}},rs=/* @__PURE__ */ new Set(/* @__PURE__ */ `recover.resign.recreation.reform.repress.recount.release.remark.recollect.resort.reserve.react.retreat.restore.resolve.resent.respect.represent.reprint.repose.refund.refuse.coop.unionized.unionised.redress.relay.replace.recede.research.recall.redraft`.split(`.`)),is={id:`two-ways`,run(e){let t=[],n=/* @__PURE__ */ new Map,r=(e,t,r)=>{let i=n.get(e)??/* @__PURE__ */ new Map,a=i.get(t)??[];a.push(r),i.set(t,a),n.set(e,i)};e.texts.forEach((t,n)=>{if(e.labels[n]!==`chapter-heading`&&e.labels[n]!==`front-matter`)for(let e of t.matchAll(/(?<![\p{L}\p{N}'’.-])(\p{L}+(?:[-‐]\p{L}+)*)(?![\p{L}\p{N}-]|[’'.]\p{L})/gu)){let t=e[1],i={p:n,start:e.index,end:e.index+t.length,text:t};if(t===`OK`||/^okay$/i.test(t)){r(`okay`,t===`OK`?`OK`:`okay`,i);continue}let a=t.toLowerCase(),o=a.replace(/[-‐]/g,``);o.length<4||rs.has(o)||r(o,a===o?`joined`:a.replace(/‐/g,`-`),i)}});for(let[r,i]of n){if(i.size<2||r!==`okay`&&!i.has(`joined`))continue;let n=[...i.entries()].sort((e,t)=>t[1].length-e[1].length||as(e[1])-as(t[1])),[a,o]=n[0],s=((e,t)=>e===`joined`?t[0].text.toLowerCase():e===`OK`?`OK`:e)(a,o);for(let[,r]of n.slice(1))for(let n of r){let r=a===`OK`?`OK`:n.text===`OK`?ss(e.texts[n.p],n.start)?`Okay`:`okay`:os(n.text,s),i=o.length===1?`once`:o.length===2?`twice`:`${o.length} times`;t.push(N(`two-ways`,n.p,n.start,n.end,`probable`,`‘${n.text}’ is written ‘${s}’ ${i} elsewhere. Using one form throughout reads more consistently.`,r))}}return t}},as=e=>e[0].p*1e6+e[0].start;function os(e,t){return e===e.toUpperCase()&&e.length>1?t.toUpperCase():e[0]===e[0].toLowerCase()?t:t[0].toUpperCase()+t.slice(1)}function ss(e,t){let n=e.slice(0,t).replace(/[\s“‘"'(]+$/u,``);return n===``||/[.!?…]$/u.test(n)}let cs=/* @__PURE__ */ `said.says.asked.asks.replied.replies.whispered.whispers.shouted.shouts.yelled.yells.called.calls.cried.cries.muttered.mutters.murmured.murmurs.answered.answers.added.adds.continued.continues.told.tells.insisted.insists.admitted.admits.agreed.agrees.snapped.snaps.demanded.demands.repeated.repeats.suggested.suggests.warned.warns.screamed.screams.hissed.hisses.mumbled.mumbles.grumbled.grumbles.offered.offers.protested.protests.retorted.retorts.responded.responds.declared.declares.announced.announces.exclaimed.exclaims.pleaded.pleads.begged.begs.joked.jokes.promised.promises.observed.observes.remarked.remarks.conceded.concedes.croaked.croaks.growled.growls.stammered.stammers.stuttered.stutters.explained.explains.whimpered.whimpers.sobbed.sobs.bellowed.bellows.barked.barks.drawled.drawls`.split(`.`),ls=[`he`,`she`,`they`,`we`,`you`,`it`,`i`],us=`(?:${cs.join(`|`)})`,ds=`(?:${ls.join(`|`)})`,ec=`[”’"']`,tc=RegExp(`(?<=\\p{L}|\\p{N}|[)\\]])\\.(${ec})([ \\u00a0]+)(${ds}[ \\u00a0]+${us}|${us})\\b`,`gu`),nc=RegExp(`[,?!…—](${ec})([ \\u00a0]+)(?:(${ds})[ \\u00a0]+${us}|(${us}))\\b`,`giu`),rc={id:`dialogue-punctuation`,run(e){let t=[];return e.texts.forEach((e,n)=>{for(let r of e.matchAll(tc))t.push(N(`dialogue-punctuation`,n,r.index,r.index+1,`probable`,`A full stop before a speech tag. Speech that runs into ‘said’, ‘asked’ and the like usually ends with a comma.`,`,`));for(let r of e.matchAll(nc)){let e=r[3]??r[4];if(e===`I`||e[0]===e[0].toLowerCase()||e!==e[0]+e.slice(1).toLowerCase())continue;let i=r.index+1+r[1].length+r[2].length;t.push(N(`dialogue-punctuation`,n,i,i+1,`probable`,`A capital letter on a speech tag. The tag continues the sentence, so ‘${e}’ is usually lower case.`,e[0].toLowerCase()))}}),t}};function ic(e,t){let n=[],r=-1,i=e=>{n.push([r,e+1]),r=-1};for(let n=0;n<e.length;n++){let a=e[n],o=n>0?e[n-1]:``,s=e[n+1]??``;if(t===`double`)a===`“`&&r<0?r=n:a===`”`&&r>=0?i(n):a===`"`&&(r<0?r=n:i(n));else if(a===`‘`||a===`'`||a===`’`){let e=o===``||/[\s([{—–“"-]/u.test(o);if(r<0)(a===`‘`||a===`'`&&/[\p{L}\p{N}…]/u.test(s))&&e&&(r=n);else if(a!==`‘`){let e=/[,.!?…—–-]/u.test(o),t=/[\p{L}\p{N}]/u.test(o)&&(s===``||/[.,;:!?)]/u.test(s));(e||t)&&i(n)}}}return r>=0&&n.push([r,e.length]),n}let L=`[ \\u00a0]+`,ac=`(?=${L}\\p{L})`,oc=`(?=${L}(?:(?:never|always|just|already|ever|only|also|still|all|both|really|finally|nearly|almost|probably|actually|certainly|definitely|clearly|long|since|once|recently|suddenly|quietly)${L})?(?!(?:need|speed|seed|feed|breed|greed|deed|bleed|hundred|sacred|naked|wicked|red|bed|kindred|wretched|rugged|ragged|crooked|beloved)\\b)(?:${(/* @__PURE__ */ `been.gone.done.seen.had.got.gotten.made.taken.given.known.come.become.said.told.thought.found.left.felt.heard.kept.lost.met.run.written.eaten.fallen.forgotten.broken.chosen.spoken.stolen.driven.ridden.risen.flown.grown.thrown.drawn.worn.torn.sworn.shown.sung.swum.begun.drunk.sunk.won.bought.brought.caught.taught.fought.sought.built.sent.spent.meant.slept.stood.understood.held.read.put.cut.let.set.hit.hurt.shut.fed.led.bled.fled.sat.won.woken.hidden.bitten.beaten.forgiven.frozen.shaken.struck.stuck.swung.hung.dug.spun.lain.laid.paid.sold.lit.shot.slid.split.quit.spread.burst.cost.dealt.dreamt.learnt.burnt.spelt.spilt.knelt.leapt.crept.swept.wept.bent.lent.better`.split(`.`)).join(`|`)}|\\p{L}{2,}ed)(?![\\p{L}'’]))`,R=`(?<![\\p{L}\\p{N}'’])`,z=`(?![\\p{L}\\p{N}'’])`,B=`(?!${L}not\\b)`,sc=`(?<!\\b(?:could|would|should|might|must|will|may|can|shall)${L})`,V=e=>new RegExp(e,`giu`),cc=[{pattern:V(`${R}(will)${L}not${z}`),suggest:e=>el(e[1],`won’t`)},{pattern:V(`${R}(shall)${L}not${z}`),suggest:e=>el(e[1],`shan’t`)},{pattern:V(`${R}(can(?:${L})?not)${z}`),suggest:e=>el(e[1],`can’t`)},{pattern:V(`${R}(do|does|did|is|are|was|were|have|has|had|would|could|should|must|need)${L}not${z}`),suggest:e=>`${e[1]}n’t`},{pattern:V(`${R}(I)${L}am${ac}`),suggest:()=>`I’m`},{pattern:V(`${R}(he|she|it|that|there|here|what|who|where|how|everyone|everything|nothing|something)${L}is${B}${ac}`),suggest:e=>`${e[1]}’s`},{pattern:V(`${R}(you|we|they)${L}are${B}${ac}`),suggest:e=>`${e[1]}’re`},{pattern:V(`${R}(I|you|he|she|it|we|they|that|there|who)${L}will${B}${ac}`),suggest:e=>`${e[1]}’ll`},{pattern:V(`${R}(I|you|he|she|we|they|who|that)${L}would${B}${ac}`),suggest:e=>`${e[1]}’d`},{pattern:V(`${sc}${R}(I|you|we|they|who)${L}have${B}${oc}`),suggest:e=>`${e[1]}’ve`},{pattern:V(`${R}(he|she|it|that|there|who|what)${L}has${B}${oc}`),suggest:e=>`${e[1]}’s`},{pattern:V(`${R}(I|you|he|she|it|we|they)${L}had${B}${oc}`),suggest:e=>`${e[1]}’d`}],lc={do:`do`,does:`does`,did:`did`,is:`is`,are:`are`,was:`was`,were:`were`,have:`have`,has:`has`,had:`had`,would:`would`,could:`could`,should:`should`,must:`must`,need:`need`,might:`might`,wo:`will`,ca:`can`,sha:`shall`},uc=(e,t)=>RegExp(`^${oc}`,`iu`).test(e.slice(t)),dc=[{pattern:V(`${R}(do|does|did|is|are|was|were|have|has|had|would|could|should|must|need|might|wo|ca|sha)n[’']t${z}`),suggest:e=>{let t=lc[e[1].toLowerCase()];return t===`can`?el(e[1],`cannot`):`${el(e[1],t)} not`}},{pattern:V(`${R}(I)[’']m${z}`),suggest:()=>`I am`},{pattern:V(`${R}(you|we|they|who|what)[’']re${z}`),suggest:e=>`${e[1]} are`},{pattern:V(`${R}(I|you|he|she|it|we|they|that|there|who|what)[’']ll${z}`),suggest:e=>`${e[1]} will`},{pattern:V(`${R}(I|you|we|they|who|could|should|would|might|must)[’']ve${z}`),suggest:e=>`${e[1]} have`},{pattern:V(`${R}(I|you|he|she|it|we|they|who|that|there)[’']d${z}`),suggest:(e,t)=>`${e[1]} ${uc(t,e.index+e[0].length)?`had`:`would`}`},{pattern:V(`${R}(let)[’']s${z}`),suggest:e=>`${e[1]} us`},{pattern:V(`${R}(he|she|it|that|there|here|what|who|where|how|everyone|everything|nothing|something|somebody|nobody)[’']s${z}`),suggest:(e,t)=>`${e[1]} ${uc(t,e.index+e[0].length)?`has`:`is`}`}];function el(e,t){return e[0]===e[0].toLowerCase()?t:t[0].toUpperCase()+t.slice(1)}let tl={id:`contractions`,run(e){let t=e.prefs.contractions;if(t.narration===`off`&&t.dialogue===`off`&&!t.formal.length)return[];let n=[],r=e.prefs.dialogueStyle,i=t.formal.map(e=>({name:e,pattern:RegExp(`(?<![\\p{L}])${nl(e)}(?![\\p{L}])`,`iu`)}));return e.texts.forEach((a,o)=>{let s=e.labels[o];if(s===`chapter-heading`||s===`front-matter`||s===`scene-break`||s===`blank`)return;let c=ic(a,r),l=(e,t)=>c.some(([n,r])=>e>=n&&t<=r),u=(e,t)=>c.some(([n,r])=>e<n&&t>n||e<r&&t>r),d=``,f=0;for(let[e,t]of c)d+=`${a.slice(f,e)} `,f=t;d+=a.slice(f);let p=c.length?i.find(e=>e.pattern.test(d)):void 0,m=e=>e===`dialogue`&&p?`avoid`:t[e];for(let[e,t]of[[`prefer`,cc],[`avoid`,dc]])for(let r of t){r.pattern.lastIndex=0;for(let t of a.matchAll(r.pattern)){let i=t.index,s=i+t[0].length;if(u(i,s))continue;let c=l(i,s)?`dialogue`:`narration`;if(m(c)!==e)continue;let d=r.suggest(t,a),f=t[0].replace(/\u00a0/g,` `),h;h=c===`dialogue`&&p?`‘${f}’ in dialogue naming ${p.name}, who you’ve listed as never using contractions. ‘${d}’ would keep ${p.name} consistent.`:e===`prefer`?`‘${f}’ in ${c}. You’ve chosen contractions for ${c}, so this could be ‘${d}’.`:`‘${f}’ is a contraction in ${c}. You’ve chosen full forms for ${c}, so this could be ‘${d}’.`,n.push(N(`contractions`,o,i,s,`probable`,h,d))}}}),n.sort((e,t)=>e.paragraph-t.paragraph||e.start-t.start)}},nl=e=>e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`).replace(/ /g,`\\s+`),rl=(e,t,n)=>e===1?`a ${t}`:`${e} ${n}`,il={id:`leftover-markup`,run(e){let t=[];return e.manuscript.source===`docx`&&e.manuscript.paragraphs.forEach((e,n)=>{let r=e.tracked??0,i=e.comments??0;if(!r&&!i)return;let a=[r?rl(r,`tracked change`,`tracked changes`):``,i?rl(i,`comment`,`comments`):``].filter(Boolean).join(` and `),o=[r?`accept or reject the ${r===1?`change`:`changes`}`:``,i?`delete the ${i===1?`comment`:`comments`}`:``].filter(Boolean).join(` and `),s=`This paragraph still has ${a} in the Word file. Anyone you send it to can see ${r+i===1?`it`:`them`}. In Word, ${o} before you send it.`;t.push(P(`leftover-markup`,n,`certain`,s,null))}),t}},al=72/2.54,ol={id:`submission-layout`,run(e){let{manuscript:t,labels:n,patterns:r}=e;if(t.source!==`docx`)return[];let i=t.paragraphs.filter((e,t)=>n[t]===`body`||n[t]===`chapter-opening`||n[t]===`scene-opening`);if(!i.length)return[];let a=c(e.prefs.submission),o=e.prefs.submission.preset===`standard`,s=e=>o?`usually ${e}`:`your layout: ${e}`,l=[],u=r.bodyFont;a.font!==`any`&&u&&!sl(u,a.font)&&l.push(`the font is ${u} (${s(a.font)})`);let d=r.bodySizePt;if(a.size!==`any`&&d!==null&&Math.abs(d-Number(a.size))>.25&&l.push(`the text is ${ll(d)} pt (${s(`${a.size} pt`)})`),a.spacing!==`any`){let e=/* @__PURE__ */ new Map;for(let t of i){let n=Math.round((t.lineSpacing??1)*10)/10;e.set(n,(e.get(n)??0)+1)}let t=[...e.entries()].sort((e,t)=>t[1]-e[1])[0][0],n=Number(a.spacing);Math.abs(t-n)>.2&&l.push(`the line spacing is ${cl(t)} (${s(cl(n))})`)}let f=t.page?.margins;if(a.margins!==`any`&&f){let e=Number(a.margins)*al,t=[f.top,f.bottom,f.left,f.right];if(t.some(t=>Math.abs(t-e)>.12*al)){let e=e=>ll(Math.round(e/al*10)/10),n=new Set(t.map(e));l.push(`the margins are ${n.size===1?`${[...n][0]} cm`:`${e(f.top)} cm top, ${e(f.bottom)} cm bottom, ${e(f.left)} cm left and ${e(f.right)} cm right`} (${s(`${ll(Number(a.margins))} cm`)})`)}}if(a.pageNumbers===`required`&&t.page&&!t.page.pageNumbers&&l.push(`there are no page numbers (${o?`usually in the header or footer`:`your layout asks for them`})`),!l.length)return[];let p=t.paragraphs.indexOf(i[0]),m=l.length===1?l[0]:`${l.slice(0,-1).join(`, `)} and ${l[l.length-1]}`;return[P(`submission-layout`,p,`uncertain`,o?`Compared with the usual submission layout, ${m}. Agents and publishers each have their own guidelines, so check theirs first.`:`Compared with your submission layout, ${m}.`,null)]}};function sl(e,t){let n=e.toLowerCase(),r=t.toLowerCase();return r===`garamond`?n.includes(`garamond`):n===r||n.startsWith(`${r} `)||r===`times new roman`&&n===`times new roman ps mt`}function cl(e){return Math.abs(e-1)<=.2?`single`:Math.abs(e-2)<=.2?`double`:Math.abs(e-1.5)<=.1?`1.5 lines`:`${ll(e)} lines`}let ll=e=>String(Math.round(e*10)/10),ul=[an,on,sn,ts,er,rr,ir,ar,ur,dr,sr,ns,rc,co,ni,ii,ai,di,ea,ta,oi,ra,ia,sa,ca,la,oo,tl,is,ua,il,ol];if(ul.length!==o.length||ul.some(e=>!o.some(t=>t.id===e.id)))throw Error(`The checks and the settings list are out of step.`);let dl=e=>e.replace(/[‘’‛′]/g,`'`).replace(/[“”‟″]/g,`"`);function eu(e,t,n){if(!n.exceptions.length)return!1;let r=dl(t);for(let t of n.exceptions){if(t.check!==`any`&&t.check!==e.check)continue;let n=dl(t.text);if(n)for(let t=r.indexOf(n);t!==-1;t=r.indexOf(n,t+1)){let r=t+n.length,i=Math.max(e.end,e.start+1);if(e.start<r&&t<i)return!0}}return!1}function tu(e,t,n){let r=0;for(let i of e.runs){let e=r;if(r+=i.text.length,i.locked&&(t===n?t>e&&t<r:e<n&&t<r))return!0}return!1}function nu(t,n,r=()=>{}){let i=t.paragraphs.map(e),a=b(t,i),s=ce(t,a,i),c={manuscript:t,prefs:n,labels:a,texts:i,patterns:s},l=[],u=/* @__PURE__ */ new Set;if(t.sourceApp===`plain-text`)for(let e of[`paragraph-spacing`,`first-line-indent`,`alignment`,`fonts`])u.add(e),l.push({check:e,reason:`Only plain text arrived, so there’s no formatting to compare.`});else t.reliable.fontSize||l.push({check:`fonts`,reason:`Pasted text doesn’t bring accurate font sizes on an iPhone or iPad, so only font names were compared.`});let d=[],f=[],p=/* @__PURE__ */ new Map;return ul.forEach((e,a)=>{let s=n.checks[e.id]??`review`;if(s===`ignore`||u.has(e.id)){r((a+1)/ul.length);return}let l=o.find(t=>t.id===e.id)?.allowAuto??!1;for(let r of e.run(c)){if(eu(r,i[r.paragraph]??``,n))continue;let e=s===`auto`&&l&&r.confidence===`certain`&&r.fix!==null,a=r.fix?.type===`text`||r.fix?.type===`format`?[r.fix.start,r.fix.end]:[r.start,r.end];if(tu(t.paragraphs[r.paragraph],a[0],a[1])&&((e||r.fix)&&(r.message+=` It’s inside a tracked change or a field, so it can’t be changed automatically.`),e=!1),e&&r.fix?.type===`text`&&it(t.paragraphs[r.paragraph],r.fix.start,r.fix.end)&&(e=!1,r.message+=` The characters involved have different formatting, so this needs your decision.`),p.get(r.paragraph)?.find(e=>tt(e,r)))d.push({finding:r,outcome:`covered`});else if(e){f.push(r);let e=p.get(r.paragraph);e?e.push(r):p.set(r.paragraph,[r]),d.push({finding:r,outcome:`corrected`})}else d.push({finding:r,outcome:`review`})}r((a+1)/ul.length)}),d.sort((e,t)=>e.finding.paragraph-t.finding.paragraph||e.finding.start-t.finding.start),{decisions:d,labels:a,patterns:s,corrected:rt(t,f),skipped:l}}let ru=67324752,iu=0x6054b50;var H=class extends Error{};let au=null;function ou(e){if(!au){au=/* @__PURE__ */ new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;au[e]=t>>>0}}let t=0xffffffff;for(let n=0;n<e.length;n++)t=au[(t^e[n])&255]^t>>>8;return(t^0xffffffff)>>>0}async function su(e,t){let n=new Blob([e]).stream().pipeThrough(t);return new Uint8Array(await new Response(n).arrayBuffer())}let cu=e=>su(e,new DecompressionStream(`deflate-raw`)),lu=e=>su(e,new CompressionStream(`deflate-raw`)),uu=e=>e instanceof Uint8Array?e:new Uint8Array(e);function du(e){let t=uu(e),n=new DataView(t.buffer,t.byteOffset,t.byteLength),r=-1,i=Math.max(0,t.length-22-65535);for(let e=t.length-22;e>=i;e--)if(n.getUint32(e,!0)===iu){r=e;break}if(r<0)throw new H(`This file is not a DOCX file (no ZIP directory was found).`);let a=n.getUint16(r+10,!0),o=n.getUint32(r+16,!0),s=n.getUint16(r+20,!0);if(a===65535||o===0xffffffff)throw new H(`Very large ZIP64 files are not supported yet.`);let c=[],l=o;for(let e=0;e<a;e++){if(l+46>t.length||n.getUint32(l,!0)!==33639248)throw new H(`The ZIP directory inside this file is damaged.`);let e=n.getUint16(l+8,!0),r=n.getUint16(l+10,!0),i=n.getUint32(l+16,!0),a=n.getUint32(l+20,!0),o=n.getUint32(l+24,!0),s=n.getUint16(l+28,!0),u=n.getUint16(l+30,!0),d=n.getUint16(l+32,!0),f=n.getUint32(l+42,!0),p=46+s+u+d,m=t.subarray(l+46,l+46+s),h=new TextDecoder().decode(m);if(e&1)throw new H(`This file is password-protected, so it cannot be opened.`);if(a===0xffffffff||o===0xffffffff||f===0xffffffff)throw new H(`Very large ZIP64 files are not supported yet.`);c.push({name:h,nameBytes:m,flags:e,method:r,crc:i,compressedSize:a,size:o,localOffset:f,central:t.subarray(l,l+p),dataStart:0,local:/* @__PURE__ */ new Uint8Array}),l+=p}for(let e of c){let r=e.localOffset;if(r+30>t.length||n.getUint32(r,!0)!==ru)throw new H(`Part ${e.name} inside this file is damaged.`);let i=n.getUint16(r+26,!0),a=n.getUint16(r+28,!0);e.dataStart=r+30+i+a;let o=e.dataStart+e.compressedSize;if(e.flags&8&&(o+=o+4<=t.length&&n.getUint32(o,!0)===0x8074b50?16:12),o>t.length)throw new H(`Part ${e.name} inside this file is cut short.`);e.local=t.subarray(r,o)}return{bytes:t,entries:c,comment:t.subarray(r+22,r+22+s)}}async function ed(e,t){let n=e.bytes.subarray(t.dataStart,t.dataStart+t.compressedSize),r;if(t.method===0)r=n.slice();else if(t.method===8)r=await cu(n);else throw new H(`Part ${t.name} uses a compression method this app can't read.`);if(r.length!==t.size||ou(r)!==t.crc)throw new H(`Part ${t.name} failed its integrity check.`);return r}function td({versionNeeded:e,flags:t,method:n,time:r,date:i,crc:a,compressedSize:o,size:s,nameBytes:c}){let l=new Uint8Array(30+c.length),u=new DataView(l.buffer);return u.setUint32(0,ru,!0),u.setUint16(4,e,!0),u.setUint16(6,t,!0),u.setUint16(8,n,!0),u.setUint16(10,r,!0),u.setUint16(12,i,!0),u.setUint32(14,a,!0),u.setUint32(18,o,!0),u.setUint32(22,s,!0),u.setUint16(26,c.length,!0),u.setUint16(28,0,!0),l.set(c,30),l}function nd(e){let t=e.reduce((e,t)=>e+t.length,0),n=new Uint8Array(t),r=0;for(let t of e)n.set(t,r),r+=t.length;return n}function rd(e,t,n,r){let i=new Uint8Array(22+r.length),a=new DataView(i.buffer);return a.setUint32(0,iu,!0),a.setUint16(8,e,!0),a.setUint16(10,e,!0),a.setUint32(12,t,!0),a.setUint32(16,n,!0),a.setUint16(20,r.length,!0),i.set(r,22),i}async function id(e,t=/* @__PURE__ */ new Map){let n=[],r=[],i=0;for(let a of e.entries){let e=t.get(a.name),o,s=a.central.slice(),c=new DataView(s.buffer);if(e===void 0)o=a.local;else{let t=await lu(e),n=ou(e),r=a.flags&-9;o=nd([td({versionNeeded:c.getUint16(6,!0),flags:r,method:8,time:c.getUint16(12,!0),date:c.getUint16(14,!0),crc:n,compressedSize:t.length,size:e.length,nameBytes:a.nameBytes}),t]),c.setUint16(8,r,!0),c.setUint16(10,8,!0),c.setUint32(16,n,!0),c.setUint32(20,t.length,!0),c.setUint32(24,e.length,!0)}c.setUint32(42,i,!0),n.push(o),r.push(s),i+=o.length}for(let n of t.keys())if(!e.entries.some(e=>e.name===n))throw new H(`Cannot replace ${n}: it isn't in this file.`);let a=nd(r);return nd([...n,a,rd(e.entries.length,a.length,i,e.comment)])}var U=class extends Error{};let ad=/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g,od={amp:`&`,lt:`<`,gt:`>`,quot:`"`,apos:`'`};function sd(e){return e.includes(`&`)?e.replace(ad,(e,t)=>{if(t[0]!==`#`)return od[t];let n=t[1]===`x`?parseInt(t.slice(2),16):parseInt(t.slice(1),10);return String.fromCodePoint(n)}):e}function cd(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function W(e,t){let n=e.indexOf(`>`,t);if(n<0)return-1;let r=e.slice(t,n);if(!r.includes(`"`)&&!r.includes(`'`))return n;let i=null;for(let n=t+1;n<e.length;n++){let t=e[n];if(i)t===i&&(i=null);else if(t===`"`||t===`'`)i=t;else if(t===`>`)return n}return-1}let ld=/([^\s=/]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;function ud(e){let t={};for(let n of e.matchAll(ld))t[n[1]]=sd(n[2]??n[3]??``);return t}function dd(e){let t={name:`#document`,attrs:{},children:[]},n=[t],r=0,i=!1;for(;;){let t=e.indexOf(`<`,r);if(t<0)break;if(e.startsWith(`<?`,t)){let n=e.indexOf(`?>`,t);if(n<0)throw new U(`An XML declaration never ends.`);r=n+2;continue}if(e.startsWith(`<!--`,t)){let n=e.indexOf(`-->`,t);if(n<0)throw new U(`A comment never ends.`);r=n+3;continue}if(e.startsWith(`<![CDATA[`,t)){let n=e.indexOf(`]]>`,t);if(n<0)throw new U(`A CDATA section never ends.`);r=n+3;continue}if(e.startsWith(`<!`,t)){r=e.indexOf(`>`,t)+1;continue}let a=W(e,t);if(a<0)throw new U(`The XML ends in the middle of a tag.`);let o=e.slice(t+1,a);if(r=a+1,o[0]===`/`){let e=o.slice(1).trim(),t=n.pop();if(!t||t.name!==e||n.length===0)throw new U(`A closing tag </${e}> doesn’t match the open element.`);continue}let s=o.endsWith(`/`),c=/^[^\s/>]+/.exec(o);if(!c)throw new U(`A tag has no name.`);if(n.length===1){if(i)throw new U(`The XML has more than one root element.`);i=!0}let l={name:c[0],attrs:ud(o.slice(c[0].length)),children:[]};n[n.length-1].children.push(l),s||n.push(l)}if(n.length!==1)throw new U(`The XML ends with <${n[n.length-1].name}> still open.`);if(!i)throw new U(`The XML has no root element.`);return t}let ef=e=>e.slice(e.indexOf(`:`)+1);function G(e,t){return e?.children.find(e=>ef(e.name)===t)}function tf(e,t){return e?e.children.filter(e=>ef(e.name)===t):[]}function K(e,t){if(e){for(let[n,r]of Object.entries(e.attrs))if(ef(n)===t)return r}}function nf(e){return dd(e).children[0]}function rf(e){let t=0;for(;!((t=e.indexOf(`<`,t))<0)&&(e.startsWith(`<?`,t)||e.startsWith(`<!`,t));)t++;let n=t<0?-1:W(e,t),r=t<0||n<0?``:e.slice(t,n),i={w:`w`,mc:`mc`};for(let e of r.matchAll(/xmlns:([\w.-]+)\s*=\s*["']([^"']*)["']/g))e[2]===`http://schemas.openxmlformats.org/wordprocessingml/2006/main`&&(i.w=e[1]),e[2]===`http://schemas.openxmlformats.org/markup-compatibility/2006`&&(i.mc=e[1]);return i}function q(e,t){let n=RegExp(`\\s${t.replace(/[.:]/g,`\\$&`)}\\s*=\\s*["']([^"']*)["']`).exec(e);return n?n[1]:null}let af=/* @__PURE__ */ new Set([`separator`,`continuationSeparator`,`continuationNotice`]);function of(e){let{w:t,mc:n}=rf(e),r=e=>`${t}:${e}`,i={p:r(`p`),r:r(`r`),t:r(`t`),pPr:r(`pPr`),rPr:r(`rPr`),tab:r(`tab`),br:r(`br`),cr:r(`cr`),sym:r(`sym`),noBreakHyphen:r(`noBreakHyphen`),softHyphen:r(`softHyphen`),ins:r(`ins`),del:r(`del`),moveFrom:r(`moveFrom`),moveTo:r(`moveTo`),fldChar:r(`fldChar`),fldSimple:r(`fldSimple`),txbxContent:r(`txbxContent`),sectPr:r(`sectPr`),tbl:r(`tbl`),hyperlink:r(`hyperlink`),footnote:r(`footnote`),endnote:r(`endnote`),commentRangeStart:r(`commentRangeStart`),fallback:`${n}:Fallback`},a=[],o={tracked:0,textBoxes:0,fields:0,comments:0},s=null,c=null,l=0,u=0,d=0,f=0,p=0,m=[],h=[],g=-1,_=``,v=-1,ee=0,te=null,y=e=>{s&&s.segments.push({...e,offset:0,run:g,rPr:_,tracked:d>0,field:f>0||h.length>0,link:m.length?m[m.length-1]:null})},b={tagStart:-1,tagEnd:-1,rawStart:-1,rawEnd:-1,preserve:!1},x=0;for(;;){let n=e.indexOf(`<`,x);if(n<0)break;if(e.startsWith(`<?`,n)){x=e.indexOf(`?>`,n)+2;continue}if(e.startsWith(`<!--`,n)){x=e.indexOf(`-->`,n)+3;continue}if(e.startsWith(`<![CDATA[`,n)){x=e.indexOf(`]]>`,n)+3;continue}let r=W(e,n);if(r<0)throw Error(`The document XML ends in the middle of a tag.`);let S=e.slice(n+1,r),C=S[0]===`/`,w=!C&&S.endsWith(`/`),T=C?S.slice(1).trim():/^[^\s/>]+/.exec(S)[0];if(x=r+1,c)T===c&&!w&&(l+=C?-1:1),l===0&&(c=null);else if(!C&&!w&&(T===i.fallback||T===i.txbxContent))T===i.txbxContent&&o.textBoxes++,c=T,l=1;else switch(T){case i.footnote:case i.endnote:if(!C&&!w){let e=q(S,`${t}:type`);e&&af.has(e)?(c=T,l=1):te=q(S,`${t}:id`)}else C&&(te=null);break;case i.tbl:w||(p+=C?-1:1);break;case i.p:if(C){if(s){let e=0;for(let t of s.segments)t.offset=e,e+=t.text.length;s.text=s.segments.map(e=>e.text).join(``),s.end=r+1,a.push(s)}s=null,u=0}else s={index:a.length,start:n,openEnd:r+1,end:r+1,selfClosing:w,pPr:null,sectionBreak:!1,inTable:p>0,noteId:te,segments:[],text:``,tracked:0,comments:0},w&&(a.push(s),s=null);break;case i.pPr:if(!s)break;w?u===0&&(s.pPr={start:n,end:r+1}):C?--u===0&&s.pPr&&(s.pPr.end=r+1):(u===0&&(s.pPr={start:n,end:-1}),u++);break;case i.sectPr:s&&u>0&&!C&&(s.sectionBreak=!0);break;case i.r:C||(g++,_=``);break;case i.rPr:if(u>0)break;w?ee===0&&(_=``):C?--ee===0&&v>=0&&(_=e.slice(v,r+1),v=-1):(ee===0&&(v=n),ee++);break;case i.t:{if(C)break;if(w){y({kind:`text`,text:``,tagStart:n,tagEnd:r,rawStart:r,rawEnd:r,preserve:!1,elementStart:n,elementEnd:r+1});break}let t=e.indexOf(`<`,r+1);if(t<0)throw Error(`The document XML ends inside a text element.`);y({kind:`text`,text:sd(e.slice(r+1,t)),tagStart:n,tagEnd:r,rawStart:r+1,rawEnd:t,preserve:q(S,`xml:space`)===`preserve`,elementStart:n,elementEnd:-1}),x=t;break}case i.tab:if(u===0&&!C){let t=w?r+1:e.indexOf(`>`,e.indexOf(`</${i.tab}`,r))+1;y({kind:`tab`,text:`	`,...b,elementStart:n,elementEnd:t}),w||(x=t)}break;case i.br:if(!C){let e=q(S,`${t}:type`);y({kind:`break`,text:e===`page`||e===`column`?`\f`:`
`,...b,elementStart:n,elementEnd:r+1})}break;case i.cr:C||y({kind:`break`,text:`
`,...b,elementStart:n,elementEnd:r+1});break;case i.sym:C||y({kind:`symbol`,text:`￼`,...b,elementStart:n,elementEnd:r+1});break;case i.noBreakHyphen:C||y({kind:`hyphen`,text:`‑`,...b,elementStart:n,elementEnd:r+1});break;case i.softHyphen:C||y({kind:`hyphen`,text:`­`,...b,elementStart:n,elementEnd:r+1});break;case i.ins:case i.del:case i.moveFrom:case i.moveTo:w||(d+=C?-1:1,C||(o.tracked++,s&&s.tracked++));break;case i.fldSimple:w||(f+=C?-1:1,C||o.fields++);break;case i.fldChar:{if(C)break;let e=q(S,`${t}:fldCharType`);e===`begin`?(h.push(`code`),o.fields++):e===`separate`&&h.length?h[h.length-1]=`result`:e===`end`&&h.pop();break}case i.hyperlink:w||(C?m.pop():m.push(q(S,`r:id`)??q(S,`${t}:anchor`)??`link`));break;case i.commentRangeStart:C||(o.comments++,s&&s.comments++)}}return{prefix:t,paragraphs:a,found:o}}let J=e=>e===void 0?void 0:Number(e)/20;function Y(e){if(!e)return;let t=K(e,`val`);return t===void 0||!/^(0|false|off)$/i.test(t)}var sf=class{styles=/* @__PURE__ */ new Map;defaultParagraphStyle=null;defaultCharacterStyle=null;docPPr;docRPr;themeFonts={};pPrCache=/* @__PURE__ */ new Map;rPrCache=/* @__PURE__ */ new Map;runCache=/* @__PURE__ */ new Map;constructor(e,t){if(t)try{let e=lf(dd(t),`fontScheme`),n=G(G(e,`majorFont`),`latin`),r=G(G(e,`minorFont`),`latin`);n&&(this.themeFonts.major=K(n,`typeface`)??``),r&&(this.themeFonts.minor=K(r,`typeface`)??``)}catch{}if(!e)return;let n=dd(e).children[0],r=G(n,`docDefaults`);this.docPPr=G(G(r,`pPrDefault`),`pPr`),this.docRPr=G(G(r,`rPrDefault`),`rPr`);for(let e of tf(n,`style`)){let t=K(e,`styleId`);if(!t)continue;let n=K(e,`type`)??`paragraph`,r={id:t,type:n,name:(K(G(e,`name`),`val`)??t).toLowerCase(),basedOn:K(G(e,`basedOn`),`val`)??null,pPr:G(e,`pPr`),rPr:G(e,`rPr`)};this.styles.set(t,r),/^(1|true|on)$/i.test(K(e,`default`)??``)&&(n===`paragraph`&&(this.defaultParagraphStyle=t),n===`character`&&(this.defaultCharacterStyle=t))}}chain(e){let t=[],n=/* @__PURE__ */ new Set;for(let r=e?this.styles.get(e):void 0;r&&!n.has(r.id);r=r.basedOn?this.styles.get(r.basedOn):void 0)n.add(r.id),t.unshift(r);return t}parse(e,t){if(!t)return;let n=e.get(t);if(n===void 0&&!e.has(t)){try{n=nf(t)}catch{n=void 0}e.set(t,n)}return n}paragraphStyleOf(e){return K(G(this.parse(this.pPrCache,e),`pStyle`),`val`)??this.defaultParagraphStyle}paragraphFormat(e){let t=this.parse(this.pPrCache,e),n=K(G(t,`pStyle`),`val`)??this.defaultParagraphStyle,r=this.chain(n),i=[this.docPPr,...r.map(e=>e.pPr),t],a={align:`left`,firstLine:0,left:0,before:0,after:0,line:null,lineRule:`auto`,pageBreakBefore:!1,outline:null,list:!1};for(let e of i){if(!e)continue;let t=K(G(e,`jc`),`val`);t&&(a.align=t===`both`||t===`distribute`||t===`thaiDistribute`?`justify`:t===`center`?`center`:t===`right`||t===`end`?`right`:`left`);let n=G(e,`ind`);if(n){let e=J(K(n,`firstLine`)),t=J(K(n,`hanging`));t===void 0?e!==void 0&&(a.firstLine=e):a.firstLine=-t;let r=J(K(n,`start`)??K(n,`left`));r!==void 0&&(a.left=r)}let r=G(e,`spacing`);if(r){let e=J(K(r,`before`)),t=J(K(r,`after`));e!==void 0&&(a.before=e),t!==void 0&&(a.after=t),Y(cf(r,`beforeAutospacing`))&&(a.before=14),Y(cf(r,`afterAutospacing`))&&(a.after=14);let n=K(r,`line`);n!==void 0&&(a.line=Number(n),a.lineRule=K(r,`lineRule`)??`auto`)}let i=Y(G(e,`pageBreakBefore`));i!==void 0&&(a.pageBreakBefore=i);let o=K(G(e,`outlineLvl`),`val`);o!==void 0&&(a.outline=Number(o)),G(e,`numPr`)&&(a.list=!0)}let o=a.outline!==null&&a.outline<9?a.outline+1:null;if(o===null)for(let e of r){let t=/^heading\s*([1-9])$/.exec(e.name)??/^heading([1-9])$/i.exec(e.id);t?o=Number(t[1]):e.name===`title`&&(o=1)}let s=this.runFormat(``,e),c=null;return a.line!==null&&(c=a.lineRule===`auto`?a.line/240:s.sizePt>0?a.line/20/s.sizePt:null)!==null&&(c=Math.round(c*100)/100),{styleId:n,align:a.align,indentFirstPt:a.firstLine,indentLeftPt:a.left,spaceBeforePt:a.before,spaceAfterPt:a.after,lineSpacing:c,pageBreakBefore:a.pageBreakBefore,headingLevel:o,listItem:a.list}}runFormat(e,t){let n=`${t} ${e}`,r=this.runCache.get(n);if(r)return r;let i=this.parse(this.rPrCache,e),a=this.paragraphStyleOf(t),o=K(G(i,`rStyle`),`val`)??this.defaultCharacterStyle,s=this.chain(a),c=this.chain(o),l=[this.docRPr,...s.map(e=>e.rPr),...c.map(e=>e.rPr),i],u=``,d=20,f=!1,p=`normal`;for(let e of l){if(!e)continue;let t=G(e,`rFonts`);if(t){let e=K(t,`ascii`)??K(t,`hAnsi`),n=K(t,`asciiTheme`)??K(t,`hAnsiTheme`);n?u=(n.startsWith(`major`)?this.themeFonts.major:this.themeFonts.minor)??u:e&&(u=e)}let n=K(G(e,`sz`),`val`);n&&(d=Number(n));let r=G(e,`u`);r&&(f=(K(r,`val`)??`single`)!==`none`);let i=K(G(e,`vertAlign`),`val`);i&&(p=i===`superscript`?`super`:i===`subscript`?`sub`:`normal`)}let m=e=>{let t=t=>{let n;for(let r of t){let t=Y(G(r.rPr,e));t!==void 0&&(n=t)}return n??!1},n=Y(G(i,e));return n===void 0?(Y(G(this.docRPr,e))??!1)!==t(s)!==t(c):n},h={font:u||this.themeFonts.minor||`Times New Roman`,sizePt:d/2,italic:m(`i`),bold:m(`b`),underline:f,strike:m(`strike`)||m(`dstrike`),position:p};return this.runCache.set(n,h),h}hidden(e){return Y(G(this.parse(this.rPrCache,e),`vanish`))??!1}};function cf(e,t){let n=K(e,t);return n===void 0?void 0:{name:t,attrs:{"w:val":n},children:[]}}function lf(e,t){if(ef(e.name)===t)return e;for(let n of e.children){let e=lf(n,t);if(e)return e}}var X=class extends Error{};let uf=[{path:`word/document.xml`,part:`body`},{path:`word/footnotes.xml`,part:`footnote`},{path:`word/endnotes.xml`,part:`endnote`}],df=new TextDecoder(`utf-8`,{ignoreBOM:!0,fatal:!0});function ep(e,t){let n=t.toLowerCase(),r=e[0]===80&&e[1]===75;if(e[0]===208&&e[1]===207&&e[2]===17&&e[3]===224)throw n.endsWith(`.doc`)?new X(`This is an older Word file (.doc). Open it in Word or Google Docs and save or download it as .docx, then open that here.`):new X(`This Word file is password-protected, so it can’t be opened. In Word, choose File > Info > Protect Document > Encrypt with Password, clear the password, save, and try again.`);if(n.endsWith(`.pages`))throw new X(`Pages files can’t be opened directly. In Pages, choose Export To > Word, then open the .docx file here.`);if(n.endsWith(`.odt`))throw new X(`OpenDocument files (.odt) can’t be opened yet. In LibreOffice, choose File > Save As and pick Word (.docx), then open that here.`);if(!r)throw new X(`This doesn’t look like a Word file. Choose a .docx file, or copy and paste the text instead.`)}function tp(e){if(!e)return`unknown`;let t=/<(?:\w+:)?Application>([^<]*)</.exec(e)?.[1]??``;return/word/i.test(t)?`word`:/libreoffice|openoffice/i.test(t)?`libreoffice`:/google/i.test(t)?`google-docs`:`unknown`}async function np(e,t){let n=e.entries.find(e=>e.name===t);return n?df.decode(await ed(e,n)):null}function rp(e,t,n){return`${e.toLocaleString(`en-GB`)} ${e===1?t:n}`}async function ip(e,t){let n=[...t.matchAll(/<(?:\w+:)?pgMar\b[^>]*>/g)],r=n.length?n[n.length-1][0]:null,[i,a,o,s]=[`top`,`bottom`,`left`,`right`].map(e=>{let t=r&&RegExp(`(?:\\w+:)?${e}\\s*=\\s*["'](-?\\d+)["']`).exec(r);return t?Math.abs(Number(t[1]))/20:null}),c=i!=null&&a!=null&&o!=null&&s!=null?{top:i,bottom:a,left:o,right:s}:null,l=!1;for(let t of e.entries){if(!/^word\/(header|footer)\d*\.xml$/.test(t.name))continue;let n=await np(e,t.name);n&&/(?:instrText[^>]*>[^<]*|instr\s*=\s*["'][^"']*)\bPAGE\b/.test(n)&&(l=!0)}return{margins:c,pageNumbers:l}}async function ap(e,t){let n=e instanceof Uint8Array?e:new Uint8Array(e),r;ep(n,t);try{r=du(n)}catch(e){throw new X(e instanceof H?e.message:`This file is damaged and can’t be opened.`)}if(!r.entries.some(e=>e.name===`word/document.xml`))throw r.entries.some(e=>e.name===`mimetype`||e.name===`content.xml`)?new X(`This looks like an OpenDocument file. In LibreOffice, choose File > Save As and pick Word (.docx), then open that here.`):r.entries.some(e=>e.name.startsWith(`Index/`)||e.name===`index.xml`)?new X(`This looks like a Pages file. In Pages, choose Export To > Word, then open the .docx file here.`):new X(`This file has no Word document inside, so it can’t be opened.`);let a=new sf(await np(r,`word/styles.xml`),await np(r,`word/theme/theme1.xml`)),o=await np(r,`docProps/app.xml`),s=[];for(let{path:e,part:t}of uf){let n=await np(r,e),i;if(n!==null){try{i=of(n)}catch(t){throw new X(`Part of this file (${e}) is damaged: ${t instanceof Error?t.message:String(t)}`)}s.push({path:e,part:t,xml:n,scanned:i})}}let c=[],l=[],u=/* @__PURE__ */ new Map;s.forEach((e,t)=>{e.scanned.paragraphs.forEach((n,r)=>{let o=n.pPr?e.xml.slice(n.pPr.start,n.pPr.end):``,s=a.paragraphFormat(o),d=[],f;for(let e of n.segments){let t=a.runFormat(e.rPr,o);d.push({text:e.text,italic:t.italic,bold:t.bold,underline:t.underline,strike:t.strike,position:t.position,font:t.font,sizePt:t.sizePt,link:e.link,...e.tracked||e.field||e.kind===`symbol`?{locked:!0}:{},...e.tracked?{tracked:!0}:{}})}if(e.part!==`body`&&n.noteId){let t=`${e.part}:${n.noteId}`;u.has(t)||u.set(t,[...u.keys()].filter(t=>t.startsWith(e.part)).length+1),f=u.get(t)}let p=e.part===`body`?n.inTable?`table`:`body`:e.part,m=s.headingLevel!==null&&s.headingLevel<=6&&e.part===`body`;c.push({id:c.length,kind:m?`heading`:s.listItem?`list-item`:`paragraph`,headingLevel:m?s.headingLevel:null,align:s.align,indentFirstPt:s.indentFirstPt,indentLeftPt:s.indentLeftPt,spaceBeforePt:s.spaceBeforePt,spaceAfterPt:s.spaceAfterPt,lineSpacing:s.lineSpacing,...s.pageBreakBefore?{pageBreakBefore:!0}:{},...p===`body`?{}:{part:p},...f===void 0?{}:{noteNumber:f},...n.sectionBreak?{sectionBreak:!0}:{},...n.tracked?{tracked:n.tracked}:{},...n.comments?{comments:n.comments}:{},runs:i(d)}),l.push([t,r])})});let d=[],f=s.reduce((e,t)=>({tracked:e.tracked+t.scanned.found.tracked,textBoxes:e.textBoxes+t.scanned.found.textBoxes,comments:e.comments+t.scanned.found.comments}),{tracked:0,textBoxes:0,comments:0});f.tracked&&d.push({code:`tracked`,message:`This file has ${rp(f.tracked,`tracked change`,`tracked changes`)}. Text inside them is checked but never changed automatically. Accepting or rejecting them in Word first gives the cleanest result.`}),f.textBoxes&&d.push({code:`text-boxes`,message:`${rp(f.textBoxes,`text box isn’t`,`text boxes aren’t`)} checked, and stay exactly as they are.`}),f.comments&&d.push({code:`comments`,message:`${rp(f.comments,`comment stays`,`comments stay`)} in the file untouched.`}),r.entries.some(e=>/^word\/(header|footer)\d*\.xml$/.test(e.name))&&d.push({code:`headers`,message:`Headers and footers aren’t checked, and stay exactly as they are.`});let p=await ip(r,s.find(e=>e.part===`body`)?.xml??``),m={source:`docx`,fileName:t,sourceApp:tp(o),paragraphs:c,reliable:{fontSize:!0,spaceBefore:!0},notes:d,page:p};return{zip:r,parts:s,index:l,manuscript:m}}let op=/* @__PURE__ */ `pStyle.keepNext.keepLines.pageBreakBefore.framePr.widowControl.numPr.suppressLineNumbers.pBdr.shd.tabs.suppressAutoHyphens.kinsoku.wordWrap.overflowPunct.topLinePunct.autoSpaceDE.autoSpaceDN.bidi.adjustRightInd.snapToGrid.spacing.ind.contextualSpacing.mirrorIndents.suppressOverlap.jc.textDirection.textAlignment.textboxTightWrap.outlineLvl.divId.cnfStyle.rPr.sectPr.pPrChange`.split(`.`);function sp(e){let t=W(e,0)+1,n=e.lastIndexOf(`<`),r=[],i=0,a=null,o=t;for(;o<n;){let t=e.indexOf(`<`,o);if(t<0||t>=n)break;let s=W(e,t),c=e.slice(t+1,s);if(o=s+1,c.startsWith(`!`)||c.startsWith(`?`))continue;let l=c[0]===`/`,u=!l&&c.endsWith(`/`),d=l?c.slice(1).trim():/^[^\s/>]+/.exec(c)[0],f=d.slice(d.indexOf(`:`)+1);l?--i===0&&a&&(a.end=s+1,r.push(a),a=null):i===0?u?r.push({local:f,start:t,end:s+1,selfClosing:!0}):(a={local:f,start:t,end:-1,selfClosing:!1},i=1):u||i++}return{children:r,innerStart:t,innerEnd:n}}let cp=e=>e.replace(/[.:]/g,`\\$&`);function Z(e,t,n){let r=RegExp(`(\\s${cp(t)}\\s*=\\s*)(["'])[^"']*\\2`);return r.test(e)?e.replace(r,`$1$2${n}$2`):e.replace(/(\s*\/?>)$/,` ${t}="${n}"$1`)}function Q(e,t){return e.replace(RegExp(`\\s${cp(t)}\\s*=\\s*(["'])[^"']*\\1`),``)}let lp=e=>String(Math.round(e*20)),up={left:`left`,center:`center`,right:`right`,justify:`both`};function dp(e,t,n){let r=e||`<${t}:pPr></${t}:pPr>`;/^<[^>]*\/>$/.test(r)&&(r=`${r.slice(0,-2).trimEnd()}></${t}:pPr>`);let i=[];if((n.spaceBeforePt!==void 0||n.spaceAfterPt!==void 0)&&i.push({local:`spacing`,edit:e=>{let r=e;return n.spaceBeforePt!==void 0&&(r=Z(r,`${t}:before`,lp(n.spaceBeforePt)),r=Q(Q(r,`${t}:beforeAutospacing`),`${t}:beforeLines`)),n.spaceAfterPt!==void 0&&(r=Z(r,`${t}:after`,lp(n.spaceAfterPt)),r=Q(Q(r,`${t}:afterAutospacing`),`${t}:afterLines`)),r}}),n.indentFirstPt!==void 0){let e=n.indentFirstPt;i.push({local:`ind`,edit:n=>{let r=Q(Q(Q(Q(n,`${t}:hanging`),`${t}:hangingChars`),`${t}:firstLineChars`),`${t}:firstLine`);return r=e>=0?Z(r,`${t}:firstLine`,lp(e)):Z(r,`${t}:hanging`,lp(-e))}})}if(n.align!==void 0){let e=up[n.align];i.push({local:`jc`,edit:n=>Z(n,`${t}:val`,e)})}for(let{local:e,edit:n}of i){let{children:i,innerEnd:a}=sp(r),o=i.find(t=>t.local===e);if(o&&o.selfClosing)r=r.slice(0,o.start)+n(r.slice(o.start,o.end))+r.slice(o.end);else if(o){let e=W(r,o.start)+1;r=r.slice(0,o.start)+n(r.slice(o.start,e))+r.slice(e)}else{let o=op.indexOf(e),s=i.find(e=>op.indexOf(e.local)>o),c=s?s.start:a;r=r.slice(0,c)+n(`<${t}:${e}/>`)+r.slice(c)}}return r}let em=e=>e.kind===`text`&&!e.tracked&&!e.field&&e.elementEnd===-1;function tm(e,t,n,r){let i=[],a=[];if(t===n){let n=e.segments.find(e=>e.offset+e.text.length===t&&e.text.length>0&&em(e))??e.segments.find(e=>e.offset===t&&em(e));if(!n)return`There’s no ordinary text here to add to.`;let o=t-n.offset;return i.push([n,{start:o,end:o,text:r}]),{edits:i,tabs:a}}let o=e.segments.filter(e=>e.offset<n&&e.offset+e.text.length>t);for(let e of o){if(e.tracked)return`It’s inside a tracked change, which is never changed automatically.`;if(e.field)return`It’s part of a field, such as a page number, which can’t be changed.`;if(e.kind===`tab`){if(r!==``&&r.length!==n-t)return`It involves a tab, which can only be removed.`}else if(!em(e))return`It involves something other than ordinary text.`}let s=e=>({start:Math.max(0,t-e.offset),end:Math.min(e.text.length,n-e.offset),text:``});if(r.length===n-t)for(let e=t;e<n;e++){let n=o.find(t=>e>=t.offset&&e<t.offset+t.text.length);if(n.kind===`tab`)return`It involves a tab, which can only be removed.`;let a=e-n.offset;n.text[a]!==r[e-t]&&i.push([n,{start:a,end:a+1,text:r[e-t]}])}else if(o.forEach((e,t)=>{e.kind===`tab`?a.push(e):i.push([e,{...s(e),text:t===0?r:``}])}),r&&o[0]?.kind===`tab`)return`It would put new characters where a tab is.`;return{edits:i,tabs:a}}let nm=(e,t)=>e.start===e.end||t.start===t.end?e.start<=t.end&&t.start<=e.end:e.start<t.end&&t.start<e.end;function rm(e,t){let n=e;for(let e of[...t].sort((e,t)=>t.start-e.start||t.end-e.end))n=n.slice(0,e.start)+e.text+n.slice(e.end);return n}function im(e){let t=e.fix;if(!t)return null;let n=t.type===`paragraph`?t.props:t.type===`text`?t.paragraph:void 0;if(!n)return null;let r={};return n.align!==void 0&&(r.align=n.align),n.indentFirstPt!==void 0&&(r.indentFirstPt=n.indentFirstPt),n.spaceAfterPt!==void 0&&(r.spaceAfterPt=n.spaceAfterPt),n.spaceBeforePt!==void 0&&n.spaceBeforePt!==null&&(r.spaceBeforePt=n.spaceBeforePt),r}function am(e,t,n,r){let i=[];for(let[e,t]of r.segmentEdits){let n=rm(e.text,t);!e.preserve&&/^\s|\s$/.test(n)&&i.push({start:e.tagEnd,end:e.tagEnd,text:` xml:space="preserve"`}),i.push({start:e.rawStart,end:e.rawEnd,text:cd(n)})}for(let e of r.removedTabs)i.push({start:e.elementStart,end:e.elementEnd,text:``});for(let[a,o]of r.pPr){let r=n[a];r.pPr?i.push({start:r.pPr.start,end:r.pPr.end,text:dp(e.slice(r.pPr.start,r.pPr.end),t,o)}):i.push({start:r.openEnd,end:r.openEnd,text:dp(``,t,o)})}i.sort((e,t)=>e.start-t.start||e.end-t.end);let a=[],o=0;for(let t of i){if(t.start<o)throw Error(`Two corrections overlapped in the file.`);a.push(e.slice(o,t.start),t.text),o=t.end}return a.push(e.slice(o)),a.join(``)}function om(e){let t=[],n=0;for(;;){let r=e.indexOf(`<`,n);if(r<0)break;if(e.startsWith(`<?`,r)){n=e.indexOf(`?>`,r)+2;continue}if(e.startsWith(`<!--`,r)){n=e.indexOf(`-->`,r)+3;continue}if(e.startsWith(`<![CDATA[`,r)){n=e.indexOf(`]]>`,r)+3;continue}let i=W(e,r);if(i<0)return`The XML ends in the middle of a tag.`;let a=e.slice(r+1,i);if(n=i+1,a[0]===`/`){let e=a.slice(1).trim();if(t.pop()!==e)return`A closing tag </${e}> doesn’t match.`}else a.endsWith(`/`)||t.push(/^[^\s/>]+/.exec(a)[0])}return t.length?`<${t[t.length-1]}> is never closed.`:null}let sm=e=>e.replace(/\s+xml:space\s*=\s*["']preserve["']/,``);function cm(e,t,n,r){let i=[];t.forEach((t,a)=>{n.has(a)&&t.pPr&&i.push({start:t.pPr.start,end:t.pPr.end,text:``});for(let n of t.segments)n.kind===`text`&&n.elementEnd===-1&&(i.push({start:n.tagStart,end:n.tagEnd+1,text:sm(e.slice(n.tagStart,n.tagEnd+1))}),i.push({start:n.rawStart,end:n.rawEnd,text:``})),n.kind===`tab`&&r.has(`${a}:${n.offset}`)&&i.push({start:n.elementStart,end:n.elementEnd,text:``})}),i.sort((e,t)=>e.start-t.start);let a=[],o=0;for(let t of i)t.start<o||(a.push(e.slice(o,t.start),t.text),o=t.end);return a.push(e.slice(o)),a.join(``)}function lm(e){return{id:0,kind:`paragraph`,headingLevel:null,align:`left`,indentFirstPt:0,indentLeftPt:0,spaceBeforePt:0,spaceAfterPt:0,lineSpacing:null,runs:e?[a(e)]:[]}}function um(t,n){let r=lm(t),i=n.map(e=>e.fix).filter(e=>e?.type===`text`).sort((e,t)=>t.start-e.start||t.end-e.end);for(let e of i)r=de(r,e.start,e.end,e.replacement);return e(r)}async function dm(e,t,n,r){let i=e.parts.map(()=>({segmentEdits:/* @__PURE__ */ new Map,removedTabs:/* @__PURE__ */ new Set,pPr:/* @__PURE__ */ new Map})),a=[],o=[];for(let n of t){let t=n.fix,r=e.index[n.paragraph];if(!t||!r){o.push({finding:n,reason:`There’s nothing to change.`});continue}let[s,c]=r,l=e.parts[s].scanned.paragraphs[c],u=i[s];if(t.type===`format`||t.type===`delete-paragraph`){o.push({finding:n,reason:`This kind of change can’t be made in a Word file yet.`});continue}let d=null;if(t.type===`text`){if(typeof(d=tm(l,t.start,t.end,t.replacement))==`string`){o.push({finding:n,reason:d});continue}if(d.edits.some(([e,t])=>(u.segmentEdits.get(e)??[]).some(e=>nm(t,e)))||d.tabs.some(e=>u.removedTabs.has(e))){o.push({finding:n,reason:`It overlaps another correction.`});continue}}let f=im(n);if(f){if(l.selfClosing){o.push({finding:n,reason:`This paragraph can’t take formatting changes.`});continue}let e=u.pPr.get(c);if(e&&Object.keys(f).some(t=>t in e)){o.push({finding:n,reason:`It overlaps another correction.`});continue}}if(d&&typeof d!=`string`){for(let[e,t]of d.edits){let n=u.segmentEdits.get(e);n?n.push(t):u.segmentEdits.set(e,[t])}for(let e of d.tabs)u.removedTabs.add(e)}f&&u.pPr.set(c,{...u.pPr.get(c)??{},...f}),a.push(n)}let s=[],c=/* @__PURE__ */ new Map,l=new sf(n,r),u=new TextEncoder;if(e.parts.forEach((t,n)=>{let r=i[n];if(!r.segmentEdits.size&&!r.removedTabs.size&&!r.pPr.size)return;let o=t.part===`body`?`the main text`:t.part===`footnote`?`the footnotes`:`the endnotes`,d;try{d=am(t.xml,t.scanned.prefix,t.scanned.paragraphs,r)}catch(e){s.push(`Writing ${o} failed: ${e instanceof Error?e.message:String(e)}`);return}let f=om(d);if(f){s.push(`The corrected ${o} isn’t valid XML: ${f}`);return}let p=of(d);if(p.paragraphs.length!==t.scanned.paragraphs.length){s.push(`The number of paragraphs in ${o} changed.`);return}let m=/* @__PURE__ */ new Map;for(let t of a){let[r,i]=e.index[t.paragraph];if(r!==n)continue;let a=m.get(i);a?a.push(t):m.set(i,[t])}let h=0;t.scanned.paragraphs.forEach((e,t)=>{let n=m.has(t)?um(e.text,m.get(t)):e.text;p.paragraphs[t].text!==n&&h++}),h&&s.push(`${h} paragraph(s) in ${o} don’t match the original plus the logged corrections.`);let g=new Set(r.pPr.keys()),_=new Set([...r.removedTabs].map(e=>`${t.scanned.paragraphs.findIndex(t=>t.segments.includes(e))}:${e.offset}`));cm(t.xml,t.scanned.paragraphs,g,_)!==cm(d,p.paragraphs,g,/* @__PURE__ */ new Set)&&s.push(`Something other than the logged corrections changed in ${o}.`);for(let[e,t]of r.pPr){let n=p.paragraphs[e],r=l.paragraphFormat(n.pPr?d.slice(n.pPr.start,n.pPr.end):``);(t.align!==void 0&&r.align!==t.align||t.indentFirstPt!==void 0&&Math.abs(r.indentFirstPt-t.indentFirstPt)>.05||t.spaceAfterPt!==void 0&&Math.abs(r.spaceAfterPt-t.spaceAfterPt)>.05||t.spaceBeforePt!==void 0&&Math.abs(r.spaceBeforePt-t.spaceBeforePt)>.05)&&s.push(`A paragraph’s formatting in ${o} didn’t come out as intended.`)}c.set(t.path,u.encode(d))}),s.length)return{bytes:null,applied:a,heldBack:o,problems:s};let d=await id(e.zip,c);try{let t=du(d);t.entries.length!==e.zip.entries.length&&s.push(`The corrected file has a different number of parts.`);for(let e of t.entries){let n=await ed(t,e),r=c.get(e.name);r&&(r.length!==n.length||r.some((e,t)=>e!==n[t]))&&s.push(`${e.name} didn’t save correctly.`)}}catch(e){s.push(`The corrected file couldn’t be reopened: ${e instanceof Error?e.message:String(e)}`)}return s.length?{bytes:null,applied:a,heldBack:o,problems:s}:{bytes:d,applied:a,heldBack:o,problems:s}}function eh(e){return`${e.replace(/\.docx$/i,``)||`Manuscript`}_Corrected.docx`}async function th(e,t){let n=e.zip.entries.find(e=>e.name===t);return n?new TextDecoder().decode(await ed(e.zip,n)):null}async function nh(e,t){return(await ap(e,t)).manuscript}async function rh(e,t,n){let r=await ap(e,t);return{...await dm(r,n,await th(r,`word/styles.xml`),await th(r,`word/theme/theme1.xml`)),name:eh(t)}}let ih=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`),ah=e=>`${Math.round(e*10)/10}pt`;function oh(e){return`'${e.replace(/[\\']/g,``)}'`}function sh(e){let t=[`margin-top:${ah(e.spaceBeforePt??0)}`,`margin-bottom:${ah(e.spaceAfterPt)}`,`margin-left:${ah(e.indentLeftPt)}`,`margin-right:0pt`,`text-indent:${ah(e.indentFirstPt)}`,`text-align:${e.align}`,`color:#000000`];return e.lineSpacing&&t.push(`line-height:${e.lineSpacing}`),t.join(`;`)}function ch(e,t){let n=ih(e.text).replace(/\n/g,`<br>`),r=[];e.font&&r.push(`font-family:${oh(e.font)}`),t&&e.sizePt&&r.push(`font-size:${ah(e.sizePt)}`),e.italic&&r.push(`font-style:italic`),e.bold&&r.push(`font-weight:700`);let i=[e.underline&&`underline`,e.strike&&`line-through`].filter(Boolean);return i.length&&r.push(`text-decoration:${i.join(` `)}`),r.length&&(n=`<span style="${r.join(`;`)}">${n}</span>`),e.italic&&(n=`<em>${n}</em>`),e.bold&&(n=`<strong>${n}</strong>`),e.underline&&(n=`<u>${n}</u>`),e.strike&&(n=`<s>${n}</s>`),e.position===`super`&&(n=`<sup>${n}</sup>`),e.position===`sub`&&(n=`<sub>${n}</sub>`),e.link&&(n=`<a href="${ih(e.link)}">${n}</a>`),n}function lh(e,t){if(e.kind===`rule`)return`<hr>`;let n=e.kind===`heading`&&e.headingLevel?`h${e.headingLevel}`:`div`,r=e.runs.length?e.runs.map(e=>ch(e,t)).join(``):`<br>`;return`<${n} style="${sh(e)}">${r}</${n}>`}function uh(e){let t=e.reliable.fontSize;return e.paragraphs.map(e=>lh(e,t)).join(``)}function dh(t){return t.paragraphs.map(t=>t.kind===`rule`?``:e(t)).join(`
`)}function eg(t,n){let r=t.paragraphs[n.paragraph],i=r?e(r):``,a=n.fix;return a&&(a.type===`text`||a.type===`format`)?i.slice(a.start,a.end):i.slice(n.start,n.end)}function tg(e,t){return{docx:e.source===`docx`,entries:t.decisions.map(t=>({finding:t.finding,status:t.outcome===`corrected`?`auto`:t.outcome===`covered`?`covered`:`pending`,how:t.outcome===`corrected`?`automatic`:null,original:eg(e,t.finding)}))}}function ng(e){let t={};for(let n of e.entries)t[n.finding.id]=[n.status,n.how];return t}let rg=`preferences`,ig=`session`;function ag(e){let t=/\/pr-preview\/pr-(\d+)\//.exec(e);return t?`-preview-${t[1]}`:``}function og(e){return`manuscript-tool${ag(e)}`}function sg(e){return new Promise((t,n)=>{if(typeof indexedDB>`u`){n(/* @__PURE__ */ Error(`IndexedDB is not available`));return}let r=indexedDB.open(e,1);r.onupgradeneeded=()=>{let e=r.result;e.objectStoreNames.contains(rg)||e.createObjectStore(rg),e.objectStoreNames.contains(ig)||e.createObjectStore(ig)},r.onsuccess=()=>t(r.result),r.onerror=()=>n(r.error??/* @__PURE__ */ Error(`Could not open storage`)),r.onblocked=()=>n(/* @__PURE__ */ Error(`Storage is busy in another tab`))})}function cg(e,t,n,r){return new Promise((i,a)=>{let o=e.transaction(t,n),s=r(o.objectStore(t));o.oncomplete=()=>i(s.result),o.onerror=()=>a(o.error??/* @__PURE__ */ Error(`Storage failed`)),o.onabort=()=>a(o.error??/* @__PURE__ */ Error(`Storage failed`))})}let lg=null;function ug(e=location.pathname){return lg??=sg(og(e)).then(e=>({get:t=>cg(e,ig,`readonly`,e=>e.get(t)),put:async(t,n)=>{await cg(e,ig,`readwrite`,e=>e.put(n,t))},clear:async()=>{await cg(e,ig,`readwrite`,e=>e.clear())}})).catch(()=>null)}async function dg(e){let t=await ug();if(!t)return;let n=await t.get(`meta`)??{version:1,savedAt:0,title:``,words:0,checked:!1,toReview:0,corrections:0};await t.put(`meta`,{...n,...e,savedAt:Date.now()})}async function e_(e,t,n){let r=await ug();r&&(await r.clear(),await r.put(`manuscript`,e),t&&await r.put(`wordFile`,t),await dg({title:e.fileName??`Pasted text`,words:n,checked:!1,toReview:0,corrections:0}))}async function t_(e,t){let n=await ug();n&&(await n.put(`scan`,e),await n_(t))}async function n_(e){let t=await ug();if(!t)return;await t.put(`statuses`,ng(e));let n=0,r=0;for(let t of e.entries)t.status===`pending`&&n++,(t.status===`auto`||t.status===`accepted`)&&r++;await dg({checked:!0,toReview:n,corrections:r})}for(let e of[`fetch`,`XMLHttpRequest`,`WebSocket`,`EventSource`,`importScripts`])try{Object.defineProperty(self,e,{value:void 0,writable:!1,configurable:!1})}catch{}let $=(e,t=[])=>self.postMessage(e,t);self.onmessage=async({data:e})=>{let t=`type`in e?e:{type:`scan`,...e};try{switch(t.type){case`network-check`:$({type:`network-check`,blocked:typeof self.fetch!=`function`});return;case`copy`:$({type:`copied`,html:uh(t.manuscript),text:dh(t.manuscript)});return;case`open-docx`:{let e=await nh(new Uint8Array(t.bytes),t.name);t.save&&await e_(e,{bytes:t.bytes,name:t.name},n(e)).catch(()=>{}),$({type:`opened`,manuscript:e});return}case`save-docx`:{let e=await rh(new Uint8Array(t.bytes),t.name,t.corrections);$({type:`saved`,result:e},e.bytes?[e.bytes.buffer]:[]);return}case`scan`:{let e=0,n=nu(t.manuscript,t.prefs,t=>{(t-e>=.05||t===1)&&(e=t,$({type:`progress`,fraction:t}))});t.save&&await t_(n,tg(t.manuscript,n)).catch(()=>{}),$({type:`done`,result:n})}}}catch(e){let t=e instanceof X||e instanceof Error?e.message:String(e);$({type:`error`,message:t})}}})();