import{d as t,j as e,L as o}from"./index-DLhRpOuX.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c=t("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);function l({items:s}){return e.jsx("nav",{"aria-label":"Breadcrumb",className:"mb-6",children:e.jsx("ol",{className:"flex flex-wrap items-center gap-x-1 gap-y-1 text-xs text-slate-soft",children:s.map((a,n)=>{const r=n===s.length-1;return e.jsxs("li",{className:"flex items-center gap-x-1",children:[a.href&&!r?e.jsx(o,{href:a.href,className:"underline decoration-transparent underline-offset-4 transition-colors hover:text-forest hover:decoration-forest/40",children:a.name}):e.jsx("span",{"aria-current":r?"page":void 0,className:r?"text-ink":void 0,children:a.name}),!r&&e.jsx(c,{"aria-hidden":"true",className:"h-3.5 w-3.5"})]},`${a.name}-${n}`)})})})}export{l as B,c as C};
