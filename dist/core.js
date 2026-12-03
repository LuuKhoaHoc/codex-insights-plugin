(function(){
// Runs before omp-desktop's code inside the bundle: stand-ins for what the
// Tauri shell and the omp-desktop page provide. The host is looked up on every
// call because the controller can re-inject host.js (a new instance) at any time.
const __invoke = (cmd, args) => window.__cdxTabs.invoke(cmd, args || {});
window.__TAURI__ = { core: { invoke: __invoke } };
// A normal click hands the link to Codex (<a target=_blank> follows the user's
// "open links in" preference, built-in browser by default); Shift/Ctrl/Cmd+click
// always uses the system browser.
const __openLink = (url) => {
  const e = window.event;
  if (e && (e.shiftKey || e.ctrlKey || e.metaKey)) return __invoke("open_url_external", { url });
  const a = document.createElement("a");
  a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.style.display = "none";
  document.body.appendChild(a); a.click(); a.remove();
  return Promise.resolve();
};
window.OMP_BRIDGE = { openExternalUrl: __openLink };

// The maximised diagram uses a dialog hook that lives in omp-desktop's Work UI, which is
// not shipped here: Esc closes, focus moves in and comes back.
window._wpUseDialog = (panelRef, open, onClose) => {
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  React.useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    panelRef.current?.focus?.();
    const onKey = (e) => {
      if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
      e.preventDefault(); e.stopPropagation(); closeRef.current();
    };
    document.addEventListener("keydown", onKey, true);
    return () => { document.removeEventListener("keydown", onKey, true); if (prev?.isConnected) prev.focus({ preventScroll: true }); };
  }, [open, panelRef]);
};

// Mermaid's colour parser only knows hex, rgb and hsl, and Codex's tokens are color-mix()/light-dark().
// The browser computes the colour; one canvas pixel reads it back as plain rgb.
const __px = document.createElement("canvas"); __px.width = __px.height = 1;
const __ctx = __px.getContext("2d", { willReadFrequently: true });
window.__cdxCssValue = (el, name) => {
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  if (!/color-mix\(|color\(|light-dark\(|okl(ab|ch)\(|lab\(|lch\(/.test(raw)) return raw;
  const probe = document.createElement("span");
  probe.style.color = raw; el.appendChild(probe);
  const computed = getComputedStyle(probe).color; probe.remove();
  __ctx.clearRect(0, 0, 1, 1); __ctx.fillStyle = computed; __ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = __ctx.getImageData(0, 0, 1, 1).data;
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
};

// Where Mermaid measures and draws before the result is placed: hidden, inside the panel, styled like a diagram.
window.__cdxMeasureBox = () => {
  const root = document.getElementById("cdx-root");
  if (!root) return undefined;
  let box = root.querySelector(":scope > .ip-measure");
  if (!box) { box = document.createElement("div"); box.className = "ip-mmd ip-measure"; box.setAttribute("aria-hidden", "true"); root.appendChild(box); }
  return box;
};


;/* react.production.js */
/*! React 19.3.0 (production build), bundled from the official npm
 * packages (scheduler 0.28.0) by scripts/vendor-react.mjs with Bun 1.4.2.
 * Do not edit; regenerate instead.
 *
 * MIT License
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(()=>{var z=Object.create;var{getPrototypeOf:G,defineProperty:d,getOwnPropertyNames:K}=Object;var A=Object.prototype.hasOwnProperty;function W(t){return this[t]}var b,B,Q=(t,e,n)=>{var r=t!=null&&typeof t==="object";if(r){var o=e?b??=new WeakMap:B??=new WeakMap,s=o.get(t);if(s)return s}n=t!=null?z(G(t)):{};let i=e||!t||!t.__esModule||!A.call(t,"default")?d(n,"default",{value:t,enumerable:!0}):n;if(t&&typeof t==="object"||typeof t==="function"){for(let c of K(t))if(!A.call(i,c))d(i,c,{get:W.bind(t,c),enumerable:!0})}if(r)o.set(t,i);return i};var S=(t,e)=>()=>(e||t((e={exports:{}}).exports,e),e.exports);var k=S(function(u){var v=Symbol.for("react.transitional.element"),X=Symbol.for("react.portal"),Z=Symbol.for("react.fragment"),J=Symbol.for("react.strict_mode"),V=Symbol.for("react.profiler"),F=Symbol.for("react.consumer"),tt=Symbol.for("react.context"),et=Symbol.for("react.forward_ref"),nt=Symbol.for("react.suspense"),rt=Symbol.for("react.memo"),j=Symbol.for("react.lazy"),ut=Symbol.for("react.activity"),ot=Symbol.for("react.view_transition"),w=Symbol.iterator;function st(t){if(t===null||typeof t!=="object")return null;return t=w&&t[w]||t["@@iterator"],typeof t==="function"?t:null}var H={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},N=Object.assign,h={};function _(t,e,n){this.props=t,this.context=e,this.refs=h,this.updater=n||H}_.prototype.isReactComponent={};_.prototype.setState=function(t,e){if(typeof t!=="object"&&typeof t!=="function"&&t!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,t,e,"setState")};_.prototype.forceUpdate=function(t){this.updater.enqueueForceUpdate(this,t,"forceUpdate")};function I(){}I.prototype=_.prototype;function T(t,e,n){this.props=t,this.context=e,this.refs=h,this.updater=n||H}var R=T.prototype=new I;R.constructor=T;N(R,_.prototype);R.isPureReactComponent=!0;var g=Array.isArray;function y(){}var f={H:null,A:null,T:null,S:null},Y=Object.prototype.hasOwnProperty;function m(t,e,n){var r=n.ref;return{$$typeof:v,type:t,key:e,ref:r!==void 0?r:null,props:n}}function it(t,e){return m(t.type,e,t.props)}function C(t){return typeof t==="object"&&t!==null&&t.$$typeof===v}function ft(t){var e={"=":"=0",":":"=2"};return"$"+t.replace(/[=:]/g,function(n){return e[n]})}var O=/\/+/g;function E(t,e){return typeof t==="object"&&t!==null&&t.key!=null?ft(""+t.key):e.toString(36)}function ct(t){switch(t.status){case"fulfilled":return t.value;case"rejected":throw t.reason;default:switch(typeof t.status==="string"?t.then(y,y):(t.status="pending",t.then(function(e){t.status==="pending"&&(t.status="fulfilled",t.value=e)},function(e){t.status==="pending"&&(t.status="rejected",t.reason=e)})),t.status){case"fulfilled":return t.value;case"rejected":throw t.reason}}throw t}function l(t,e,n,r,o){var s=typeof t;if(s==="undefined"||s==="boolean")t=null;var i=!1;if(t===null)i=!0;else switch(s){case"bigint":case"string":case"number":i=!0;break;case"object":switch(t.$$typeof){case v:case X:i=!0;break;case j:return i=t._init,l(i(t._payload),e,n,r,o)}}if(i)return o=o(t),i=r===""?"."+E(t,0):r,g(o)?(n="",i!=null&&(n=i.replace(O,"$&/")+"/"),l(o,e,n,"",function(q){return q})):o!=null&&(C(o)&&(o=it(o,n+(o.key==null||t&&t.key===o.key?"":(""+o.key).replace(O,"$&/")+"/")+i)),e.push(o)),1;i=0;var c=r===""?".":r+":";if(g(t))for(var p=0;p<t.length;p++)r=t[p],s=c+E(r,p),i+=l(r,e,n,s,o);else if(p=st(t),typeof p==="function")for(t=p.call(t),p=0;!(r=t.next()).done;)r=r.value,s=c+E(r,p++),i+=l(r,e,n,s,o);else if(s==="object"){if(typeof t.then==="function")return l(ct(t),e,n,r,o);throw e=String(t),Error("Objects are not valid as a React child (found: "+(e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)+"). If you meant to render a collection of children, use an array instead.")}return i}function a(t,e,n){if(t==null)return t;var r=[],o=0;return l(t,r,"","",function(s){return e.call(n,s,o++)}),r}function pt(t){if(t._status===-1){var e=t._result,n=e();n.then(function(r){if(t._status===0||t._status===-1)t._status=1,t._result=r,n.status===void 0&&(n.status="fulfilled",n.value=r)},function(r){if(t._status===0||t._status===-1)t._status=2,t._result=r,n.status===void 0&&(n.status="rejected",n.reason=r)}),t._status===-1&&(t._status=0,t._result=n)}if(t._status===1)return t._result.default;throw t._result}var P=typeof reportError==="function"?reportError:function(t){if(typeof window==="object"&&typeof window.ErrorEvent==="function"){var e=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t==="object"&&t!==null&&typeof t.message==="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(e))return}else if(typeof process==="object"&&typeof process.emit==="function"){process.emit("uncaughtException",t);return}console.error(t)};function M(t){var e=f.T,n={};n.types=e!==null?e.types:null,f.T=n;try{var r=t(),o=f.S;o!==null&&o(n,r),typeof r==="object"&&r!==null&&typeof r.then==="function"&&r.then(y,P)}catch(s){P(s)}finally{e!==null&&n.types!==null&&(e.types=n.types),f.T=e}}function L(t){var e=f.T;if(e!==null){var n=e.types;n===null?e.types=[t]:n.indexOf(t)===-1&&n.push(t)}else M(L.bind(null,t))}var lt={map:a,forEach:function(t,e,n){a(t,function(){e.apply(this,arguments)},n)},count:function(t){var e=0;return a(t,function(){e++}),e},toArray:function(t){return a(t,function(e){return e})||[]},only:function(t){if(!C(t))throw Error("React.Children.only expected to receive a single React element child.");return t}};u.Activity=ut;u.Children=lt;u.Component=_;u.Fragment=Z;u.Profiler=V;u.PureComponent=T;u.StrictMode=J;u.Suspense=nt;u.ViewTransition=ot;u.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=f;u.__COMPILER_RUNTIME={__proto__:null,c:function(t){return f.H.useMemoCache(t)}};u.addTransitionType=L;u.cache=function(t){return function(){return t.apply(null,arguments)}};u.cacheSignal=function(){return null};u.cloneElement=function(t,e,n){if(t===null||t===void 0)throw Error("The argument must be a React element, but you passed "+t+".");var r=N({},t.props),o=t.key;if(e!=null)for(s in e.key!==void 0&&(o=""+e.key),e)!Y.call(e,s)||s==="key"||s==="__self"||s==="__source"||s==="ref"&&e.ref===void 0||(r[s]=e[s]);var s=arguments.length-2;if(s===1)r.children=n;else if(1<s){for(var i=Array(s),c=0;c<s;c++)i[c]=arguments[c+2];r.children=i}return m(t.type,o,r)};u.createContext=function(t){return t={$$typeof:tt,_currentValue:t,_currentValue2:t,_threadCount:0,Provider:null,Consumer:null},t.Provider=t,t.Consumer={$$typeof:F,_context:t},t};u.createElement=function(t,e,n){var r,o={},s=null;if(e!=null)for(r in e.key!==void 0&&(s=""+e.key),e)Y.call(e,r)&&r!=="key"&&r!=="__self"&&r!=="__source"&&(o[r]=e[r]);var i=arguments.length-2;if(i===1)o.children=n;else if(1<i){for(var c=Array(i),p=0;p<i;p++)c[p]=arguments[p+2];o.children=c}if(t&&t.defaultProps)for(r in i=t.defaultProps,i)o[r]===void 0&&(o[r]=i[r]);return m(t,s,o)};u.createRef=function(){return{current:null}};u.forwardRef=function(t){return{$$typeof:et,render:t}};u.isValidElement=C;u.lazy=function(t){return{$$typeof:j,_payload:{_status:-1,_result:t},_init:pt}};u.memo=function(t,e){return{$$typeof:rt,type:t,compare:e===void 0?null:e}};u.startTransition=M;u.unstable_useCacheRefresh=function(){return f.H.useCacheRefresh()};u.use=function(t){return f.H.use(t)};u.useActionState=function(t,e,n){return f.H.useActionState(t,e,n)};u.useCallback=function(t,e){return f.H.useCallback(t,e)};u.useContext=function(t){return f.H.useContext(t)};u.useDebugValue=function(){};u.useDeferredValue=function(t,e){return f.H.useDeferredValue(t,e)};u.useEffect=function(t,e){return f.H.useEffect(t,e)};u.useEffectEvent=function(t){return f.H.useEffectEvent(t)};u.useId=function(){return f.H.useId()};u.useImperativeHandle=function(t,e,n){return f.H.useImperativeHandle(t,e,n)};u.useInsertionEffect=function(t,e){return f.H.useInsertionEffect(t,e)};u.useLayoutEffect=function(t,e){return f.H.useLayoutEffect(t,e)};u.useMemo=function(t,e){return f.H.useMemo(t,e)};u.useOptimistic=function(t,e){return f.H.useOptimistic(t,e)};u.useReducer=function(t,e,n){return f.H.useReducer(t,e,n)};u.useRef=function(t){return f.H.useRef(t)};u.useState=function(t){return f.H.useState(t)};u.useSyncExternalStore=function(t,e,n){return f.H.useSyncExternalStore(t,e,n)};u.useTransition=function(){return f.H.useTransition()};u.version="19.3.0"});var U=S(function(_t,x){x.exports=k()});var D=Q(U());window.React=D.default;})();


;/* react-dom.production.js */
/*! ReactDOM 19.3.0 (production build), bundled from the official npm
 * packages (scheduler 0.28.0) by scripts/vendor-react.mjs with Bun 1.4.2.
 * Do not edit; regenerate instead.
 *
 * MIT License
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Includes Modernizr 3.0.0pre (Custom Build) | MIT
 */
(()=>{var Xd=Object.create;var{getPrototypeOf:Qd,defineProperty:s0,getOwnPropertyNames:Vd}=Object;var H0=Object.prototype.hasOwnProperty;function Zd(l){return this[l]}var jd,xd,C0=(l,t,u)=>{var a=l!=null&&typeof l==="object";if(a){var n=t?jd??=new WeakMap:xd??=new WeakMap,e=n.get(l);if(e)return e}u=l!=null?Xd(Qd(l)):{};let f=t||!l||!l.__esModule||!H0.call(l,"default")?s0(u,"default",{value:l,enumerable:!0}):u;if(l&&typeof l==="object"||typeof l==="function"){for(let c of Vd(l))if(!H0.call(f,c))s0(f,c,{get:Zd.bind(l,c),enumerable:!0})}if(a)n.set(l,f);return f};var gu=(l,t)=>()=>(t||l((t={exports:{}}).exports,t),t.exports);var sf=gu(function(Ld,R0){R0.exports=window.React});var Y0=gu(function(Tl){var Kd=sf();function q0(l){var t="https://react.dev/errors/"+l;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var u=2;u<arguments.length;u++)t+="&args[]="+encodeURIComponent(arguments[u])}return"Minified React error #"+l+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Qt(){}var El={d:{f:Qt,r:function(){throw Error(q0(522))},D:Qt,C:Qt,L:Qt,m:Qt,X:Qt,S:Qt,M:Qt},p:0,findDOMNode:null},Jd=Symbol.for("react.portal"),pd=Symbol.for("react.recoverable"),B0=Symbol.for("react.optimistic_key");function rd(l,t,u){var a=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Jd,key:a==null?null:a===B0?B0:""+a,children:l,containerInfo:t,implementation:u}}var Qa=Kd.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function Kn(l,t){if(l==="font")return"";if(typeof t==="string")return t==="use-credentials"?t:""}Tl.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=El;Tl.browser=function(l){return{$$typeof:pd,_reason:l}};Tl.createPortal=function(l,t){var u=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(q0(299));return rd(l,t,null,u)};Tl.flushSync=function(l){var t=Qa.T,u=El.p;try{if(Qa.T=null,El.p=2,l)return l()}finally{Qa.T=t,El.p=u,El.d.f()}};Tl.preconnect=function(l,t){typeof l==="string"&&(t?(t=t.crossOrigin,t=typeof t==="string"?t==="use-credentials"?t:"":void 0):t=null,El.d.C(l,t))};Tl.prefetchDNS=function(l){typeof l==="string"&&El.d.D(l)};Tl.preinit=function(l,t){if(typeof l==="string"&&t&&typeof t.as==="string"){var u=t.as,a=Kn(u,t.crossOrigin),n=typeof t.integrity==="string"?t.integrity:void 0,e=typeof t.fetchPriority==="string"?t.fetchPriority:void 0;u==="style"?El.d.S(l,typeof t.precedence==="string"?t.precedence:void 0,{crossOrigin:a,integrity:n,fetchPriority:e}):u==="script"&&El.d.X(l,{crossOrigin:a,integrity:n,fetchPriority:e,nonce:typeof t.nonce==="string"?t.nonce:void 0})}};Tl.preinitModule=function(l,t){if(typeof l==="string")if(typeof t==="object"&&t!==null){if(t.as==null||t.as==="script"){var u=Kn(t.as,t.crossOrigin);El.d.M(l,{crossOrigin:u,integrity:typeof t.integrity==="string"?t.integrity:void 0,nonce:typeof t.nonce==="string"?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==="string"?t.fetchPriority:void 0})}}else t==null&&El.d.M(l)};Tl.preload=function(l,t){if(typeof l==="string"&&typeof t==="object"&&t!==null&&typeof t.as==="string"){var u=t.as,a=Kn(u,t.crossOrigin);El.d.L(l,u,{crossOrigin:a,integrity:typeof t.integrity==="string"?t.integrity:void 0,nonce:typeof t.nonce==="string"?t.nonce:void 0,type:typeof t.type==="string"?t.type:void 0,fetchPriority:typeof t.fetchPriority==="string"?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==="string"?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==="string"?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==="string"?t.imageSizes:void 0,media:typeof t.media==="string"?t.media:void 0})}};Tl.preloadModule=function(l,t){if(typeof l==="string")if(t){var u=Kn(t.as,t.crossOrigin);El.d.m(l,{as:typeof t.as==="string"&&t.as!=="script"?t.as:void 0,crossOrigin:u,integrity:typeof t.integrity==="string"?t.integrity:void 0,nonce:typeof t.nonce==="string"?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==="string"?t.fetchPriority:void 0})}else El.d.m(l)};Tl.requestFormReset=function(l){El.d.r(l)};Tl.unstable_batchedUpdates=function(l,t){return l(t)};Tl.useFormState=function(l,t,u){return Qa.H.useFormState(l,t,u)};Tl.useFormStatus=function(){return Qa.H.useHostTransitionStatus()};Tl.version="19.3.0"});var Hf=gu(function(wd,X0){function G0(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(G0)}catch(l){console.error(l)}}G0(),X0.exports=Y0()});var K0=gu(function(r){function Rf(l,t){var u=l.length;l.push(t);l:for(;0<u;){var a=u-1>>>1,n=l[a];if(0<Jn(n,t))l[a]=t,l[u]=n,u=a;else break l}}function et(l){return l.length===0?null:l[0]}function Fn(l){if(l.length===0)return null;var t=l[0],u=l.pop();if(u!==t){l[0]=u;l:for(var a=0,n=l.length,e=n>>>1;a<e;){var f=2*(a+1)-1,c=l[f],i=f+1,m=l[i];if(0>Jn(c,u))i<n&&0>Jn(m,c)?(l[a]=m,l[i]=u,a=i):(l[a]=c,l[f]=u,a=f);else if(i<n&&0>Jn(m,u))l[a]=m,l[i]=u,a=i;else break l}}return t}function Jn(l,t){var u=l.sortIndex-t.sortIndex;return u!==0?u:l.id-t.id}r.unstable_now=void 0;if(typeof performance==="object"&&typeof performance.now==="function")Bf=performance,r.unstable_now=function(){return Bf.now()};else pn=Date,qf=pn.now(),r.unstable_now=function(){return pn.now()-qf};var Bf,pn,qf,Et=[],Vt=[],Fd=1,Kl=null,zl=3,Yf=!1,Va=!1,Za=!1,Xf=!1,V0=typeof setTimeout==="function"?setTimeout:null,Z0=typeof clearTimeout==="function"?clearTimeout:null,Q0=typeof setImmediate<"u"?setImmediate:null;function rn(l){for(var t=et(Vt);t!==null;){if(t.callback===null)Fn(Vt);else if(t.startTime<=l)Fn(Vt),t.sortIndex=t.expirationTime,Rf(Et,t);else break;t=et(Vt)}}function Qf(l){if(Za=!1,rn(l),!Va)if(et(Et)!==null)Va=!0,Lu||(Lu=!0,xu());else{var t=et(Vt);t!==null&&Vf(Qf,t.startTime-l)}}var Lu=!1,ja=-1,j0=5,x0=-1;function L0(){return Xf?!0:r.unstable_now()-x0<j0?!1:!0}function Cf(){if(Xf=!1,Lu){var l=r.unstable_now();x0=l;var t=!0;try{l:{Va=!1,Za&&(Za=!1,Z0(ja),ja=-1),Yf=!0;var u=zl;try{t:{rn(l);for(Kl=et(Et);Kl!==null&&!(Kl.expirationTime>l&&L0());){var a=Kl.callback;if(typeof a==="function"){Kl.callback=null,zl=Kl.priorityLevel;var n=a(Kl.expirationTime<=l);if(l=r.unstable_now(),typeof n==="function"){Kl.callback=n,rn(l),t=!0;break t}Kl===et(Et)&&Fn(Et),rn(l)}else Fn(Et);Kl=et(Et)}if(Kl!==null)t=!0;else{var e=et(Vt);e!==null&&Vf(Qf,e.startTime-l),t=!1}}break l}finally{Kl=null,zl=u,Yf=!1}t=void 0}}finally{t?xu():Lu=!1}}}var xu;if(typeof Q0==="function")xu=function(){Q0(Cf)};else if(typeof MessageChannel<"u")wn=new MessageChannel,Gf=wn.port2,wn.port1.onmessage=Cf,xu=function(){Gf.postMessage(null)};else xu=function(){V0(Cf,0)};var wn,Gf;function Vf(l,t){ja=V0(function(){l(r.unstable_now())},t)}r.unstable_IdlePriority=5;r.unstable_ImmediatePriority=1;r.unstable_LowPriority=4;r.unstable_NormalPriority=3;r.unstable_Profiling=null;r.unstable_UserBlockingPriority=2;r.unstable_cancelCallback=function(l){l.callback=null};r.unstable_forceFrameRate=function(l){0>l||125<l?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):j0=0<l?Math.floor(1000/l):5};r.unstable_getCurrentPriorityLevel=function(){return zl};r.unstable_next=function(l){switch(zl){case 1:case 2:case 3:var t=3;break;default:t=zl}var u=zl;zl=t;try{return l()}finally{zl=u}};r.unstable_requestPaint=function(){Xf=!0};r.unstable_runWithPriority=function(l,t){switch(l){case 1:case 2:case 3:case 4:case 5:break;default:l=3}var u=zl;zl=l;try{return t()}finally{zl=u}};r.unstable_scheduleCallback=function(l,t,u){var a=r.unstable_now();switch(typeof u==="object"&&u!==null?(u=u.delay,u=typeof u==="number"&&0<u?a+u:a):u=a,l){case 1:var n=-1;break;case 2:n=250;break;case 5:n=1073741823;break;case 4:n=1e4;break;default:n=5000}return n=u+n,l={id:Fd++,callback:t,priorityLevel:l,startTime:u,expirationTime:n,sortIndex:-1},u>a?(l.sortIndex=u,Rf(Vt,l),et(Et)===null&&l===et(Vt)&&(Za?(Z0(ja),ja=-1):Za=!0,Vf(Qf,u-a))):(l.sortIndex=n,Rf(Et,l),Va||Yf||(Va=!0,Lu||(Lu=!0,xu()))),l};r.unstable_shouldYield=L0;r.unstable_wrapCallback=function(l){var t=zl;return function(){var u=zl;zl=t;try{return l.apply(this,arguments)}finally{zl=u}}}});var p0=gu(function(Wd,J0){J0.exports=K0()});var Hd=gu(function(Uf){var el=p0(),sv=sf(),$d=Hf();function z(l){var t="https://react.dev/errors/"+l;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var u=2;u<arguments.length;u++)t+="&args[]="+encodeURIComponent(arguments[u])}return"Minified React error #"+l+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Hv(l){return!(!l||l.nodeType!==1&&l.nodeType!==9&&l.nodeType!==11)}function Rn(l){for(var t=l,u=t;u&&!u.alternate;)t=u,(t.flags&4098)!==0&&(l=t.return),u=t.return;for(;t.return;)t=t.return;return t.tag===3?l:null}function Cv(l){if(l.tag===13){var t=l.memoizedState;if(t===null&&(l=l.alternate,l!==null&&(t=l.memoizedState)),t!==null)return t.dehydrated}return null}function Rv(l){if(l.tag===31){var t=l.memoizedState;if(t===null&&(l=l.alternate,l!==null&&(t=l.memoizedState)),t!==null)return t.dehydrated}return null}function r0(l){if(Rn(l)!==l)throw Error(z(188))}function Id(l){var t=l.alternate;if(!t){if(t=Rn(l),t===null)throw Error(z(188));return t!==l?null:l}for(var u=l,a=t;;){var n=u.return;if(n===null)break;var e=n.alternate;if(e===null){if(a=n.return,a!==null){u=a;continue}break}if(n.child===e.child){for(e=n.child;e;){if(e===u)return r0(n),l;if(e===a)return r0(n),t;e=e.sibling}throw Error(z(188))}if(u.return!==a.return)u=n,a=e;else{for(var f=!1,c=n.child;c;){if(c===u){f=!0,u=n,a=e;break}if(c===a){f=!0,a=n,u=e;break}c=c.sibling}if(!f){for(c=e.child;c;){if(c===u){f=!0,u=e,a=n;break}if(c===a){f=!0,a=e,u=n;break}c=c.sibling}if(!f)throw Error(z(189))}}if(u.alternate!==a)throw Error(z(190))}if(u.tag!==3)throw Error(z(188));return u.stateNode.current===u?l:t}function Bv(l){var t=l.tag;if(t===5||t===26||t===27||t===6)return l;for(l=l.child;l!==null;){if(t=Bv(l),t!==null)return t;l=l.sibling}return null}function Cl(l,t,u,a,n,e){for(;l!==null;){if((l.tag===5||l.tag===27||l.tag===6)&&u(l,a,n,e)||(l.tag!==22||l.memoizedState===null)&&(t||l.tag!==5&&l.tag!==27)&&Cl(l.child,t,u,a,n,e))return!0;l=l.sibling}return!1}function Xu(l){for(l=l.return;l!==null;){if(l.tag===3||l.tag===5||l.tag===27)return l;l=l.return}return null}function w0(l){var t=!1;for(l=l.return;l!==null;){if(l.tag===4&&(t=!0),l.tag===3||l.tag===5||l.tag===27)break;l=l.return}return t}function qv(l){var t=[null,null],u=Xu(l);if(u===null)return t;return Yv(t,l,u.child,{foundSelf:!1}),t}function Yv(l,t,u,a){for(;u!==null;){if(u===t)a.foundSelf=!0;else if(u.tag===5||u.tag===27||u.tag===6){if(a.foundSelf)return l[1]=u,!0;l[0]=u}else if((u.tag!==22||u.memoizedState===null)&&Yv(l,t,u.child,a))return!0;u=u.sibling}return!1}function nl(l){switch(l.tag){case 5:case 27:case 6:return l.stateNode;case 3:return l.stateNode.containerInfo;default:throw Error(z(559))}}var Wu=null,oc=null;function kd(l,t,u){return l===u?!0:l===t?(Wu=l,!0):!1}function Pd(l,t,u){return l===u?(oc=l,!1):l===t?(oc!==null&&(Wu=l),!0):!1}function F0(l){if(l===null)return null;do l=l===null?null:l.return;while(l&&l.tag!==5&&l.tag!==27&&l.tag!==3);return l?l:null}function Sc(l,t,u){for(var a=0,n=l;n;n=u(n))a++;n=0;for(var e=t;e;e=u(e))n++;for(;0<a-n;)l=u(l),a--;for(;0<n-a;)t=u(t),n--;for(;a--;){if(l===t||t!==null&&l===t.alternate)return l;l=u(l),t=u(t)}return null}var L=Object.assign,lh=Symbol.for("react.element"),Wn=Symbol.for("react.transitional.element"),ra=Symbol.for("react.portal"),$u=Symbol.for("react.fragment"),Gv=Symbol.for("react.strict_mode"),Tc=Symbol.for("react.profiler"),Xv=Symbol.for("react.consumer"),mt=Symbol.for("react.context"),si=Symbol.for("react.forward_ref"),zc=Symbol.for("react.suspense"),bc=Symbol.for("react.suspense_list"),Hi=Symbol.for("react.memo"),Lt=Symbol.for("react.lazy"),Ec=Symbol.for("react.activity"),th=Symbol.for("react.legacy_hidden"),uh=Symbol.for("react.memo_cache_sentinel"),Oc=Symbol.for("react.view_transition"),ah=Symbol.for("react.recoverable"),W0=Symbol.iterator;function xa(l){if(l===null||typeof l!=="object")return null;return l=W0&&l[W0]||l["@@iterator"],typeof l==="function"?l:null}var nh=Symbol.for("react.client.reference");function Nc(l){if(l==null)return null;if(typeof l==="function")return l.$$typeof===nh?null:l.displayName||l.name||null;if(typeof l==="string")return l;switch(l){case $u:return"Fragment";case Tc:return"Profiler";case Gv:return"StrictMode";case zc:return"Suspense";case bc:return"SuspenseList";case Ec:return"Activity";case Oc:return"ViewTransition"}if(typeof l==="object")switch(l.$$typeof){case ra:return"Portal";case mt:return l.displayName||"Context";case Xv:return(l._context.displayName||"Context")+".Consumer";case si:var t=l.render;return l=l.displayName,l||(l=t.displayName||t.name||"",l=l!==""?"ForwardRef("+l+")":"ForwardRef"),l;case Hi:return t=l.displayName||null,t!==null?t:Nc(l.type)||"Memo";case Lt:t=l._payload,l=l._init;try{return Nc(l(t))}catch(u){}}return null}var wa=Array.isArray,_=sv.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,G=$d.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Au={pending:!1,data:null,method:null,action:null},Ac=[],Iu=-1;function zt(l){return{current:l}}function hl(l){0>Iu||(l.current=Ac[Iu],Ac[Iu]=null,Iu--)}function p(l,t){Iu++,Ac[Iu]=l.current,l.current=t}var ot=zt(null),on=zt(null),It=zt(null),Be=zt(null);function qe(l,t){switch(p(It,t),p(on,l),p(ot,null),t.nodeType){case 9:case 11:l=(l=t.documentElement)?(l=l.namespaceURI)?cv(l):0:0;break;default:if(l=t.tagName,t=t.namespaceURI)t=cv(t),l=nd(t,l);else switch(l){case"svg":l=1;break;case"math":l=2;break;default:l=0}}hl(ot),p(ot,l)}function Ta(){hl(ot),hl(on),hl(It)}function _c(l){var t=l.memoizedState;t!==null&&(Ua._currentValue=t.memoizedState,p(Be,l)),t=ot.current;var u=nd(t,l.type);t!==u&&(p(on,l),p(ot,u))}function Ye(l){on.current===l&&(hl(ot),hl(on)),Be.current===l&&(hl(Be),Ua._currentValue=Au)}var Zf,$0;function jt(l){if(Zf===void 0)try{throw Error()}catch(u){var t=u.stack.trim().match(/\n( *(at )?)/);Zf=t&&t[1]||"",$0=-1<u.stack.indexOf(`
    at`)?" (<anonymous>)":-1<u.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Zf+l+$0}var jf=!1;function xf(l,t){if(!l||jf)return"";jf=!0;var u=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var a={DetermineComponentFrameRoot:function(){try{if(t){var T=function(){throw Error()};if(Object.defineProperty(T.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(T,[])}catch(b){var y=b}Reflect.construct(l,[],T)}else{try{T.call()}catch(b){y=b}T=!1;try{var g=Object.getOwnPropertyDescriptor(l.prototype,"props");Object.defineProperty(l.prototype,"props",{configurable:!0,set:function(){throw Error()}}),T=!0,new l}finally{T&&(g!==void 0?Object.defineProperty(l.prototype,"props",g):delete l.prototype.props)}}}else{try{throw Error()}catch(b){y=b}(T=l())&&typeof T.catch==="function"&&T.catch(function(){})}}catch(b){if(b&&y&&typeof b.stack==="string")return[b.stack,y.stack]}return[null,null]}};a.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var n=Object.getOwnPropertyDescriptor(a.DetermineComponentFrameRoot,"name");n&&n.configurable&&Object.defineProperty(a.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var e=a.DetermineComponentFrameRoot(),f=e[0],c=e[1];if(f&&c){var i=f.split(`
`),m=c.split(`
`);for(n=a=0;a<i.length&&!i[a].includes("DetermineComponentFrameRoot");)a++;for(;n<m.length&&!m[n].includes("DetermineComponentFrameRoot");)n++;if(a===i.length||n===m.length)for(a=i.length-1,n=m.length-1;1<=a&&0<=n&&i[a]!==m[n];)n--;for(;1<=a&&0<=n;a--,n--)if(i[a]!==m[n]){if(a!==1||n!==1)do if(a--,n--,0>n||i[a]!==m[n]){var o=`
`+i[a].replace(" at new "," at ");return l.displayName&&o.includes("<anonymous>")&&(o=o.replace("<anonymous>",l.displayName)),o}while(1<=a&&0<=n);break}}}finally{jf=!1,Error.prepareStackTrace=u}return(u=l?l.displayName||l.name:"")?jt(u):""}function eh(l,t){switch(l.tag){case 26:case 27:case 5:return jt(l.type);case 16:return jt("Lazy");case 13:return l.child!==t&&t!==null?jt("Suspense Fallback"):jt("Suspense");case 19:return jt("SuspenseList");case 0:case 15:return xf(l.type,!1);case 11:return xf(l.type.render,!1);case 1:return xf(l.type,!0);case 31:return jt("Activity");case 30:return jt("ViewTransition");default:return""}}function I0(l){try{var t="",u=null;do t+=eh(l,u),u=l,l=l.return;while(l);return t}catch(a){return`
Error generating stack: `+a.message+`
`+a.stack}}var Dc=Object.prototype.hasOwnProperty,{unstable_scheduleCallback:Ci,unstable_cancelCallback:Lf,unstable_shouldYield:fh,unstable_requestPaint:ch,unstable_now:Ql,unstable_getCurrentPriorityLevel:ih,unstable_ImmediatePriority:Qv,unstable_UserBlockingPriority:Vv,unstable_NormalPriority:Ge,unstable_LowPriority:vh,unstable_IdlePriority:Zv,log:yh,unstable_setDisableYieldValue:mh}=el,Bn=null,Vl=null;function pt(l){if(typeof yh==="function"&&mh(l),Vl&&typeof Vl.setStrictMode==="function")try{Vl.setStrictMode(Bn,l)}catch(t){}}var Zl=Math.clz32?Math.clz32:gh,{log:dh,LN2:hh}=Math;function gh(l){return l>>>=0,l===0?32:31-(dh(l)/hh|0)|0}var $n=256,In=262144,kn=4194304;function Tu(l){var t=l&42;if(t!==0)return t;switch(l&-l){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return l&-l;case 262144:case 524288:case 1048576:case 2097152:return l&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return l&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return l}}function cf(l,t,u){var a=l.pendingLanes;if(a===0)return 0;var n=0,e=l.suspendedLanes,f=l.pingedLanes;l=l.warmLanes;var c=a&134217727;return c!==0?(a=c&~e,a!==0?n=Tu(a):(f&=c,f!==0?n=Tu(f):u||(u=c&~l,u!==0&&(n=Tu(u))))):(c=a&~e,c!==0?n=Tu(c):f!==0?n=Tu(f):u||(u=a&~l,u!==0&&(n=Tu(u)))),n===0?0:t!==0&&t!==n&&(t&e)===0&&(e=n&-n,u=t&-t,e>=u||e===32&&(u&4194048)!==0)?t:n}function qn(l,t){return(l.pendingLanes&~(l.suspendedLanes&~l.pingedLanes)&t)===0}function jv(l,t){(t&8)!==0&&(t|=t&32);var u=l.entangledLanes;if(u!==0)for(l=l.entanglements,u&=t;0<u;){var a=31-Zl(u),n=1<<a;t|=l[a],u&=~n}return t}function oh(l,t){switch(l){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5000;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function xv(){var l=kn;return kn<<=1,(kn&62914560)===0&&(kn=4194304),l}function Kf(l){for(var t=[],u=0;31>u;u++)t.push(l);return t}function Yn(l,t){l.pendingLanes|=t,t!==268435456&&(l.suspendedLanes=0,l.pingedLanes=0,l.warmLanes=0)}function Sh(l,t,u,a,n,e){var f=l.pendingLanes;l.pendingLanes=u,l.suspendedLanes=0,l.pingedLanes=0,l.warmLanes=0,l.expiredLanes&=u,l.entangledLanes&=u,l.errorRecoveryDisabledLanes&=u,l.shellSuspendCounter=0;var{entanglements:c,expirationTimes:i,hiddenUpdates:m}=l;for(u=f&~u;0<u;){var o=31-Zl(u),T=1<<o;c[o]=0,i[o]=-1;var y=m[o];if(y!==null)for(m[o]=null,o=0;o<y.length;o++){var g=y[o];g!==null&&(g.lane&=-536870913)}u&=~T}a!==0&&Lv(l,a,0),e!==0&&n===0&&l.tag!==0&&(l.suspendedLanes|=e&~(f&~t))}function Lv(l,t,u){l.pendingLanes|=t,l.suspendedLanes&=~t;var a=31-Zl(t);l.entangledLanes|=t,l.entanglements[a]=l.entanglements[a]|1073741824|u&261930}function Kv(l,t){var u=l.entangledLanes|=t;for(l=l.entanglements;u;){var a=31-Zl(u),n=1<<a;n&t|l[a]&t&&(l[a]|=t),u&=~n}}function Jv(l,t){var u=t&-t;return u=(u&42)!==0?1:Ri(u),(u&(l.suspendedLanes|t))!==0?0:u}function Ri(l){switch(l){case 2:l=1;break;case 8:l=4;break;case 32:l=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:l=128;break;case 268435456:l=134217728;break;default:l=0}return l}function Bi(l){return l&=-l,2<l?8<l?(l&134217727)!==0?32:268435456:8:2}function pv(){var l=G.p;if(l!==0)return l;return l=window.event,l===void 0?32:Md(l.type)}function k0(l,t){var u=G.p;try{return G.p=l,t()}finally{G.p=u}}var qt=Math.random().toString(36).slice(2),ml="__reactFiber$"+qt,Rl="__reactProps$"+qt,Ca="__reactContainer$"+qt,P0="__reactEvents$"+qt,Th="__reactListeners$"+qt,zh="__reactHandles$"+qt,l1="__reactResources$"+qt,Gn="__reactMarker$"+qt,Xe="__reactLoad$"+qt;function vf(l){delete l[ml],delete l[Rl],delete l[Th],delete l[zh]}function Ou(l){var t;if(t=l[ml])return t;for(var u=l.parentNode;u;){if(t=u[Ca]||u[ml]){if(u=t.alternate,t.child!==null||u!==null&&u.child!==null)for(l=ov(l);l!==null;){if(u=l[ml])return u;l=ov(l)}return t}l=u,u=l.parentNode}return null}function Ra(l){if(l=l[ml]||l[Ca]){var t=l.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return l}return null}function Fa(l){var t=l.tag;if(t===5||t===26||t===27||t===6)return l.stateNode;throw Error(z(33))}function ca(l){var t=l[l1];return t||(t=l[l1]={hoistableStyles:new Map,hoistableScripts:new Map}),t}function il(l){l[Gn]=!0}function rv(l){l[Xe]=void 0}var wv=new Set,Fv={};function Qu(l,t){za(l,t),za(l+"Capture",t)}function za(l,t){Fv[l]=t;for(l=0;l<t.length;l++)wv.add(t[l])}var bh=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),t1={},u1={};function Eh(l){if(Dc.call(u1,l))return!0;if(Dc.call(t1,l))return!1;if(bh.test(l))return u1[l]=!0;return t1[l]=!0,!1}var q=!1;function a1(){var l=q;return q=!1,l}function de(l,t,u){if(Eh(t))if(u===null)l.removeAttribute(t);else{switch(typeof u){case"undefined":case"function":case"symbol":l.removeAttribute(t);return;case"boolean":var a=t.toLowerCase().slice(0,5);if(a!=="data-"&&a!=="aria-"){l.removeAttribute(t);return}}l.setAttribute(t,u)}}function Pn(l,t,u){if(u===null)l.removeAttribute(t);else{switch(typeof u){case"undefined":case"function":case"symbol":case"boolean":l.removeAttribute(t);return}l.setAttribute(t,u)}}function Ot(l,t,u,a){if(a===null)l.removeAttribute(u);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":l.removeAttribute(u);return}l.setAttributeNS(t,u,a)}}function ql(l){switch(typeof l){case"bigint":case"boolean":case"number":case"string":case"undefined":return l;case"object":return l;default:return""}}function Wv(l){var t=l.type;return(l=l.nodeName)&&l.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function Oh(l,t,u){var a=Object.getOwnPropertyDescriptor(l.constructor.prototype,t);if(!l.hasOwnProperty(t)&&typeof a<"u"&&typeof a.get==="function"&&typeof a.set==="function"){var{get:n,set:e}=a;return Object.defineProperty(l,t,{configurable:!0,get:function(){return n.call(this)},set:function(f){u=""+f,e.call(this,f)}}),Object.defineProperty(l,t,{enumerable:a.enumerable}),{getValue:function(){return u},setValue:function(f){u=""+f},stopTracking:function(){l._valueTracker=null,delete l[t]}}}}function Mc(l){if(!l._valueTracker){var t=Wv(l)?"checked":"value";l._valueTracker=Oh(l,t,""+l[t])}}function $v(l){if(!l)return!1;var t=l._valueTracker;if(!t)return!0;var u=t.getValue(),a="";return l&&(a=Wv(l)?l.checked?"true":"false":l.value),l=a,l!==u?(t.setValue(l),!0):!1}var Nh=/[\n"\\]/g;function Fl(l){return l.replace(Nh,function(t){return"\\"+t.charCodeAt(0).toString(16)+" "})}function Uc(l,t,u,a,n,e,f,c){if(l.name="",f!=null&&typeof f!=="function"&&typeof f!=="symbol"&&typeof f!=="boolean"?l.type=f:l.removeAttribute("type"),t!=null)if(f==="number"){if(t===0&&l.value===""||l.value!=t)l.value=""+ql(t)}else l.value!==""+ql(t)&&(l.value=""+ql(t));else f!=="submit"&&f!=="reset"||l.removeAttribute("value");t!=null?f==="number"&&l.value==t?Jf(l,ql(l.value)):Jf(l,ql(t)):u!=null?Jf(l,ql(u)):a!=null&&l.removeAttribute("value"),n==null&&e!=null&&(l.defaultChecked=!!e),n!=null&&(l.checked=n&&typeof n!=="function"&&typeof n!=="symbol"),c!=null&&typeof c!=="function"&&typeof c!=="symbol"&&typeof c!=="boolean"?l.name=""+ql(c):l.removeAttribute("name")}function Iv(l,t,u,a,n,e,f,c){if(e!=null&&typeof e!=="function"&&typeof e!=="symbol"&&typeof e!=="boolean"&&(l.type=e),t!=null||u!=null){if(!(e!=="submit"&&e!=="reset"||t!==void 0&&t!==null)){Mc(l);return}u=u!=null?""+ql(u):"",t=t!=null?""+ql(t):u,c||t===l.value||(l.value=t),l.defaultValue=t}a=a!=null?a:n,a=typeof a!=="function"&&typeof a!=="symbol"&&!!a,l.checked=c?l.checked:!!a,l.defaultChecked=!!a,f!=null&&typeof f!=="function"&&typeof f!=="symbol"&&typeof f!=="boolean"&&(l.name=f),Mc(l)}function Jf(l,t){l.defaultValue!==""+t&&(l.defaultValue=""+t)}function ia(l,t,u,a){if(l=l.options,t){t={};for(var n=0;n<u.length;n++)t["$"+u[n]]=!0;for(u=0;u<l.length;u++)n=t.hasOwnProperty("$"+l[u].value),l[u].selected!==n&&(l[u].selected=n),n&&a&&(l[u].defaultSelected=!0)}else{u=""+ql(u),t=null;for(n=0;n<l.length;n++){if(l[n].value===u){l[n].selected=!0,a&&(l[n].defaultSelected=!0);return}t!==null||l[n].disabled||(t=l[n])}t!==null&&(t.selected=!0)}}function kv(l,t,u){if(t!=null&&(t=""+ql(t),t!==l.value&&(l.value=t),u==null)){l.defaultValue!==t&&(l.defaultValue=t);return}l.defaultValue=u!=null?""+ql(u):""}function Pv(l,t,u,a){if(t==null){if(a!=null){if(u!=null)throw Error(z(92));if(wa(a)){if(1<a.length)throw Error(z(93));a=a[0]}u=a}u==null&&(u=""),t=u}u=ql(t),l.defaultValue=u,a=l.textContent,a===u&&a!==""&&a!==null&&(l.value=a),Mc(l)}function ba(l,t){if(t){var u=l.firstChild;if(u&&u===l.lastChild&&u.nodeType===3){u.nodeValue=t;return}}l.textContent=t}var Ah=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function n1(l,t,u){var a=t.indexOf("--")===0;u==null||typeof u==="boolean"||u===""?a?l.setProperty(t,""):t==="float"?l.cssFloat="":l[t]="":a?l.setProperty(t,u):typeof u!=="number"||u===0||Ah.has(t)?t==="float"?l.cssFloat=u:l[t]=(""+u).trim():l[t]=u+"px"}function ly(l,t,u){if(t!=null&&typeof t!=="object")throw Error(z(62));if(l=l.style,u!=null){for(var a in u)!u.hasOwnProperty(a)||t!=null&&t.hasOwnProperty(a)||(a.indexOf("--")===0?l.setProperty(a,""):a==="float"?l.cssFloat="":l[a]="",q=!0);for(var n in t)a=t[n],t.hasOwnProperty(n)&&u[n]!==a&&(n1(l,n,a),q=!0)}else for(var e in t)t.hasOwnProperty(e)&&n1(l,e,t[e])}function qi(l){if(l.indexOf("-")===-1)return!1;switch(l){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var _h=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),Dh=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function he(l){return Dh.test(""+l)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":l}function dt(){}var sc=null;function Yi(l){return l=l.target||l.srcElement||window,l.correspondingUseElement&&(l=l.correspondingUseElement),l.nodeType===3?l.parentNode:l}var ku=null,va=null;function e1(l){var t=Ra(l);if(t&&(l=t.stateNode)){var u=l[Rl]||null;l:switch(l=t.stateNode,t.type){case"input":if(Uc(l,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name),t=u.name,u.type==="radio"&&t!=null){for(u=l;u.parentNode;)u=u.parentNode;u=u.querySelectorAll('input[name="'+Fl(""+t)+'"][type="radio"]');for(t=0;t<u.length;t++){var a=u[t];if(a!==l&&a.form===l.form){var n=a[Rl]||null;if(!n)throw Error(z(90));Uc(a,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name)}}for(t=0;t<u.length;t++)a=u[t],a.form===l.form&&$v(a)}break l;case"textarea":kv(l,u.value,u.defaultValue);break l;case"select":t=u.value,t!=null&&ia(l,!!u.multiple,t,!1)}}}var pf=!1;function ty(l,t,u){if(pf)return l(t,u);pf=!0;try{var a=l(t);return a}finally{if(pf=!1,ku!==null||va!==null){if(Af(),ku&&(t=ku,l=va,va=ku=null,e1(t),l))for(t=0;t<l.length;t++)e1(l[t])}}}function Sn(l,t){var u=l.stateNode;if(u===null)return null;var a=u[Rl]||null;if(a===null)return null;u=a[t];l:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(a=!a.disabled)||(l=l.type,a=!(l==="button"||l==="input"||l==="select"||l==="textarea")),l=!a;break l;default:l=!1}if(l)return null;if(u&&typeof u!=="function")throw Error(z(231,t,typeof u));return u}var Ut=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Hc=!1;if(Ut)try{zu={},Object.defineProperty(zu,"passive",{get:function(){Hc=!0}}),window.addEventListener("test",zu,zu),window.removeEventListener("test",zu,zu)}catch(l){Hc=!1}var zu,rt=null,Gi=null,ge=null;function uy(){if(ge)return ge;var l,t=Gi,u=t.length,a,n="value"in rt?rt.value:rt.textContent,e=n.length;for(l=0;l<u&&t[l]===n[l];l++);var f=u-l;for(a=1;a<=f&&t[u-a]===n[e-a];a++);return ge=n.slice(l,1<a?1-a:void 0)}function oe(l){var t=l.keyCode;return"charCode"in l?(l=l.charCode,l===0&&t===13&&(l=13)):l=t,l===10&&(l=13),32<=l||l===13?l:0}function le(){return!0}function f1(){return!1}function _l(l){function t(u,a,n,e,f){this._reactName=u,this._targetInst=n,this.type=a,this.nativeEvent=e,this.target=f,this.currentTarget=null;for(var c in l)l.hasOwnProperty(c)&&(u=l[c],this[c]=u?u(e):e[c]);return this.isDefaultPrevented=(e.defaultPrevented!=null?e.defaultPrevented:e.returnValue===!1)?le:f1,this.isPropagationStopped=f1,this}return L(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var u=this.nativeEvent;u&&(u.preventDefault?u.preventDefault():typeof u.returnValue!=="unknown"&&(u.returnValue=!1),this.isDefaultPrevented=le)},stopPropagation:function(){var u=this.nativeEvent;u&&(u.stopPropagation?u.stopPropagation():typeof u.cancelBubble!=="unknown"&&(u.cancelBubble=!0),this.isPropagationStopped=le)},persist:function(){},isPersistent:le}),t}var du={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(l){return l.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},yf=_l(du),Xn=L({},du,{view:0,detail:0}),Mh=_l(Xn),rf,wf,La,mf=L({},Xn,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Xi,button:0,buttons:0,relatedTarget:function(l){return l.relatedTarget===void 0?l.fromElement===l.srcElement?l.toElement:l.fromElement:l.relatedTarget},movementX:function(l){if("movementX"in l)return l.movementX;return l!==La&&(La&&l.type==="mousemove"?(rf=l.screenX-La.screenX,wf=l.screenY-La.screenY):wf=rf=0,La=l),rf},movementY:function(l){return"movementY"in l?l.movementY:wf}}),c1=_l(mf),Uh=L({},mf,{dataTransfer:0}),sh=_l(Uh),Hh=L({},Xn,{relatedTarget:0}),Ff=_l(Hh),Ch=L({},du,{animationName:0,elapsedTime:0,pseudoElement:0}),Rh=_l(Ch),Bh=L({},du,{clipboardData:function(l){return"clipboardData"in l?l.clipboardData:window.clipboardData}}),qh=_l(Bh),Yh=L({},du,{data:0}),i1=_l(Yh),Gh={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Xh={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Qh={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Vh(l){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(l):(l=Qh[l])?!!t[l]:!1}function Xi(){return Vh}var Zh=L({},Xn,{key:function(l){if(l.key){var t=Gh[l.key]||l.key;if(t!=="Unidentified")return t}return l.type==="keypress"?(l=oe(l),l===13?"Enter":String.fromCharCode(l)):l.type==="keydown"||l.type==="keyup"?Xh[l.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Xi,charCode:function(l){return l.type==="keypress"?oe(l):0},keyCode:function(l){return l.type==="keydown"||l.type==="keyup"?l.keyCode:0},which:function(l){return l.type==="keypress"?oe(l):l.type==="keydown"||l.type==="keyup"?l.keyCode:0}}),jh=_l(Zh),xh=L({},mf,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),v1=_l(xh),Lh=L({},du,{submitter:0}),Kh=_l(Lh),Jh=L({},Xn,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Xi}),ph=_l(Jh),rh=L({},du,{propertyName:0,elapsedTime:0,pseudoElement:0}),wh=_l(rh),Fh=L({},mf,{deltaX:function(l){return"deltaX"in l?l.deltaX:("wheelDeltaX"in l)?-l.wheelDeltaX:0},deltaY:function(l){return"deltaY"in l?l.deltaY:("wheelDeltaY"in l)?-l.wheelDeltaY:("wheelDelta"in l)?-l.wheelDelta:0},deltaZ:0,deltaMode:0}),Wh=_l(Fh),$h=L({},du,{newState:0,oldState:0,source:0}),Ih=_l($h),kh=[9,13,27,32],Qi=Ut&&"CompositionEvent"in window,tn=null;Ut&&"documentMode"in document&&(tn=document.documentMode);var Ph=Ut&&"TextEvent"in window&&!tn,ay=Ut&&(!Qi||tn&&8<tn&&11>=tn),y1=String.fromCharCode(32),m1=!1;function ny(l,t){switch(l){case"keyup":return kh.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function ey(l){return l=l.detail,typeof l==="object"&&"data"in l?l.data:null}var Pu=!1;function lg(l,t){switch(l){case"compositionend":return ey(t);case"keypress":if(t.which!==32)return null;return m1=!0,y1;case"textInput":return l=t.data,l===y1&&m1?null:l;default:return null}}function tg(l,t){if(Pu)return l==="compositionend"||!Qi&&ny(l,t)?(l=uy(),ge=Gi=rt=null,Pu=!1,l):null;switch(l){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return ay&&t.locale!=="ko"?null:t.data;default:return null}}var ug={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function d1(l){var t=l&&l.nodeName&&l.nodeName.toLowerCase();return t==="input"?!!ug[l.type]:t==="textarea"?!0:!1}function fy(l,t,u,a){ku?va?va.push(a):va=[a]:ku=a,t=nf(t,"onChange"),0<t.length&&(u=new yf("onChange","change",null,u,a),l.push({event:u,listeners:t}))}var un=null,Tn=null;function ag(l){td(l,0)}function df(l){var t=Fa(l);if($v(t))return l}function h1(l,t){if(l==="change")return t}var cy=!1;if(Ut){if(Ut){if($a="oninput"in document,!$a)Se=document.createElement("div"),Se.setAttribute("oninput","return;"),$a=typeof Se.oninput==="function";Wa=$a}else Wa=!1;cy=Wa&&(!document.documentMode||9<document.documentMode)}var Wa,$a,Se;function g1(){un&&(un.detachEvent("onpropertychange",iy),Tn=un=null)}function iy(l){if(l.propertyName==="value"&&df(Tn)){var t=[];fy(t,Tn,l,Yi(l)),ty(ag,t)}}function ng(l,t,u){l==="focusin"?(g1(),un=t,Tn=u,un.attachEvent("onpropertychange",iy)):l==="focusout"&&g1()}function eg(l){if(l==="selectionchange"||l==="keyup"||l==="keydown")return df(Tn)}function fg(l,t){if(l==="click")return df(t)}function cg(l,t){if(l==="input"||l==="change")return df(t)}function ig(l,t){return l===t&&(l!==0||1/l===1/t)||l!==l&&t!==t}var xl=typeof Object.is==="function"?Object.is:ig;function zn(l,t){if(xl(l,t))return!0;if(typeof l!=="object"||l===null||typeof t!=="object"||t===null)return!1;var u=Object.keys(l),a=Object.keys(t);if(u.length!==a.length)return!1;for(a=0;a<u.length;a++){var n=u[a];if(!Dc.call(t,n)||!xl(l[n],t[n]))return!1}return!0}function Cc(l){if(l=l||(typeof document<"u"?document:void 0),typeof l>"u")return null;try{return l.activeElement||l.body}catch(t){return l.body}}function o1(l){for(;l&&l.firstChild;)l=l.firstChild;return l}function S1(l,t){var u=o1(l);l=0;for(var a;u;){if(u.nodeType===3){if(a=l+u.textContent.length,l<=t&&a>=t)return{node:u,offset:t-l};l=a}l:{for(;u;){if(u.nextSibling){u=u.nextSibling;break l}u=u.parentNode}u=void 0}u=o1(u)}}function vy(l,t){return l&&t?l===t?!0:l&&l.nodeType===3?!1:t&&t.nodeType===3?vy(l,t.parentNode):("contains"in l)?l.contains(t):l.compareDocumentPosition?!!(l.compareDocumentPosition(t)&16):!1:!1}function yy(l){l=l!=null&&l.ownerDocument!=null&&l.ownerDocument.defaultView!=null?l.ownerDocument.defaultView:window;for(var t=Cc(l.document);t instanceof l.HTMLIFrameElement;){try{var u=typeof t.contentWindow.location.href==="string"}catch(a){u=!1}if(u)l=t.contentWindow;else break;t=Cc(l.document)}return t}function Vi(l){var t=l&&l.nodeName&&l.nodeName.toLowerCase();return t&&(t==="input"&&(l.type==="text"||l.type==="search"||l.type==="tel"||l.type==="url"||l.type==="password")||t==="textarea"||l.contentEditable==="true")}var vg=Ut&&"documentMode"in document&&11>=document.documentMode,la=null,Rc=null,an=null,Bc=!1;function T1(l,t,u){var a=u.window===u?u.document:u.nodeType===9?u:u.ownerDocument;Bc||la==null||la!==Cc(a)||(a=la,("selectionStart"in a)&&Vi(a)?a={start:a.selectionStart,end:a.selectionEnd}:(a=(a.ownerDocument&&a.ownerDocument.defaultView||window).getSelection(),a={anchorNode:a.anchorNode,anchorOffset:a.anchorOffset,focusNode:a.focusNode,focusOffset:a.focusOffset}),an&&zn(an,a)||(an=a,a=nf(Rc,"onSelect"),0<a.length&&(t=new yf("onSelect","select",null,t,u),l.push({event:t,listeners:a}),t.target=la)))}function ou(l,t){var u={};return u[l.toLowerCase()]=t.toLowerCase(),u["Webkit"+l]="webkit"+t,u["Moz"+l]="moz"+t,u}var ta={animationend:ou("Animation","AnimationEnd"),animationiteration:ou("Animation","AnimationIteration"),animationstart:ou("Animation","AnimationStart"),transitionrun:ou("Transition","TransitionRun"),transitionstart:ou("Transition","TransitionStart"),transitioncancel:ou("Transition","TransitionCancel"),transitionend:ou("Transition","TransitionEnd")},Wf={},my={};Ut&&(my=document.createElement("div").style,("AnimationEvent"in window)||(delete ta.animationend.animation,delete ta.animationiteration.animation,delete ta.animationstart.animation),("TransitionEvent"in window)||delete ta.transitionend.transition);function Vu(l){if(Wf[l])return Wf[l];if(!ta[l])return l;var t=ta[l],u;for(u in t)if(t.hasOwnProperty(u)&&u in my)return Wf[l]=t[u];return l}var dy=Vu("animationend"),hy=Vu("animationiteration"),gy=Vu("animationstart"),yg=Vu("transitionrun"),mg=Vu("transitionstart"),dg=Vu("transitioncancel"),oy=Vu("transitionend"),Sy=new Map,qc="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");qc.push("scrollEnd");function nt(l,t){Sy.set(l,t),Qu(t,[l])}var hg=0;function st(l,t){if(l.name!=null&&l.name!=="auto")return l.name;if(t.autoName!==null)return t.autoName;l=at.identifierPrefix;var u=hg++;return l="_"+l+"t_"+u.toString(32)+"_",t.autoName=l}function z1(l){if(l==null||typeof l==="string")return l;var t=null,u=Sa;if(u!==null)for(var a=0;a<u.length;a++){var n=l[u[a]];if(n!=null){if(n==="none")return"none";t=t==null?n:t+(" "+n)}}return t==null?l.default:t}function Yt(l,t){return l=z1(l),t=z1(t),t==null?l==="auto"?null:l:t==="auto"?null:t}var Qe=typeof reportError==="function"?reportError:function(l){if(typeof window==="object"&&typeof window.ErrorEvent==="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof l==="object"&&l!==null&&typeof l.message==="string"?String(l.message):String(l),error:l});if(!window.dispatchEvent(t))return}else if(typeof process==="object"&&typeof process.emit==="function"){process.emit("uncaughtException",l);return}console.error(l)},pl=[],ua=0,Zi=0;function hf(){for(var l=ua,t=Zi=ua=0;t<l;){var u=pl[t];pl[t++]=null;var a=pl[t];pl[t++]=null;var n=pl[t];pl[t++]=null;var e=pl[t];if(pl[t++]=null,a!==null&&n!==null){var f=a.pending;f===null?n.next=n:(n.next=f.next,f.next=n),a.pending=n}e!==0&&Ty(u,n,e)}}function gf(l,t,u,a){pl[ua++]=l,pl[ua++]=t,pl[ua++]=u,pl[ua++]=a,Zi|=a,l.lanes|=a,l=l.alternate,l!==null&&(l.lanes|=a)}function ji(l,t,u,a){return gf(l,t,u,a),Ve(l)}function Zu(l,t){return gf(l,null,null,t),Ve(l)}function Ty(l,t,u){l.lanes|=u;var a=l.alternate;a!==null&&(a.lanes|=u);for(var n=!1,e=l.return;e!==null;)e.childLanes|=u,a=e.alternate,a!==null&&(a.childLanes|=u),e.tag===22&&(l=e.stateNode,l===null||l._visibility&1||(n=!0)),l=e,e=e.return;return l.tag===3?(e=l.stateNode,n&&t!==null&&(n=31-Zl(u),l=e.hiddenUpdates,a=l[n],a===null?l[n]=[t]:a.push(t),t.lane=u|536870912),e):null}function Ve(l){if(50<gn)throw gn=0,Me=null,Error(z(185));for(var t=l.return;t!==null;)l=t,t=l.return;return l.tag===3?l.stateNode:null}var aa={};function gg(l,t,u,a){this.tag=l,this.key=u,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=a,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function sl(l,t,u,a){return new gg(l,t,u,a)}function xi(l){return l=l.prototype,!(!l||!l.isReactComponent)}function Dt(l,t){var u=l.alternate;return u===null?(u=sl(l.tag,t,l.key,l.mode),u.elementType=l.elementType,u.type=l.type,u.stateNode=l.stateNode,u.alternate=l,l.alternate=u):(u.pendingProps=t,u.type=l.type,u.flags=0,u.subtreeFlags=0,u.deletions=null),u.flags=l.flags&1206910976,u.childLanes=l.childLanes,u.lanes=l.lanes,u.child=l.child,u.memoizedProps=l.memoizedProps,u.memoizedState=l.memoizedState,u.updateQueue=l.updateQueue,t=l.dependencies,u.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},u.sibling=l.sibling,u.index=l.index,u.ref=l.ref,u.refCleanup=l.refCleanup,u}function zy(l,t){l.flags&=1206910978;var u=l.alternate;return u===null?(l.childLanes=0,l.lanes=t,l.child=null,l.subtreeFlags=0,l.memoizedProps=null,l.memoizedState=null,l.updateQueue=null,l.dependencies=null,l.stateNode=null):(l.childLanes=u.childLanes,l.lanes=u.lanes,l.child=u.child,l.subtreeFlags=0,l.deletions=null,l.memoizedProps=u.memoizedProps,l.memoizedState=u.memoizedState,l.updateQueue=u.updateQueue,l.type=u.type,t=u.dependencies,l.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),l}function Te(l,t,u,a,n,e){var f=0;if(a=l,typeof a==="function")xi(a)&&(f=1);else if(typeof a==="string")f=xo(l,u,ot.current)?26:l==="html"||l==="head"||l==="body"?27:5;else l:switch(a){case Ec:return l=sl(31,u,t,n),l.elementType=Ec,l.lanes=e,l;case $u:return _u(u.children,n,e,t);case Gv:f=8,n|=24;break;case Tc:return l=sl(12,u,t,n|2),l.elementType=Tc,l.lanes=e,l;case zc:return l=sl(13,u,t,n),l.elementType=zc,l.lanes=e,l;case bc:return l=sl(19,u,t,n),l.elementType=bc,l.lanes=e,l;case th:case Oc:return l=n|32,l=sl(30,u,t,l),l.elementType=Oc,l.lanes=e,l.stateNode={autoName:null,paired:null,clones:null,ref:null},l;default:if(typeof a==="object"&&a!==null)switch(a.$$typeof){case mt:f=10;break l;case Xv:f=9;break l;case si:f=11;break l;case Hi:f=14;break l;case Lt:f=16,a=null;break l}f=29,u=Error(z(130,l===null?"null":typeof l,"")),a=null}return t=sl(f,u,t,n),t.elementType=l,t.type=a,t.lanes=e,t}function _u(l,t,u,a){return l=sl(7,l,a,t),l.lanes=u,l}function $f(l,t,u){return l=sl(6,l,null,t),l.lanes=u,l}function by(l){var t=sl(18,null,null,0);return t.stateNode=l,t}function If(l,t,u){return t=sl(4,l.children!==null?l.children:[],l.key,t),t.lanes=u,t.stateNode={containerInfo:l.containerInfo,pendingChildren:null,implementation:l.implementation},t}var b1=new WeakMap;function Wl(l,t){if(typeof l==="object"&&l!==null){var u=b1.get(l);if(u!==void 0)return u;return t={value:l,source:t,stack:I0(t)},b1.set(l,t),t}return{value:l,source:t,stack:I0(t)}}var na=[],ea=0,Ze=null,bn=0,rl=[],wl=0,cu=null,ht=1,gt="";function At(l,t){na[ea++]=bn,na[ea++]=Ze,Ze=l,bn=t}function Ey(l,t,u){rl[wl++]=ht,rl[wl++]=gt,rl[wl++]=cu,cu=l;var a=ht;l=gt;var n=32-Zl(a)-1;a&=~(1<<n),u+=1;var e=32-Zl(t)+n;if(30<e){var f=n-n%5;e=(a&(1<<f)-1).toString(32),a>>=f,n-=f,ht=1<<32-Zl(t)+n|u<<n|a,gt=e+l}else ht=1<<e|u<<n|a,gt=l}function of(l){l.return!==null&&(At(l,1),Ey(l,1,0))}function Li(l){for(;l===Ze;)Ze=na[--ea],na[ea]=null,bn=na[--ea],na[ea]=null;for(;l===cu;)cu=rl[--wl],rl[wl]=null,gt=rl[--wl],rl[wl]=null,ht=rl[--wl],rl[wl]=null}function Oy(l,t){rl[wl++]=ht,rl[wl++]=gt,rl[wl++]=cu,ht=t.id,gt=t.overflow,cu=l}var vl=null,J=null,U=!1,kt=null,$l=!1,Yc=Error(z(519));function iu(l){var t=Error(z(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw En(Wl(t,l)),Yc}function E1(l){var{stateNode:t,type:u,memoizedProps:a}=l;switch(t[ml]=l,t[Rl]=a,u){case"dialog":s("cancel",t),s("close",t);break;case"iframe":case"object":case"embed":s("load",t);break;case"video":case"audio":for(u=0;u<_n.length;u++)s(_n[u],t);break;case"source":s("error",t);break;case"img":case"image":case"link":s("error",t),s("load",t);break;case"details":s("toggle",t);break;case"input":s("invalid",t),Iv(t,a.value,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name,!0);break;case"select":s("invalid",t);break;case"textarea":s("invalid",t),Pv(t,a.value,a.defaultValue,a.children)}u=a.children,typeof u!=="string"&&typeof u!=="number"&&typeof u!=="bigint"||t.textContent===""+u||a.suppressHydrationWarning===!0||ad(t.textContent,u)?(a.popover!=null&&(s("beforetoggle",t),s("toggle",t)),a.onScroll!=null&&s("scroll",t),a.onScrollEnd!=null&&s("scrollend",t),a.onClick!=null&&(t.onclick=dt),t=!0):t=!1,t||iu(l,!0)}function je(l){for(vl=l.return;vl;)switch(vl.tag){case 5:case 31:case 13:$l=!1;return;case 27:case 3:$l=!0;return;default:vl=vl.return}}function Ku(l){if(l!==vl)return!1;if(!U)return je(l),U=!0,!1;var t=l.tag,u;if(u=t!==3&&t!==27){if(u=t===5)u=l.type,u=!(u!=="form"&&u!=="button")||Ei(l.type,l.memoizedProps);u=!u}if(u&&J&&iu(l),je(l),t===13){if(l=l.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(z(317));J=gv(l)}else if(t===31){if(l=l.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(z(317));J=gv(l)}else t===27?(t=J,hu(l.type)?(l=_i,_i=null,J=l):J=t):J=vl?Il(l.stateNode.nextSibling):null;return!0}function su(){J=vl=null,U=!1}function kf(){var l=kt;return l!==null&&(Ml===null?Ml=l:Ml.push.apply(Ml,l),kt=null),l}function En(l){kt===null?kt=[l]:kt.push(l)}var Gc=zt(null),ju=null,_t=null;function wt(l,t,u){p(Gc,t._currentValue),t._currentValue=u}function Mt(l){l._currentValue=Gc.current,hl(Gc)}function ze(l,t,u){for(;l!==null;){var a=l.alternate;if((l.childLanes&t)!==t?(l.childLanes|=t,a!==null&&(a.childLanes|=t)):a!==null&&(a.childLanes&t)!==t&&(a.childLanes|=t),l===u)break;l=l.return}}function Xc(l,t,u,a){var n=l.child;n!==null&&(n.return=l);for(;n!==null;){var e=n.dependencies;if(e!==null){var f=n.child;e=e.firstContext;l:for(;e!==null;){var c=e;e=n;for(var i=0;i<t.length;i++)if(c.context===t[i]){e.lanes|=u,c=e.alternate,c!==null&&(c.lanes|=u),ze(e.return,u,l),a||(f=null);break l}e=c.next}}else if(n.tag===18){if(f=n.return,f===null)throw Error(z(341));f.lanes|=u,e=f.alternate,e!==null&&(e.lanes|=u),ze(f,u,l),f=null}else n.tag===13&&n.memoizedState!==null&&n.memoizedState.dehydrated===null?(n.lanes|=u,f=n.alternate,f!==null&&(f.lanes|=u),ze(n.return,u,l),f=n.child,f=f!==null?f.sibling:null):f=n.child;if(f!==null)f.return=n;else for(f=n;f!==null;){if(f===l){f=null;break}if(n=f.sibling,n!==null){n.return=f.return,f=n;break}f=f.return}n=f}}function Hu(l,t,u,a){l=null;for(var n=t,e=!1;n!==null;){if(!e){if((n.flags&524288)!==0)e=!0;else if((n.flags&262144)!==0)break}if(n.tag===10){var f=n.alternate;if(f===null)throw Error(z(387));if(f=f.memoizedProps,f!==null){var c=n.type;xl(n.pendingProps.value,f.value)||(l!==null?l.push(c):l=[c])}}else if(n===Be.current){if(f=n.alternate,f===null)throw Error(z(387));f.memoizedState.memoizedState!==n.memoizedState.memoizedState&&(l!==null?l.push(Ua):l=[Ua])}n=n.return}return l!==null&&Xc(t,l,u,a),t.flags|=262144,l!==null}function xe(l){for(l=l.firstContext;l!==null;){if(!xl(l.context._currentValue,l.memoizedValue))return!0;l=l.next}return!1}function Cu(l){ju=l,_t=null,l=l.dependencies,l!==null&&(l.firstContext=null)}function dl(l){return Ny(ju,l)}function te(l,t){return ju===null&&Cu(l),Ny(l,t)}function Ny(l,t){var u=t._currentValue;if(t={context:t,memoizedValue:u,next:null},_t===null){if(l===null)throw Error(z(308));_t=t,l.dependencies={lanes:0,firstContext:t},l.flags|=524288}else _t=_t.next=t;return u}var og=typeof AbortController<"u"?AbortController:function(){var l=[],t=this.signal={aborted:!1,addEventListener:function(u,a){l.push(a)}};this.abort=function(){t.aborted=!0,l.forEach(function(u){return u()})}},{unstable_scheduleCallback:Sg,unstable_NormalPriority:Tg}=el,tl={$$typeof:mt,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function Ki(){return{controller:new og,data:new Map,refCount:0}}function Qn(l){l.refCount--,l.refCount===0&&Sg(Tg,function(){l.controller.abort()})}function O1(l,t){if((l.pendingLanes&4194048)!==0){var u=l.transitionTypes;u===null&&(u=l.transitionTypes=[]);for(l=0;l<t.length;l++){var a=t[l];u.indexOf(a)===-1&&u.push(a)}}}var Ia=null;function zg(l){var t=l.transitionTypes;return l.transitionTypes=null,t}var nn=null,Qc=0,Ru=0,ya=null;function bg(l,t){if(nn===null){var u=nn=[];Qc=0,Ru=T0(),ya={status:"pending",value:void 0,then:function(a){u.push(a)}}}return Qc++,t.then(N1,N1),t}function N1(){if(--Qc===0&&(Ia=null,nn!==null)){ya!==null&&(ya.status="fulfilled");var l=nn;nn=null,Ru=0,ya=null;for(var t=0;t<l.length;t++)(0,l[t])()}}function Eg(l,t){var u=[],a={status:"pending",value:null,reason:null,then:function(n){u.push(n)}};return l.then(function(){a.status="fulfilled",a.value=t;for(var n=0;n<u.length;n++)(0,u[n])(t)},function(n){a.status="rejected",a.reason=n;for(n=0;n<u.length;n++)(0,u[n])(void 0)}),a}var A1=_.S;_.S=function(l,t){if(jm=Ql(),typeof t==="object"&&t!==null&&typeof t.then==="function"&&bg(l,t),Ia!==null)for(var u=_a;u!==null;)O1(u,Ia),u=u.next;if(u=l.types,u!==null){for(var a=_a;a!==null;)O1(a,u),a=a.next;if(Ru!==0){a=Ia,a===null&&(a=Ia=[]);for(var n=0;n<u.length;n++){var e=u[n];a.indexOf(e)===-1&&a.push(e)}}}A1!==null&&A1(l,t)};var Du=zt(null);function Ji(){var l=Du.current;return l!==null?l:x.pooledCache}function be(l,t){t===null?p(Du,Du.current):p(Du,t.pool)}function Ay(){var l=Ji();return l===null?null:{parent:tl._currentValue,pool:l}}var Ba=Error(z(460)),pi=Error(z(474)),Sf=Error(z(542)),Le={then:function(){}};function _1(l){return l=l.status,l==="fulfilled"||l==="rejected"}function _y(l,t,u){switch(u=l[u],u===void 0?l.push(t):u!==t&&(t.then(dt,dt),t=u),t.status){case"fulfilled":return t.value;case"rejected":if(l=t.reason,M1(l),l===void 0&&!("reason"in t))throw Error(z(600));throw l;default:if(typeof t.status==="string")t.then(dt,dt);else{if(l=x,l!==null&&100<l.shellSuspendCounter)throw Error(z(482));l=t,l.status="pending",l.then(function(a){if(t.status==="pending"){var n=t;n.status="fulfilled",n.value=a}},function(a){if(t.status==="pending"){var n=t;n.status="rejected",n.reason=a}})}switch(t.status){case"fulfilled":return t.value;case"rejected":throw l=t.reason,M1(l),l}throw Mu=t,Ba}}function bu(l){try{var t=l._init;return t(l._payload)}catch(u){if(u!==null&&typeof u==="object"&&typeof u.then==="function")throw Mu=u,Ba;throw u}}var Mu=null;function D1(){if(Mu===null)throw Error(z(459));var l=Mu;return Mu=null,l}function M1(l){if(l===Ba||l===Sf)throw Error(z(483))}var ma=null,On=0;function ue(l){var t=On;return On+=1,ma===null&&(ma=[]),_y(ma,l,t)}function Zt(l,t){t=t.props.ref,l.ref=t!==void 0?t:null}function ae(l,t){if(t.$$typeof===lh)throw Error(z(525));throw l=Object.prototype.toString.call(t),Error(z(31,l==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":l))}function Dy(l){function t(d,v){if(l){var h=d.deletions;h===null?(d.deletions=[v],d.flags|=16):h.push(v)}}function u(d,v){if(!l)return null;for(;v!==null;)t(d,v),v=v.sibling;return null}function a(d){for(var v=new Map;d!==null;)d.key===null?v.set(d.index,d):v.set(d.key,d),d=d.sibling;return v}function n(d,v){return d=Dt(d,v),d.index=0,d.sibling=null,d}function e(d,v,h){if(d.index=h,!l)return d.flags|=1048576,v;if(h=d.alternate,h!==null)return h=h.index,h<v?(d.flags|=2,v):h;return d.flags|=134217730,v}function f(d){return l&&d.alternate===null&&(d.flags|=134217730),d}function c(d,v,h,S){if(v===null||v.tag!==6)return v=$f(h,d.mode,S),v.return=d,v;return v=n(v,h),v.return=d,v}function i(d,v,h,S){var E=h.type;if(E===$u)return d=o(d,v,h.props.children,S,h.key),Zt(d,h),d;if(v!==null&&(v.elementType===E||typeof E==="object"&&E!==null&&E.$$typeof===Lt&&bu(E)===v.type))return v=n(v,h.props),Zt(v,h),v.return=d,v;return v=Te(h.type,h.key,h.props,null,d.mode,S),Zt(v,h),v.return=d,v}function m(d,v,h,S){if(v===null||v.tag!==4||v.stateNode.containerInfo!==h.containerInfo||v.stateNode.implementation!==h.implementation)return v=If(h,d.mode,S),v.return=d,v;return v=n(v,h.children||[]),v.return=d,v}function o(d,v,h,S,E){if(v===null||v.tag!==7)return v=_u(h,d.mode,S,E),v.return=d,v;return v=n(v,h),v.return=d,v}function T(d,v,h){if(typeof v==="string"&&v!==""||typeof v==="number"||typeof v==="bigint")return v=$f(""+v,d.mode,h),v.return=d,v;if(typeof v==="object"&&v!==null){switch(v.$$typeof){case Wn:return h=Te(v.type,v.key,v.props,null,d.mode,h),Zt(h,v),h.return=d,h;case ra:return v=If(v,d.mode,h),v.return=d,v;case Lt:return v=bu(v),T(d,v,h)}if(wa(v)||xa(v))return v=_u(v,d.mode,h,null),v.return=d,v;if(typeof v.then==="function")return T(d,ue(v),h);if(v.$$typeof===mt)return T(d,te(d,v),h);ae(d,v)}return null}function y(d,v,h,S){var E=v!==null?v.key:null;if(typeof h==="string"&&h!==""||typeof h==="number"||typeof h==="bigint")return E!==null?null:c(d,v,""+h,S);if(typeof h==="object"&&h!==null){switch(h.$$typeof){case Wn:return h.key===E?i(d,v,h,S):null;case ra:return h.key===E?m(d,v,h,S):null;case Lt:return h=bu(h),y(d,v,h,S)}if(wa(h)||xa(h))return E!==null?null:o(d,v,h,S,null);if(typeof h.then==="function")return y(d,v,ue(h),S);if(h.$$typeof===mt)return y(d,v,te(d,h),S);ae(d,h)}return null}function g(d,v,h,S,E){if(typeof S==="string"&&S!==""||typeof S==="number"||typeof S==="bigint")return d=d.get(h)||null,c(v,d,""+S,E);if(typeof S==="object"&&S!==null){switch(S.$$typeof){case Wn:return d=d.get(S.key===null?h:S.key)||null,i(v,d,S,E);case ra:return d=d.get(S.key===null?h:S.key)||null,m(v,d,S,E);case Lt:return S=bu(S),g(d,v,h,S,E)}if(wa(S)||xa(S))return d=d.get(h)||null,o(v,d,S,E,null);if(typeof S.then==="function")return g(d,v,h,ue(S),E);if(S.$$typeof===mt)return g(d,v,h,te(v,S),E);ae(v,S)}return null}function b(d,v,h,S){for(var E=null,C=null,N=v,A=v=0,P=null;N!==null&&A<h.length;A++){N.index>A?(P=N,N=null):P=N.sibling;var B=y(d,N,h[A],S);if(B===null){N===null&&(N=P);break}l&&N&&B.alternate===null&&t(d,N),v=e(B,v,A),C===null?E=B:C.sibling=B,C=B,N=P}if(A===h.length)return u(d,N),U&&At(d,A),E;if(N===null){for(;A<h.length;A++)N=T(d,h[A],S),N!==null&&(v=e(N,v,A),C===null?E=N:C.sibling=N,C=N);return U&&At(d,A),E}for(N=a(N);A<h.length;A++)P=g(N,d,A,h[A],S),P!==null&&(l&&(B=P.alternate,B!==null&&N.delete(B.key===null?A:B.key)),v=e(P,v,A),C===null?E=P:C.sibling=P,C=P);return l&&N.forEach(function(Xt){return t(d,Xt)}),U&&At(d,A),E}function O(d,v,h,S){if(h==null)throw Error(z(151));for(var E=null,C=null,N=v,A=v=0,P=null,B=h.next();N!==null&&!B.done;A++,B=h.next()){N.index>A?(P=N,N=null):P=N.sibling;var Xt=y(d,N,B.value,S);if(Xt===null){N===null&&(N=P);break}l&&N&&Xt.alternate===null&&t(d,N),v=e(Xt,v,A),C===null?E=Xt:C.sibling=Xt,C=Xt,N=P}if(B.done)return u(d,N),U&&At(d,A),E;if(N===null){for(;!B.done;A++,B=h.next())B=T(d,B.value,S),B!==null&&(v=e(B,v,A),C===null?E=B:C.sibling=B,C=B);return U&&At(d,A),E}for(N=a(N);!B.done;A++,B=h.next())B=g(N,d,A,B.value,S),B!==null&&(l&&(P=B.alternate,P!==null&&N.delete(P.key===null?A:P.key)),v=e(B,v,A),C===null?E=B:C.sibling=B,C=B);return l&&N.forEach(function(Gd){return t(d,Gd)}),U&&At(d,A),E}function D(d,v,h,S){if(typeof h==="object"&&h!==null&&h.type===$u&&h.key===null&&h.props.ref===void 0&&(h=h.props.children),typeof h==="object"&&h!==null){switch(h.$$typeof){case Wn:l:{for(var E=h.key;v!==null;){if(v.key===E){if(E=h.type,E===$u){if(v.tag===7){u(d,v.sibling),S=n(v,h.props.children),Zt(S,h),S.return=d,d=S;break l}}else if(v.elementType===E||typeof E==="object"&&E!==null&&E.$$typeof===Lt&&bu(E)===v.type){u(d,v.sibling),S=n(v,h.props),Zt(S,h),S.return=d,d=S;break l}u(d,v);break}else t(d,v);v=v.sibling}h.type===$u?(S=_u(h.props.children,d.mode,S,h.key),Zt(S,h),S.return=d,d=S):(S=Te(h.type,h.key,h.props,null,d.mode,S),Zt(S,h),S.return=d,d=S)}return f(d);case ra:l:{for(E=h.key;v!==null;){if(v.key===E)if(v.tag===4&&v.stateNode.containerInfo===h.containerInfo&&v.stateNode.implementation===h.implementation){u(d,v.sibling),S=n(v,h.children||[]),S.return=d,d=S;break l}else{u(d,v);break}else t(d,v);v=v.sibling}S=If(h,d.mode,S),S.return=d,d=S}return f(d);case Lt:return h=bu(h),D(d,v,h,S)}if(wa(h))return b(d,v,h,S);if(xa(h)){if(E=xa(h),typeof E!=="function")throw Error(z(150));return h=E.call(h),O(d,v,h,S)}if(typeof h.then==="function")return D(d,v,ue(h),S);if(h.$$typeof===mt)return D(d,v,te(d,h),S);ae(d,h)}return typeof h==="string"&&h!==""||typeof h==="number"||typeof h==="bigint"?(h=""+h,v!==null&&v.tag===6?(u(d,v.sibling),S=n(v,h),S.return=d,d=S):(u(d,v),S=$f(h,d.mode,S),S.return=d,d=S),f(d)):u(d,v)}return function(d,v,h,S){try{On=0;var E=D(d,v,h,S);return ma=null,E}catch(N){if(N===Ba||N===Sf)throw N;var C=sl(29,N,null,d.mode);return C.lanes=S,C.return=d,C}finally{}}}var Bu=Dy(!0),My=Dy(!1),Kt=!1;function ri(l){l.updateQueue={baseState:l.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Vc(l,t){l=l.updateQueue,t.updateQueue===l&&(t.updateQueue={baseState:l.baseState,firstBaseUpdate:l.firstBaseUpdate,lastBaseUpdate:l.lastBaseUpdate,shared:l.shared,callbacks:null})}function Pt(l){return{lane:l,tag:0,payload:null,callback:null,next:null}}function lu(l,t,u){var a=l.updateQueue;if(a===null)return null;if(a=a.shared,(Y&2)!==0){var n=a.pending;return n===null?t.next=t:(t.next=n.next,n.next=t),a.pending=t,t=Ve(l),Ty(l,null,u),t}return gf(l,a,t,u),Ve(l)}function en(l,t,u){if(t=t.updateQueue,t!==null&&(t=t.shared,(u&4194048)!==0)){var a=t.lanes;a&=l.pendingLanes,u|=a,t.lanes=u,Kv(l,u)}}function Pf(l,t){var u=l.updateQueue,a=l.alternate;if(a!==null&&(a=a.updateQueue,u===a)){var n=null,e=null;if(u=u.firstBaseUpdate,u!==null){do{var f={lane:u.lane,tag:u.tag,payload:u.payload,callback:null,next:null};e===null?n=e=f:e=e.next=f,u=u.next}while(u!==null);e===null?n=e=t:e=e.next=t}else n=e=t;u={baseState:a.baseState,firstBaseUpdate:n,lastBaseUpdate:e,shared:a.shared,callbacks:a.callbacks},l.updateQueue=u;return}l=u.lastBaseUpdate,l===null?u.firstBaseUpdate=t:l.next=t,u.lastBaseUpdate=t}var Zc=!1;function fn(){if(Zc){var l=ya;if(l!==null)throw l}}function cn(l,t,u,a){Zc=!1;var n=l.updateQueue;Kt=!1;var{firstBaseUpdate:e,lastBaseUpdate:f}=n,c=n.shared.pending;if(c!==null){n.shared.pending=null;var i=c,m=i.next;i.next=null,f===null?e=m:f.next=m,f=i;var o=l.alternate;o!==null&&(o=o.updateQueue,c=o.lastBaseUpdate,c!==f&&(c===null?o.firstBaseUpdate=m:c.next=m,o.lastBaseUpdate=i))}if(e!==null){var T=n.baseState;f=0,o=m=i=null,c=e;do{var y=c.lane&-536870913,g=y!==c.lane;if(g?(R&y)===y:(a&y)===y){y!==0&&y===Ru&&(Zc=!0),o!==null&&(o=o.next={lane:0,tag:c.tag,payload:c.payload,callback:null,next:null});l:{var b=l,O=c;y=t;var D=u;switch(O.tag){case 1:if(b=O.payload,typeof b==="function"){T=b.call(D,T,y);break l}T=b;break l;case 3:b.flags=b.flags&-65537|128;case 0:if(b=O.payload,y=typeof b==="function"?b.call(D,T,y):b,y===null||y===void 0)break l;T=L({},T,y);break l;case 2:Kt=!0}}y=c.callback,y!==null&&(l.flags|=64,g&&(l.flags|=8192),g=n.callbacks,g===null?n.callbacks=[y]:g.push(y))}else g={lane:y,tag:c.tag,payload:c.payload,callback:c.callback,next:null},o===null?(m=o=g,i=T):o=o.next=g,f|=y;if(c=c.next,c===null)if(c=n.shared.pending,c===null)break;else g=c,c=g.next,g.next=null,n.lastBaseUpdate=g,n.shared.pending=null}while(1);o===null&&(i=T),n.baseState=i,n.firstBaseUpdate=m,n.lastBaseUpdate=o,e===null&&(n.shared.lanes=0),mu|=f,l.lanes=f,l.memoizedState=T}}function Uy(l,t){if(typeof l!=="function")throw Error(z(191,l));l.call(t)}function sy(l,t){var u=l.callbacks;if(u!==null)for(l.callbacks=null,l=0;l<u.length;l++)Uy(u[l],t)}var vu=zt(null),Ke=zt(0);function U1(l,t){l=Bt,p(Ke,l),p(vu,t),Bt=l|t.baseLanes}function jc(){p(Ke,Bt),p(vu,vu.current)}function wi(){Bt=Ke.current,hl(vu),hl(Ke)}var Sl=zt(null),bl=null;function tu(l){var t=l.alternate;p(gl,gl.current&1),p(Sl,l),bl===null&&(t===null||vu.current!==null?bl=l:t.memoizedState!==null&&(bl=l))}function xc(l){p(gl,gl.current),p(Sl,l),bl===null&&(bl=l)}function Hy(l){l.tag===22?(p(gl,gl.current),p(Sl,l),bl===null&&(bl=l)):uu()}function uu(){p(gl,gl.current),p(Sl,Sl.current)}function Yl(l){hl(Sl),bl===l&&(bl=null),hl(gl)}var gl=zt(0);function Nn(l,t){p(Sl,Sl.current),p(gl,t)}function Fi(l){hl(gl),hl(Sl),bl===l&&(bl=null)}function Je(l){for(var t=l;t!==null;){if(t.tag===13){var u=t.memoizedState;if(u!==null&&(u=u.dehydrated,u===null||Ai(u)||O0(u)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!=="independent"){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===l)break;for(;t.sibling===null;){if(t.return===null||t.return===l)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var Ht=0,M=null,j=null,ll=null,pe=!1,da=!1,qu=!1,re=0,An=0,ha=null,Og=0;function W(){throw Error(z(321))}function Wi(l,t){if(t===null)return!1;for(var u=0;u<t.length&&u<l.length;u++)if(!xl(l[u],t[u]))return!1;return!0}function $i(l,t,u,a,n,e){return Ht=e,M=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,_.H=l===null||l.memoizedState===null?fm:cm,qu=!1,e=u(a,n),qu=!1,da&&(e=Ry(t,u,a,n)),Cy(l),e}function Cy(l){_.H=we;var t=j!==null&&j.next!==null;if(Ht=0,ll=j=M=null,pe=!1,An=0,ha=null,t)throw Error(z(300));l===null||ul||(l=l.dependencies,l!==null&&xe(l)&&(ul=!0))}function Ry(l,t,u,a){M=l;var n=0;do{if(da&&(ha=null),An=0,da=!1,25<=n)throw Error(z(301));if(n+=1,ll=j=null,l.updateQueue!=null){var e=l.updateQueue;e.lastEffect=null,e.events=null,e.stores=null,e.memoCache!=null&&(e.memoCache.index=0)}_.H=Hg,e=t(u,a)}while(da);return e}function Ng(){var l=_.H,t=l.useState()[0];return t=typeof t.then==="function"?Vn(t):t,l=l.useState()[0],(j!==null?j.memoizedState:null)!==l&&(M.flags|=1024),t}function Ii(){var l=re!==0;return re=0,l}function ki(l,t,u){t.updateQueue=l.updateQueue,t.flags&=-2053,l.lanes&=~u}function Pi(l){if(pe){for(l=l.memoizedState;l!==null;){var t=l.queue;t!==null&&(t.pending=null),l=l.next}pe=!1}Ht=0,ll=j=M=null,da=!1,An=re=0,ha=null}function Al(){var l={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return ll===null?M.memoizedState=ll=l:ll=ll.next=l,ll}function k(){if(j===null){var l=M.alternate;l=l!==null?l.memoizedState:null}else l=j.next;var t=ll===null?M.memoizedState:ll.next;if(t!==null)ll=t,j=l;else{if(l===null){if(M.alternate===null)throw Error(z(467));throw Error(z(310))}j=l,l={memoizedState:j.memoizedState,baseState:j.baseState,baseQueue:j.baseQueue,queue:j.queue,next:null},ll===null?M.memoizedState=ll=l:ll=ll.next=l}return ll}function Tf(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Vn(l){var t=An;return An+=1,ha===null&&(ha=[]),l=_y(ha,l,t),t=M,(ll===null?t.memoizedState:ll.next)===null&&(t=t.alternate,_.H=t===null||t.memoizedState===null?fm:cm),l}function zf(l){if(l!==null&&typeof l==="object"){if(typeof l.then==="function")return Vn(l);if(l.$$typeof===ah)return;if(l.$$typeof===mt)return dl(l)}throw Error(z(438,String(l)))}function l0(l){var t=null,u=M.updateQueue;if(u!==null&&(t=u.memoCache),t==null){var a=M.alternate;a!==null&&(a=a.updateQueue,a!==null&&(a=a.memoCache,a!=null&&(t={data:a.data.map(function(n){return n.slice()}),index:0})))}if(t==null&&(t={data:[],index:0}),u===null&&(u=Tf(),M.updateQueue=u),u.memoCache=t,u=t.data[t.index],u===void 0)for(u=t.data[t.index]=Array(l),a=0;a<l;a++)u[a]=uh;return t.index++,u}function Ct(l,t){return typeof t==="function"?t(l):t}function Ee(l){var t=k();return t0(t,j,l)}function t0(l,t,u){var a=l.queue;if(a===null)throw Error(z(311));a.lastRenderedReducer=u;var n=l.baseQueue,e=a.pending;if(e!==null){if(n!==null){var f=n.next;n.next=e.next,e.next=f}t.baseQueue=n=e,a.pending=null}if(e=l.baseState,n===null)l.memoizedState=e;else{t=n.next;var c=f=null,i=null,m=t,o=!1;do{var T=m.lane&-536870913;if(T!==m.lane?(R&T)===T:(Ht&T)===T){var y=m.revertLane;if(y===0)i!==null&&(i=i.next={lane:0,revertLane:0,gesture:null,action:m.action,hasEagerState:m.hasEagerState,eagerState:m.eagerState,next:null}),T===Ru&&(o=!0);else if((Ht&y)===y){m=m.next,y===Ru&&(o=!0);continue}else T={lane:0,revertLane:m.revertLane,gesture:null,action:m.action,hasEagerState:m.hasEagerState,eagerState:m.eagerState,next:null},i===null?(c=i=T,f=e):i=i.next=T,M.lanes|=y,mu|=y;T=m.action,qu&&u(e,T),e=m.hasEagerState?m.eagerState:u(e,T)}else y={lane:T,revertLane:m.revertLane,gesture:m.gesture,action:m.action,hasEagerState:m.hasEagerState,eagerState:m.eagerState,next:null},i===null?(c=i=y,f=e):i=i.next=y,M.lanes|=T,mu|=T;m=m.next}while(m!==null&&m!==t);if(i===null?f=e:i.next=c,!xl(e,l.memoizedState)&&(ul=!0,o&&(u=ya,u!==null)))throw u;l.memoizedState=e,l.baseState=f,l.baseQueue=i,a.lastRenderedState=e}return n===null&&(a.lanes=0),[l.memoizedState,a.dispatch]}function lc(l){var t=k(),u=t.queue;if(u===null)throw Error(z(311));u.lastRenderedReducer=l;var{dispatch:a,pending:n}=u,e=t.memoizedState;if(n!==null){u.pending=null;var f=n=n.next;do e=l(e,f.action),f=f.next;while(f!==n);xl(e,t.memoizedState)||(ul=!0),t.memoizedState=e,t.baseQueue===null&&(t.baseState=e),u.lastRenderedState=e}return[e,a]}function By(l,t,u){var a=M,n=k(),e=U;if(e){if(u===void 0)throw Error(z(407));u=u()}else u=t();var f=!xl((j||n).memoizedState,u);if(f&&(n.memoizedState=u,ul=!0),n=n.queue,u0(Gy.bind(null,a,n,l),[l]),l=n.getSnapshot!==t||f||ll!==null&&(ll.memoizedState.tag&1)!==0,Ea(l?9:8,{destroy:void 0},Yy.bind(null,a,n,u,t),null),l){if(a.flags|=2048,x===null)throw Error(z(349));e||(Ht&127)!==0||qy(a,t,u)}return u}function qy(l,t,u){l.flags|=16384,l={getSnapshot:t,value:u},t=M.updateQueue,t===null?(t=Tf(),M.updateQueue=t,t.stores=[l]):(u=t.stores,u===null?t.stores=[l]:u.push(l))}function Yy(l,t,u,a){t.value=u,t.getSnapshot=a,Xy(t)&&Qy(l)}function Gy(l,t,u){return u(function(){Xy(t)&&Qy(l)})}function Xy(l){var t=l.getSnapshot;l=l.value;try{var u=t();return!xl(l,u)}catch(a){return!0}}function Qy(l){var t=Zu(l,2);t!==null&&Hl(t,l,2)}function Lc(l){var t=Al();if(typeof l==="function"){var u=l;if(l=u(),qu){pt(!0);try{u()}finally{pt(!1)}}}return t.memoizedState=t.baseState=l,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ct,lastRenderedState:l},t}function Vy(l,t,u,a){return l.baseState=u,t0(l,j,typeof a==="function"?a:Ct)}function Ag(l,t,u,a,n){if(Ef(l))throw Error(z(485));if(l=t.action,l!==null){var e={payload:n,action:l,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(f){e.listeners.push(f)}};_.T!==null?u(!0):e.isTransition=!1,a(e),u=t.pending,u===null?(e.next=t.pending=e,Zy(t,e)):(e.next=u.next,t.pending=u.next=e)}}function Zy(l,t){var{action:u,payload:a}=t,n=l.state;if(t.isTransition){var e=_.T,f={};f.types=e!==null?e.types:null,_.T=f;try{var c=u(n,a),i=_.S;i!==null&&i(f,c),s1(l,t,c)}catch(m){Kc(l,t,m)}finally{e!==null&&f.types!==null&&(e.types=f.types),_.T=e}}else try{e=u(n,a),s1(l,t,e)}catch(m){Kc(l,t,m)}}function s1(l,t,u){u!==null&&typeof u==="object"&&typeof u.then==="function"?u.then(function(a){H1(l,t,a)},function(a){return Kc(l,t,a)}):H1(l,t,u)}function H1(l,t,u){t.status="fulfilled",t.value=u,jy(t),l.state=u,t=l.pending,t!==null&&(u=t.next,u===t?l.pending=null:(u=u.next,t.next=u,Zy(l,u)))}function Kc(l,t,u){var a=l.pending;if(l.pending=null,a!==null){a=a.next;do t.status="rejected",t.reason=u,jy(t),t=t.next;while(t!==a)}l.action=null}function jy(l){l=l.listeners;for(var t=0;t<l.length;t++)(0,l[t])()}function xy(l,t){return t}function C1(l,t){if(U){var u=x.formState;if(u!==null){l:{var a=M;if(U){if(J){t:{var n=J;for(var e=$l;n.nodeType!==8;){if(!e){n=null;break t}if(n=Il(n.nextSibling),n===null){n=null;break t}}e=n.data,n=e==="F!"||e==="F"?n:null}if(n){J=Il(n.nextSibling),a=n.data==="F!";break l}}iu(a)}a=!1}a&&(t=u[0])}}return u=Al(),u.memoizedState=u.baseState=t,a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:xy,lastRenderedState:t},u.queue=a,u=am.bind(null,M,a),a.dispatch=u,a=Lc(!1),e=f0.bind(null,M,!1,a.queue),a=Al(),n={state:t,dispatch:null,action:l,pending:null},a.queue=n,u=Ag.bind(null,M,n,e,u),n.dispatch=u,a.memoizedState=l,[t,u,!1]}function R1(l){var t=k();return Ly(t,j,l)}function Ly(l,t,u){if(t=t0(l,t,xy)[0],l=Ee(Ct)[0],typeof t==="object"&&t!==null&&typeof t.then==="function")try{var a=Vn(t)}catch(f){if(f===Ba)throw Sf;throw f}else a=t;t=k();var n=t.queue,e=n.dispatch;return u!==t.memoizedState&&(M.flags|=2048,Ea(9,{destroy:void 0},_g.bind(null,n,u),null)),[a,e,l]}function _g(l,t){l.action=t}function B1(l){var t=k(),u=j;if(u!==null)return Ly(t,u,l);k(),t=t.memoizedState,u=k();var a=u.queue.dispatch;return u.memoizedState=l,[t,a,!1]}function Ea(l,t,u,a){return l={tag:l,create:u,deps:a,inst:t,next:null},t=M.updateQueue,t===null&&(t=Tf(),M.updateQueue=t),u=t.lastEffect,u===null?t.lastEffect=l.next=l:(a=u.next,u.next=l,l.next=a,t.lastEffect=l),l}function Ky(){return k().memoizedState}function Oe(l,t,u,a){var n=Al();M.flags|=l,n.memoizedState=Ea(1|t,{destroy:void 0},u,a===void 0?null:a)}function bf(l,t,u,a){var n=k();a=a===void 0?null:a;var e=n.memoizedState.inst;j!==null&&a!==null&&Wi(a,j.memoizedState.deps)?n.memoizedState=Ea(t,e,u,a):(M.flags|=l,n.memoizedState=Ea(1|t,e,u,a))}function q1(l,t){Oe(8390656,8,l,t)}function u0(l,t){bf(2048,8,l,t)}function Dg(l){M.flags|=4;var t=M.updateQueue;if(t===null)t=Tf(),M.updateQueue=t,t.events=[l];else{var u=t.events;u===null?t.events=[l]:u.push(l)}}function Jy(l){var t=k().memoizedState;return Dg({ref:t,nextImpl:l}),function(){if((Y&2)!==0)throw Error(z(440));return t.impl.apply(void 0,arguments)}}function py(l,t){return bf(4,2,l,t)}function ry(l,t){return bf(4,4,l,t)}function wy(l,t){if(typeof t==="function"){l=l();var u=t(l);return function(){typeof u==="function"?u():t(null)}}if(t!==null&&t!==void 0)return l=l(),t.current=l,function(){t.current=null}}function Fy(l,t,u){u=u!==null&&u!==void 0?u.concat([l]):null,bf(4,4,wy.bind(null,t,l),u)}function a0(){}function Wy(l,t){var u=k();t=t===void 0?null:t;var a=u.memoizedState;if(t!==null&&Wi(t,a[1]))return a[0];return u.memoizedState=[l,t],l}function $y(l,t){var u=k();t=t===void 0?null:t;var a=u.memoizedState;if(t!==null&&Wi(t,a[1]))return a[0];if(a=l(),qu){pt(!0);try{l()}finally{pt(!1)}}return u.memoizedState=[a,t],a}function n0(l,t,u){if(u===void 0||(Ht&1073741824)!==0&&(R&261930)===0)return l.memoizedState=t;return l.memoizedState=u,l=Lm(),M.lanes|=l,mu|=l,u}function Iy(l,t,u,a){if(xl(u,t))return u;if(vu.current!==null)return l=n0(l,u,a),xl(l,t)||(ul=!0),l;if((Ht&106)===0||(Ht&1073741824)!==0&&(R&261930)===0)return ul=!0,l.memoizedState=u;return l=Lm(),M.lanes|=l,mu|=l,t}function ky(l,t,u,a,n){var e=G.p;G.p=e!==0&&8>e?e:8;var f=_.T,c={};c.types=f!==null?f.types:null,_.T=c,f0(l,!1,t,u);try{var i=n(),m=_.S;if(m!==null&&m(c,i),i!==null&&typeof i==="object"&&typeof i.then==="function"){var o=Eg(i,a);vn(l,t,o,jl(l))}else vn(l,t,a,jl(l))}catch(T){vn(l,t,{then:function(){},status:"rejected",reason:T},jl())}finally{G.p=e,f!==null&&c.types!==null&&(f.types=c.types),_.T=f}}function Mg(){}function Jc(l,t,u,a){if(l.tag!==5)throw Error(z(476));var n=Py(l).queue;ky(l,n,t,Au,u===null?Mg:function(){return lm(l),u(a)})}function Py(l){var t=l.memoizedState;if(t!==null)return t;t={memoizedState:Au,baseState:Au,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ct,lastRenderedState:Au},next:null};var u={};return t.next={memoizedState:u,baseState:u,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ct,lastRenderedState:u},next:null},l.memoizedState=t,l=l.alternate,l!==null&&(l.memoizedState=t),t}function lm(l){var t=Py(l);t.next===null&&(t=l.alternate.memoizedState),vn(l,t.next.queue,{},jl())}function e0(){return dl(Ua)}function tm(){return k().memoizedState}function um(){return k().memoizedState}function Ug(l){for(var t=l.return;t!==null;){switch(t.tag){case 24:case 3:var u=jl();l=Pt(u);var a=lu(t,l,u);a!==null&&(Hl(a,t,u),en(a,t,u)),t={cache:Ki()},l.payload=t;return}t=t.return}}function sg(l,t,u){var a=jl();u={lane:a,revertLane:0,gesture:null,action:u,hasEagerState:!1,eagerState:null,next:null},Ef(l)?nm(t,u):(u=ji(l,t,u,a),u!==null&&(Hl(u,l,a),em(u,t,a)))}function am(l,t,u){var a=jl();vn(l,t,u,a)}function vn(l,t,u,a){var n={lane:a,revertLane:0,gesture:null,action:u,hasEagerState:!1,eagerState:null,next:null};if(Ef(l))nm(t,n);else{var e=l.alternate;if(l.lanes===0&&(e===null||e.lanes===0)&&(e=t.lastRenderedReducer,e!==null))try{var f=t.lastRenderedState,c=e(f,u);if(n.hasEagerState=!0,n.eagerState=c,xl(c,f))return gf(l,t,n,0),x===null&&hf(),!1}catch(i){}finally{}if(u=ji(l,t,n,a),u!==null)return Hl(u,l,a),em(u,t,a),!0}return!1}function f0(l,t,u,a){if(a={lane:2,revertLane:T0(),gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},Ef(l)){if(t)throw Error(z(479))}else t=ji(l,u,a,2),t!==null&&Hl(t,l,2)}function Ef(l){var t=l.alternate;return l===M||t!==null&&t===M}function nm(l,t){da=pe=!0;var u=l.pending;u===null?t.next=t:(t.next=u.next,u.next=t),l.pending=t}function em(l,t,u){if((u&4194048)!==0){var a=t.lanes;a&=l.pendingLanes,u|=a,t.lanes=u,Kv(l,u)}}var we={readContext:dl,use:zf,useCallback:W,useContext:W,useEffect:W,useImperativeHandle:W,useLayoutEffect:W,useInsertionEffect:W,useMemo:W,useReducer:W,useRef:W,useState:W,useDebugValue:W,useDeferredValue:W,useTransition:W,useSyncExternalStore:W,useId:W,useHostTransitionStatus:W,useFormState:W,useActionState:W,useOptimistic:W,useMemoCache:W,useCacheRefresh:W,useEffectEvent:W},fm={readContext:dl,use:zf,useCallback:function(l,t){return Al().memoizedState=[l,t===void 0?null:t],l},useContext:dl,useEffect:q1,useImperativeHandle:function(l,t,u){u=u!==null&&u!==void 0?u.concat([l]):null,Oe(4194308,4,wy.bind(null,t,l),u)},useLayoutEffect:function(l,t){return Oe(4194308,4,l,t)},useInsertionEffect:function(l,t){Oe(4,2,l,t)},useMemo:function(l,t){var u=Al();t=t===void 0?null:t;var a=l();if(qu){pt(!0);try{l()}finally{pt(!1)}}return u.memoizedState=[a,t],a},useReducer:function(l,t,u){var a=Al();if(u!==void 0){var n=u(t);if(qu){pt(!0);try{u(t)}finally{pt(!1)}}}else n=t;return a.memoizedState=a.baseState=n,l={pending:null,lanes:0,dispatch:null,lastRenderedReducer:l,lastRenderedState:n},a.queue=l,l=l.dispatch=sg.bind(null,M,l),[a.memoizedState,l]},useRef:function(l){var t=Al();return l={current:l},t.memoizedState=l},useState:function(l){l=Lc(l);var t=l.queue,u=am.bind(null,M,t);return t.dispatch=u,[l.memoizedState,u]},useDebugValue:a0,useDeferredValue:function(l,t){var u=Al();return n0(u,l,t)},useTransition:function(){var l=Lc(!1);return l=ky.bind(null,M,l.queue,!0,!1),Al().memoizedState=l,[!1,l]},useSyncExternalStore:function(l,t,u){var a=M,n=Al();if(U){if(u===void 0)throw Error(z(407));u=u()}else{if(u=t(),x===null)throw Error(z(349));(R&127)!==0||qy(a,t,u)}n.memoizedState=u;var e={value:u,getSnapshot:t};return n.queue=e,q1(Gy.bind(null,a,e,l),[l]),a.flags|=2048,Ea(9,{destroy:void 0},Yy.bind(null,a,e,u,t),null),u},useId:function(){var l=Al(),t=x.identifierPrefix;if(U){var u=gt,a=ht;u=(a&~(1<<32-Zl(a)-1)).toString(32)+u,t="_"+t+"R_"+u,u=re++,0<u&&(t+="H"+u.toString(32)),t+="_"}else u=Og++,t="_"+t+"r_"+u.toString(32)+"_";return l.memoizedState=t},useHostTransitionStatus:e0,useFormState:C1,useActionState:C1,useOptimistic:function(l){var t=Al();t.memoizedState=t.baseState=l;var u={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=u,t=f0.bind(null,M,!0,u),u.dispatch=t,[l,t]},useMemoCache:l0,useCacheRefresh:function(){return Al().memoizedState=Ug.bind(null,M)},useEffectEvent:function(l){var t=Al(),u={impl:l};return t.memoizedState=u,function(){if((Y&2)!==0)throw Error(z(440));return u.impl.apply(void 0,arguments)}}},cm={readContext:dl,use:zf,useCallback:Wy,useContext:dl,useEffect:u0,useImperativeHandle:Fy,useInsertionEffect:py,useLayoutEffect:ry,useMemo:$y,useReducer:Ee,useRef:Ky,useState:function(){return Ee(Ct)},useDebugValue:a0,useDeferredValue:function(l,t){var u=k();return Iy(u,j.memoizedState,l,t)},useTransition:function(){var l=Ee(Ct)[0],t=k().memoizedState;return[typeof l==="boolean"?l:Vn(l),t]},useSyncExternalStore:By,useId:tm,useHostTransitionStatus:e0,useFormState:R1,useActionState:R1,useOptimistic:function(l,t){var u=k();return Vy(u,j,l,t)},useMemoCache:l0,useCacheRefresh:um,useEffectEvent:Jy},Hg={readContext:dl,use:zf,useCallback:Wy,useContext:dl,useEffect:u0,useImperativeHandle:Fy,useInsertionEffect:py,useLayoutEffect:ry,useMemo:$y,useReducer:lc,useRef:Ky,useState:function(){return lc(Ct)},useDebugValue:a0,useDeferredValue:function(l,t){var u=k();return j===null?n0(u,l,t):Iy(u,j.memoizedState,l,t)},useTransition:function(){var l=lc(Ct)[0],t=k().memoizedState;return[typeof l==="boolean"?l:Vn(l),t]},useSyncExternalStore:By,useId:tm,useHostTransitionStatus:e0,useFormState:B1,useActionState:B1,useOptimistic:function(l,t){var u=k();if(j!==null)return Vy(u,j,l,t);return u.baseState=l,[l,u.queue.dispatch]},useMemoCache:l0,useCacheRefresh:um,useEffectEvent:Jy};function tc(l,t,u,a){t=l.memoizedState,u=u(a,t),u=u===null||u===void 0?t:L({},t,u),l.memoizedState=u,l.lanes===0&&(l.updateQueue.baseState=u)}var pc={enqueueSetState:function(l,t,u){l=l._reactInternals;var a=jl(),n=Pt(a);n.payload=t,u!==void 0&&u!==null&&(n.callback=u),t=lu(l,n,a),t!==null&&(Hl(t,l,a),en(t,l,a))},enqueueReplaceState:function(l,t,u){l=l._reactInternals;var a=jl(),n=Pt(a);n.tag=1,n.payload=t,u!==void 0&&u!==null&&(n.callback=u),t=lu(l,n,a),t!==null&&(Hl(t,l,a),en(t,l,a))},enqueueForceUpdate:function(l,t){l=l._reactInternals;var u=jl(),a=Pt(u);a.tag=2,t!==void 0&&t!==null&&(a.callback=t),t=lu(l,a,u),t!==null&&(Hl(t,l,u),en(t,l,u))}};function Y1(l,t,u,a,n,e,f){return l=l.stateNode,typeof l.shouldComponentUpdate==="function"?l.shouldComponentUpdate(a,e,f):t.prototype&&t.prototype.isPureReactComponent?!zn(u,a)||!zn(n,e):!0}function G1(l,t,u,a){l=t.state,typeof t.componentWillReceiveProps==="function"&&t.componentWillReceiveProps(u,a),typeof t.UNSAFE_componentWillReceiveProps==="function"&&t.UNSAFE_componentWillReceiveProps(u,a),t.state!==l&&pc.enqueueReplaceState(t,t.state,null)}function Yu(l,t){var u=t;if("ref"in t){u={};for(var a in t)a!=="ref"&&(u[a]=t[a])}if(l=l.defaultProps){u===t&&(u=L({},u));for(var n in l)u[n]===void 0&&(u[n]=l[n])}return u}function im(l){Qe(l)}function vm(l){console.error(l)}function ym(l){Qe(l)}function Fe(l,t){try{var u=l.onUncaughtError;u(t.value,{componentStack:t.stack})}catch(a){setTimeout(function(){throw a})}}function X1(l,t,u){try{var a=l.onCaughtError;a(u.value,{componentStack:u.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(n){setTimeout(function(){throw n})}}function rc(l,t,u){return u=Pt(u),u.tag=3,u.payload={element:null},u.callback=function(){Fe(l,t)},u}function mm(l){return l=Pt(l),l.tag=3,l}function dm(l,t,u,a){var n=u.type.getDerivedStateFromError;if(typeof n==="function"){var e=a.value;l.payload=function(){return n(e)},l.callback=function(){X1(t,u,a)}}var f=u.stateNode;f!==null&&typeof f.componentDidCatch==="function"&&(l.callback=function(){X1(t,u,a),typeof n!=="function"&&(au===null?au=new Set([this]):au.add(this));var c=a.stack;this.componentDidCatch(a.value,{componentStack:c!==null?c:""})})}function Cg(l,t,u,a,n){if(u.flags|=32768,a!==null&&typeof a==="object"&&typeof a.then==="function"){if(t=u.alternate,t!==null&&Hu(t,u,n,!0),u=Sl.current,u!==null){switch(u.tag){case 31:case 13:case 19:return bl===null?uf():u.alternate===null&&I===0&&(I=3),u.flags&=-257,u.flags|=65536,u.lanes=n,a===Le?u.flags|=16384:(t=u.updateQueue,t===null?u.updateQueue=new Set([a]):t.add(a),ic(l,a,n)),!1;case 22:return u.flags|=65536,a===Le?u.flags|=16384:(t=u.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([a])},u.updateQueue=t):(u=t.retryQueue,u===null?t.retryQueue=new Set([a]):u.add(a)),ic(l,a,n)),!1}throw Error(z(435,u.tag))}return ic(l,a,n),uf(),!1}if(U)return t=Sl.current,t!==null?((t.flags&65536)===0&&(t.flags|=256),t.flags|=65536,t.lanes=n,a!==Yc&&(l=Error(z(422),{cause:a}),En(Wl(l,u)))):(a!==Yc&&(t=Error(z(423),{cause:a}),En(Wl(t,u))),l=l.current.alternate,l.flags|=65536,n&=-n,l.lanes|=n,a=Wl(a,u),n=rc(l.stateNode,a,n),Pf(l,n),I!==4&&(I=2)),!1;var e=Error(z(520),{cause:a});if(e=Wl(e,u),hn===null?hn=[e]:hn.push(e),I!==4&&(I=2),t===null)return!0;a=Wl(a,u),u=t;do{switch(u.tag){case 3:return u.flags|=65536,l=n&-n,u.lanes|=l,l=rc(u.stateNode,a,l),Pf(u,l),!1;case 1:if(t=u.type,e=u.stateNode,(u.flags&128)===0&&(typeof t.getDerivedStateFromError==="function"||e!==null&&typeof e.componentDidCatch==="function"&&(au===null||!au.has(e))))return u.flags|=65536,n&=-n,u.lanes|=n,n=mm(n),dm(n,l,u,a),Pf(u,n),!1;break;case 22:if(u.memoizedState!==null)return u.flags|=65536,!1}u=u.return}while(u!==null);return!1}var c0=Error(z(461)),ul=!1;function al(l,t,u,a){t.child=l===null?My(t,null,u,a):Bu(t,l.child,u,a)}function Q1(l,t,u,a,n){u=u.render;var e=t.ref;if("ref"in a){var f={};for(var c in a)c!=="ref"&&(f[c]=a[c])}else f=a;if(Cu(t),a=$i(l,t,u,f,e,n),c=Ii(),l!==null&&!ul)return ki(l,t,n),Rt(l,t,n);return U&&c&&of(t),t.flags|=1,al(l,t,a,n),t.child}function V1(l,t,u,a,n){if(l===null){var e=u.type;if(typeof e==="function"&&!xi(e)&&e.defaultProps===void 0&&u.compare===null)return t.tag=15,t.type=e,hm(l,t,e,a,n);return l=Te(u.type,null,a,t,t.mode,n),l.ref=t.ref,l.return=t,t.child=l}if(e=l.child,!v0(l,n)){var f=e.memoizedProps;if(u=u.compare,u=u!==null?u:zn,u(f,a)&&l.ref===t.ref)return Rt(l,t,n)}return t.flags|=1,l=Dt(e,a),l.ref=t.ref,l.return=t,t.child=l}function hm(l,t,u,a,n){if(l!==null){var e=l.memoizedProps;if(zn(e,a)&&l.ref===t.ref)if(ul=!1,t.pendingProps=a=e,v0(l,n))(l.flags&131072)!==0&&(ul=!0);else return t.lanes=l.lanes,Rt(l,t,n)}return wc(l,t,u,a,n)}function gm(l,t,u,a){var n=a.children,e=l!==null?l.memoizedState:null;if(l===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),a.mode==="hidden"){if((t.flags&128)!==0){if(e=e!==null?e.baseLanes|u:u,l!==null){a=t.child=l.child;for(n=0;a!==null;)n=n|a.lanes|a.childLanes,a=a.sibling;a=n&~e}else a=0,t.child=null;return Z1(l,t,e,u,a)}if((u&536870912)!==0)t.memoizedState={baseLanes:0,cachePool:null},l!==null&&be(t,e!==null?e.cachePool:null),e!==null?U1(t,e):jc(),Hy(t);else return a=t.lanes=536870912,Z1(l,t,e!==null?e.baseLanes|u:u,u,a)}else e!==null?(be(t,e.cachePool),U1(t,e),uu(),t.memoizedState=null):(l!==null&&be(t,null),jc(),uu());return al(l,t,n,u),t.child}function yn(l,t){return l!==null&&l.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function Z1(l,t,u,a,n){var e=Ji();return e=e===null?null:{parent:tl._currentValue,pool:e},t.memoizedState={baseLanes:u,cachePool:e},l!==null&&be(t,null),jc(),Hy(t),l!==null&&Hu(l,t,a,!0),t.childLanes=n,null}function Ne(l,t){return t=Of({mode:t.mode,children:t.children},l.mode),t.ref=l.ref,l.child=t,t.return=l,t}function j1(l,t,u){return Bu(t,l.child,null,u),l=Ne(t,t.pendingProps),l.flags|=2,Yl(t),t.memoizedState=null,l}function Rg(l,t,u){var a=t.pendingProps,n=(t.flags&128)!==0;if(t.flags&=-129,l===null){if(U){if(a.mode==="hidden")return l=Ne(t,a),t.lanes=536870912,l.memoizedState={baseLanes:0,cachePool:null},yn(null,l);if(xc(t),(l=J)?(l=gd(l,$l),l=l!==null&&l.data==="&"?l:null,l!==null&&(t.memoizedState={dehydrated:l,treeContext:cu!==null?{id:ht,overflow:gt}:null,retryLane:536870912,hydrationErrors:null},u=by(l),u.return=t,t.child=u,vl=t,J=null)):l=null,l===null)throw iu(t);return t.lanes=536870912,null}return Ne(t,a)}var e=l.memoizedState;if(e!==null){var f=e.dehydrated;if(xc(t),n)if(t.flags&256)t.flags&=-257,t=j1(l,t,u);else if(t.memoizedState!==null)t.child=l.child,t.flags|=128,t=null;else throw Error(z(558));else if(ul||Hu(l,t,u,!1),n=(u&l.childLanes)!==0,ul||n){if(vu.current===null){if(a=x,a!==null&&(f=Jv(a,u),f!==0&&f!==e.retryLane))throw e.retryLane=f,Zu(l,f),Hl(a,l,f),c0;uf()}t=j1(l,t,u)}else l=e.treeContext,J=Il(f.nextSibling),vl=t,U=!0,kt=null,$l=!1,l!==null&&Oy(t,l),t=Ne(t,a),t.flags|=134221824;return t}return l=Dt(l.child,{mode:a.mode,children:a.children}),l.ref=t.ref,t.child=l,l.return=t,l}function pu(l,t){var u=t.ref;if(u===null)l!==null&&l.ref!==null&&(t.flags|=4194816);else{if(typeof u!=="function"&&typeof u!=="object")throw Error(z(284));if(l===null||l.ref!==u)t.flags|=4194816}}function wc(l,t,u,a,n){if(Cu(t),u=$i(l,t,u,a,void 0,n),a=Ii(),l!==null&&!ul)return ki(l,t,n),Rt(l,t,n);return U&&a&&of(t),t.flags|=1,al(l,t,u,n),t.child}function x1(l,t,u,a,n,e){if(Cu(t),t.updateQueue=null,u=Ry(t,a,u,n),Cy(l),a=Ii(),l!==null&&!ul)return ki(l,t,e),Rt(l,t,e);return U&&a&&of(t),t.flags|=1,al(l,t,u,e),t.child}function L1(l,t,u,a,n){if(Cu(t),t.stateNode===null){var e=aa,f=u.contextType;typeof f==="object"&&f!==null&&(e=dl(f)),e=new u(a,e),t.memoizedState=e.state!==null&&e.state!==void 0?e.state:null,e.updater=pc,t.stateNode=e,e._reactInternals=t,e=t.stateNode,e.props=a,e.state=t.memoizedState,e.refs={},ri(t),f=u.contextType,e.context=typeof f==="object"&&f!==null?dl(f):aa,e.state=t.memoizedState,f=u.getDerivedStateFromProps,typeof f==="function"&&(tc(t,u,f,a),e.state=t.memoizedState),typeof u.getDerivedStateFromProps==="function"||typeof e.getSnapshotBeforeUpdate==="function"||typeof e.UNSAFE_componentWillMount!=="function"&&typeof e.componentWillMount!=="function"||(f=e.state,typeof e.componentWillMount==="function"&&e.componentWillMount(),typeof e.UNSAFE_componentWillMount==="function"&&e.UNSAFE_componentWillMount(),f!==e.state&&pc.enqueueReplaceState(e,e.state,null),cn(t,a,e,n),fn(),e.state=t.memoizedState),typeof e.componentDidMount==="function"&&(t.flags|=4194308),a=!0}else if(l===null){e=t.stateNode;var c=t.memoizedProps,i=Yu(u,c);e.props=i;var m=e.context,o=u.contextType;f=aa,typeof o==="object"&&o!==null&&(f=dl(o));var T=u.getDerivedStateFromProps;o=typeof T==="function"||typeof e.getSnapshotBeforeUpdate==="function",c=t.pendingProps!==c,o||typeof e.UNSAFE_componentWillReceiveProps!=="function"&&typeof e.componentWillReceiveProps!=="function"||(c||m!==f)&&G1(t,e,a,f),Kt=!1;var y=t.memoizedState;e.state=y,cn(t,a,e,n),fn(),m=t.memoizedState,c||y!==m||Kt?(typeof T==="function"&&(tc(t,u,T,a),m=t.memoizedState),(i=Kt||Y1(t,u,i,a,y,m,f))?(o||typeof e.UNSAFE_componentWillMount!=="function"&&typeof e.componentWillMount!=="function"||(typeof e.componentWillMount==="function"&&e.componentWillMount(),typeof e.UNSAFE_componentWillMount==="function"&&e.UNSAFE_componentWillMount()),typeof e.componentDidMount==="function"&&(t.flags|=4194308)):(typeof e.componentDidMount==="function"&&(t.flags|=4194308),t.memoizedProps=a,t.memoizedState=m),e.props=a,e.state=m,e.context=f,a=i):(typeof e.componentDidMount==="function"&&(t.flags|=4194308),a=!1)}else{e=t.stateNode,Vc(l,t),f=t.memoizedProps,o=Yu(u,f),e.props=o,T=t.pendingProps,y=e.context,m=u.contextType,i=aa,typeof m==="object"&&m!==null&&(i=dl(m)),c=u.getDerivedStateFromProps,(m=typeof c==="function"||typeof e.getSnapshotBeforeUpdate==="function")||typeof e.UNSAFE_componentWillReceiveProps!=="function"&&typeof e.componentWillReceiveProps!=="function"||(f!==T||y!==i)&&G1(t,e,a,i),Kt=!1,y=t.memoizedState,e.state=y,cn(t,a,e,n),fn();var g=t.memoizedState;f!==T||y!==g||Kt||l!==null&&l.dependencies!==null&&xe(l.dependencies)?(typeof c==="function"&&(tc(t,u,c,a),g=t.memoizedState),(o=Kt||Y1(t,u,o,a,y,g,i)||l!==null&&l.dependencies!==null&&xe(l.dependencies))?(m||typeof e.UNSAFE_componentWillUpdate!=="function"&&typeof e.componentWillUpdate!=="function"||(typeof e.componentWillUpdate==="function"&&e.componentWillUpdate(a,g,i),typeof e.UNSAFE_componentWillUpdate==="function"&&e.UNSAFE_componentWillUpdate(a,g,i)),typeof e.componentDidUpdate==="function"&&(t.flags|=4),typeof e.getSnapshotBeforeUpdate==="function"&&(t.flags|=1024)):(typeof e.componentDidUpdate!=="function"||f===l.memoizedProps&&y===l.memoizedState||(t.flags|=4),typeof e.getSnapshotBeforeUpdate!=="function"||f===l.memoizedProps&&y===l.memoizedState||(t.flags|=1024),t.memoizedProps=a,t.memoizedState=g),e.props=a,e.state=g,e.context=i,a=o):(typeof e.componentDidUpdate!=="function"||f===l.memoizedProps&&y===l.memoizedState||(t.flags|=4),typeof e.getSnapshotBeforeUpdate!=="function"||f===l.memoizedProps&&y===l.memoizedState||(t.flags|=1024),a=!1)}return e=a,pu(l,t),a=(t.flags&128)!==0,e||a?(e=t.stateNode,u=a&&typeof u.getDerivedStateFromError!=="function"?null:e.render(),t.flags|=1,l!==null&&a?(t.child=Bu(t,l.child,null,n),t.child=Bu(t,null,u,n)):al(l,t,u,n),t.memoizedState=e.state,l=t.child):l=Rt(l,t,n),l}function K1(l,t,u,a){return su(),t.flags|=256,al(l,t,u,a),t.child}var Fc={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Wc(l){return{baseLanes:l,cachePool:Ay()}}function $c(l,t,u){return l=l!==null?l.childLanes&~u:0,t&&(l|=Xl),l}function om(l,t,u){var a=t.pendingProps,n=!1,e=(t.flags&128)!==0,f;if((f=e)||(f=l!==null&&l.memoizedState===null?!1:(gl.current&2)!==0),f&&(n=!0,t.flags&=-129),f=(t.flags&32)!==0,t.flags&=-33,l===null){if(U){if(n?tu(t):uu(),(l=J)?(l=gd(l,$l),l=l!==null&&l.data!=="&"?l:null,l!==null&&(t.memoizedState={dehydrated:l,treeContext:cu!==null?{id:ht,overflow:gt}:null,retryLane:536870912,hydrationErrors:null},u=by(l),u.return=t,t.child=u,vl=t,J=null)):l=null,l===null)throw iu(t);return O0(l)?t.lanes=32:t.lanes=536870912,null}if(e=a.children,a=a.fallback,n)return uu(),n=t.mode,e=Of({mode:"hidden",children:e},n),a=_u(a,n,u,null),e.return=t,a.return=t,e.sibling=a,t.child=e,a=t.child,a.memoizedState=Wc(u),a.childLanes=$c(l,f,u),t.memoizedState=Fc,yn(null,a);return tu(t),i0(t,e)}var c=l.memoizedState;if(c!==null){var i=c.dehydrated;if(i!==null)return Bg(l,t,e,f,a,i,c,u)}if(n)return uu(),n=a.fallback,e=t.mode,c=l.child,i=c.sibling,a=Dt(c,{mode:"hidden",children:a.children}),a.subtreeFlags=c.subtreeFlags&1206910976,i!==null?n=Dt(i,n):(n=_u(n,e,u,null),n.flags|=2),n.return=t,a.return=t,a.sibling=n,t.child=a,yn(null,a),a=t.child,n=l.child.memoizedState,n===null?n=Wc(u):(e=n.cachePool,e!==null?(c=tl._currentValue,e=e.parent!==c?{parent:c,pool:c}:e):e=Ay(),n={baseLanes:n.baseLanes|u,cachePool:e}),a.memoizedState=n,a.childLanes=$c(l,f,u),t.memoizedState=Fc,yn(l.child,a);return tu(t),u=l.child,l=u.sibling,u=Dt(u,{mode:"visible",children:a.children}),u.return=t,u.sibling=null,l!==null&&(f=t.deletions,f===null?(t.deletions=[l],t.flags|=16):f.push(l)),t.child=u,t.memoizedState=null,u}function i0(l,t){return t=Of({mode:"visible",children:t},l.mode),t.return=l,l.child=t}function Of(l,t){return l=sl(22,l,null,t),l.lanes=0,l}function ne(l,t,u){return Bu(t,l.child,null,u),l=i0(t,t.pendingProps.children),l.flags|=2,t.memoizedState=null,l}function Bg(l,t,u,a,n,e,f,c){if(u){if(t.flags&256)return tu(t),t.flags&=-257,ne(l,t,c);if(t.memoizedState!==null)return uu(),t.child=l.child,t.flags|=128,null;return uu(),e=n.fallback,f=t.mode,n=Of({mode:"visible",children:n.children},f),e=_u(e,f,c,null),e.flags|=2,n.return=t,e.return=t,n.sibling=e,t.child=n,Bu(t,l.child,null,c),n=t.child,n.memoizedState=Wc(c),n.childLanes=$c(l,a,c),t.memoizedState=Fc,yn(null,n)}if(tu(t),O0(e)){if(a=e.nextSibling&&e.nextSibling.dataset,a)var i=a.dgst;return a=i,a!==""&&(n=Error(z(419)),n.stack="",n.digest=a,En({value:n,source:null,stack:null})),ne(l,t,c)}if(ul||Hu(l,t,c,!1),a=(c&l.childLanes)!==0,ul||a){if(vu.current!==null)return ne(l,t,c);if(a=x,a!==null&&(n=Jv(a,c),n!==0&&n!==f.retryLane))throw f.retryLane=n,Zu(l,n),Hl(a,l,n),c0;return Ai(e)||uf(),ne(l,t,c)}if(Ai(e))return t.flags|=192,t.child=l.child,null;return l=f.treeContext,J=Il(e.nextSibling),vl=t,U=!0,kt=null,$l=!1,l!==null&&Oy(t,l),t=i0(t,n.children),t.flags|=134221824,t}function J1(l,t,u){l.lanes|=t;var a=l.alternate;a!==null&&(a.lanes|=t),ze(l.return,t,u)}function p1(l){for(var t=null;l!==null;){var u=l.alternate;u!==null&&Je(u)===null&&(t=l),l=l.sibling}return t}function ee(l,t,u,a,n,e){var f=l.memoizedState;f===null?l.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:a,tail:u,tailMode:n,treeForkCount:e}:(f.isBackwards=t,f.rendering=null,f.renderingStartTime=0,f.last=a,f.tail=u,f.tailMode=n,f.treeForkCount=e)}function uc(l){var t=l.child;for(l.child=null;t!==null;){var u=t.sibling;t.sibling=l.child,l.child=t,t=u}}function Ic(l,t,u){var a=t.pendingProps,n=a.revealOrder,e=a.tail;a=a.children;var f=gl.current;if(t.flags&128)return Nn(t,f),null;var c=(f&2)!==0;if(c?(f=f&1|2,t.flags|=128):f&=1,Nn(t,f),n==="backwards"&&l!==null?(uc(l),al(l,t,a,u),uc(l)):al(l,t,a,u),a=U?bn:0,!c&&l!==null&&(l.flags&128)!==0)l:for(l=t.child;l!==null;){if(l.tag===13)l.memoizedState!==null&&J1(l,u,t);else if(l.tag===19)J1(l,u,t);else if(l.child!==null){l.child.return=l,l=l.child;continue}if(l===t)break l;for(;l.sibling===null;){if(l.return===null||l.return===t)break l;l=l.return}l.sibling.return=l.return,l=l.sibling}switch(n){case"backwards":u=p1(t.child),u===null?(n=t.child,t.child=null):(n=u.sibling,u.sibling=null,uc(t)),ee(t,!0,n,null,e,a);break;case"unstable_legacy-backwards":u=null,n=t.child;for(t.child=null;n!==null;){if(l=n.alternate,l!==null&&Je(l)===null){t.child=n;break}l=n.sibling,n.sibling=u,u=n,n=l}ee(t,!0,u,null,e,a);break;case"together":ee(t,!1,null,null,void 0,a);break;case"independent":t.memoizedState=null;break;default:u=p1(t.child),u===null?(n=t.child,t.child=null):(n=u.sibling,u.sibling=null),ee(t,!1,n,u,e,a)}return t.child}function r1(l,t,u){var a=t.pendingProps;return wt(t,t.type,a.value),al(l,t,a.children,u),t.child}function Rt(l,t,u){if(l!==null&&(t.dependencies=l.dependencies),mu|=t.lanes,(u&t.childLanes)===0)if(l!==null){if(Hu(l,t,u,!1),(u&t.childLanes)===0)return null}else return null;if(l!==null&&t.child!==l.child)throw Error(z(153));if(t.child!==null){l=t.child,u=Dt(l,l.pendingProps),t.child=u;for(u.return=t;l.sibling!==null;)l=l.sibling,u=u.sibling=Dt(l,l.pendingProps),u.return=t;u.sibling=null}return t.child}function v0(l,t){if((l.lanes&t)!==0)return!0;return l=l.dependencies,l!==null&&xe(l)?!0:!1}function qg(l,t,u){switch(t.tag){case 3:qe(t,t.stateNode.containerInfo),wt(t,tl,l.memoizedState.cache),su();break;case 27:case 5:_c(t);break;case 4:qe(t,t.stateNode.containerInfo);break;case 10:wt(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,xc(t),null;break;case 13:var a=t.memoizedState;if(a!==null){if(a.dehydrated!==null)return tu(t),t.flags|=128,null;a=Hu(l,t,u,!1);var n=t.child.childLanes;if(a||(u&n)!==0)return om(l,t,u);return tu(t),l=Rt(l,t,u),l!==null?l.sibling:null}tu(t);break;case 19:if(t.flags&128)return Ic(l,t,u);if(n=(l.flags&128)!==0,a=(u&t.childLanes)!==0,a||(Hu(l,t,u,!1),a=(u&t.childLanes)!==0),n){if(a)return Ic(l,t,u);t.flags|=128}if(n=t.memoizedState,n!==null&&(n.rendering=null,n.tail=null,n.lastEffect=null),Nn(t,gl.current),a)break;else return null;case 22:return t.lanes=0,gm(l,t,u,t.pendingProps);case 24:wt(t,tl,l.memoizedState.cache)}return Rt(l,t,u)}function Sm(l,t,u){if(l!==null)if(l.memoizedProps!==t.pendingProps)ul=!0;else{if(!v0(l,u)&&(t.flags&128)===0)return ul=!1,qg(l,t,u);ul=(l.flags&131072)!==0?!0:!1}else ul=!1,U&&(t.flags&1048576)!==0&&Ey(t,bn,t.index);switch(t.lanes=0,t.tag){case 16:l:{var a=t.pendingProps;if(l=bu(t.elementType),t.type=l,typeof l==="function")xi(l)?(a=Yu(l,a),t.tag=1,t=L1(null,t,l,a,u)):(t.tag=0,t=wc(null,t,l,a,u));else{if(l!==void 0&&l!==null){var n=l.$$typeof;if(n===si){t.tag=11,t=Q1(null,t,l,a,u);break l}else if(n===Hi){t.tag=14,t=V1(null,t,l,a,u);break l}else if(n===mt){t.tag=10,t.type=l,t=r1(null,t,u);break l}}throw t=Nc(l)||l,Error(z(306,t,""))}}return t;case 0:return wc(l,t,t.type,t.pendingProps,u);case 1:return a=t.type,n=Yu(a,t.pendingProps),L1(l,t,a,n,u);case 3:l:{if(qe(t,t.stateNode.containerInfo),l===null)throw Error(z(387));a=t.pendingProps;var e=t.memoizedState;n=e.element,Vc(l,t),cn(t,a,null,u);var f=t.memoizedState;if(a=f.cache,wt(t,tl,a),a!==e.cache&&Xc(t,[tl],u,!0),fn(),a=f.element,e.isDehydrated)if(e={element:a,isDehydrated:!1,cache:f.cache},t.updateQueue.baseState=e,t.memoizedState=e,t.flags&256){t=K1(l,t,a,u);break l}else if(a!==n){n=Wl(Error(z(424)),t),En(n),t=K1(l,t,a,u);break l}else{switch(l=t.stateNode.containerInfo,l.nodeType){case 9:l=l.body;break;default:l=l.nodeName==="HTML"?l.ownerDocument.body:l}J=Il(l.firstChild),vl=t,U=!0,kt=null,$l=!0,u=My(t,null,a,u);for(t.child=u;u;)u.flags=u.flags&-3|134221824,u=u.sibling}else{if(su(),a===n){t=Rt(l,t,u);break l}al(l,t,a,u)}t=t.child}return t;case 26:return pu(l,t),l===null?(u=Tv(t.type,null,t.pendingProps,null))?t.memoizedState=u:U||(t.stateNode=ed(t.type,t.pendingProps,It.current,t)):t.memoizedState=Tv(t.type,l.memoizedProps,t.pendingProps,l.memoizedState),null;case 27:return _c(t),l===null&&U&&(a=t.stateNode=od(t.type,t.pendingProps,It.current),vl=t,$l=!0,n=J,hu(t.type)?(_i=n,J=Il(a.firstChild)):J=n),al(l,t,t.pendingProps.children,u),pu(l,t),l===null&&(t.flags|=4194304),t.child;case 5:if(l===null&&U){if(n=a=J)a=Mo(a,t.type,t.pendingProps,$l),a!==null?(t.stateNode=a,vl=t,J=Il(a.firstChild),$l=!1,n=!0):n=!1;n||iu(t)}return _c(t),n=t.type,e=t.pendingProps,f=l!==null?l.memoizedProps:null,a=e.children,Ei(n,e)?a=null:f!==null&&Ei(n,f)&&(t.flags|=32),t.memoizedState!==null&&(n=$i(l,t,Ng,null,null,u),Ua._currentValue=n),pu(l,t),al(l,t,a,u),t.child;case 6:if(l===null&&U){if(l=u=J)u=Uo(u,t.pendingProps,$l),u!==null?(t.stateNode=u,vl=t,J=null,l=!0):l=!1;l||iu(t)}return null;case 13:return om(l,t,u);case 4:return qe(t,t.stateNode.containerInfo),a=t.pendingProps,l===null?t.child=Bu(t,null,a,u):al(l,t,a,u),t.child;case 11:return Q1(l,t,t.type,t.pendingProps,u);case 7:return a=t.pendingProps,pu(l,t),al(l,t,a,u),t.child;case 8:return al(l,t,t.pendingProps.children,u),t.child;case 12:return al(l,t,t.pendingProps.children,u),t.child;case 10:return r1(l,t,u);case 9:return n=t.type._context,a=t.pendingProps.children,Cu(t),n=dl(n),a=a(n),t.flags|=1,al(l,t,a,u),t.child;case 14:return V1(l,t,t.type,t.pendingProps,u);case 15:return hm(l,t,t.type,t.pendingProps,u);case 19:return Ic(l,t,u);case 31:return Rg(l,t,u);case 22:return gm(l,t,u,t.pendingProps);case 24:return Cu(t),a=dl(tl),l===null?(n=Ji(),n===null&&(n=x,e=Ki(),n.pooledCache=e,e.refCount++,e!==null&&(n.pooledCacheLanes|=u),n=e),t.memoizedState={parent:a,cache:n},ri(t),wt(t,tl,n)):((l.lanes&u)!==0&&(Vc(l,t),cn(t,null,null,u),fn()),n=l.memoizedState,e=t.memoizedState,n.parent!==a?(n={parent:a,cache:a},t.memoizedState=n,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=n),wt(t,tl,a)):(a=e.cache,wt(t,tl,a),a!==n.cache&&Xc(t,[tl],u,!0))),al(l,t,t.pendingProps.children,u),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),a=t.pendingProps,a.name!=null&&a.name!=="auto"?t.flags|=l===null?18882560:18874368:U&&of(t),l!==null&&l.memoizedProps.name!==a.name?t.flags|=4194816:pu(l,t),al(l,t,a.children,u),t.child;case 29:throw t.pendingProps}throw Error(z(156,t.tag))}function Nt(l){l.flags|=4}function ac(l,t,u,a,n){var e;if(e=(l.mode&32)!==0)e=u===null?Ev(t,a):Ev(t,a)&&(a.src!==u.src||a.srcSet!==u.srcSet);if(e){if(l.flags|=16777216,(n&335544128)===n)if(l.stateNode.complete)l.flags|=8192;else if(pm())l.flags|=8192;else throw Mu=Le,pi}else l.flags&=-16777217}function w1(l,t){if(t.type!=="stylesheet"||(t.state.loading&4)!==0)l.flags&=-16777217;else if(l.flags|=16777216,!bd(t))if(pm())l.flags|=8192;else throw Mu=Le,pi}function fe(l,t){t!==null&&(l.flags|=4),l.flags&16384&&(t=l.tag!==22?xv():536870912,l.lanes|=t,Oa|=t)}function Ka(l,t){if(!U)switch(l.tailMode){case"visible":break;case"collapsed":for(var u=l.tail,a=null;u!==null;)u.alternate!==null&&(a=u),u=u.sibling;a===null?t||l.tail===null?l.tail=null:l.tail.sibling=null:a.sibling=null;break;default:t=l.tail;for(u=null;t!==null;)t.alternate!==null&&(u=t),t=t.sibling;u===null?l.tail=null:u.sibling=null}}function K(l){var t=l.alternate!==null&&l.alternate.child===l.child,u=0,a=0;if(t)for(var n=l.child;n!==null;)u|=n.lanes|n.childLanes,a|=n.subtreeFlags&1206910976,a|=n.flags&1206910976,n.return=l,n=n.sibling;else for(n=l.child;n!==null;)u|=n.lanes|n.childLanes,a|=n.subtreeFlags,a|=n.flags,n.return=l,n=n.sibling;return l.subtreeFlags|=a,l.childLanes=u,t}function Yg(l,t,u){var a=t.pendingProps;switch(Li(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return K(t),null;case 1:return K(t),null;case 3:if(u=t.stateNode,a=null,l!==null&&(a=l.memoizedState.cache),t.memoizedState.cache!==a&&(t.flags|=2048),Mt(tl),Ta(),u.pendingContext&&(u.context=u.pendingContext,u.pendingContext=null),l===null||l.child===null)Ku(t)?Nt(t):l===null||l.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,kf());return K(t),null;case 26:var{type:n,memoizedState:e}=t;return l===null?(Nt(t),e!==null?(K(t),w1(t,e)):(K(t),ac(t,n,null,a,u))):e?e!==l.memoizedState?(Nt(t),K(t),w1(t,e)):(K(t),t.flags&=-16777217):(l=l.memoizedProps,l!==a&&Nt(t),K(t),ac(t,n,l,a,u)),null;case 27:if(Ye(t),u=It.current,n=t.type,l!==null&&t.stateNode!=null)l.memoizedProps!==a&&Nt(t);else{if(!a){if(t.stateNode===null)throw Error(z(166));return K(t),t.subtreeFlags&=-33554433,null}l=ot.current,Ku(t)?E1(t,l):(l=od(n,a,u),t.stateNode=l,Nt(t))}return K(t),t.subtreeFlags&=-33554433,null;case 5:if(Ye(t),n=t.type,l!==null&&t.stateNode!=null)l.memoizedProps!==a&&Nt(t);else{if(!a){if(t.stateNode===null)throw Error(z(166));return K(t),t.subtreeFlags&=-33554433,null}if(e=ot.current,Ku(t))E1(t,e);else{var f=Mn(It.current);switch(e){case 1:e=f.createElementNS("http://www.w3.org/2000/svg",n);break;case 2:e=f.createElementNS("http://www.w3.org/1998/Math/MathML",n);break;default:switch(n){case"svg":e=f.createElementNS("http://www.w3.org/2000/svg",n);break;case"math":e=f.createElementNS("http://www.w3.org/1998/Math/MathML",n);break;case"script":e=f.createElement("div"),e.innerHTML="<script></script>",e=e.removeChild(e.firstChild);break;case"select":e=typeof a.is==="string"?f.createElement("select",{is:a.is}):f.createElement("select"),a.multiple?e.multiple=!0:a.size&&(e.size=a.size);break;default:e=typeof a.is==="string"?f.createElement(n,{is:a.is}):f.createElement(n)}}e[ml]=t,e[Rl]=a;l:for(f=t.child;f!==null;){if(f.tag===5||f.tag===6)e.appendChild(f.stateNode);else if(f.tag!==4&&f.tag!==27&&f.child!==null){f.child.return=f,f=f.child;continue}if(f===t)break l;for(;f.sibling===null;){if(f.return===null||f.return===t)break l;f=f.return}f.sibling.return=f.return,f=f.sibling}t.stateNode=e;l:switch(ol(e,n,a),n){case"button":case"input":case"select":case"textarea":a=!!a.autoFocus;break l;case"img":a=!0;break l;default:a=!1}a&&Nt(t)}}return K(t),t.subtreeFlags&=-33554433,ac(t,t.type,l===null?null:l.memoizedProps,t.pendingProps,u),null;case 6:if(l&&t.stateNode!=null)l.memoizedProps!==a&&Nt(t);else{if(typeof a!=="string"&&t.stateNode===null)throw Error(z(166));if(l=It.current,Ku(t)){if(l=t.stateNode,u=t.memoizedProps,a=null,n=vl,n!==null)switch(n.tag){case 27:case 5:a=n.memoizedProps}l[ml]=t,l=l.nodeValue===u||a!==null&&a.suppressHydrationWarning===!0||ad(l.nodeValue,u)?!0:!1,l||iu(t,!0)}else l=Mn(l).createTextNode(a),l[ml]=t,t.stateNode=l}return K(t),null;case 31:if(u=t.memoizedState,l===null||l.memoizedState!==null){if(a=Ku(t),u!==null){if(l===null){if(!a)throw Error(z(318));if(l=t.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(z(557));l[ml]=t}else su(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;K(t),l=!1}else u=kf(),l!==null&&l.memoizedState!==null&&(l.memoizedState.hydrationErrors=u),l=!0;if(!l){if(t.flags&256)return Yl(t),t;return Yl(t),null}if((t.flags&128)!==0)throw Error(z(558))}return K(t),null;case 13:if(a=t.memoizedState,l===null||l.memoizedState!==null&&l.memoizedState.dehydrated!==null){if(n=Ku(t),a!==null&&a.dehydrated!==null){if(l===null){if(!n)throw Error(z(318));if(n=t.memoizedState,n=n!==null?n.dehydrated:null,!n)throw Error(z(317));n[ml]=t}else su(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;K(t),n=!1}else n=kf(),l!==null&&l.memoizedState!==null&&(l.memoizedState.hydrationErrors=n),n=!0;if(!n){if(t.flags&256)return Yl(t),t;return Yl(t),null}}if(Yl(t),(t.flags&128)!==0)return t.lanes=u,t;return u=a!==null,l=l!==null&&l.memoizedState!==null,u&&(a=t.child,n=null,a.alternate!==null&&a.alternate.memoizedState!==null&&a.alternate.memoizedState.cachePool!==null&&(n=a.alternate.memoizedState.cachePool.pool),e=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(e=a.memoizedState.cachePool.pool),e!==n&&(a.flags|=2048)),u!==l&&u&&(t.child.flags|=8192),fe(t,t.updateQueue),K(t),null;case 4:return Ta(),l===null&&z0(t.stateNode.containerInfo),t.flags|=67108864,K(t),null;case 10:return Mt(t.type),K(t),null;case 19:if(Fi(t),a=t.memoizedState,a===null)return K(t),null;if(n=(t.flags&128)!==0,e=a.rendering,e===null)if(n)Ka(a,!1);else{if(I!==0||l!==null&&(l.flags&128)!==0)for(l=t.child;l!==null;){if(e=Je(l),e!==null){t.flags|=128,Ka(a,!1),l=e.updateQueue,t.updateQueue=l,fe(t,l),t.subtreeFlags=0,l=u;for(u=t.child;u!==null;)zy(u,l),u=u.sibling;return Nn(t,gl.current&1|2),U&&At(t,a.treeForkCount),t.child}l=l.sibling}a.tail!==null&&Ql()>lf&&(t.flags|=128,n=!0,Ka(a,!1),t.lanes=4194304)}else{if(!n)if(l=Je(e),l!==null){if(t.flags|=128,n=!0,l=l.updateQueue,t.updateQueue=l,fe(t,l),Ka(a,!0),a.tail===null&&a.tailMode!=="collapsed"&&a.tailMode!=="visible"&&!e.alternate&&!U)return K(t),null}else 2*Ql()-a.renderingStartTime>lf&&u!==536870912&&(t.flags|=128,n=!0,Ka(a,!1),t.lanes=4194304);a.isBackwards?(e.sibling=t.child,t.child=e):(l=a.last,l!==null?l.sibling=e:t.child=e,a.last=e)}if(a.tail!==null){l=a.tail;l:{for(u=l;u!==null;){if(u.alternate!==null){u=!1;break l}u=u.sibling}u=!0}return a.rendering=l,a.tail=l.sibling,a.renderingStartTime=Ql(),l.sibling=null,e=gl.current,e=n?e&1|2:e&1,a.tailMode==="visible"||a.tailMode==="collapsed"||!u||U?Nn(t,e):(u=e,p(Sl,t),p(gl,u),bl===null&&(bl=t)),U&&At(t,a.treeForkCount),l}return K(t),null;case 22:case 23:return Yl(t),wi(),a=t.memoizedState!==null,l!==null?l.memoizedState!==null!==a&&(t.flags|=8192):a&&(t.flags|=8192),a?(u&536870912)!==0&&(t.flags&128)===0&&(K(t),t.subtreeFlags&6&&(t.flags|=8192)):K(t),u=t.updateQueue,u!==null&&fe(t,u.retryQueue),u=null,l!==null&&l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(u=l.memoizedState.cachePool.pool),a=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),a!==u&&(t.flags|=2048),l!==null&&hl(Du),null;case 24:return u=null,l!==null&&(u=l.memoizedState.cache),t.memoizedState.cache!==u&&(t.flags|=2048),Mt(tl),K(t),null;case 25:return null;case 30:return t.flags|=33554432,K(t),null}throw Error(z(156,t.tag))}function Gg(l,t){switch(Li(t),t.tag){case 1:return l=t.flags,l&65536?(t.flags=l&-65537|128,t):null;case 3:return Mt(tl),Ta(),l=t.flags,(l&65536)!==0&&(l&128)===0?(t.flags=l&-65537|128,t):null;case 26:case 27:case 5:return Ye(t),null;case 31:if(t.memoizedState!==null){if(Yl(t),t.alternate===null)throw Error(z(340));su()}return l=t.flags,l&65536?(t.flags=l&-65537|128,t):null;case 13:if(Yl(t),l=t.memoizedState,l!==null&&l.dehydrated!==null){if(t.alternate===null)throw Error(z(340));su()}return l=t.flags,l&65536?(t.flags=l&-65537|128,t):null;case 19:return Fi(t),l=t.flags,l&65536?(t.flags=l&-65537|128,l=t.memoizedState,l!==null&&(l.rendering=null,l.tail=null),t.flags|=4,t):null;case 4:return Ta(),null;case 10:return Mt(t.type),null;case 22:case 23:return Yl(t),wi(),l!==null&&hl(Du),l=t.flags,l&65536?(t.flags=l&-65537|128,t):null;case 24:return Mt(tl),null;case 25:return null;default:return null}}function Tm(l,t){switch(Li(t),t.tag){case 3:Mt(tl),Ta();break;case 26:case 27:case 5:Ye(t);break;case 4:Ta();break;case 31:t.memoizedState!==null&&Yl(t);break;case 13:Yl(t);break;case 19:Fi(t);break;case 10:Mt(t.type);break;case 22:case 23:Yl(t),wi(),l!==null&&hl(Du);break;case 24:Mt(tl)}}function Zn(l,t){try{var u=t.updateQueue,a=u!==null?u.lastEffect:null;if(a!==null){var n=a.next;u=n;do{if((u.tag&l)===l){a=void 0;var e=u.create,f=u.inst;a=e(),f.destroy=a}u=u.next}while(u!==n)}}catch(c){Z(t,t.return,c)}}function yu(l,t,u){try{var a=t.updateQueue,n=a!==null?a.lastEffect:null;if(n!==null){var e=n.next;a=e;do{if((a.tag&l)===l){var f=a.inst,c=f.destroy;if(c!==void 0){f.destroy=void 0,n=t;var i=u,m=c;try{m()}catch(o){Z(n,i,o)}}}a=a.next}while(a!==e)}}catch(o){Z(t,t.return,o)}}function zm(l){var t=l.updateQueue;if(t!==null){var u=l.stateNode;try{sy(t,u)}catch(a){Z(l,l.return,a)}}}function bm(l,t,u){u.props=Yu(l.type,l.memoizedProps),u.state=l.memoizedState;try{u.componentWillUnmount()}catch(a){Z(l,t,a)}}function vt(l,t){try{var u=l.ref;if(u!==null){switch(l.tag){case 26:case 27:case 5:var a=l.stateNode;break;case 30:var n=l.stateNode,e=st(l.memoizedProps,n);if(n.ref===null||n.ref.name!==e)n.ref=vd(e);a=n.ref;break;case 7:if(l.stateNode===null){var f=new Ll(l);Cl(l.child,!1,_o,f,void 0,void 0),l.stateNode=f}a=l.stateNode;break;default:a=l.stateNode}typeof u==="function"?l.refCleanup=u(a):u.current=a}}catch(c){Z(l,t,c)}}function yl(l,t){var u=l.ref,a=l.refCleanup;if(u!==null)if(typeof a==="function")try{a()}catch(n){Z(l,t,n)}finally{l.refCleanup=null,l=l.alternate,l!=null&&(l.refCleanup=null)}else if(typeof u==="function")try{u(null)}catch(n){Z(l,t,n)}else u.current=null}function We(l,t){if((l.tag===5||l.tag===27||l.tag===6)&&l.alternate===null&&t!==null)for(var u=0;u<t.length;u++)hd(l.stateNode,t[u])}function F1(l){for(var t=l.return;t!==null;){if(m0(t)&&hd(l.stateNode,t.stateNode),y0(t))break;t=t.return}}function mn(l){for(var t=l.return;t!==null;){if(m0(t)&&Do(l.stateNode,t.stateNode),y0(t))break;t=t.return}}function y0(l){return l.tag===5||l.tag===3||l.tag===27}function m0(l){return l&&l.tag===7&&l.stateNode!==null}function kc(l){var{type:t,memoizedProps:u,stateNode:a}=l;try{l:switch(t){case"button":case"input":case"select":case"textarea":u.autoFocus&&a.focus();break l;case"img":u.src?a.src=u.src:u.srcSet&&(a.srcset=u.srcSet)}}catch(n){Z(l,l.return,n)}}function nc(l,t,u){try{var a=l.stateNode;eo(a,l.type,u,t),a[Rl]=t}catch(n){Z(l,l.return,n)}}function Em(l){return l.tag===5||l.tag===3||l.tag===26||l.tag===27&&hu(l.type)||l.tag===4}function ec(l){l:for(;;){for(;l.sibling===null;){if(l.return===null||Em(l.return))return null;l=l.return}l.sibling.return=l.return;for(l=l.sibling;l.tag!==5&&l.tag!==6&&l.tag!==18;){if(l.tag===27&&hu(l.type))continue l;if(l.flags&2)continue l;if(l.child===null||l.tag===4)continue l;else l.child.return=l,l=l.child}if(!(l.flags&2))return l.stateNode}}function Pc(l,t,u,a){var n=l.tag;if(n===5||n===6)n=l.stateNode,t?(u.nodeType===9?u.body:u.nodeName==="HTML"?u.ownerDocument.body:u).insertBefore(n,t):(t=u.nodeType===9?u.body:u.nodeName==="HTML"?u.ownerDocument.body:u,t.appendChild(n),u=u._reactRootContainer,u!==null&&u!==void 0||t.onclick!==null||(t.onclick=dt)),We(l,a),q=!0;else if(n!==4&&(n===27&&(We(l,a),a=null,hu(l.type)&&(u=l.stateNode,t=null)),l=l.child,l!==null))for(Pc(l,t,u,a),l=l.sibling;l!==null;)Pc(l,t,u,a),l=l.sibling}function $e(l,t,u,a){var n=l.tag;if(n===5||n===6)n=l.stateNode,t?u.insertBefore(n,t):u.appendChild(n),We(l,a),q=!0;else if(n!==4&&(n===27&&(We(l,a),a=null,hu(l.type)&&(u=l.stateNode)),l=l.child,l!==null))for($e(l,t,u,a),l=l.sibling;l!==null;)$e(l,t,u,a),l=l.sibling}function Om(l){var{stateNode:t,memoizedProps:u}=l;try{for(var a=l.type,n=t.attributes;n.length;)t.removeAttributeNode(n[0]);ol(t,a,u),t[ml]=l,t[Rl]=u}catch(e){Z(l,l.return,e)}}var Ie=!1,Gl=null;function W1(l){if(l.tag===30||(l.subtreeFlags&33554432)!==0)Ie=!0}var yt=null;function $1(){var l=yt;return yt=null,l}var Ul=0;function qa(l,t,u,a,n){return Ul=0,Nm(l.child,t,u,a,n)}function Nm(l,t,u,a,n){for(var e=!1;l!==null;){if(l.tag===5){var f=l.stateNode;if(a!==null){var c=Oi(f);a.push(c),c.view&&(e=!0)}else e||Oi(f).view&&(e=!0);Ie=!0,fd(f,Ul===0?t:t+"_"+Ul,u),Ul++}else if(l.tag!==22||l.memoizedState===null)l.tag===30&&n||Nm(l.child,t,u,a,n)&&(e=!0);l=l.sibling}return e}function Tt(l,t){for(;l!==null;){if(l.tag===5)cd(l.stateNode,l.memoizedProps);else if(l.tag!==22||l.memoizedState===null)l.tag===30&&t||Tt(l.child,t);l=l.sibling}}function Ae(l){if((l.subtreeFlags&18874368)!==0)for(l=l.child;l!==null;){if(l.tag!==22||l.memoizedState===null){if(Ae(l),l.tag===30&&(l.flags&18874368)!==0&&l.stateNode.paired){var t=l.memoizedProps;if(t.name==null||t.name==="auto")throw Error(z(544));var u=t.name;t=Yt(t.default,t.share),t!=="none"&&(qa(l,u,t,null,!1)||Tt(l.child,!1))}}l=l.sibling}}function li(l,t){if(l.tag===30){var u=l.stateNode,a=l.memoizedProps,n=st(a,u),e=Yt(a.default,u.paired?a.share:a.enter);e!=="none"?qa(l,n,e,null,!1)?(Ae(l),u.paired||t||Na(l,a.onEnter)):Tt(l.child,!1):Ae(l)}else if((l.subtreeFlags&33554432)!==0)for(l=l.child;l!==null;)li(l,t),l=l.sibling;else Ae(l)}function ti(l){if(Gl!==null&&Gl.size!==0){var t=Gl;if((l.subtreeFlags&18874368)!==0)for(l=l.child;l!==null;){if(l.tag!==22||l.memoizedState===null){if(l.tag===30&&(l.flags&18874368)!==0){var u=l.memoizedProps,a=u.name;if(a!=null&&a!=="auto"){var n=t.get(a);if(n!==void 0){var e=Yt(u.default,u.share);if(e!=="none"&&(qa(l,a,e,null,!1)?(e=l.stateNode,n.paired=e,e.paired=n,Na(l,u.onShare)):Tt(l.child,!1)),t.delete(a),t.size===0)break}}}ti(l)}l=l.sibling}}}function ui(l){if(l.tag===30){var t=l.memoizedProps,u=st(t,l.stateNode),a=Gl!==null?Gl.get(u):void 0,n=Yt(t.default,a!==void 0?t.share:t.exit);n!=="none"&&(qa(l,u,n,null,!1)?a!==void 0?(n=l.stateNode,a.paired=n,n.paired=a,Gl.delete(u),Na(l,t.onShare)):Na(l,t.onExit):Tt(l.child,!1)),Gl!==null&&ti(l)}else if((l.subtreeFlags&33554432)!==0)for(l=l.child;l!==null;)ui(l),l=l.sibling;else Gl!==null&&ti(l)}function Am(l){for(l=l.child;l!==null;){if(l.tag===30){var t=l.memoizedProps,u=st(t,l.stateNode);t=Yt(t.default,t.update),l.flags&=-5,t!=="none"&&qa(l,u,t,l.memoizedState=[],!1)}else(l.subtreeFlags&33554432)!==0&&Am(l);l=l.sibling}}function ai(l){if((l.subtreeFlags&18874368)!==0)for(l=l.child;l!==null;){if(l.tag!==22||l.memoizedState===null){if(l.tag===30&&(l.flags&18874368)!==0){var t=l.stateNode;t.paired!==null&&(t.paired=null,Tt(l.child,!1))}ai(l)}l=l.sibling}}function _e(l){if(l.tag===30)l.stateNode.paired=null,Tt(l.child,!1),ai(l);else if((l.subtreeFlags&33554432)!==0)for(l=l.child;l!==null;)_e(l),l=l.sibling;else ai(l)}function _m(l){for(l=l.child;l!==null;)l.tag===30?Tt(l.child,!1):(l.subtreeFlags&33554432)!==0&&_m(l),l=l.sibling}function d0(l,t,u,a,n,e,f){for(var c=!1;t!==null;){if(t.tag===5){var i=t.stateNode;if(e!==null&&Ul<e.length){var m=e[Ul],o=Oi(i);if(m.view||o.view)c=!0;var T;if(T=(l.flags&4)===0)if(o.clip)T=!0;else{T=m.rect;var y=o.rect;T=T.y!==y.y||T.x!==y.x||T.height!==y.height||T.width!==y.width}T&&(l.flags|=4),o.abs?o=!m.abs:(m=m.rect,o=o.rect,o=m.height!==o.height||m.width!==o.width),o&&(l.flags|=32)}else l.flags|=32;(l.flags&4)!==0&&fd(i,Ul===0?u:u+"_"+Ul,n),c&&(l.flags&4)!==0||(yt===null&&(yt=[]),yt.push(i,Ul===0?a:a+"_"+Ul,t.memoizedProps)),Ul++}else if(t.tag!==22||t.memoizedState===null)t.tag===30&&f?l.flags|=t.flags&32:d0(l,t.child,u,a,n,e,f)&&(c=!0);t=t.sibling}return c}function Dm(l,t){for(l=l.child;l!==null;){if(l.tag===30){var u=l.memoizedProps,a=l.stateNode,n=st(u,a),e=Yt(u.default,u.update);if(t){a=a.clones;var f=a===null?null:a.map(mo)}else f=l.memoizedState,l.memoizedState=null;a=l;var c=l.child;Ul=0,n=d0(a,c,n,n,e,f,!1),(l.flags&4)!==0&&n&&(t||Na(l,u.onUpdate))}else(l.subtreeFlags&33554432)!==0&&Dm(l,t);l=l.sibling}}var fl=!1,X=!1,ft=!1,fc=!1,I1=typeof WeakSet==="function"?WeakSet:Set,cl=null,ct=!1,ka=!1,ke=!1,ni=!1;function Xg(l,t,u){if(l=l.containerInfo,zi=sa,l=yy(l),Vi(l)){if("selectionStart"in l)var a={start:l.selectionStart,end:l.selectionEnd};else l:{a=(a=l.ownerDocument)&&a.defaultView||window;var n=a.getSelection&&a.getSelection();if(n&&n.rangeCount!==0){a=n.anchorNode;var e=n.anchorOffset,f=n.focusNode;n=n.focusOffset;try{a.nodeType,f.nodeType}catch(O){a=null;break l}var c=0,i=-1,m=-1,o=0,T=0,y=l,g=null;t:for(;;){for(var b;;){if(y!==a||e!==0&&y.nodeType!==3||(i=c+e),y!==f||n!==0&&y.nodeType!==3||(m=c+n),y.nodeType===3&&(c+=y.nodeValue.length),(b=y.firstChild)===null)break;g=y,y=b}for(;;){if(y===l)break t;if(g===a&&++o===e&&(i=c),g===f&&++T===n&&(m=c),(b=y.nextSibling)!==null)break;y=g,g=y.parentNode}y=b}a=i===-1||m===-1?null:{start:i,end:m}}else a=null}a=a||{start:0,end:0}}else a=null;bi={focusedElem:l,selectionRange:a},sa=!1,u=(u&335544064)===u,cl=t;for(t=u?9270:1024;cl!==null;){if(l=cl,u&&(a=l.deletions,a!==null))for(e=0;e<a.length;e++)u&&ui(a[e]);if(l.alternate===null&&(l.flags&2)!==0)u&&W1(l),ce(u);else{if(l.tag===22){if(a=l.alternate,l.memoizedState!==null){a!==null&&a.memoizedState===null&&u&&ui(a),ce(u);continue}else if(a!==null&&a.memoizedState!==null){u&&W1(l),ce(u);continue}}a=l.child,(l.subtreeFlags&t)!==0&&a!==null?(a.return=l,cl=a):(u&&Am(l),ce(u))}}Gl=null}function ce(l){for(;cl!==null;){var t=cl,u=l,{alternate:a,flags:n}=t;switch(t.tag){case 0:case 11:case 15:break;case 1:if((n&1024)!==0&&a!==null){u=void 0,n=a.memoizedProps,a=a.memoizedState;var e=t.stateNode;try{var f=Yu(t.type,n);u=e.getSnapshotBeforeUpdate(f,a),e.__reactInternalSnapshotBeforeUpdate=u}catch(c){Z(t,t.return,c)}}break;case 3:if((n&1024)!==0){if(a=t.stateNode.containerInfo,u=a.nodeType,u===9)Ni(a);else if(u===1)switch(a.nodeName){case"HEAD":case"HTML":case"BODY":Ni(a);break;default:a.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:u&&a!==null&&(u=st(a.memoizedProps,a.stateNode),n=t.memoizedProps,n=Yt(n.default,n.update),n!=="none"&&qa(a,u,n,a.memoizedState=[],!0));break;default:if((n&1024)!==0)throw Error(z(163))}if(a=t.sibling,a!==null){a.return=t.return,cl=a;break}cl=t.return}}function Mm(l,t,u){var a=u.flags;switch(u.tag){case 0:case 11:case 15:it(l,u),a&4&&Zn(5,u);break;case 1:if(it(l,u),a&4)if(l=u.stateNode,t===null)try{l.componentDidMount()}catch(f){Z(u,u.return,f)}else{var n=Yu(u.type,t.memoizedProps);t=t.memoizedState;try{l.componentDidUpdate(n,t,l.__reactInternalSnapshotBeforeUpdate)}catch(f){Z(u,u.return,f)}}a&64&&zm(u),a&512&&vt(u,u.return);break;case 3:if(it(l,u),a&64&&(l=u.updateQueue,l!==null)){if(t=null,u.child!==null)switch(u.child.tag){case 27:case 5:t=u.child.stateNode;break;case 1:t=u.child.stateNode}try{sy(l,t)}catch(f){Z(u,u.return,f)}}break;case 27:t===null&&a&4&&Om(u);case 26:case 5:it(l,u),t===null&&a&4&&kc(u),a&512&&vt(u,u.return);break;case 12:it(l,u);break;case 31:it(l,u),a&4&&Cm(l,u);break;case 13:it(l,u),a&4&&Rm(l,u),a&64&&(l=u.memoizedState,l!==null&&(l=l.dehydrated,l!==null&&(u=Fg.bind(null,u),so(l,u))));break;case 22:if(a=u.memoizedState!==null||fl,!a){var e=t!==null&&t.memoizedState!==null||X;t=fl,n=X,fl=a,(X=e)&&!n?(a=2,(u.subtreeFlags&8772)!==0&&(a|=1),lt(l,u,a)):it(l,u),fl=t,X=n}break;case 30:it(l,u),a&512&&vt(u,u.return);break;case 7:a&512&&vt(u,u.return);default:it(l,u)}}function ei(l,t){for(l=l.child;l!==null;)Um(l,t),l=l.sibling}function Um(l,t){switch(l.tag){case 5:case 26:try{var u=l.stateNode;if(t){var a=u.style;typeof a.setProperty==="function"?a.setProperty("display","none","important"):a.display="none"}else{var n=l.stateNode,e=l.memoizedProps.style,f=e!==void 0&&e!==null&&e.hasOwnProperty("display")?e.display:null;n.style.display=f==null||typeof f==="boolean"?"":(""+f).trim()}}catch(i){Z(l,l.return,i)}fi(l,t);break;case 6:try{l.stateNode.nodeValue=t?"":l.memoizedProps,q=!0}catch(i){Z(l,l.return,i)}break;case 18:try{var c=l.stateNode;t?mv(c,!0):mv(l.stateNode,!1)}catch(i){Z(l,l.return,i)}break;case 22:case 23:l.memoizedState===null&&ei(l,t);break;default:ei(l,t)}}function fi(l,t){if(l.subtreeFlags&67108864)for(l=l.child;l!==null;){l:{var u=l,a=t;switch(u.tag){case 4:Um(u,a);break l;case 22:u.memoizedState===null&&fi(u,a);break l;default:fi(u,a)}}l=l.sibling}}function sm(l){var t=l.alternate;t!==null&&(l.alternate=null,sm(t)),l.child=null,l.deletions=null,l.sibling=null,l.tag===5&&(t=l.stateNode,t!==null&&vf(t)),l.stateNode=null,l.return=null,l.dependencies=null,l.memoizedProps=null,l.memoizedState=null,l.pendingProps=null,l.stateNode=null,l.updateQueue=null}var w=null,Dl=!1;function Pl(l,t,u){for(u=u.child;u!==null;)Hm(l,t,u),u=u.sibling}function Hm(l,t,u){if(Vl&&typeof Vl.onCommitFiberUnmount==="function")try{Vl.onCommitFiberUnmount(Bn,u)}catch(e){}switch(u.tag){case 26:X||yl(u,t),Pl(l,t,u),u.memoizedState?u.memoizedState.count--:u.stateNode&&!X&&(u=u.stateNode,u.parentNode.removeChild(u));break;case 27:X||yl(u,t),mn(u);var a=w,n=Dl;hu(u.type)&&(w=u.stateNode,Dl=!1),Pl(l,t,u),Sd(u.stateNode,u.type,u.memoizedProps),w=a,Dl=n;break;case 5:X||yl(u,t),mn(u);case 6:if(u.tag===6&&mn(u),a=w,n=Dl,w=null,Pl(l,t,u),w=a,Dl=n,w!==null)if(Dl)try{(w.nodeType===9?w.body:w.nodeName==="HTML"?w.ownerDocument.body:w).removeChild(u.stateNode),q=!0}catch(e){Z(u,t,e)}else try{w.removeChild(u.stateNode),q=!0}catch(e){Z(u,t,e)}break;case 18:w!==null&&(Dl?(l=w,yv(l.nodeType===9?l.body:l.nodeName==="HTML"?l.ownerDocument.body:l,u.stateNode),Ha(l)):yv(w,u.stateNode));break;case 4:a=w,n=Dl,w=u.stateNode.containerInfo,Dl=!0,Pl(l,t,u),w=a,Dl=n;break;case 0:case 11:case 14:case 15:yu(2,u,t),X||yu(4,u,t),Pl(l,t,u);break;case 1:X||(yl(u,t),a=u.stateNode,typeof a.componentWillUnmount==="function"&&bm(u,t,a)),Pl(l,t,u);break;case 21:Pl(l,t,u);break;case 22:X=(a=X)||u.memoizedState!==null,Pl(l,t,u),X=a;break;case 30:yl(u,t),Pl(l,t,u);break;case 7:X||yl(u,t),Pl(l,t,u);break;default:Pl(l,t,u)}}function Cm(l,t){if(t.memoizedState===null&&(l=t.alternate,l!==null&&(l=l.memoizedState,l!==null))){l=l.dehydrated;try{Ha(l)}catch(u){Z(t,t.return,u)}}}function Rm(l,t){if(t.memoizedState===null&&(l=t.alternate,l!==null&&(l=l.memoizedState,l!==null&&(l=l.dehydrated,l!==null))))try{Ha(l)}catch(u){Z(t,t.return,u)}}function Qg(l){switch(l.tag){case 31:case 13:case 19:var t=l.stateNode;return t===null&&(t=l.stateNode=new I1),t;case 22:return l=l.stateNode,t=l._retryCache,t===null&&(t=l._retryCache=new I1),t;default:throw Error(z(435,l.tag))}}function ie(l,t){var u=Qg(l);t.forEach(function(a){if(!u.has(a)){u.add(a);var n=Wg.bind(null,l,a);a.then(n,n)}})}function Ol(l,t,u){var a=t.deletions;if(a!==null)for(var n=0;n<a.length;n++){var e=a[n],f=l,c=t,i=c;l:for(;i!==null;){switch(i.tag){case 27:if(hu(i.type)){w=i.stateNode,Dl=!1;break l}break;case 5:w=i.stateNode,Dl=!1;break l;case 3:case 4:w=i.stateNode.containerInfo,Dl=!0;break l}i=i.return}if(w===null)throw Error(z(160));Hm(f,c,e),w=null,Dl=!1,f=e.alternate,f!==null&&(f.return=null),e.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)Bm(t,l,u),t=t.sibling}var tt=null;function Bm(l,t,u){var a=l.alternate,n=l.flags;switch(l.tag){case 0:case 11:case 14:case 15:if(n&4&&(a=l.updateQueue,a=a!==null?a.events:null,a!==null))for(var e=0;e<a.length;e++){var f=a[e];f.ref.impl=f.nextImpl}Ol(t,l,u),Nl(l),n&4&&(yu(3,l,l.return),Zn(3,l),yu(5,l,l.return));break;case 1:Ol(t,l,u),Nl(l),n&512&&(X||a===null||yl(a,a.return)),n&64&&fl&&(l=l.updateQueue,l!==null&&(t=l.callbacks,t!==null&&(u=l.shared.hiddenCallbacks,l.shared.hiddenCallbacks=u===null?t:u.concat(t))));break;case 26:if(e=tt,Ol(t,l,u),Nl(l),n&512&&(X||a===null||yl(a,a.return)),n&4)if(n=a!==null?a.memoizedState:null,u=l.memoizedState,a===null)if(u===null)if(l.stateNode===null)if(fl)l.stateNode=ed(l.type,l.memoizedProps,t.containerInfo,l);else{l:{t=l.type,u=l.memoizedProps,n=e.ownerDocument||e;t:switch(t){case"title":if(a=n.getElementsByTagName("title")[0],!a||a[Gn]||a[ml]||a.namespaceURI==="http://www.w3.org/2000/svg"||a.hasAttribute("itemprop"))a=n.createElement(t),n.head.insertBefore(a,n.querySelector("head > title"));ol(a,t,u),a[ml]=l,il(a),t=a;break l;case"link":if(e=bv("link","href",n).get(t+(u.href||""))){for(f=0;f<e.length;f++)if(a=e[f],a.getAttribute("href")===(u.href==null||u.href===""?null:u.href)&&a.getAttribute("rel")===(u.rel==null?null:u.rel)&&a.getAttribute("title")===(u.title==null?null:u.title)&&a.getAttribute("crossorigin")===(u.crossOrigin==null?null:u.crossOrigin)){e.splice(f,1);break t}}a=n.createElement(t),ol(a,t,u),n.head.appendChild(a);break;case"meta":if(e=bv("meta","content",n).get(t+(u.content||""))){for(f=0;f<e.length;f++)if(a=e[f],a.getAttribute("content")===(u.content==null?null:""+u.content)&&a.getAttribute("name")===(u.name==null?null:u.name)&&a.getAttribute("property")===(u.property==null?null:u.property)&&a.getAttribute("http-equiv")===(u.httpEquiv==null?null:u.httpEquiv)&&a.getAttribute("charset")===(u.charSet==null?null:u.charSet)){e.splice(f,1);break t}}a=n.createElement(t),ol(a,t,u),n.head.appendChild(a);break;default:throw Error(z(468,t))}a[ml]=l,il(a),t=a}l.stateNode=t}else fl||Di(e,l.type,l.stateNode);else l.stateNode=zv(e,u,l.memoizedProps);else n!==u?(n===null?(t=a.stateNode,t===null||X||t.parentNode.removeChild(t)):n.count--,u===null?fl||Di(e,l.type,l.stateNode):zv(e,u,l.memoizedProps)):u===null&&l.stateNode!==null&&nc(l,l.memoizedProps,a.memoizedProps);break;case 27:Ol(t,l,u),Nl(l),n&512&&(X||a===null||yl(a,a.return)),a!==null&&n&4&&nc(l,l.memoizedProps,a.memoizedProps);break;case 5:if(e=ft,ft=!1,Ol(t,l,u),ft=e,Nl(l),n&512&&(X||a===null||yl(a,a.return)),l.flags&32){t=l.stateNode;try{ba(t,""),q=!0}catch(o){Z(l,l.return,o)}}n&4&&l.stateNode!=null&&(t=l.memoizedProps,nc(l,t,a!==null?a.memoizedProps:t)),n&1024&&(fc=!0);break;case 6:if(Ol(t,l,u),Nl(l),n&4){if(l.stateNode===null)throw Error(z(162));t=l.memoizedProps,u=l.stateNode;try{u.nodeValue=t,q=!0}catch(o){Z(l,l.return,o)}}break;case 3:if(q=!1,se=null,e=tt,tt=Un(t.containerInfo),Ol(t,l,u),tt=e,Nl(l),n&4&&a!==null&&a.memoizedState.isDehydrated)try{Ha(t.containerInfo)}catch(o){Z(l,l.return,o)}fc&&(fc=!1,qm(l)),q=!1;break;case 4:n=ft,ft=fl,a=a1(),e=tt,tt=Un(l.stateNode.containerInfo),Ol(t,l,u),Nl(l),tt=e,q&&ka&&(ke=!0),q=a,ft=n;break;case 12:Ol(t,l,u),Nl(l);break;case 31:Ol(t,l,u),Nl(l),n&4&&(t=l.updateQueue,t!==null&&(l.updateQueue=null,ie(l,t)));break;case 13:Ol(t,l,u),Nl(l),l.child.flags&8192&&l.memoizedState!==null!==(a!==null&&a.memoizedState!==null)&&(Nf=Ql()),n&4&&(t=l.updateQueue,t!==null&&(l.updateQueue=null,ie(l,t)));break;case 22:e=l.memoizedState!==null,f=a!==null&&a.memoizedState!==null;var c=fl,i=X,m=ft;fl=c||e,ft=m||e,X=i||f,Ol(t,l,u),X=i,ft=m,fl=c,Nl(l),n&8192&&(t=l.stateNode,t._visibility=e?t._visibility&-2:t._visibility|1,!e||a===null||f||fl||X||(t=f||X,u=fl,a=X,fl=e||fl,X=t,xt(l,2),fl=u,X=a),!e&&ft||ei(l,e)),n&4&&(t=l.updateQueue,t!==null&&(u=t.retryQueue,u!==null&&(t.retryQueue=null,ie(l,u))));break;case 19:Ol(t,l,u),Nl(l),n&4&&(t=l.updateQueue,t!==null&&(l.updateQueue=null,ie(l,t)));break;case 30:n&512&&(X||a===null||yl(a,a.return)),n=a1(),e=ka,f=(u&335544064)===u,c=l.memoizedProps,ka=f&&Yt(c.default,c.update)!=="none",Ol(t,l,u),Nl(l),f&&a!==null&&q&&(l.flags|=4),ka=e,q=n;break;case 21:break;case 7:n&512&&(X||a===null||yl(a,a.return)),a&&a.stateNode!==null&&(a.stateNode._fragmentFiber=l);default:Ol(t,l,u),Nl(l)}}function Nl(l){var t=l.flags;if(t&2){try{for(var u,a=l.return;a!==null;){if(Em(a)){u=a;break}a=a.return}a=null;for(var n=l.return;n!==null;){if(m0(n)){var e=n.stateNode;a===null?a=[e]:a.push(e)}if(y0(n))break;n=n.return}var f=a;if(u==null)throw Error(z(160));switch(u.tag){case 27:var c=u.stateNode,i=ec(l);$e(l,i,c,f);break;case 5:var m=u.stateNode;u.flags&32&&(ba(m,""),u.flags&=-33);var o=ec(l);$e(l,o,m,f);break;case 3:case 4:var T=u.stateNode.containerInfo,y=ec(l);Pc(l,y,T,f);break;default:throw Error(z(161))}}catch(g){Z(l,l.return,g)}l.flags&=-3}t&4096&&(l.flags&=-4097)}function qm(l){if(l.subtreeFlags&1024)for(l=l.child;l!==null;){var t=l;qm(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,sa=!0,t.reset(),sa=!1),l=l.sibling}}function Ju(l,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)Ym(t,l),t=t.sibling;else Dm(t,!1)}function Ym(l,t){var u=l.alternate;if(u===null)li(l,!1);else switch(l.tag){case 3:if(ni=ct=!1,$1(),Ju(t,l),!ct&&!ke){if(l=yt,l!==null)for(var a=0;a<l.length;a+=3){u=l[a];var n=l[a+1];cd(u,l[a+2]),u=u.ownerDocument.documentElement,u!==null&&u.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+n+")"})}l=t.containerInfo,l=l.nodeType===9?l.documentElement:l.ownerDocument.documentElement,l!==null&&l.style.viewTransitionName===""&&(l.style.viewTransitionName="none",l.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),l.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),ni=!0}yt=null;break;case 5:Ju(t,l);break;case 4:a=ct,ct=!1,Ju(t,l),ct&&(ke=!0),ct=a;break;case 22:l.memoizedState===null&&(u.memoizedState!==null?li(l,!1):Ju(t,l));break;case 30:a=ct,n=$1(),ct=!1,Ju(t,l),ct&&(l.flags|=4);var e=l.memoizedProps,f=l.stateNode;t=st(e,f),f=st(u.memoizedProps,f);var c=Yt(e.default,e.update);c==="none"?t=!1:(e=u.memoizedState,u.memoizedState=null,u=l.child,Ul=0,t=d0(l,u,t,f,c,e,!0),Ul!==(e===null?0:e.length)&&(l.flags|=32)),(l.flags&4)!==0&&t?(Na(l,l.memoizedProps.onUpdate),yt=n):n!==null&&(n.push.apply(n,yt),yt=n),ct=(l.flags&32)!==0?!0:a;break;default:Ju(t,l)}}function it(l,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)Mm(l,t.alternate,t),t=t.sibling}function xt(l,t){for(l=l.child;l!==null;){var u=l,a=t;switch(u.tag){case 0:case 11:case 14:case 15:yu(4,u,u.return),xt(u,a);break;case 1:yl(u,u.return);var n=u.stateNode;typeof n.componentWillUnmount==="function"&&bm(u,u.return,n),xt(u,a);break;case 27:(a&2)!==0&&Sd(u.stateNode,u.type,u.memoizedProps);case 5:yl(u,u.return),u.tag!==5&&u.tag!==27||mn(u),xt(u,a);break;case 6:mn(u);break;case 26:yl(u,u.return),n=u.stateNode,u.memoizedState!==null||n===null||X||n.parentNode.removeChild(n),xt(u,a);break;case 22:u.memoizedState===null&&xt(u,a);break;case 30:yl(u,u.return),xt(u,a);break;case 7:yl(u,u.return);default:xt(u,a)}l=l.sibling}}function lt(l,t,u){u=(t.subtreeFlags&8772)!==0?u:u&-2;for(t=t.child;t!==null;){var a=t.alternate,n=l,e=t,f=e.flags,c=(u&1)!==0;switch(e.tag){case 0:case 11:case 15:lt(n,e,u),Zn(4,e);break;case 1:if(lt(n,e,u),a=e,n=a.stateNode,typeof n.componentDidMount==="function")try{n.componentDidMount()}catch(o){Z(a,a.return,o)}if(a=e,n=a.updateQueue,n!==null){var i=a.stateNode;try{var m=n.shared.hiddenCallbacks;if(m!==null)for(n.shared.hiddenCallbacks=null,n=0;n<m.length;n++)Uy(m[n],i)}catch(o){Z(a,a.return,o)}}c&&f&64&&zm(e),vt(e,e.return);break;case 27:(u&2)!==0&&Om(e);case 5:e.tag!==5&&e.tag!==27||F1(e),lt(n,e,u),c&&a===null&&f&4&&kc(e),vt(e,e.return);break;case 6:F1(e);break;case 26:i=e.stateNode,e.memoizedState!==null||i===null||fl||Di(Un(i.ownerDocument),e.type,i),lt(n,e,u),c&&a===null&&f&4&&kc(e),vt(e,e.return);break;case 12:lt(n,e,u);break;case 31:lt(n,e,u),c&&f&4&&Cm(n,e);break;case 13:lt(n,e,u),c&&f&4&&Rm(n,e);break;case 22:e.memoizedState===null&&lt(n,e,u),vt(e,e.return);break;case 30:lt(n,e,u),vt(e,e.return);break;case 7:vt(e,e.return);default:lt(n,e,u)}t=t.sibling}}function h0(l,t){var u=null;l!==null&&l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(u=l.memoizedState.cachePool.pool),l=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(l=t.memoizedState.cachePool.pool),l!==u&&(l!=null&&l.refCount++,u!=null&&Qn(u))}function g0(l,t){l=null,t.alternate!==null&&(l=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==l&&(t.refCount++,l!=null&&Qn(l))}function Jl(l,t,u,a){var n=(u&335544064)===u;if(t.subtreeFlags&(n?10262:10256))for(t=t.child;t!==null;)Gm(l,t,u,a),t=t.sibling;else n&&_m(t)}function Gm(l,t,u,a){var n=(u&335544064)===u;n&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&_e(t);var e=t.flags;switch(t.tag){case 0:case 11:case 15:Jl(l,t,u,a),e&2048&&Zn(9,t);break;case 1:Jl(l,t,u,a);break;case 3:Jl(l,t,u,a),n&&ni&&(l=l.containerInfo,l=l.nodeType===9?l.body:l.nodeName==="HTML"?l.ownerDocument.body:l,l.style.viewTransitionName==="root"&&(l.style.viewTransitionName=""),l=l.ownerDocument.documentElement,l!==null&&l.style.viewTransitionName==="none"&&(l.style.viewTransitionName="")),e&2048&&(e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&Qn(e)));break;case 12:if(e&2048){Jl(l,t,u,a),e=t.stateNode;try{var f=t.memoizedProps,c=f.id,i=f.onPostCommit;typeof i==="function"&&i(c,t.alternate===null?"mount":"update",e.passiveEffectDuration,-0)}catch(m){Z(t,t.return,m)}}else Jl(l,t,u,a);break;case 31:Jl(l,t,u,a);break;case 13:Jl(l,t,u,a);break;case 23:break;case 22:f=t.stateNode,c=t.alternate,t.memoizedState!==null?(n&&c!==null&&c.memoizedState===null&&_e(c),f._visibility&2?Jl(l,t,u,a):dn(l,t)):(n&&c!==null&&c.memoizedState!==null&&_e(t),f._visibility&2?Jl(l,t,u,a):(f._visibility|=2,ru(l,t,u,a,(t.subtreeFlags&10256)!==0||!1))),e&2048&&h0(c,t);break;case 24:Jl(l,t,u,a),e&2048&&g0(t.alternate,t);break;case 30:n&&(e=t.alternate,e!==null&&(Tt(e.child,!0),Tt(t.child,!0))),Jl(l,t,u,a);break;default:Jl(l,t,u,a)}}function ru(l,t,u,a,n){n=n&&((t.subtreeFlags&10256)!==0||!1);for(t=t.child;t!==null;){var e=l,f=t,c=u,i=a,m=f.flags;switch(f.tag){case 0:case 11:case 15:ru(e,f,c,i,n),Zn(8,f);break;case 23:break;case 22:var o=f.stateNode;f.memoizedState!==null?o._visibility&2?ru(e,f,c,i,n):dn(e,f):(o._visibility|=2,ru(e,f,c,i,n)),n&&m&2048&&h0(f.alternate,f);break;case 24:ru(e,f,c,i,n),n&&m&2048&&g0(f.alternate,f);break;default:ru(e,f,c,i,n)}t=t.sibling}}function dn(l,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var u=l,a=t,n=a.flags;switch(a.tag){case 22:dn(u,a),n&2048&&h0(a.alternate,a);break;case 24:dn(u,a),n&2048&&g0(a.alternate,a);break;default:dn(u,a)}t=t.sibling}}var Eu=8192;function Su(l,t,u){if(l.subtreeFlags&Eu)for(l=l.child;l!==null;)Xm(l,t,u),l=l.sibling}function Xm(l,t,u){switch(l.tag){case 26:Su(l,t,u),l.flags&Eu&&(l.memoizedState!==null?Lo(u,tt,l.memoizedState,l.memoizedProps):(l=l.stateNode,(t&335544128)===t&&Ov(u,l)));break;case 5:Su(l,t,u),l.flags&Eu&&(l=l.stateNode,(t&335544128)===t&&Ov(u,l));break;case 3:case 4:var a=tt;tt=Un(l.stateNode.containerInfo),Su(l,t,u),tt=a;break;case 22:l.memoizedState===null&&(a=l.alternate,a!==null&&a.memoizedState!==null?(a=Eu,Eu=16777216,Su(l,t,u),Eu=a):Su(l,t,u));break;case 30:if((l.flags&Eu)!==0&&(a=l.memoizedProps.name,a!=null&&a!=="auto")){var n=l.stateNode;n.paired=null,Gl===null&&(Gl=new Map),Gl.set(a,n)}Su(l,t,u);break;default:Su(l,t,u)}}function Qm(l){var t=l.alternate;if(t!==null&&(l=t.child,l!==null)){t.child=null;do t=l.sibling,l.sibling=null,l=t;while(l!==null)}}function Ja(l){var t=l.deletions;if((l.flags&16)!==0){if(t!==null)for(var u=0;u<t.length;u++){var a=t[u];cl=a,Zm(a,l)}Qm(l)}if(l.subtreeFlags&10256)for(l=l.child;l!==null;)Vm(l),l=l.sibling}function Vm(l){switch(l.tag){case 0:case 11:case 15:Ja(l),l.flags&2048&&yu(9,l,l.return);break;case 3:Ja(l);break;case 12:Ja(l);break;case 22:var t=l.stateNode;l.memoizedState!==null&&t._visibility&2&&(l.return===null||l.return.tag!==13)?(t._visibility&=-3,De(l)):Ja(l);break;default:Ja(l)}}function De(l){var t=l.deletions;if((l.flags&16)!==0){if(t!==null)for(var u=0;u<t.length;u++){var a=t[u];cl=a,Zm(a,l)}Qm(l)}for(l=l.child;l!==null;){switch(t=l,t.tag){case 0:case 11:case 15:yu(8,t,t.return),De(t);break;case 22:u=t.stateNode,u._visibility&2&&(u._visibility&=-3,De(t));break;default:De(t)}l=l.sibling}}function Zm(l,t){for(;cl!==null;){var u=cl;switch(u.tag){case 0:case 11:case 15:yu(8,u,t);break;case 23:case 22:if(u.memoizedState!==null&&u.memoizedState.cachePool!==null){var a=u.memoizedState.cachePool.pool;a!=null&&a.refCount++}break;case 24:Qn(u.memoizedState.cache)}if(a=u.child,a!==null)a.return=u,cl=a;else l:for(u=l;cl!==null;){a=cl;var n=a.sibling,e=a.return;if(sm(a),a===u){cl=null;break l}if(n!==null){n.return=e,cl=n;break l}cl=e}}}var Vg={getCacheForType:function(l){var t=dl(tl),u=t.data.get(l);return u===void 0&&(u=l(),t.data.set(l,u)),u},cacheSignal:function(){return dl(tl).controller.signal}},Zg=typeof WeakMap==="function"?WeakMap:Map,Y=0,x=null,H=null,R=0,Q=0,Bl=null,Ft=!1,Ya=!1,o0=!1,Bt=0,I=0,mu=0,Uu=0,Pe=0,Xl=0,Oa=0,hn=null,Ml=null,ci=!1,Nf=0,jm=0,lf=1/0,tf=null,au=null,F=0,at=null,Gu=null,St=0,ii=0,vi=null,xm=null,ga=null,oa=null,Sa=null,gn=0,Me=null;function jl(){return(Y&2)!==0&&R!==0?R&-R:_.T!==null?T0():pv()}function Lm(){if(Xl===0)if((R&536870912)===0||U){var l=In;In<<=1,(In&3932160)===0&&(In=262144),Xl=l}else Xl=536870912;return l=Sl.current,l!==null&&(l.flags|=32),Xl}function Na(l,t){if(t!=null){var u=l.stateNode,a=u.ref;a===null&&(a=u.ref=vd(st(l.memoizedProps,u))),oa===null&&(oa=[]),oa.push(t.bind(null,a))}}function Hl(l,t,u){if(l===x&&(Q===2||Q===9)||l.cancelPendingCommit!==null)Aa(l,0),Wt(l,R,Xl,!1);if(Yn(l,u),(Y&2)===0||l!==x)l===x&&((Y&2)===0&&(Uu|=u),I===4&&Wt(l,R,Xl,!1)),bt(l)}function Km(l,t,u){if((Y&6)!==0)throw Error(z(327));var a=!u&&(t&127)===0&&(t&l.expiredLanes)===0||qn(l,t),n=a?Lg(l,t):cc(l,t,!0),e=a;do{if(n===0){Ya&&!a&&Wt(l,t,0,!1);break}else{if(u=l.current.alternate,e&&!jg(u)){n=cc(l,t,!1),e=!1;continue}if(n===2){if(e=t,l.errorRecoveryDisabledLanes&e)var f=0;else f=l.pendingLanes&-536870913,f=f!==0?f:f&536870912?536870912:0;if(f!==0){t=f;l:{var c=l;n=hn;var i=c.current.memoizedState.isDehydrated;if(i&&(Aa(c,f).flags|=256),f=cc(c,f,!1),f!==2&&f!==6){if(o0&&!i){c.errorRecoveryDisabledLanes|=e,Uu|=e,n=4;break l}e=Ml,Ml=n,e!==null&&(Ml===null?Ml=e:Ml.push.apply(Ml,e))}n=f}if(e=!1,n!==2)continue}}if(n===1){Aa(l,0),Wt(l,t,0,!0);break}l:{switch(a=l,e=n,e){case 0:case 1:throw Error(z(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:Wt(a,t,Xl,!Ft);break l;case 2:Ml=null;break;case 3:case 5:break;default:throw Error(z(329))}if((t&62914560)===t&&(n=Nf+300-Ql(),10<n)){if(Wt(a,t,Xl,!Ft),cf(a,0,!0)!==0)break l;St=t,a.timeoutHandle=b0(k1.bind(null,a,u,Ml,tf,ci,t,Xl,Uu,Oa,Ft,e,"Throttled",-0,0),n);break l}k1(a,u,Ml,tf,ci,t,Xl,Uu,Oa,Ft,e,null,-0,0)}}break}while(1);bt(l)}function k1(l,t,u,a,n,e,f,c,i,m,o,T,y,g){l.timeoutHandle=-1;var b=t.subtreeFlags,O=(e&335544064)===e;if(T=null,O||b&8192||(b&16785408)===16785408){if(T={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:dt},Gl=null,Xm(t,e,T),O&&(b=T,O=l.containerInfo,O=(O.nodeType===9?O:O.ownerDocument).__reactViewTransition,O!=null&&(b.count++,b.waitingForViewTransition=!0,b=sn.bind(b),O.finished.then(b,b))),b=(e&62914560)===e?Nf-Ql():(e&4194048)===e?jm-Ql():0,b=Ko(T,b),b!==null){St=e,l.cancelPendingCommit=b(lv.bind(null,l,t,e,u,a,n,f,c,i,m,o,T,null,y,g)),Wt(l,e,f,!m);return}}lv(l,t,e,u,a,n,f,c,i,m,o,T)}function jg(l){for(var t=l;;){var u=t.tag;if((u===0||u===11||u===15)&&t.flags&16384&&(u=t.updateQueue,u!==null&&(u=u.stores,u!==null)))for(var a=0;a<u.length;a++){var n=u[a],e=n.getSnapshot;n=n.value;try{if(!xl(e(),n))return!1}catch(f){return!1}}if(u=t.child,t.subtreeFlags&16384&&u!==null)u.return=t,t=u;else{if(t===l)break;for(;t.sibling===null;){if(t.return===null||t.return===l)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Wt(l,t,u,a){t=jv(l,t),t&=~Pe,t&=~Uu,l.suspendedLanes|=t,l.pingedLanes&=~t,a&&(l.warmLanes|=t),a=l.expirationTimes;for(var n=t;0<n;){var e=31-Zl(n),f=1<<e;a[e]=-1,n&=~f}u!==0&&Lv(l,u,t)}function Af(){return(Y&6)===0?(jn(0,!1),!1):!0}function S0(){if(H!==null){if(Q===0)var l=H.return;else l=H,_t=ju=null,Pi(l),ma=null,On=0,l=H;for(;l!==null;)Tm(l.alternate,l),l=l.return;H=null}}function Aa(l,t){var u=l.timeoutHandle;return u!==-1&&(l.timeoutHandle=-1,io(u)),u=l.cancelPendingCommit,u!==null&&(l.cancelPendingCommit=null,u()),St=0,S0(),x=l,H=u=Dt(l.current,null),R=t,Q=0,Bl=null,Ft=!1,Ya=qn(l,t),o0=!1,Oa=Xl=Pe=Uu=mu=I=0,Ml=hn=null,ci=!1,Bt=jv(l,t),hf(),u}function Jm(l,t){M=null,_.H=we,t===Ba||t===Sf?(t=D1(),Q=3):t===pi?(t=D1(),Q=4):Q=t===c0?8:t!==null&&typeof t==="object"&&typeof t.then==="function"?6:1,Bl=t,H===null&&(I=1,Fe(l,Wl(t,l.current)))}function pm(){var l=Sl.current;return l===null?!0:(R&4194048)===R?bl===null?!0:!1:(R&62914560)===R||(R&536870912)!==0?l===bl:!1}function rm(){var l=_.H;return _.H=we,l===null?we:l}function wm(){var l=_.A;return _.A=Vg,l}function uf(){I=4,Ft||(R&4194048)!==R&&Sl.current!==null||(Ya=!0),(mu&134217727)===0&&(Uu&134217727)===0||x===null||Wt(x,R,Xl,!1)}function cc(l,t,u){var a=Y;Y|=2;var n=rm(),e=wm();if(x!==l||R!==t)tf=null,Aa(l,t);t=!1;var f=I;l:do try{if(Q!==0&&H!==null){var c=H,i=Bl;switch(Q){case 8:S0(),f=6;break l;case 3:case 2:case 9:case 6:Sl.current===null&&(t=!0);var m=Q;if(Q=0,Bl=null,fa(l,c,i,m),u&&Ya){f=0;break l}break;default:m=Q,Q=0,Bl=null,fa(l,c,i,m)}}xg(),f=I;break}catch(o){Jm(l,o)}while(1);return t&&l.shellSuspendCounter++,_t=ju=null,Y=a,_.H=n,_.A=e,H===null&&(x=null,R=0,hf()),f}function xg(){for(;H!==null;)Fm(H)}function Lg(l,t){var u=Y;Y|=2;var a=rm(),n=wm();x!==l||R!==t?(tf=null,lf=Ql()+500,Aa(l,t)):Ya=qn(l,t);l:do try{if(Q!==0&&H!==null){t=H;var e=Bl;t:switch(Q){case 1:Q=0,Bl=null,fa(l,t,e,1);break;case 2:case 9:if(_1(e)){Q=0,Bl=null,P1(t);break}t=function(){Q!==2&&Q!==9||x!==l||(Q=7),bt(l)},e.then(t,t);break l;case 3:Q=7;break l;case 4:Q=5;break l;case 7:_1(e)?(Q=0,Bl=null,P1(t)):(Q=0,Bl=null,fa(l,t,e,7));break;case 5:var f=null;switch(H.tag){case 26:f=H.memoizedState;case 5:case 27:var c=H;if(f?bd(f):c.stateNode.complete){Q=0,Bl=null;var i=c.sibling;if(i!==null)H=i;else{var m=c.return;m!==null?(H=m,_f(m)):H=null}break t}}Q=0,Bl=null,fa(l,t,e,5);break;case 6:Q=0,Bl=null,fa(l,t,e,6);break;case 8:S0(),I=6;break l;default:throw Error(z(462))}}Kg();break}catch(o){Jm(l,o)}while(1);if(_t=ju=null,_.H=a,_.A=n,Y=u,H!==null)return 0;return x=null,R=0,hf(),I}function Kg(){for(;H!==null&&!fh();)Fm(H)}function Fm(l){var t=Sm(l.alternate,l,Bt);l.memoizedProps=l.pendingProps,t===null?_f(l):H=t}function P1(l){var t=l,u=t.alternate;switch(t.tag){case 15:case 0:t=x1(u,t,t.pendingProps,t.type,void 0,R);break;case 11:t=x1(u,t,t.pendingProps,t.type.render,t.ref,R);break;case 5:Pi(t);var a=t;a===vl&&(U?(je(a),a.tag===5&&a.stateNode!=null&&(J=a.stateNode)):(je(a),U=!0));default:Tm(u,t),t=H=zy(t,Bt),t=Sm(u,t,Bt)}l.memoizedProps=l.pendingProps,t===null?_f(l):H=t}function fa(l,t,u,a){_t=ju=null,Pi(t),ma=null,On=0;var n=t.return;try{if(Cg(l,n,t,u,R)){I=1,Fe(l,Wl(u,l.current)),H=null;return}}catch(e){if(n!==null)throw H=n,e;I=1,Fe(l,Wl(u,l.current)),H=null;return}if(t.flags&32768){if(U||a===1)l=!0;else if(Ya||(R&536870912)!==0)l=!1;else if(Ft=l=!0,a===2||a===9||a===3||a===6)a=Sl.current,a!==null&&a.tag===13&&(a.flags|=16384);Wm(t,l)}else _f(t)}function _f(l){var t=l;do{if((t.flags&32768)!==0){Wm(t,Ft);return}l=t.return;var u=Yg(t.alternate,t,Bt);if(u!==null){H=u;return}if(t=t.sibling,t!==null){H=t;return}H=t=l}while(t!==null);I===0&&(I=5)}function Wm(l,t){do{var u=Gg(l.alternate,l);if(u!==null){u.flags&=32767,H=u;return}if(u=l.return,u!==null&&(u.flags|=32768,u.subtreeFlags=0,u.deletions=null),!t&&(l=l.sibling,l!==null)){H=l;return}H=l=u}while(l!==null);I=6,H=null}function lv(l,t,u,a,n,e,f,c,i,m,o,T){l.cancelPendingCommit=null;do Df();while(F!==0);if((Y&6)!==0)throw Error(z(327));if(t!==null){if(t===l.current)throw Error(z(177));l===x&&(H=x=null,R=0),Gu=t,at=l,St=u,vi=n,xm=a,Jg(l,t,u,f,c,i,T)}}function Jg(l,t,u,a,n,e,f){var c=t.lanes|t.childLanes;if(ii=c,c|=Zi,Sh(l,u,c,a,n,e),oa=null,(u&335544064)===u?(Sa=zg(l),a=10262):(Sa=null,a=10256),(t.subtreeFlags&a)!==0||(t.flags&a)!==0?(l.callbackNode=null,l.callbackPriority=0,$g(Ge,function(){return hi(),null})):(l.callbackNode=null,l.callbackPriority=0),Ie=!1,a=(t.flags&13878)!==0,(t.subtreeFlags&13878)!==0||a){a=_.T,_.T=null,n=G.p,G.p=2,e=Y,Y|=4;try{Xg(l,t,u)}finally{Y=e,G.p=n,_.T=a}}F=1,Ie?ga=oo(f,l.containerInfo,Sa,yi,mi,rg,di,hi,pg,null,null):(yi(),mi(),di())}function pg(l){if(F!==0){var t=at.onRecoverableError;t(l,{componentStack:null})}}function rg(){F===3&&(F=0,Ym(Gu,at),F=4)}function yi(){if(F===1){F=0;var l=at,t=Gu,u=St,a=(t.flags&13878)!==0;if((t.subtreeFlags&13878)!==0||a){a=_.T,_.T=null;var n=G.p;G.p=2;var e=Y;Y|=4;try{ka=ke=!1,Bm(t,l,u),u=bi;var f=yy(l.containerInfo),c=u.focusedElem,i=u.selectionRange;if(f!==c&&c&&c.ownerDocument&&vy(c.ownerDocument.documentElement,c)){if(i!==null&&Vi(c)){var{start:m,end:o}=i;if(o===void 0&&(o=m),"selectionStart"in c)c.selectionStart=m,c.selectionEnd=Math.min(o,c.value.length);else{var T=c.ownerDocument||document,y=T&&T.defaultView||window;if(y.getSelection){var g=y.getSelection(),b=c.textContent.length,O=Math.min(i.start,b),D=i.end===void 0?O:Math.min(i.end,b);!g.extend&&O>D&&(f=D,D=O,O=f);var d=S1(c,O),v=S1(c,D);if(d&&v&&(g.rangeCount!==1||g.anchorNode!==d.node||g.anchorOffset!==d.offset||g.focusNode!==v.node||g.focusOffset!==v.offset)){var h=T.createRange();h.setStart(d.node,d.offset),g.removeAllRanges(),O>D?(g.addRange(h),g.extend(v.node,v.offset)):(h.setEnd(v.node,v.offset),g.addRange(h))}}}}T=[];for(g=c;g=g.parentNode;)g.nodeType===1&&T.push({element:g,left:g.scrollLeft,top:g.scrollTop});typeof c.focus==="function"&&c.focus();for(c=0;c<T.length;c++){var S=T[c];S.element.scrollLeft=S.left,S.element.scrollTop=S.top}}sa=!!zi,bi=zi=null}finally{Y=e,G.p=n,_.T=a}}l.current=t,F=2}}function mi(){if(F===2){F=0;var l=at,t=Gu,u=(t.flags&8772)!==0;if((t.subtreeFlags&8772)!==0||u){u=_.T,_.T=null;var a=G.p;G.p=2;var n=Y;Y|=4;try{Mm(l,t.alternate,t)}finally{Y=n,G.p=a,_.T=u}}F=3}}function di(){if(F===4||F===3){F=0;var l=ga;ga=null,ch();var t=at,u=Gu,a=St,n=xm,e=(a&335544064)===a?10262:10256;if((u.subtreeFlags&e)!==0||(u.flags&e)!==0?F=5:(F=0,Gu=at=null,$m(t,t.pendingLanes)),e=t.pendingLanes,e===0&&(au=null),Bi(a),u=u.stateNode,Vl&&typeof Vl.onCommitFiberRoot==="function")try{Vl.onCommitFiberRoot(Bn,u,void 0,(u.current.flags&128)===128)}catch(m){}if(n!==null){u=_.T,e=G.p,G.p=2,_.T=null;try{for(var f=t.onRecoverableError,c=0;c<n.length;c++){var i=n[c];f(i.value,{componentStack:i.stack})}}finally{_.T=u,G.p=e}}if(n=oa,f=Sa,Sa=null,n!==null&&(oa=null,f===null&&(f=[]),l!==null))for(i=0;i<n.length;i++)u=(0,n[i])(f),u!==void 0&&l.finished.finally(u);(St&3)!==0&&Df(),bt(t),e=t.pendingLanes,(a&261930)!==0&&(e&42)!==0?t===Me?gn++:(gn=0,Me=t):(gn=0,Me=null),jn(0,!1)}}function $m(l,t){(l.pooledCacheLanes&=t)===0&&(t=l.pooledCache,t!=null&&(l.pooledCache=null,Qn(t)))}function Df(){return ga!==null&&(ga.skipTransition(),ga=null),yi(),mi(),di(),hi()}function hi(){if(F!==5)return!1;var l=at,t=ii;ii=0;var u=Bi(St),a=_.T,n=G.p;try{G.p=32>u?32:u,_.T=null,u=vi,vi=null;var e=at,f=St;if(F=0,Gu=at=null,St=0,(Y&6)!==0)throw Error(z(331));var c=Y;if(Y|=4,Vm(e.current),Gm(e,e.current,f,u),Y=c,jn(0,!1),Vl&&typeof Vl.onPostCommitFiberRoot==="function")try{Vl.onPostCommitFiberRoot(Bn,e)}catch(i){}return!0}finally{G.p=n,_.T=a,$m(l,t)}}function tv(l,t,u){t=Wl(u,t),t=rc(l.stateNode,t,2),l=lu(l,t,2),l!==null&&(Yn(l,2),bt(l))}function Z(l,t,u){if(l.tag===3)tv(l,l,u);else for(;t!==null;){if(t.tag===3){tv(t,l,u);break}else if(t.tag===1){var a=t.stateNode;if(typeof t.type.getDerivedStateFromError==="function"||typeof a.componentDidCatch==="function"&&(au===null||!au.has(a))){l=Wl(u,l),u=mm(2),a=lu(t,u,2),a!==null&&(dm(u,a,t,l),Yn(a,2),bt(a));break}}t=t.return}}function ic(l,t,u){var a=l.pingCache;if(a===null){a=l.pingCache=new Zg;var n=new Set;a.set(t,n)}else n=a.get(t),n===void 0&&(n=new Set,a.set(t,n));n.has(u)||(o0=!0,n.add(u),l=wg.bind(null,l,t,u),t.then(l,l))}function wg(l,t,u){var a=l.pingCache;a!==null&&a.delete(t),l.pingedLanes|=l.suspendedLanes&u,l.warmLanes&=~u,x===l&&(R&u)===u&&(I===4||I===3&&(R&62914560)===R&&300>Ql()-Nf?(Y&2)===0?Aa(l,0):Pe|=u:Pe|=u,Oa===R&&(Oa=0)),bt(l)}function Im(l,t){t===0&&(t=xv()),l=Zu(l,t),l!==null&&(Yn(l,t),bt(l))}function Fg(l){var t=l.memoizedState,u=0;t!==null&&(u=t.retryLane),Im(l,u)}function Wg(l,t){var u=0;switch(l.tag){case 31:case 13:var{stateNode:a,memoizedState:n}=l;n!==null&&(u=n.retryLane);break;case 19:a=l.stateNode;break;case 22:a=l.stateNode._retryCache;break;default:throw Error(z(314))}a!==null&&a.delete(t),Im(l,u)}function $g(l,t){return Ci(l,t)}var _a=null,wu=null,gi=!1,af=!1,vc=!1,$t=0;function bt(l){l!==wu&&l.next===null&&(wu===null?_a=wu=l:wu=wu.next=l),af=!0,gi||(gi=!0,kg())}function jn(l,t){if(!vc&&af){vc=!0;do{var u=!1;for(var a=_a;a!==null;){if(!t)if(l!==0){var n=a.pendingLanes;if(n===0)var e=0;else{var f=a.suspendedLanes,c=a.pingedLanes;e=(1<<31-Zl(42|l)+1)-1,e&=n&~(f&~c),e=e&201326741?e&201326741|1:e?e|2:0}e!==0&&(u=!0,uv(a,e))}else e=R,e=cf(a,a===x?e:0,a.cancelPendingCommit!==null||a.timeoutHandle!==-1),(e&3)===0||qn(a,e)||(u=!0,uv(a,e));a=a.next}}while(u);vc=!1}}function Ig(){km()}function km(){af=gi=!1;var l=0;$t!==0&&co()&&(l=$t);for(var t=Ql(),u=null,a=_a;a!==null;){var n=a.next,e=Pm(a,t);if(e===0)a.next=null,u===null?_a=n:u.next=n,n===null&&(wu=u);else if(u=a,l!==0||(e&3)!==0)af=!0;a=n}F!==0&&F!==5||jn(l,!1),$t!==0&&($t=0)}function Pm(l,t){for(var{suspendedLanes:u,pingedLanes:a,expirationTimes:n}=l,e=l.pendingLanes&-62914561;0<e;){var f=31-Zl(e),c=1<<f,i=n[f];if(i===-1){if((c&u)===0||(c&a)!==0)n[f]=oh(c,t)}else i<=t&&(l.expiredLanes|=c);e&=~c}if(t=x,u=R,u=cf(l,l===t?u:0,l.cancelPendingCommit!==null||l.timeoutHandle!==-1),a=l.callbackNode,u===0||l===t&&(Q===2||Q===9)||l.cancelPendingCommit!==null)return a!==null&&a!==null&&Lf(a),l.callbackNode=null,l.callbackPriority=0;if((u&3)===0||qn(l,u)){if(t=u&-u,t===l.callbackPriority)return t;switch(a!==null&&Lf(a),Bi(u)){case 2:case 8:u=Vv;break;case 32:u=Ge;break;case 268435456:u=Zv;break;default:u=Ge}return a=ld.bind(null,l),u=Ci(u,a),l.callbackPriority=t,l.callbackNode=u,t}return a!==null&&a!==null&&Lf(a),l.callbackPriority=2,l.callbackNode=null,2}function ld(l,t){if(F!==0&&F!==5)return l.callbackNode=null,l.callbackPriority=0,null;var u=l.callbackNode;if(Df()&&l.callbackNode!==u)return null;var a=R;if(a=cf(l,l===x?a:0,l.cancelPendingCommit!==null||l.timeoutHandle!==-1),a===0)return null;return Km(l,a,t),Pm(l,Ql()),l.callbackNode!=null&&l.callbackNode===u?ld.bind(null,l):null}function uv(l,t){if(Df())return null;Km(l,t,!0)}function kg(){vo(function(){(Y&6)!==0?Ci(Qv,Ig):km()})}function T0(){if($t===0){var l=Ru;l===0&&(l=$n,$n<<=1,($n&261888)===0&&($n=256)),$t=l}return $t}function av(l){return l==null||typeof l==="symbol"||typeof l==="boolean"?null:typeof l==="function"?l:he(l)}function Pg(l,t,u,a,n){if(t==="submit"&&u&&u.stateNode===n){var e=av((n[Rl]||null).action),f=a.submitter;f&&(t=(t=f[Rl]||null)?av(t.formAction):f.getAttribute("formAction"),t!==null&&(e=t,f=null));var c=new yf("action","action",null,a,n);l.push({event:c,listeners:[{instance:null,listener:function(){if(a.defaultPrevented){if($t!==0){var i=new FormData(n,f);Jc(u,{pending:!0,data:i,method:n.method,action:e},null,i)}}else typeof e==="function"&&(c.preventDefault(),i=new FormData(n,f),Jc(u,{pending:!0,data:i,method:n.method,action:e},e,i))},currentTarget:n}]})}}for(Pa=0;Pa<qc.length;Pa++)ln=qc[Pa],oi=ln.toLowerCase(),Si=ln[0].toUpperCase()+ln.slice(1),nt(oi,"on"+Si);var ln,oi,Si,Pa;nt(dy,"onAnimationEnd");nt(hy,"onAnimationIteration");nt(gy,"onAnimationStart");nt("dblclick","onDoubleClick");nt("focusin","onFocus");nt("focusout","onBlur");nt(yg,"onTransitionRun");nt(mg,"onTransitionStart");nt(dg,"onTransitionCancel");nt(oy,"onTransitionEnd");za("onMouseEnter",["mouseout","mouseover"]);za("onMouseLeave",["mouseout","mouseover"]);za("onPointerEnter",["pointerout","pointerover"]);za("onPointerLeave",["pointerout","pointerover"]);Qu("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Qu("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Qu("onBeforeInput",["compositionend","keypress","textInput","paste"]);Qu("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Qu("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Qu("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var _n="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),lo=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(_n));function td(l,t){t=(t&4)!==0;for(var u=0;u<l.length;u++){var a=l[u],n=a.event;a=a.listeners;l:{var e=void 0;if(t)for(var f=a.length-1;0<=f;f--){var c=a[f],i=c.instance,m=c.currentTarget;if(c=c.listener,i!==e&&n.isPropagationStopped())break l;e=c,n.currentTarget=m;try{e(n)}catch(o){Qe(o)}n.currentTarget=null,e=i}else for(f=0;f<a.length;f++){if(c=a[f],i=c.instance,m=c.currentTarget,c=c.listener,i!==e&&n.isPropagationStopped())break l;e=c,n.currentTarget=m;try{e(n)}catch(o){Qe(o)}n.currentTarget=null,e=i}}}}function s(l,t){var u=t[P0];u===void 0&&(u=t[P0]=new Set);var a=l+"__bubble";u.has(a)||(ud(t,l,2,!1),u.add(a))}function yc(l,t,u){var a=0;t&&(a|=4),ud(u,l,a,t)}var ve="_reactListening"+Math.random().toString(36).slice(2);function z0(l){if(!l[ve]){l[ve]=!0,wv.forEach(function(u){u!=="selectionchange"&&(lo.has(u)||yc(u,!1,l),yc(u,!0,l))});var t=l.nodeType===9?l:l.ownerDocument;t===null||t[ve]||(t[ve]=!0,yc("selectionchange",!1,t))}}function ud(l,t,u,a){switch(Md(t)){case 2:var n=wo;break;case 8:n=Fo;break;default:n=D0}u=n.bind(null,t,u,l),n=void 0,!Hc||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(n=!0),a?n!==void 0?l.addEventListener(t,u,{capture:!0,passive:n}):l.addEventListener(t,u,!0):n!==void 0?l.addEventListener(t,u,{passive:n}):l.addEventListener(t,u,!1)}function mc(l,t,u,a,n){var e=a;if((t&1)===0&&(t&2)===0&&a!==null)l:for(;;){if(a===null)return;var f=a.tag;if(f===3||f===4){var c=a.stateNode.containerInfo;if(c===n)break;if(f===4)for(f=a.return;f!==null;){var i=f.tag;if((i===3||i===4)&&f.stateNode.containerInfo===n)return;f=f.return}for(;c!==null;){if(f=Ou(c),f===null)return;if(i=f.tag,i===5||i===6||i===26||i===27){a=e=f;continue l}c=c.parentNode}}a=a.return}ty(function(){var m=e,o=Yi(u),T=[];l:{var y=Sy.get(l);if(y!==void 0){var g=yf,b=l;switch(l){case"keypress":if(oe(u)===0)break l;case"keydown":case"keyup":g=jh;break;case"focusin":b="focus",g=Ff;break;case"focusout":b="blur",g=Ff;break;case"beforeblur":case"afterblur":g=Ff;break;case"click":if(u.button===2)break l;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":g=c1;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":g=sh;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":g=ph;break;case dy:case hy:case gy:g=Rh;break;case oy:g=wh;break;case"scroll":case"scrollend":g=Mh;break;case"wheel":g=Wh;break;case"copy":case"cut":case"paste":g=qh;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":g=v1;break;case"submit":g=Kh;break;case"toggle":case"beforetoggle":g=Ih}var O=(t&4)!==0,D=!O&&(l==="scroll"||l==="scrollend"),d=O?y!==null?y+"Capture":null:y;O=[];for(var v=m,h;v!==null;){var S=v;if(h=S.stateNode,S=S.tag,S!==5&&S!==26&&S!==27||h===null||d===null||(S=Sn(v,d),S!=null&&O.push(Dn(v,S,h))),D)break;v=v.return}0<O.length&&(y=new g(y,b,null,u,o),T.push({event:y,listeners:O}))}}if((t&7)===0){l:{if(g=l==="mouseover"||l==="pointerover",y=l==="mouseout"||l==="pointerout",g&&u!==sc&&(b=u.relatedTarget||u.fromElement)&&(Ou(b)||b[Ca]))break l;if(y||g){if(b=o.window===o?o:(g=o.ownerDocument)?g.defaultView||g.parentWindow:window,y){if(g=u.relatedTarget||u.toElement,y=m,g=g?Ou(g):null,g!==null&&(D=Rn(g),O=g.tag,g!==D||O!==5&&O!==27&&O!==6))g=null}else y=null,g=m;if(y!==g){if(O=c1,S="onMouseLeave",d="onMouseEnter",v="mouse",l==="pointerout"||l==="pointerover")O=v1,S="onPointerLeave",d="onPointerEnter",v="pointer";D=y==null?b:Fa(y),h=g==null?b:Fa(g),b=new O(S,v+"leave",y,u,o),b.target=D,b.relatedTarget=h,S=null,Ou(o)===m&&(O=new O(d,v+"enter",g,u,o),O.target=h,O.relatedTarget=D,S=O),D=S,O=y&&g?Sc(y,g,to):null,y!==null&&nv(T,b,y,O,!1),g!==null&&D!==null&&nv(T,D,g,O,!0)}}}l:{if(y=m?Fa(m):window,g=y.nodeName&&y.nodeName.toLowerCase(),g==="select"||g==="input"&&y.type==="file")var E=h1;else if(d1(y))if(cy)E=cg;else{E=eg;var C=ng}else g=y.nodeName,!g||g.toLowerCase()!=="input"||y.type!=="checkbox"&&y.type!=="radio"?m&&qi(m.elementType)&&(E=h1):E=fg;if(E&&(E=E(l,m))){fy(T,E,u,o);break l}C&&C(l,y,m)}switch(C=m?Fa(m):window,l){case"focusin":if(d1(C)||C.contentEditable==="true")la=C,Rc=m,an=null;break;case"focusout":an=Rc=la=null;break;case"mousedown":Bc=!0;break;case"contextmenu":case"mouseup":case"dragend":Bc=!1,T1(T,u,o);break;case"selectionchange":if(vg)break;case"keydown":case"keyup":T1(T,u,o)}var N;if(Qi)l:{switch(l){case"compositionstart":var A="onCompositionStart";break l;case"compositionend":A="onCompositionEnd";break l;case"compositionupdate":A="onCompositionUpdate";break l}A=void 0}else Pu?ny(l,u)&&(A="onCompositionEnd"):l==="keydown"&&u.keyCode===229&&(A="onCompositionStart");if(A&&(ay&&u.locale!=="ko"&&(Pu||A!=="onCompositionStart"?A==="onCompositionEnd"&&Pu&&(N=uy()):(rt=o,Gi=("value"in rt)?rt.value:rt.textContent,Pu=!0)),C=nf(m,A),0<C.length&&(A=new i1(A,l,null,u,o),T.push({event:A,listeners:C}),N?A.data=N:(N=ey(u),N!==null&&(A.data=N)))),N=Ph?lg(l,u):tg(l,u))A=nf(m,"onBeforeInput"),0<A.length&&(C=new i1("onBeforeInput","beforeinput",null,u,o),T.push({event:C,listeners:A}),C.data=N);Pg(T,l,m,u,o)}td(T,t)})}function Dn(l,t,u){return{instance:l,listener:t,currentTarget:u}}function nf(l,t){for(var u=t+"Capture",a=[];l!==null;){var n=l,e=n.stateNode;if(n=n.tag,n!==5&&n!==26&&n!==27||e===null||(n=Sn(l,u),n!=null&&a.unshift(Dn(l,n,e)),n=Sn(l,t),n!=null&&a.push(Dn(l,n,e))),l.tag===3)return a;l=l.return}return[]}function to(l){if(l===null)return null;do l=l.return;while(l&&l.tag!==5&&l.tag!==27);return l?l:null}function nv(l,t,u,a,n){for(var e=t._reactName,f=[];u!==null&&u!==a;){var c=u,i=c.alternate,m=c.stateNode;if(c=c.tag,i!==null&&i===a)break;c!==5&&c!==26&&c!==27||m===null||(i=m,n?(m=Sn(u,e),m!=null&&f.unshift(Dn(u,m,i))):n||(m=Sn(u,e),m!=null&&f.push(Dn(u,m,i)))),u=u.return}f.length!==0&&l.push({event:t,listeners:f})}var uo=/\r\n?/g,ao=/\u0000|\uFFFD/g;function ev(l){return(typeof l==="string"?l:""+l).replace(uo,`
`).replace(ao,"")}function ad(l,t){return t=ev(t),ev(l)===t?!0:!1}function V(l,t,u,a,n,e){switch(u){case"children":if(typeof a==="string")t==="body"||t==="textarea"&&a===""||ba(l,a);else if(typeof a==="number"||typeof a==="bigint")t!=="body"&&ba(l,""+a);else return;break;case"className":Pn(l,"class",a);break;case"tabIndex":Pn(l,"tabindex",a);break;case"dir":case"role":case"viewBox":case"width":case"height":Pn(l,u,a);break;case"style":ly(l,a,e);return;case"data":if(t!=="object"){Pn(l,"data",a);break}case"src":case"href":if(a===""&&(t!=="a"||u!=="href")){l.removeAttribute(u);break}if(a==null||typeof a==="function"||typeof a==="symbol"||typeof a==="boolean"){l.removeAttribute(u);break}a=he(a),l.setAttribute(u,a);break;case"action":case"formAction":if(typeof a==="function"){l.setAttribute(u,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof e==="function"&&(u==="formAction"?(t!=="input"&&V(l,t,"name",n.name,n,null),V(l,t,"formEncType",n.formEncType,n,null),V(l,t,"formMethod",n.formMethod,n,null),V(l,t,"formTarget",n.formTarget,n,null)):(V(l,t,"encType",n.encType,n,null),V(l,t,"method",n.method,n,null),V(l,t,"target",n.target,n,null)));if(a==null||typeof a==="symbol"||typeof a==="boolean"){l.removeAttribute(u);break}a=he(a),l.setAttribute(u,a);break;case"onClick":a!=null&&(l.onclick=dt);return;case"onScroll":a!=null&&s("scroll",l);return;case"onScrollEnd":a!=null&&s("scrollend",l);return;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!=="object"||!("__html"in a))throw Error(z(61));if(u=a.__html,u!=null){if(n.children!=null)throw Error(z(60));(e!=null?e.__html:void 0)!==u&&(l.innerHTML=u)}}break;case"multiple":l.multiple=a&&typeof a!=="function"&&typeof a!=="symbol";break;case"muted":l.muted=a&&typeof a!=="function"&&typeof a!=="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(a==null||typeof a==="function"||typeof a==="boolean"||typeof a==="symbol"){l.removeAttribute("xlink:href");break}u=he(a),l.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",u);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":a!=null&&typeof a!=="function"&&typeof a!=="symbol"?l.setAttribute(u,a):l.removeAttribute(u);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":a&&typeof a!=="function"&&typeof a!=="symbol"?l.setAttribute(u,""):l.removeAttribute(u);break;case"capture":case"download":a===!0?l.setAttribute(u,""):a!==!1&&a!=null&&typeof a!=="function"&&typeof a!=="symbol"?l.setAttribute(u,a):l.removeAttribute(u);break;case"cols":case"rows":case"size":case"span":a!=null&&typeof a!=="function"&&typeof a!=="symbol"&&!isNaN(a)&&1<=a?l.setAttribute(u,a):l.removeAttribute(u);break;case"rowSpan":case"start":a==null||typeof a==="function"||typeof a==="symbol"||isNaN(a)?l.removeAttribute(u):l.setAttribute(u,a);break;case"popover":s("beforetoggle",l),s("toggle",l),de(l,"popover",a);break;case"xlinkActuate":Ot(l,"http://www.w3.org/1999/xlink","xlink:actuate",a);break;case"xlinkArcrole":Ot(l,"http://www.w3.org/1999/xlink","xlink:arcrole",a);break;case"xlinkRole":Ot(l,"http://www.w3.org/1999/xlink","xlink:role",a);break;case"xlinkShow":Ot(l,"http://www.w3.org/1999/xlink","xlink:show",a);break;case"xlinkTitle":Ot(l,"http://www.w3.org/1999/xlink","xlink:title",a);break;case"xlinkType":Ot(l,"http://www.w3.org/1999/xlink","xlink:type",a);break;case"xmlBase":Ot(l,"http://www.w3.org/XML/1998/namespace","xml:base",a);break;case"xmlLang":Ot(l,"http://www.w3.org/XML/1998/namespace","xml:lang",a);break;case"xmlSpace":Ot(l,"http://www.w3.org/XML/1998/namespace","xml:space",a);break;case"is":de(l,"is",a);break;case"innerText":case"textContent":return;default:if(!(2<u.length)||u[0]!=="o"&&u[0]!=="O"||u[1]!=="n"&&u[1]!=="N")u=_h.get(u)||u,de(l,u,a);else return}q=!0}function Ti(l,t,u,a,n,e){switch(u){case"style":ly(l,a,e);return;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!=="object"||!("__html"in a))throw Error(z(61));if(u=a.__html,u!=null){if(n.children!=null)throw Error(z(60));(e!=null?e.__html:void 0)!==u&&(l.innerHTML=u)}}break;case"children":if(typeof a==="string")ba(l,a);else if(typeof a==="number"||typeof a==="bigint")ba(l,""+a);else return;break;case"onScroll":a!=null&&s("scroll",l);return;case"onScrollEnd":a!=null&&s("scrollend",l);return;case"onClick":a!=null&&(l.onclick=dt);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!Fv.hasOwnProperty(u))l:{if(u[0]==="o"&&u[1]==="n"&&(n=u.endsWith("Capture"),e=u.slice(2,n?u.length-7:void 0),t=l[Rl]||null,t=t!=null?t[u]:null,typeof t==="function"&&l.removeEventListener(e,t,n),typeof a==="function")){typeof t!=="function"&&t!==null&&(u in l?l[u]=null:l.hasAttribute(u)&&l.removeAttribute(u)),l.addEventListener(e,a,n);break l}q=!0,u in l?l[u]=a:a===!0?l.setAttribute(u,""):de(l,u,a)}return}q=!0}function ol(l,t,u){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":s("error",l),s("load",l);var a=!1,n=!1,e;for(e in u)if(u.hasOwnProperty(e)){var f=u[e];if(f!=null)switch(e){case"src":a=!0;break;case"srcSet":n=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(z(137,t));default:V(l,t,e,f,u,null)}}n&&V(l,t,"srcSet",u.srcSet,u,null),a&&V(l,t,"src",u.src,u,null);return;case"input":s("invalid",l);var c=e=f=n=null,i=null,m=null;for(a in u)if(u.hasOwnProperty(a)){var o=u[a];if(o!=null)switch(a){case"name":n=o;break;case"type":f=o;break;case"checked":i=o;break;case"defaultChecked":m=o;break;case"value":e=o;break;case"defaultValue":c=o;break;case"children":case"dangerouslySetInnerHTML":if(o!=null)throw Error(z(137,t));break;default:V(l,t,a,o,u,null)}}Iv(l,e,c,i,m,f,n,!1);return;case"select":s("invalid",l),a=f=e=null;for(n in u)if(u.hasOwnProperty(n)&&(c=u[n],c!=null))switch(n){case"value":e=c;break;case"defaultValue":f=c;break;case"multiple":a=c;default:V(l,t,n,c,u,null)}t=e,u=f,l.multiple=!!a,t!=null?ia(l,!!a,t,!1):u!=null&&ia(l,!!a,u,!0);return;case"textarea":s("invalid",l),e=n=a=null;for(f in u)if(u.hasOwnProperty(f)&&(c=u[f],c!=null))switch(f){case"value":a=c;break;case"defaultValue":n=c;break;case"children":e=c;break;case"dangerouslySetInnerHTML":if(c!=null)throw Error(z(91));break;default:V(l,t,f,c,u,null)}Pv(l,a,n,e);return;case"option":for(i in u)if(u.hasOwnProperty(i)&&(a=u[i],a!=null))switch(i){case"selected":l.selected=a&&typeof a!=="function"&&typeof a!=="symbol";break;default:V(l,t,i,a,u,null)}return;case"dialog":s("beforetoggle",l),s("toggle",l),s("cancel",l),s("close",l);break;case"iframe":case"object":s("load",l);break;case"video":case"audio":for(a=0;a<_n.length;a++)s(_n[a],l);break;case"image":s("error",l),s("load",l);break;case"details":s("toggle",l);break;case"embed":case"source":case"link":s("error",l),s("load",l);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(m in u)if(u.hasOwnProperty(m)&&(a=u[m],a!=null))switch(m){case"children":case"dangerouslySetInnerHTML":throw Error(z(137,t));default:V(l,t,m,a,u,null)}return;default:if(qi(t)){for(o in u)u.hasOwnProperty(o)&&(a=u[o],a!==void 0&&Ti(l,t,o,a,u,void 0));return}}for(c in u)u.hasOwnProperty(c)&&(a=u[c],a!=null&&V(l,t,c,a,u,null))}var no={};function eo(l,t,u,a){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var n=null,e=null,f=null,c=null,i=null,m=null,o=null;for(g in u){var T=u[g];if(u.hasOwnProperty(g)&&T!=null)switch(g){case"checked":break;case"value":break;case"defaultValue":i=T;default:a.hasOwnProperty(g)||V(l,t,g,null,a,T)}}for(var y in a){var g=a[y];if(T=u[y],a.hasOwnProperty(y)&&(g!=null||T!=null))switch(y){case"type":g!==T&&(q=!0),e=g;break;case"name":g!==T&&(q=!0),n=g;break;case"checked":g!==T&&(q=!0),m=g;break;case"defaultChecked":g!==T&&(q=!0),o=g;break;case"value":g!==T&&(q=!0),f=g;break;case"defaultValue":g!==T&&(q=!0),c=g;break;case"children":case"dangerouslySetInnerHTML":if(g!=null)throw Error(z(137,t));break;default:g!==T&&V(l,t,y,g,a,T)}}Uc(l,f,c,i,m,o,e,n);return;case"select":g=f=c=y=null;for(e in u)if(i=u[e],u.hasOwnProperty(e)&&i!=null)switch(e){case"value":break;case"multiple":g=i;default:a.hasOwnProperty(e)||V(l,t,e,null,a,i)}for(n in a)if(e=a[n],i=u[n],a.hasOwnProperty(n)&&(e!=null||i!=null))switch(n){case"value":e!==i&&(q=!0),y=e;break;case"defaultValue":e!==i&&(q=!0),c=e;break;case"multiple":e!==i&&(q=!0),f=e;default:e!==i&&V(l,t,n,e,a,i)}t=c,u=f,a=g,y!=null?ia(l,!!u,y,!1):!!a!==!!u&&(t!=null?ia(l,!!u,t,!0):ia(l,!!u,u?[]:"",!1));return;case"textarea":g=y=null;for(c in u)if(n=u[c],u.hasOwnProperty(c)&&n!=null&&!a.hasOwnProperty(c))switch(c){case"value":break;case"children":break;default:V(l,t,c,null,a,n)}for(f in a)if(n=a[f],e=u[f],a.hasOwnProperty(f)&&(n!=null||e!=null))switch(f){case"value":n!==e&&(q=!0),y=n;break;case"defaultValue":n!==e&&(q=!0),g=n;break;case"children":break;case"dangerouslySetInnerHTML":if(n!=null)throw Error(z(91));break;default:n!==e&&V(l,t,f,n,a,e)}kv(l,y,g);return;case"option":for(var b in u)if(y=u[b],u.hasOwnProperty(b)&&y!=null&&!a.hasOwnProperty(b))switch(b){case"selected":l.selected=!1;break;default:V(l,t,b,null,a,y)}for(i in a)if(y=a[i],g=u[i],a.hasOwnProperty(i)&&y!==g&&(y!=null||g!=null))switch(i){case"selected":y!==g&&(q=!0),l.selected=y&&typeof y!=="function"&&typeof y!=="symbol";break;default:V(l,t,i,y,a,g)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var O in u)y=u[O],u.hasOwnProperty(O)&&y!=null&&!a.hasOwnProperty(O)&&V(l,t,O,null,a,y);for(m in a)if(y=a[m],g=u[m],a.hasOwnProperty(m)&&y!==g&&(y!=null||g!=null))switch(m){case"children":case"dangerouslySetInnerHTML":if(y!=null)throw Error(z(137,t));break;default:V(l,t,m,y,a,g)}return;default:if(qi(t)){for(var D in u)y=u[D],u.hasOwnProperty(D)&&y!==void 0&&!a.hasOwnProperty(D)&&Ti(l,t,D,void 0,a,y);for(o in a)y=a[o],g=u[o],!a.hasOwnProperty(o)||y===g||y===void 0&&g===void 0||Ti(l,t,o,y,a,g);return}}for(var d in u)y=u[d],u.hasOwnProperty(d)&&y!=null&&!a.hasOwnProperty(d)&&V(l,t,d,null,a,y);for(T in a)y=a[T],g=u[T],!a.hasOwnProperty(T)||y===g||y==null&&g==null||V(l,t,T,y,a,g)}function fv(l){switch(l){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function fo(){if(typeof performance.getEntriesByType==="function"){for(var l=0,t=0,u=performance.getEntriesByType("resource"),a=0;a<u.length;a++){var n=u[a],{transferSize:e,initiatorType:f,duration:c}=n;if(e&&c&&fv(f)){f=0,c=n.responseEnd;for(a+=1;a<u.length;a++){var i=u[a],m=i.startTime;if(m>c)break;var o=i.transferSize,T=i.initiatorType;o&&fv(T)&&(i=i.responseEnd,f+=o*(i<c?1:(c-m)/(i-m)))}if(--a,t+=8*(e+f)/(n.duration/1000),l++,10<l)break}}if(0<l)return t/l/1e6}return navigator.connection&&(l=navigator.connection.downlink,typeof l==="number")?l:5}var zi=null,bi=null;function Mn(l){return l.nodeType===9?l:l.ownerDocument}function cv(l){switch(l){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function nd(l,t){if(l===0)switch(t){case"svg":return 1;case"math":return 2;default:return 0}return l===1&&t==="foreignObject"?0:l}function ed(l,t,u,a){return u=Mn(u).createElement(l),u[ml]=a,u[Rl]=t,ol(u,l,t),il(u),u}function Ei(l,t){return l==="textarea"||l==="noscript"||typeof t.children==="string"||typeof t.children==="number"||typeof t.children==="bigint"||typeof t.dangerouslySetInnerHTML==="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var dc=null;function co(){var l=window.event;if(l&&l.type==="popstate"){if(l===dc)return!1;return dc=l,!0}return dc=null,!1}var b0=typeof setTimeout==="function"?setTimeout:void 0,io=typeof clearTimeout==="function"?clearTimeout:void 0,iv=typeof Promise==="function"?Promise:void 0,vv=typeof requestAnimationFrame==="function"?requestAnimationFrame:b0,vo=typeof queueMicrotask==="function"?queueMicrotask:typeof iv<"u"?function(l){return iv.resolve(null).then(l).catch(yo)}:b0;function yo(l){setTimeout(function(){throw l})}function hu(l){return l==="head"}function yv(l,t){var u=t,a=0;do{var n=u.nextSibling;if(l.removeChild(u),n&&n.nodeType===8)if(u=n.data,u==="/$"||u==="/&"){if(a===0){l.removeChild(n),Ha(t);return}a--}else if(u==="$"||u==="$?"||u==="$~"||u==="$!"||u==="&")a++;else if(u==="html")gc(l.ownerDocument.documentElement);else if(u==="head"){u=l.ownerDocument.head,gc(u);for(var e=u.firstChild;e;){var f=e.nextSibling,c=e.nodeName;e[Gn]||c==="SCRIPT"||c==="STYLE"||c==="LINK"&&e.rel.toLowerCase()==="stylesheet"||u.removeChild(e),e=f}}else u==="body"&&gc(l.ownerDocument.body);u=n}while(u);Ha(t)}function mv(l,t){var u=l;l=0;do{var a=u.nextSibling;if(u.nodeType===1?t?(u._stashedDisplay=u.style.display,u.style.display="none"):(u.style.display=u._stashedDisplay||"",u.getAttribute("style")===""&&u.removeAttribute("style")):u.nodeType===3&&(t?(u._stashedText=u.nodeValue,u.nodeValue=""):u.nodeValue=u._stashedText||""),a&&a.nodeType===8)if(u=a.data,u==="/$")if(l===0)break;else l--;else u!=="$"&&u!=="$?"&&u!=="$~"&&u!=="$!"||l++;u=a}while(u)}function fd(l,t,u){if(t=CSS.escape(t)!==t?"r-"+btoa(t).replace(/=/g,""):t,l.style.viewTransitionName=t,u!=null&&(l.style.viewTransitionClass=u),u=getComputedStyle(l),u.display==="inline"){if(t=l.getClientRects(),t.length===1)var a=1;else for(var n=a=0;n<t.length;n++){var e=t[n];0<e.width&&0<e.height&&a++}a===1&&(l=l.style,l.display=t.length===1?"inline-block":"block",l.marginTop="-"+u.paddingTop,l.marginBottom="-"+u.paddingBottom)}}function cd(l,t){l=l.style,t=t.style;var u=t!=null?t.hasOwnProperty("viewTransitionName")?t.viewTransitionName:t.hasOwnProperty("view-transition-name")?t["view-transition-name"]:null:null;l.viewTransitionName=u==null||typeof u==="boolean"?"":(""+u).trim(),u=t!=null?t.hasOwnProperty("viewTransitionClass")?t.viewTransitionClass:t.hasOwnProperty("view-transition-class")?t["view-transition-class"]:null:null,l.viewTransitionClass=u==null||typeof u==="boolean"?"":(""+u).trim(),l.display==="inline-block"&&(t==null?l.display=l.margin="":(u=t.display,l.display=u==null||typeof u==="boolean"?"":u,u=t.margin,u!=null?l.margin=u:(u=t.hasOwnProperty("marginTop")?t.marginTop:t["margin-top"],l.marginTop=u==null||typeof u==="boolean"?"":u,t=t.hasOwnProperty("marginBottom")?t.marginBottom:t["margin-bottom"],l.marginBottom=t==null||typeof t==="boolean"?"":t)))}function id(l,t,u){return u=u.ownerDocument.defaultView,{rect:l,abs:t.position==="absolute"||t.position==="fixed",clip:t.clipPath!=="none"||t.overflow!=="visible"||t.filter!=="none"||t.mask!=="none"||t.mask!=="none"||t.borderRadius!=="0px",view:0<=l.bottom&&0<=l.right&&l.top<=u.innerHeight&&l.left<=u.innerWidth}}function Oi(l){var t=l.getBoundingClientRect(),u=getComputedStyle(l);return id(t,u,l)}function mo(l){var t=l.getBoundingClientRect();t=new DOMRect(t.x+20000,t.y+20000,t.width,t.height);var u=getComputedStyle(l);return id(t,u,l)}function ho(l){return l.documentElement.clientHeight}function go(l){this.addEventListener("load",l),this.addEventListener("error",l)}function oo(l,t,u,a,n,e,f,c,i){var m=t.nodeType===9?t:t.ownerDocument;try{var o=m.startViewTransition({update:function(){var y=m.defaultView,g=y.navigation&&y.navigation.transition,b=m.fonts.status;a();var O=[];if(b==="loaded"&&(ho(m),m.fonts.status==="loading"&&O.push(m.fonts.ready)),b=O.length,l!==null)for(var D=l.suspenseyImages,d=0,v=0;v<D.length;v++){var h=D[v];if(!h.complete){var S=h.getBoundingClientRect();if(0<S.bottom&&0<S.right&&S.top<y.innerHeight&&S.left<y.innerWidth){if(d+=Ed(h),d>He){O.length=b;break}h=new Promise(go.bind(h)),O.push(h)}}}if(0<O.length)return y=Promise.race([Promise.all(O),new Promise(function(E){return setTimeout(E,500)})]).then(n,n),(g?Promise.allSettled([g.finished,y]):y).then(e,e);if(n(),g)return g.finished.then(e,e);e()},types:u});m.__reactViewTransition=o;var T=[];return o.ready.then(function(){for(var y=m.documentElement.getAnimations({subtree:!0}),g=0;g<y.length;g++){var b=y[g],O=b.effect,D=O.pseudoElement;if(D!=null&&D.startsWith("::view-transition")){T.push(b),b=O.getKeyframes();for(var d=D=void 0,v=!0,h=0;h<b.length;h++){var S=b[h],E=S.width;if(D===void 0)D=E;else if(D!==E){v=!1;break}if(E=S.height,d===void 0)d=E;else if(d!==E){v=!1;break}delete S.width,delete S.height,S.transform==="none"&&delete S.transform}v&&D!==void 0&&d!==void 0&&(O.setKeyframes(b),v=getComputedStyle(O.target,O.pseudoElement),v.width!==D||v.height!==d)&&(v=b[0],v.width=D,v.height=d,v=b[b.length-1],v.width=D,v.height=d,O.setKeyframes(b))}}f()},function(y){m.__reactViewTransition===o&&(m.__reactViewTransition=null);try{if(typeof y==="object"&&y!==null)switch(y.name){case"InvalidStateError":if(y.message==="View transition was skipped because document visibility state is hidden."||y.message==="Skipping view transition because document visibility state has become hidden."||y.message==="Skipping view transition because viewport size changed."||y.message==="Transition was aborted because of invalid state")y=null}y!==null&&i(y)}finally{a(),n(),f()}}),o.finished.finally(function(){for(var y=0;y<T.length;y++)T[y].cancel();m.__reactViewTransition===o&&(m.__reactViewTransition=null),c()}),o}catch(y){return a(),n(),f(),null}}function Nu(l,t){this._scope=document.documentElement,this._selector="::view-transition-"+l+"("+t+")"}Nu.prototype.animate=function(l,t){return t=typeof t==="number"?{duration:t}:L({},t),t.pseudoElement=this._selector,this._scope.animate(l,t)};Nu.prototype.getAnimations=function(){for(var l=this._scope,t=this._selector,u=l.getAnimations({subtree:!0}),a=[],n=0;n<u.length;n++){var e=u[n].effect;e!==null&&e.target===l&&e.pseudoElement===t&&a.push(u[n])}return a};Nu.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function vd(l){return{name:l,group:new Nu("group",l),imagePair:new Nu("image-pair",l),old:new Nu("old",l),new:new Nu("new",l)}}function Ll(l){this._fragmentFiber=l,this._observers=this._eventListeners=null}Ll.prototype.addEventListener=function(l,t,u){var a=null,n=null;if(u!=null&&typeof u!=="boolean"&&(a=u.signal||null,a!==null&&a.aborted))return;this._eventListeners===null&&(this._eventListeners=[]);var e=this._eventListeners;if(yd(e,l,t,u)===-1){var f=this,c=t;u!=null&&typeof u!=="boolean"&&u.once===!0&&(c=function(i){f.removeEventListener(l,t,u),typeof t==="function"?t.call(this,i):t.handleEvent(i)}),a!==null&&(n=f.removeEventListener.bind(f,l,t,u),a.addEventListener("abort",n,{once:!0}),n=a.removeEventListener.bind(a,"abort",n)),a=Da(u),e.push({type:l,listener:t,optionsOrUseCapture:u,attachedListener:c,cleanup:n}),Cl(this._fragmentFiber.child,!1,So,l,c,a)}this._eventListeners=e};function So(l,t,u,a){return nl(l).addEventListener(t,u,a),!1}Ll.prototype.removeEventListener=function(l,t,u){var a=this._eventListeners;if(a!==null&&(t=yd(a,l,t,u),t!==-1)){var n=a[t];u=n.attachedListener;var e=n.cleanup;n=Da(n.optionsOrUseCapture),Cl(this._fragmentFiber.child,!1,To,l,u,n),a.splice(t,1),e!==null&&e()}};function To(l,t,u,a){return nl(l).removeEventListener(t,u,a),!1}function Da(l){return l!=null&&typeof l!=="boolean"&&(l.once===!0||l.signal instanceof AbortSignal)?{capture:l.capture,passive:l.passive}:l}function dv(l){return l==null?"c=0":typeof l==="boolean"?"c="+(l?"1":"0"):"c="+(l.capture?"1":"0")}function yd(l,t,u,a){if(l.length===0)return-1;a=dv(a);for(var n=0;n<l.length;n++){var e=l[n];if(e.type===t&&e.listener===u&&dv(e.optionsOrUseCapture)===a)return n}return-1}Ll.prototype.dispatchEvent=function(l){var t=Xu(this._fragmentFiber);if(t===null)return!0;t=nl(t);var u=this._eventListeners;if(u!==null&&0<u.length||!l.bubbles){var a=t.nodeType===9?t.createComment(""):document.createTextNode("");if(u)for(var n=0;n<u.length;n++){var e=u[n];a.addEventListener(e.type,e.attachedListener,Da(e.optionsOrUseCapture))}if(t.appendChild(a),l=a.dispatchEvent(l),u)for(n=0;n<u.length;n++)e=u[n],a.removeEventListener(e.type,e.attachedListener,Da(e.optionsOrUseCapture));return t.removeChild(a),l}return t.dispatchEvent(l)};Ll.prototype.focus=function(l){Cl(this._fragmentFiber.child,!0,md,l,void 0,void 0)};function md(l,t){if(l.tag===6)return!1;return l=nl(l),Ho(l,t)}Ll.prototype.focusLast=function(l){var t=[];Cl(this._fragmentFiber.child,!0,E0,t,void 0,void 0);for(var u=t.length-1;0<=u&&!md(t[u],l);u--);};function E0(l,t){return t.push(l),!1}Ll.prototype.blur=function(){var l=Xu(this._fragmentFiber);l!==null&&(l=nl(l),l=Mn(l).activeElement,l!==null&&Cl(this._fragmentFiber.child,!1,zo,l,void 0,void 0))};function zo(l,t){if(l.tag===6)return!1;return l=nl(l),l===t||l.contains(t)?(t.blur(),!0):!1}Ll.prototype.observeUsing=function(l){this._observers===null&&(this._observers=new Set),this._observers.add(l),Cl(this._fragmentFiber.child,!1,bo,l,void 0,void 0)};function bo(l,t){if(l.tag===6)return!1;return l=nl(l),t.observe(l),!1}Ll.prototype.unobserveUsing=function(l){var t=this._observers;if(t!==null&&t.has(l)){t.delete(l),Cl(this._fragmentFiber.child,!1,Eo,l,void 0,void 0);for(var u=t=0;u<ut.length;u++){var a=ut[u];a.fragmentInstance===this&&a.observer===l?l.unobserve(a.instance):ut[t++]=a}ut.length=t}};function Eo(l,t){if(l.tag===6)return!1;return l=nl(l),t.unobserve(l),!1}var ut=[],hc=!1;function Oo(l,t,u){ut.push({fragmentInstance:l,observer:t,instance:u}),hc||(hc=!0,Co(function(){hc=!1;var a=ut;ut=[];for(var n=0;n<a.length;n++){var e=a[n];e.observer.unobserve(e.instance)}}))}Ll.prototype.getClientRects=function(){var l=[];return Cl(this._fragmentFiber.child,!1,No,l,void 0,void 0),l};function No(l,t){if(l.tag===6){l=l.stateNode;var u=l.ownerDocument.createRange();u.selectNodeContents(l),t.push.apply(t,u.getClientRects())}else l=nl(l),t.push.apply(t,l.getClientRects());return!1}Ll.prototype.getRootNode=function(l){var t=Xu(this._fragmentFiber);return t===null?this:nl(t).getRootNode(l)};Ll.prototype.compareDocumentPosition=function(l){var t=Xu(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var u=[];Cl(this._fragmentFiber.child,!1,E0,u,void 0,void 0);var a=nl(t);if(u.length===0){if(u=a,w0(this._fragmentFiber)){l:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break l}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(u=t)}t=this._fragmentFiber;var n=a=u.compareDocumentPosition(l);return u===l?n=Node.DOCUMENT_POSITION_CONTAINS:a&Node.DOCUMENT_POSITION_CONTAINED_BY&&(u=qv(t)[1],u===null?n=Node.DOCUMENT_POSITION_PRECEDING:(l=nl(u).compareDocumentPosition(l),n=l===0||l&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),n|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=nl(u[0]),n=nl(u[u.length-1]);var e=w0(this._fragmentFiber)?t.parentElement:a;if(e==null)return Node.DOCUMENT_POSITION_DISCONNECTED;a=e.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,e=e.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY;var f=t.compareDocumentPosition(l),c=n.compareDocumentPosition(l),i=f&Node.DOCUMENT_POSITION_CONTAINED_BY||c&Node.DOCUMENT_POSITION_CONTAINED_BY;return c=a&&e&&f&Node.DOCUMENT_POSITION_FOLLOWING&&c&Node.DOCUMENT_POSITION_PRECEDING,t=a&&t===l||e&&n===l||i||c?Node.DOCUMENT_POSITION_CONTAINED_BY:!a&&t===l||!e&&n===l?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:f,t&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||Ao(t,this._fragmentFiber,u[0],u[u.length-1],l)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function Ao(l,t,u,a,n){var e=Ou(n);if(l&Node.DOCUMENT_POSITION_CONTAINED_BY){if(u=!!e)l:{for(;e!==null;){if(e.tag===7&&(e===t||e.alternate===t)){u=!0;break l}e=e.return}u=!1}return u}if(l&Node.DOCUMENT_POSITION_CONTAINS){if(e===null)return e=n.ownerDocument,n===e||n===e.documentElement||n===e.body;l:{e=t;for(t=Xu(t);e!==null;){if(!(e.tag!==5&&e.tag!==3&&e.tag!==27||e!==t&&e.alternate!==t)){e=!0;break l}e=e.return}e=!1}return e}return l&Node.DOCUMENT_POSITION_PRECEDING?((t=!!e)&&!(t=e===u)&&(t=Sc(u,e,F0),t===null?t=!1:(Cl(t,!0,kd,e,u),e=Wu,Wu=null,t=e!==null)),t):l&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!e)&&!(t=e===a)&&(t=Sc(a,e,F0),t===null?t=!1:(Cl(t,!0,Pd,e,a),e=Wu,oc=Wu=null,t=e!==null)),t):!1}function hv(l,t){var u=l.ownerDocument.createRange();u.selectNodeContents(l),l=u.getBoundingClientRect(),window.scrollTo(window.scrollX+l.left,t?window.scrollY+l.top:window.scrollY+l.bottom-window.innerHeight)}Ll.prototype.scrollIntoView=function(l){if(typeof l==="object")throw Error(z(566));var t=[];Cl(this._fragmentFiber.child,!1,E0,t,void 0,void 0);var u=l!==!1;if(t.length===0){var a=qv(this._fragmentFiber);if(a=u?a[1]||a[0]||Xu(this._fragmentFiber):a[0]||a[1],a===null)return;if(a.tag===6){l=nl(a),hv(l,u);return}if(a=nl(a),a.nodeType!==9){if(a.nodeType===11){u="host"in a?a.host:null,u!==null&&u.scrollIntoView(l);return}a.scrollIntoView(l)}}for(a=u?t.length-1:0;a!==(u?-1:t.length);){var n=t[a];n.tag===6?(n=nl(n),hv(n,u)):nl(n).scrollIntoView(l),a+=u?-1:1}};function _o(l,t){return l=nl(l),dd(l,t),!1}function dd(l,t){l.reactFragments==null&&(l.reactFragments=new Set),l.reactFragments.add(t)}function hd(l,t){var u=t._eventListeners;if(u!==null)for(var a=0;a<u.length;a++){var n=u[a];l.addEventListener(n.type,n.attachedListener,Da(n.optionsOrUseCapture))}l.nodeType!==3&&(u=t._observers,u!==null&&u.forEach(function(e){for(var f=0,c=0;c<ut.length;c++){var i=ut[c];if(i.fragmentInstance!==t||i.observer!==e||i.instance!==l)ut[f++]=i}ut.length=f,e.observe(l)}),dd(l,t))}function Do(l,t){var u=t._eventListeners;if(u!==null)for(var a=0;a<u.length;a++){var n=u[a];l.removeEventListener(n.type,n.attachedListener,Da(n.optionsOrUseCapture))}l.nodeType!==3&&(u=t._observers,u!==null&&u.forEach(function(e){typeof e.rootMargin==="string"?Oo(t,e,l):e.unobserve(l)}),l.reactFragments!=null&&l.reactFragments.delete(t))}function Ni(l){var t=l.firstChild;t&&t.nodeType===10&&(t=t.nextSibling);for(;t;){var u=t;switch(t=t.nextSibling,u.nodeName){case"HTML":case"HEAD":case"BODY":Ni(u),vf(u);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(u.rel.toLowerCase()==="stylesheet")continue}l.removeChild(u)}}function Mo(l,t,u,a){for(;l.nodeType===1;){var n=u;if(l.nodeName.toLowerCase()!==t.toLowerCase()){if(!a&&(l.nodeName!=="INPUT"||l.type!=="hidden"))break}else if(!a)if(t==="input"&&l.type==="hidden"){var e=n.name==null?null:""+n.name;if(n.type==="hidden"&&l.getAttribute("name")===e)return l}else return l;else if(!l[Gn])switch(t){case"meta":if(!l.hasAttribute("itemprop"))break;return l;case"link":if(e=l.getAttribute("rel"),e==="stylesheet"&&l.hasAttribute("data-precedence"))break;else if(e!==n.rel||l.getAttribute("href")!==(n.href==null||n.href===""?null:n.href)||l.getAttribute("crossorigin")!==(n.crossOrigin==null?null:n.crossOrigin)||l.getAttribute("title")!==(n.title==null?null:n.title))break;return l;case"style":if(l.hasAttribute("data-precedence"))break;return l;case"script":if(e=l.getAttribute("src"),(e!==(n.src==null?null:n.src)||l.getAttribute("type")!==(n.type==null?null:n.type)||l.getAttribute("crossorigin")!==(n.crossOrigin==null?null:n.crossOrigin))&&e&&l.hasAttribute("async")&&!l.hasAttribute("itemprop"))break;return l;default:return l}if(l=Il(l.nextSibling),l===null)break}return null}function Uo(l,t,u){if(t==="")return null;for(;l.nodeType!==3;){if((l.nodeType!==1||l.nodeName!=="INPUT"||l.type!=="hidden")&&!u)return null;if(l=Il(l.nextSibling),l===null)return null}return l}function gd(l,t){for(;l.nodeType!==8;){if((l.nodeType!==1||l.nodeName!=="INPUT"||l.type!=="hidden")&&!t)return null;if(l=Il(l.nextSibling),l===null)return null}return l}function Ai(l){return l.data==="$?"||l.data==="$~"}function O0(l){return l.data==="$!"||l.data==="$?"&&l.ownerDocument.readyState!=="loading"}function so(l,t){var u=l.ownerDocument;if(l.data==="$~")l._reactRetry=t;else if(l.data!=="$?"||u.readyState!=="loading")t();else{var a=function(){t(),u.removeEventListener("DOMContentLoaded",a)};u.addEventListener("DOMContentLoaded",a),l._reactRetry=a}}function Il(l){for(;l!=null;l=l.nextSibling){var t=l.nodeType;if(t===1||t===3)break;if(t===8){if(t=l.data,t==="$"||t==="$!"||t==="$?"||t==="$~"||t==="&"||t==="F!"||t==="F")break;if(t==="/$"||t==="/&")return null}}return l}var _i=null;function gv(l){l=l.nextSibling;for(var t=0;l;){if(l.nodeType===8){var u=l.data;if(u==="/$"||u==="/&"){if(t===0)return Il(l.nextSibling);t--}else u!=="$"&&u!=="$!"&&u!=="$?"&&u!=="$~"&&u!=="&"||t++}l=l.nextSibling}return null}function ov(l){l=l.previousSibling;for(var t=0;l;){if(l.nodeType===8){var u=l.data;if(u==="$"||u==="$!"||u==="$?"||u==="$~"||u==="&"){if(t===0)return l;t--}else u!=="/$"&&u!=="/&"||t++}l=l.previousSibling}return null}function Ho(l,t){function u(){a=!0}if(l.ownerDocument.activeElement===l)return!0;var a=!1;try{l.ownerDocument.addEventListener("focus",u,!0),(l.focus||HTMLElement.prototype.focus).call(l,t)}finally{l.ownerDocument.removeEventListener("focus",u,!0)}return a}function Co(l){vv(function(){vv(function(t){return l(t)})})}function od(l,t,u){switch(t=Mn(u),l){case"html":if(l=t.documentElement,!l)throw Error(z(452));return l;case"head":if(l=t.head,!l)throw Error(z(453));return l;case"body":if(l=t.body,!l)throw Error(z(454));return l;default:throw Error(z(451))}}function Sd(l,t,u){for(var a in u){var n=u[a];u.hasOwnProperty(a)&&n!=null&&V(l,t,a,null,no,n)}u.dangerouslySetInnerHTML!=null&&(l.textContent=""),l.onclick===dt&&(l.onclick=null),vf(l)}function gc(l){for(var t=l.attributes;t.length;)l.removeAttributeNode(t[0]);vf(l)}var kl=new Map,Sv=new Set;function Un(l){if(typeof l.getRootNode==="function"){var t=l.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return l.nodeType===9?l:l.ownerDocument}var Gt=G.d;G.d={f:Ro,r:Bo,D:qo,C:Yo,L:Go,m:Xo,X:Vo,S:Qo,M:Zo};function Ro(){var l=Gt.f(),t=Af();return l||t}function Bo(l){var t=Ra(l);t!==null&&t.tag===5&&t.type==="form"?lm(t):Gt.r(l)}var Ga=typeof document>"u"?null:document;function Td(l,t,u){var a=Ga;if(a&&typeof t==="string"&&t){var n=Fl(t);n='link[rel="'+l+'"][href="'+n+'"]',typeof u==="string"&&(n+='[crossorigin="'+u+'"]'),Sv.has(n)||(Sv.add(n),l={rel:l,crossOrigin:u,href:t},a.querySelector(n)===null&&(t=a.createElement("link"),ol(t,"link",l),il(t),a.head.appendChild(t)))}}function qo(l){Gt.D(l),Td("dns-prefetch",l,null)}function Yo(l,t){Gt.C(l,t),Td("preconnect",l,t)}function Go(l,t,u){Gt.L(l,t,u);var a=Ga;if(a&&l&&t){var n='link[rel="preload"][as="'+Fl(t)+'"]';t==="image"?u&&u.imageSrcSet?(n+='[imagesrcset="'+Fl(u.imageSrcSet)+'"]',typeof u.imageSizes==="string"&&(n+='[imagesizes="'+Fl(u.imageSizes)+'"]')):n+='[href="'+Fl(l)+'"]':n+='[href="'+Fl(l)+'"]';var e=n;switch(t){case"style":e=Ma(l);break;case"script":e=Xa(l)}if(!(kl.has(e)||(l=L({rel:"preload",href:t==="image"&&u&&u.imageSrcSet?void 0:l,as:t},u),kl.set(e,l),a.querySelector(n)!==null||t==="style"&&a.querySelector(xn(e))||t==="script"&&a.querySelector(Ln(e))))){var f=a.createElement("link");ol(f,"link",l),t==="style"&&(f[Xe]=!0,f.onload=f.onerror=function(){rv(f)}),il(f),a.head.appendChild(f)}}}function Xo(l,t){Gt.m(l,t);var u=Ga;if(u&&l){var a=t&&typeof t.as==="string"?t.as:"script",n='link[rel="modulepreload"][as="'+Fl(a)+'"][href="'+Fl(l)+'"]',e=n;switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":e=Xa(l)}if(!kl.has(e)&&(l=L({rel:"modulepreload",href:l},t),kl.set(e,l),u.querySelector(n)===null)){switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(u.querySelector(Ln(e)))return}a=u.createElement("link"),ol(a,"link",l),il(a),u.head.appendChild(a)}}}function Qo(l,t,u){Gt.S(l,t,u);var a=Ga;if(a&&l){var n=ca(a).hoistableStyles,e=Ma(l);t=t||"default";var f=n.get(e);if(!f){var c={loading:0,preload:null};if(f=a.querySelector(xn(e)))c.loading=5;else{l=L({rel:"stylesheet",href:l,"data-precedence":t},u),(u=kl.get(e))&&N0(l,u);var i=f=a.createElement("link");il(i),ol(i,"link",l),i._p=new Promise(function(m,o){i.onload=m,i.onerror=o}),i.addEventListener("load",function(){c.loading|=1}),i.addEventListener("error",function(){c.loading|=2}),c.loading|=4,Ue(f,t,a)}f={type:"stylesheet",instance:f,count:1,state:c},n.set(e,f)}}}function Vo(l,t){Gt.X(l,t);var u=Ga;if(u&&l){var a=ca(u).hoistableScripts,n=Xa(l),e=a.get(n);e||(e=u.querySelector(Ln(n)),e||(l=L({src:l,async:!0},t),(t=kl.get(n))&&A0(l,t),e=u.createElement("script"),il(e),ol(e,"link",l),u.head.appendChild(e)),e={type:"script",instance:e,count:1,state:null},a.set(n,e))}}function Zo(l,t){Gt.M(l,t);var u=Ga;if(u&&l){var a=ca(u).hoistableScripts,n=Xa(l),e=a.get(n);e||(e=u.querySelector(Ln(n)),e||(l=L({src:l,async:!0,type:"module"},t),(t=kl.get(n))&&A0(l,t),e=u.createElement("script"),il(e),ol(e,"link",l),u.head.appendChild(e)),e={type:"script",instance:e,count:1,state:null},a.set(n,e))}}function Tv(l,t,u,a){var n=(n=It.current)?Un(n):null;if(!n)throw Error(z(446));switch(l){case"meta":case"title":return null;case"style":return typeof u.precedence==="string"&&typeof u.href==="string"?(u=Ma(u.href),t=ca(n).hoistableStyles,a=t.get(u),a||(a={type:"style",instance:null,count:0,state:null},t.set(u,a)),a):{type:"void",instance:null,count:0,state:null};case"link":if(u.rel==="stylesheet"&&typeof u.href==="string"&&typeof u.precedence==="string"){l=Ma(u.href);var e=ca(n).hoistableStyles,f=e.get(l);if(f||(n=n.ownerDocument||n,f={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},e.set(l,f),(e=n.querySelector(xn(l)))?e._p||(f.instance=e,f.state.loading=5):(e=kl.get(l),e||(e={rel:"preload",as:"style",href:u.href,crossOrigin:u.crossOrigin,integrity:u.integrity,media:u.media,hrefLang:u.hrefLang,referrerPolicy:u.referrerPolicy},kl.set(l,e)),jo(n,l,e,f.state))),t&&a===null)throw Error(z(528,""));return f}if(t&&a!==null)throw Error(z(529,""));return null;case"script":return t=u.async,u=u.src,typeof u==="string"&&t&&typeof t!=="function"&&typeof t!=="symbol"?(u=Xa(u),t=ca(n).hoistableScripts,a=t.get(u),a||(a={type:"script",instance:null,count:0,state:null},t.set(u,a)),a):{type:"void",instance:null,count:0,state:null};default:throw Error(z(444,l))}}function Ma(l){return'href="'+Fl(l)+'"'}function xn(l){return'link[rel="stylesheet"]['+l+"]"}function zd(l){return L({},l,{"data-precedence":l.precedence,precedence:null})}function jo(l,t,u,a){if(t=l.querySelector('link[rel="preload"][as="style"]['+t+"]")){if(t[Xe]!==!0){a.loading=1;return}}else t=l.createElement("link"),t[Xe]=!0,t.onload=t.onerror=rv.bind(null,t),ol(t,"link",u),il(t),l.head.appendChild(t);a.preload=t,t.addEventListener("load",function(){return a.loading|=1}),t.addEventListener("error",function(){return a.loading|=2})}function Xa(l){return'[src="'+Fl(l)+'"]'}function Ln(l){return"script[async]"+l}function zv(l,t,u){if(t.count++,t.instance===null)switch(t.type){case"style":var a=l.querySelector('style[data-href~="'+Fl(u.href)+'"]');if(a)return t.instance=a,il(a),a;var n=L({},u,{"data-href":u.href,"data-precedence":u.precedence,href:null,precedence:null});return a=(l.ownerDocument||l).createElement("style"),il(a),ol(a,"style",n),Ue(a,u.precedence,l),t.instance=a;case"stylesheet":n=Ma(u.href);var e=l.querySelector(xn(n));if(e)return t.state.loading|=4,t.instance=e,il(e),e;a=zd(u),(n=kl.get(n))&&N0(a,n),e=(l.ownerDocument||l).createElement("link"),il(e);var f=e;return f._p=new Promise(function(c,i){f.onload=c,f.onerror=i}),ol(e,"link",a),t.state.loading|=4,Ue(e,u.precedence,l),t.instance=e;case"script":if(e=Xa(u.src),n=l.querySelector(Ln(e)))return t.instance=n,il(n),n;if(a=u,n=kl.get(e))a=L({},u),A0(a,n);return l=l.ownerDocument||l,n=l.createElement("script"),il(n),ol(n,"link",a),l.head.appendChild(n),t.instance=n;case"void":return null;default:throw Error(z(443,t.type))}else t.type==="stylesheet"&&(t.state.loading&4)===0&&(a=t.instance,t.state.loading|=4,Ue(a,u.precedence,l));return t.instance}function Ue(l,t,u){for(var a=u.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),n=a.length?a[a.length-1]:null,e=n,f=0;f<a.length;f++){var c=a[f];if(c.dataset.precedence===t)e=c;else if(e!==n)break}e?e.parentNode.insertBefore(l,e.nextSibling):(t=u.nodeType===9?u.head:u,t.insertBefore(l,t.firstChild))}function N0(l,t){l.crossOrigin==null&&(l.crossOrigin=t.crossOrigin),l.referrerPolicy==null&&(l.referrerPolicy=t.referrerPolicy),l.title==null&&(l.title=t.title)}function A0(l,t){l.crossOrigin==null&&(l.crossOrigin=t.crossOrigin),l.referrerPolicy==null&&(l.referrerPolicy=t.referrerPolicy),l.integrity==null&&(l.integrity=t.integrity)}var se=null;function bv(l,t,u){if(se===null){var a=new Map,n=se=new Map;n.set(u,a)}else n=se,a=n.get(u),a||(a=new Map,n.set(u,a));if(a.has(l))return a;a.set(l,null),u=u.getElementsByTagName(l);for(n=0;n<u.length;n++){var e=u[n];if(!(e[Gn]||e[ml]||l==="link"&&e.getAttribute("rel")==="stylesheet")&&e.namespaceURI!=="http://www.w3.org/2000/svg"){var f=e.getAttribute(t)||"";f=l+f;var c=a.get(f);c?c.push(e):a.set(f,[e])}}return a}function Di(l,t,u){l=l.ownerDocument||l,l.head.insertBefore(u,t==="title"?l.querySelector("head > title"):null)}function xo(l,t,u){if(u===1||t.itemProp!=null)return!1;switch(l){case"meta":case"title":return!0;case"style":if(typeof t.precedence!=="string"||typeof t.href!=="string"||t.href==="")break;return!0;case"link":if(typeof t.rel!=="string"||typeof t.href!=="string"||t.href===""||t.onLoad||t.onError)break;switch(t.rel){case"stylesheet":return l=t.disabled,typeof t.precedence==="string"&&l==null;default:return!0}case"script":if(t.async&&typeof t.async!=="function"&&typeof t.async!=="symbol"&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==="string")return!0}return!1}function Ev(l,t){return l==="img"&&t.src!=null&&t.src!==""&&t.onLoad==null&&t.loading!=="lazy"}function bd(l){return l.type==="stylesheet"&&(l.state.loading&3)===0?!1:!0}function Ed(l){return(l.width||100)*(l.height||100)*(typeof devicePixelRatio==="number"?devicePixelRatio:1)*0.25}function Ov(l,t){typeof t.decode==="function"&&(l.imgCount++,t.complete||(l.imgBytes+=Ed(t),l.suspenseyImages.push(t)),l=Jo.bind(l),t.decode().then(l,l))}function Lo(l,t,u,a){if(u.type==="stylesheet"&&(typeof a.media!=="string"||matchMedia(a.media).matches!==!1)&&(u.state.loading&4)===0){if(u.instance===null){var n=Ma(a.href),e=t.querySelector(xn(n));if(e){t=e._p,t!==null&&typeof t==="object"&&typeof t.then==="function"&&(l.count++,l=sn.bind(l),t.then(l,l)),u.state.loading|=4,u.instance=e,il(e);return}e=t.ownerDocument||t,a=zd(a),(n=kl.get(n))&&N0(a,n),e=e.createElement("link"),il(e);var f=e;f._p=new Promise(function(c,i){f.onload=c,f.onerror=i}),ol(e,"link",a),u.instance=e}l.stylesheets===null&&(l.stylesheets=new Map),l.stylesheets.set(u,t),(t=u.state.preload)&&(u.state.loading&3)===0&&(l.count++,u=sn.bind(l),t.addEventListener("load",u),t.addEventListener("error",u))}}var He=0;function Ko(l,t){return l.stylesheets&&l.count===0&&Ce(l,l.stylesheets),0<l.count||0<l.imgCount?function(u){var a=setTimeout(function(){if(l.stylesheets&&Ce(l,l.stylesheets),l.unsuspend){var e=l.unsuspend;l.unsuspend=null,e()}},60000+t);0<l.imgBytes&&He===0&&(He=62500*fo());var n=setTimeout(function(){if(l.waitingForImages=!1,l.count===0&&(l.stylesheets&&Ce(l,l.stylesheets),l.unsuspend)){var e=l.unsuspend;l.unsuspend=null,e()}},(l.imgBytes>He?50:800)+t);return l.unsuspend=u,function(){l.unsuspend=null,clearTimeout(a),clearTimeout(n)}}:null}function Od(l){if(l.count===0&&(l.imgCount===0||!l.waitingForImages)){if(l.stylesheets)Ce(l,l.stylesheets);else if(l.unsuspend){var t=l.unsuspend;l.unsuspend=null,t()}}}function sn(){this.count--,Od(this)}function Jo(){this.imgCount--,Od(this)}var ef=null;function Ce(l,t){l.stylesheets=null,l.unsuspend!==null&&(l.count++,ef=new Map,t.forEach(po,l),ef=null,sn.call(l))}function po(l,t){if(!(t.state.loading&4)){var u=ef.get(l);if(u)var a=u.get(null);else{u=new Map,ef.set(l,u);for(var n=l.querySelectorAll("link[data-precedence],style[data-precedence]"),e=0;e<n.length;e++){var f=n[e];if(f.nodeName==="LINK"||f.getAttribute("media")!=="not all")u.set(f.dataset.precedence,f),a=f}a&&u.set(null,a)}n=t.instance,f=n.getAttribute("data-precedence"),e=u.get(f)||a,e===a&&u.set(null,n),u.set(f,n),this.count++,a=sn.bind(this),n.addEventListener("load",a),n.addEventListener("error",a),e?e.parentNode.insertBefore(n,e.nextSibling):(l=l.nodeType===9?l.head:l,l.insertBefore(n,l.firstChild)),t.state.loading|=4}}var Ua={$$typeof:mt,Provider:null,Consumer:null,_currentValue:Au,_currentValue2:Au,_threadCount:0};function ro(l,t,u,a,n,e,f,c,i){this.tag=1,this.containerInfo=l,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=Kf(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Kf(0),this.hiddenUpdates=Kf(null),this.identifierPrefix=a,this.onUncaughtError=n,this.onCaughtError=e,this.onRecoverableError=f,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=i,this.transitionTypes=null,this.incompleteTransitions=new Map}function Nd(l,t,u,a,n,e,f,c,i,m,o,T){return l=new ro(l,t,u,f,i,m,o,T,c),t=1,e===!0&&(t|=24),e=sl(3,null,null,t),l.current=e,e.stateNode=l,t=Ki(),t.refCount++,l.pooledCache=t,t.refCount++,e.memoizedState={element:a,isDehydrated:u,cache:t},ri(e),l}function Ad(l){if(!l)return aa;return l=aa,l}function _d(l,t,u,a,n,e){n=Ad(n),a.context===null?a.context=n:a.pendingContext=n,a=Pt(t),a.payload={element:u},e=e===void 0?null:e,e!==null&&(a.callback=e),u=lu(l,a,t),u!==null&&(Hl(u,l,t),en(u,l,t))}function Nv(l,t){if(l=l.memoizedState,l!==null&&l.dehydrated!==null){var u=l.retryLane;l.retryLane=u!==0&&u<t?u:t}}function _0(l,t){Nv(l,t),(l=l.alternate)&&Nv(l,t)}function Dd(l){if(l.tag===13||l.tag===31){var t=Zu(l,67108864);t!==null&&Hl(t,l,67108864),_0(l,67108864)}}function Av(l){if(l.tag===13||l.tag===31){var t=jl();t=Ri(t);var u=Zu(l,t);u!==null&&Hl(u,l,t),_0(l,t)}}var sa=!0;function wo(l,t,u,a){var n=_.T;_.T=null;var e=G.p;try{G.p=2,D0(l,t,u,a)}finally{G.p=e,_.T=n}}function Fo(l,t,u,a){var n=_.T;_.T=null;var e=G.p;try{G.p=8,D0(l,t,u,a)}finally{G.p=e,_.T=n}}function D0(l,t,u,a){if(sa){var n=Mi(a);if(n===null)mc(l,t,a,ff,u),_v(l,a);else if($o(n,l,t,u,a))a.stopPropagation();else if(_v(l,a),t&4&&-1<Wo.indexOf(l)){for(;n!==null;){var e=Ra(n);if(e!==null)switch(e.tag){case 3:if(e=e.stateNode,e.current.memoizedState.isDehydrated){var f=Tu(e.pendingLanes);if(f!==0){var c=e;c.pendingLanes|=2;for(c.entangledLanes|=2;f;){var i=1<<31-Zl(f);c.entanglements[1]|=i,f&=~i}bt(e),(Y&6)===0&&(lf=Ql()+500,jn(0,!1))}}break;case 31:case 13:c=Zu(e,2),c!==null&&Hl(c,e,2),Af(),_0(e,2)}if(e=Mi(a),e===null&&mc(l,t,a,ff,u),e===n)break;n=e}n!==null&&a.stopPropagation()}else mc(l,t,a,null,u)}}function Mi(l){return l=Yi(l),M0(l)}var ff=null;function M0(l){if(ff=null,l=Ou(l),l!==null){var t=Rn(l);if(t===null)l=null;else{var u=t.tag;if(u===13){if(l=Cv(t),l!==null)return l;l=null}else if(u===31){if(l=Rv(t),l!==null)return l;l=null}else if(u===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;l=null}else t!==l&&(l=null)}}return ff=l,null}function Md(l){switch(l){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(ih()){case Qv:return 2;case Vv:return 8;case Ge:case vh:return 32;case Zv:return 268435456;default:return 32}default:return 32}}var Ui=!1,nu=null,eu=null,fu=null,Hn=new Map,Cn=new Map,Jt=[],Wo="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function _v(l,t){switch(l){case"focusin":case"focusout":nu=null;break;case"dragenter":case"dragleave":eu=null;break;case"mouseover":case"mouseout":fu=null;break;case"pointerover":case"pointerout":Hn.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Cn.delete(t.pointerId)}}function pa(l,t,u,a,n,e){if(l===null||l.nativeEvent!==e)return l={blockedOn:t,domEventName:u,eventSystemFlags:a,nativeEvent:e,targetContainers:[n]},t!==null&&(t=Ra(t),t!==null&&Dd(t)),l;return l.eventSystemFlags|=a,t=l.targetContainers,n!==null&&t.indexOf(n)===-1&&t.push(n),l}function $o(l,t,u,a,n){switch(t){case"focusin":return nu=pa(nu,l,t,u,a,n),!0;case"dragenter":return eu=pa(eu,l,t,u,a,n),!0;case"mouseover":return fu=pa(fu,l,t,u,a,n),!0;case"pointerover":var e=n.pointerId;return Hn.set(e,pa(Hn.get(e)||null,l,t,u,a,n)),!0;case"gotpointercapture":return e=n.pointerId,Cn.set(e,pa(Cn.get(e)||null,l,t,u,a,n)),!0}return!1}function Ud(l){var t=Ou(l.target);if(t!==null){var u=Rn(t);if(u!==null){if(t=u.tag,t===13){if(t=Cv(u),t!==null){l.blockedOn=t,k0(l.priority,function(){Av(u)});return}}else if(t===31){if(t=Rv(u),t!==null){l.blockedOn=t,k0(l.priority,function(){Av(u)});return}}else if(t===3&&u.stateNode.current.memoizedState.isDehydrated){l.blockedOn=u.tag===3?u.stateNode.containerInfo:null;return}}}l.blockedOn=null}function Re(l){if(l.blockedOn!==null)return!1;for(var t=l.targetContainers;0<t.length;){var u=Mi(l.nativeEvent);if(u===null){u=l.nativeEvent;var a=new u.constructor(u.type,u);sc=a,u.target.dispatchEvent(a),sc=null}else return t=Ra(u),t!==null&&Dd(t),l.blockedOn=u,!1;t.shift()}return!0}function Dv(l,t,u){Re(l)&&u.delete(t)}function Io(){Ui=!1,nu!==null&&Re(nu)&&(nu=null),eu!==null&&Re(eu)&&(eu=null),fu!==null&&Re(fu)&&(fu=null),Hn.forEach(Dv),Cn.forEach(Dv)}function ye(l,t){l.blockedOn===t&&(l.blockedOn=null,Ui||(Ui=!0,el.unstable_scheduleCallback(el.unstable_NormalPriority,Io)))}var me=null;function Mv(l){me!==l&&(me=l,el.unstable_scheduleCallback(el.unstable_NormalPriority,function(){me===l&&(me=null);for(var t=0;t<l.length;t+=3){var u=l[t],a=l[t+1],n=l[t+2];if(typeof a!=="function")if(M0(a||u)===null)continue;else break;var e=Ra(u);e!==null&&(l.splice(t,3),t-=3,Jc(e,{pending:!0,data:n,method:u.method,action:a},a,n))}}))}function Ha(l){function t(i){return ye(i,l)}nu!==null&&ye(nu,l),eu!==null&&ye(eu,l),fu!==null&&ye(fu,l),Hn.forEach(t),Cn.forEach(t);for(var u=0;u<Jt.length;u++){var a=Jt[u];a.blockedOn===l&&(a.blockedOn=null)}for(;0<Jt.length&&(u=Jt[0],u.blockedOn===null);)Ud(u),u.blockedOn===null&&Jt.shift();if(u=(l.ownerDocument||l).$$reactFormReplay,u!=null)for(a=0;a<u.length;a+=3){var n=u[a],e=u[a+1],f=n[Rl]||null;if(typeof e==="function")f||Mv(u);else if(f){var c=null;if(e&&e.hasAttribute("formAction")){if(n=e,f=e[Rl]||null)c=f.formAction;else if(M0(n)!==null)continue}else c=f.action;typeof c==="function"?u[a+1]=c:(u.splice(a,3),a-=3),Mv(u)}}}function sd(){function l(e){e.canIntercept&&e.info==="react-transition"&&e.intercept({handler:function(){return new Promise(function(f){return n=f})},focusReset:"manual",scroll:"manual"})}function t(){n!==null&&(n(),n=null),a||setTimeout(u,20)}function u(){if(!a&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation==="object"){var a=!1,n=null;return navigation.addEventListener("navigate",l),navigation.addEventListener("navigatesuccess",t),navigation.addEventListener("navigateerror",t),setTimeout(u,100),function(){a=!0,navigation.removeEventListener("navigate",l),navigation.removeEventListener("navigatesuccess",t),navigation.removeEventListener("navigateerror",t),n!==null&&(n(),n=null)}}}function U0(l){this._internalRoot=l}Mf.prototype.render=U0.prototype.render=function(l){var t=this._internalRoot;if(t===null)throw Error(z(409));var u=t.current,a=jl();_d(u,a,l,t,null,null)};Mf.prototype.unmount=U0.prototype.unmount=function(){var l=this._internalRoot;if(l!==null){this._internalRoot=null;var t=l.containerInfo;_d(l.current,2,null,l,null,null),Af(),t[Ca]=null}};function Mf(l){this._internalRoot=l}Mf.prototype.unstable_scheduleHydration=function(l){if(l){var t=pv();l={blockedOn:null,target:l,priority:t};for(var u=0;u<Jt.length&&t!==0&&t<Jt[u].priority;u++);Jt.splice(u,0,l),u===0&&Ud(l)}};var Uv=sv.version;if(Uv!=="19.3.0")throw Error(z(527,Uv,"19.3.0"));G.findDOMNode=function(l){var t=l._reactInternals;if(t===void 0){if(typeof l.render==="function")throw Error(z(188));throw l=Object.keys(l).join(","),Error(z(268,l))}return l=Id(t),l=l!==null?Bv(l):null,l=l===null?null:l.stateNode,l};var ko={bundleType:0,version:"19.3.0",rendererPackageName:"react-dom",currentDispatcherRef:_,reconcilerVersion:"19.3.0"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(Fu=__REACT_DEVTOOLS_GLOBAL_HOOK__,!Fu.isDisabled&&Fu.supportsFiber)try{Bn=Fu.inject(ko),Vl=Fu}catch(l){}}var Fu;Uf.createRoot=function(l,t){if(!Hv(l))throw Error(z(299));var u=!1,a="",n=im,e=vm,f=ym;return t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(u=!0),t.identifierPrefix!==void 0&&(a=t.identifierPrefix),t.onUncaughtError!==void 0&&(n=t.onUncaughtError),t.onCaughtError!==void 0&&(e=t.onCaughtError),t.onRecoverableError!==void 0&&(f=t.onRecoverableError)),t=Nd(l,1,!1,null,null,u,a,null,n,e,f,sd),l[Ca]=t.current,z0(l),new U0(t)};Uf.hydrateRoot=function(l,t,u){if(!Hv(l))throw Error(z(299));var a=!1,n="",e=im,f=vm,c=ym,i=null;return u!==null&&u!==void 0&&(u.unstable_strictMode===!0&&(a=!0),u.identifierPrefix!==void 0&&(n=u.identifierPrefix),u.onUncaughtError!==void 0&&(e=u.onUncaughtError),u.onCaughtError!==void 0&&(f=u.onCaughtError),u.onRecoverableError!==void 0&&(c=u.onRecoverableError),u.formState!==void 0&&(i=u.formState)),t=Nd(l,1,!0,t,u!=null?u:null,a,n,i,e,f,c,sd),t.context=Ad(null),u=t.current,a=jl(),a=Ri(a),n=Pt(a),n.callback=null,lu(u,n,a),u=a,t.current.lanes=u,Yn(t,u),bt(t),l[Ca]=t.current,z0(l),new Mf(t)};Uf.version="19.3.0"});var Bd=gu(function(Po,Rd){function Cd(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Cd)}catch(l){console.error(l)}}Cd(),Rd.exports=Hd()});var qd=C0(Hf()),Yd=C0(Bd());window.ReactDOM={...qd.default,...Yd.default};})();


;/* app/i18n.js */
/* ═════════════════════════════════════════════════════════════════════
   app/i18n.js — the window's translation layer (docs/architecture/i18n.md).

   Source strings are the keys: OMP_TR("Close tab") returns the current
   locale's translation, or the source string itself when the dictionary
   has none. English is the source language, so it needs no dictionary and
   an untranslated string is never missing from the UI.

   A locale file registers its strings by calling
   OMP_I18N.add("zh", { "Close tab": "关闭标签页" }); it loads right after
   this file (app/i18n-<code>.js, src/index.html).

   Call OMP_TR at render/call time and never cache the result: it follows
   OMP_I18N.set(). The requested locale is the `locale` tweak ("auto" = the
   OS language); app-live.jsx applies a change in a layout effect and
   subscribes through useLocale(), so the tree repaints before the browser
   paints, and the first paint already reads the stored tweak here, so
   switching or relaunching never flashes English first.

   {name} in a source or translation is filled from the vars object
   (unknown placeholders stay as written). Plurals:
   OMP_I18N.plural(n, one, other, vars) picks the English form for
   |n| === 1 unless the dictionary maps the `other` source string to
   { one, other, … } of Intl.PluralRules categories.

   Wrapped in an IIFE per the project rule for plain <script> tags.
   ═════════════════════════════════════════════════════════════════════ */
(function () {
  // tweaks/use-tweaks.js `STORAGE_KEY` (keep the two in sync); read here so
  // the first render already uses the chosen language (React has not
  // mounted yet).
  const TWEAKS_KEY = "omp-desktop:tweaks";

  const DICTS = Object.create(null); // locale code → { source: translation }
  const CODES = [];                  // registration order, "en" implicit

  const norm = (tag) => String(tag ?? "").replace(/_/g, "-").trim().toLowerCase();
  const primary = (tag) => norm(tag).split("-")[0];

  /** The registered code `tag` names (exact, else the same primary subtag). */
  function match(tag) {
    const full = norm(tag);
    if (!full) return null;
    if (DICTS[full]) return full;
    const p = primary(full);
    return CODES.find(code => primary(code) === p) ?? null;
  }

  function systemTag() {
    try {
      const nav = window.navigator;
      if (!nav) return "";
      return nav.languages?.[0] || nav.language || "";
    } catch {
      return "";
    }
  }

  let requested = "auto"; // "auto" or the code the setting asked for
  let locale = "en";      // resolved: a registered code, or "en"
  const listeners = new Set();
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const getLocale = () => locale;

  /** The locale `request` would show ("auto" follows the OS language). */
  function resolve(request) {
    const want = String(request ?? "auto");
    if (want !== "auto") return match(want) ?? "en";
    return match(systemTag()) ?? "en";
  }

  function fill(text, vars) {
    return String(text).replace(/\{(\w+)\}/g, (whole, key) =>
      (vars && Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : whole));
  }

  /** The current locale's entry for `source` (a string, a plural-category
   *  object), or null. */
  function lookup(source) {
    const dict = DICTS[locale];
    return dict && Object.prototype.hasOwnProperty.call(dict, source) ? dict[source] : null;
  }

  /** `source` in the current locale, `{name}` filled from `vars`. */
  function t(source, vars) {
    if (typeof source !== "string") return source;
    const hit = lookup(source);
    return fill(typeof hit === "string" ? hit : source, vars);
  }

  let rules = null;
  let rulesFor = null;

  function pluralRules() {
    if (rulesFor !== locale) {
      rules = null;
      rulesFor = locale;
      try {
        if (typeof Intl !== "undefined" && Intl.PluralRules) rules = new Intl.PluralRules(locale);
      } catch {
        rules = null;
      }
    }
    return rules;
  }

  /** `one`/`other` (English forms) for `n`, using the dictionary's plural
   *  categories when it has them. `n` is also a `{n}` placeholder. */
  function plural(n, one, other, vars) {
    const count = Math.abs(Number(n));
    const all = Object.assign({}, vars, { n });
    const hit = lookup(other);
    if (hit && typeof hit === "object") {
      const cat = pluralRules()?.select(count) ?? (count === 1 ? "one" : "other");
      const form = hit[cat] ?? hit.other ?? hit.one;
      if (typeof form === "string") return fill(form, all);
    }
    if (typeof hit === "string") return fill(hit, all);
    return fill(count === 1 ? one : other, all);
  }

  function add(code, strings) {
    const c = norm(code);
    if (!c || !strings || typeof strings !== "object") return;
    DICTS[c] = Object.assign(DICTS[c] || {}, strings);
    if (!CODES.includes(c)) CODES.push(c);
    // A dictionary loaded after the initial `set` (app/i18n-zh.js follows
    // this file) can make the requested locale resolvable for the first time.
    if (resolve(requested) !== locale) set(requested);
  }

  /** Follow `request` ("auto" = the OS language). Idempotent; returns the
   *  resolved locale and notifies `useLocale` subscribers when it changes. */
  function set(request) {
    const next = resolve(request);
    const changed = next !== locale;
    requested = String(request ?? "auto");
    locale = next;
    const doc = window.document;
    if (doc && doc.documentElement) doc.documentElement.lang = next;
    if (changed) {
      for (const listener of listeners) listener();
    }
    return next;
  }

  /** React subscription for memoized components: a component whose props do
   *  not change still has to repaint when the language does, so components
   *  that render OMP_TR text call OMP_I18N.useLocale(). */
  function useLocale() {
    return React.useSyncExternalStore(subscribe, getLocale);
  }

  function storedLocale() {
    try {
      const store = window.localStorage;
      if (!store) return "auto";
      const raw = store.getItem(TWEAKS_KEY);
      return (raw && JSON.parse(raw)?.locale) || "auto";
    } catch {
      return "auto";
    }
  }

  const api = {
    t, plural, add, set, useLocale,
    get locale() { return locale; },
    get requested() { return requested; },
  };

  window.OMP_I18N = Object.freeze(api);
  // Call-site shorthand: OMP_TR("Close tab"). A global function, not a
  // top-level const, so plain and Babel scripts can call it without a
  // destructure that would have to load after this file.
  window.OMP_TR = t;

  set(storedLocale());

  // The webview can report a new preferred language at runtime; with
  // "auto" that means a new locale (an explicit choice is left alone).
  if (typeof window.addEventListener === "function") {
    window.addEventListener("languagechange", () => {
      if (requested === "auto") set("auto");
    });
  }
})();


;/* @/i18n-vi.js */
/* Vietnamese for the Work page and the Insights panel.
   Source strings are the keys (app/i18n.js); anything missing shows in English.
   Product nouns Vietnamese dev teams use as-is stay English: Issue, Merge request,
   Pipeline, Board, Timeline, Commit, Branch, Label, Milestone, Job. */
(function () {
  window.OMP_I18N.add("vi", {
    // ── Insights ────────────────────────────────────────────────────────
    "all": "tất cả",
    "untested": "chưa test",
    "pass": "đạt",
    "fail": "lỗi",
    "blocked": "bị chặn",
    "Delete {label}": "Xoá {label}",
    "Delete?": "Xoá?",
    "Filter files…": "Lọc file…",
    "filter files": "lọc file",
    "Clear filter": "Xoá bộ lọc",
    "All": "Tất cả",
    "No match": "Không khớp",
    "Add document": "Thêm tài liệu",
    "{file}: no \"cases\" list": "{file}: thiếu danh sách \"cases\"",
    "No test cases yet.": "Chưa có test case nào.",
    "test status": "trạng thái test",
    "Filter cases…": "Lọc test case…",
    "filter test cases": "lọc test case",
    "Requirement": "Yêu cầu",
    "Type": "Loại",
    "Source": "Nguồn",
    "Note": "Ghi chú",
    "Preconditions": "Điều kiện trước",
    "Expected": "Kết quả mong đợi",
    "No cases match the active filter.": "Không có test case nào khớp bộ lọc.",
    "Clear filters": "Xoá bộ lọc",
    "No document analysis yet.": "Chưa có bản phân tích tài liệu nào.",
    "Filter sections or requirements…": "Lọc mục hoặc yêu cầu…",
    "filter document content": "lọc nội dung tài liệu",
    "Requirements": "Yêu cầu",
    "No content matches \"{q}\".": "Không có nội dung nào khớp \"{q}\".",
    "Project Insights": "Insights của dự án",
    "Ask the agent to analyze a spec, codebase, or flow. Outputs save into `docs/insights/` and appear live here.":
      "Nhờ agent phân tích spec, codebase hoặc luồng nghiệp vụ. Kết quả lưu vào `docs/insights/` và hiện ngay tại đây.",
    "Architecture & Flow Diagrams": "Sơ đồ kiến trúc & luồng",
    "Generate Mermaid flowcharts, sequence, state, ER, SVG or Excalidraw sketches": "Vẽ flowchart Mermaid, sequence, state, ER, SVG hoặc phác thảo Excalidraw",
    "Test Case Suite": "Bộ test case",
    "Extract structured test scenarios, preconditions, steps & expected outcomes": "Tách kịch bản test có cấu trúc: điều kiện trước, các bước và kết quả mong đợi",
    "Document Spec Breakdown": "Phân rã tài liệu spec",
    "Summarize PRDs and extract prioritized requirement tables": "Tóm tắt PRD và tách bảng yêu cầu theo độ ưu tiên",
    "Analyze attached document (all-in-one)": "Phân tích tài liệu đính kèm (trọn gói)",
    "Diagrams": "Sơ đồ",
    "Test cases": "Test case",
    "Documents": "Tài liệu",
    "Insights": "Insights",
    "Insights sections": "Các mục Insights",
    "Insights needs the desktop app.": "Insights cần chạy trong app desktop.",
    "Open a project": "Mở một dự án",
    "Insights read the project's docs/insights folder.": "Insights đọc thư mục docs/insights của dự án.",
    "Loading insights…": "Đang tải insights…",
    "flow, sequence, state, ER, gantt": "luồng, sequence, state, ER, gantt",
    "Diagram design": "Thiết kế sơ đồ",
    "swimlane, journey, timeline, tables": "swimlane, journey, timeline, bảng",
    "Architecture": "Kiến trúc",
    "system / infra, dark SVG": "hệ thống / hạ tầng, SVG nền tối",
    "Tech graph": "Đồ thị kỹ thuật",
    "publish-grade SVG + PNG": "SVG + PNG chất lượng xuất bản",
    "whiteboard sketch": "phác thảo bảng trắng",
    "Visual walkthrough": "Hướng dẫn trực quan",
    "HTML walkthrough / slides": "Hướng dẫn HTML / slide",
    "rendering…": "đang vẽ…",
    "Zoom": "Thu phóng",
    "Zoom out": "Thu nhỏ",
    "Toggle Fit / 100%": "Chuyển Vừa khung / 100%",
    "Fit": "Vừa khung",
    "Zoom in": "Phóng to",
    "Collapse {file}": "Thu gọn {file}",
    "Expand {file}": "Mở rộng {file}",
    "Diagram": "Sơ đồ",
    "Code": "Mã",
    "Copy source": "Sao chép mã nguồn",
    "Copied": "Đã sao chép",
    "Copy": "Sao chép",
    "Copy as SVG": "Sao chép dạng SVG",
    "SVG copied": "Đã sao chép SVG",
    "Close fullscreen (Esc)": "Thoát toàn màn hình (Esc)",
    "Fullscreen": "Toàn màn hình",
    "Close": "Đóng",
    "Expand": "Mở rộng",
    "New diagram": "Sơ đồ mới",
    "Filter {n} diagrams…": "Lọc {n} sơ đồ…",
    "filter diagrams": "lọc sơ đồ",
    "Expand all diagrams": "Mở rộng tất cả sơ đồ",
    "Collapse all diagrams": "Thu gọn tất cả sơ đồ",
    "Expand all": "Mở rộng tất cả",
    "Collapse all": "Thu gọn tất cả",
    "No diagrams yet. Pick a skill under \"New diagram\"; files land in docs/insights/diagrams/.":
      "Chưa có sơ đồ nào. Chọn một skill trong \"Sơ đồ mới\"; file sẽ lưu vào docs/insights/diagrams/.",
    "No diagram matches \"{q}\".": "Không có sơ đồ nào khớp \"{q}\".",
    "Sources": "Nguồn",
    "Close Insights": "Đóng Insights",
    "Drag to resize, double-click to reset": "Kéo để đổi kích thước, nhấp đúp để đặt lại",
    "drag to resize, double-click for the default width": "kéo để đổi kích thước, nhấp đúp để về độ rộng mặc định",

    // ── Work: time and dates ────────────────────────────────────────────
    "now": "vừa xong",
    "just now": "vừa xong",
    "{n}m": "{n} phút",
    "{n}h": "{n} giờ",
    "{n}d": "{n} ngày",
    "{n}mo": "{n} tháng",
    "{n}y": "{n} năm",
    "{time} ago": "{time} trước",
    "Today": "Hôm nay",
    "Tomorrow": "Ngày mai",
    "Yesterday": "Hôm qua",
    "Due {date}": "Hạn {date}",
    "{n}d overdue": "trễ {n} ngày",
    "overdue": "quá hạn",
    "Updated {time}": "Cập nhật {time}",
    "updated {time}": "cập nhật {time}",
    "Loaded {time}": "Tải lúc {time}",
    "Syncing…": "Đang đồng bộ…",
    "Synced {time}": "Cập nhật {time}",
    "Scroll to today": "Cuộn tới hôm nay",
    "Weeks": "Tuần",
    "Months": "Tháng",
    "Quarters": "Quý",

    // ── Work: issues ────────────────────────────────────────────────────
    "Work": "Work",
    "Work views": "Các view của Work",
    "Work is read-only here: change this in the tracker.": "Work ở đây chỉ để xem: hãy sửa trên tracker.",
    "Issues": "Issue",
    "Issue": "Issue",
    "Issue {key}": "Issue {key}",
    "All issues": "Tất cả issue",
    "Open": "Đang mở",
    "Closed": "Đã đóng",
    "Urgent": "Khẩn cấp",
    "High": "Cao",
    "Medium": "Trung bình",
    "Low": "Thấp",
    "No priority": "Không ưu tiên",
    "Unassigned": "Chưa giao",
    "No project": "Không có dự án",
    "No milestone": "Không có milestone",
    "No {scope}": "Không có {scope}",
    "Status": "Trạng thái",
    "Priority": "Ưu tiên",
    "Assignee": "Người thực hiện",
    "Assignees": "Người thực hiện",
    "Project": "Dự án",
    "Milestone": "Milestone",
    "Milestone: {name}": "Milestone: {name}",
    "Label": "Label",
    "Labels": "Label",
    "No grouping": "Không nhóm",
    // Scoped-label groups ("Team::FE" → group by Team)
    "Stage": "Giai đoạn",
    "Severity": "Mức nghiêm trọng",
    "Level": "Cấp độ",
    "1 issue has no due date and is not on the timeline.": "1 issue chưa có hạn chót nên không hiện trên timeline.",
    "{n} issues have no due date and are not on the timeline.": "{n} issue chưa có hạn chót nên không hiện trên timeline.",
    "Last updated": "Cập nhật gần nhất",
    "Created": "Ngày tạo",
    "Due date": "Hạn chót",
    "Start date": "Ngày bắt đầu",
    "Title": "Tiêu đề",
    "Weight": "Trọng số",
    "Time": "Thời gian",
    "{spent} spent": "đã dùng {spent}",
    "{spent} spent of {estimate}": "đã dùng {spent} / {estimate}",
    "None": "Không có",
    "List": "Danh sách",
    "Board": "Board",
    "Timeline": "Timeline",
    "Display": "Hiển thị",
    "Group by": "Nhóm theo",
    "Order by": "Sắp xếp theo",
    "{n} selected": "Đã chọn {n}",
    "Filter {what}…": "Lọc {what}…",
    "Nothing matches": "Không có kết quả",
    "Clear": "Xoá",
    "Clear search": "Xoá tìm kiếm",
    "Search {what}": "Tìm {what}…",
    "Try again": "Thử lại",
    "This view could not be shown": "Không hiển thị được view này",
    "No description.": "Không có mô tả.",
    "Nothing to plot": "Không có gì để vẽ",
    "None of these issues has a due date or a dated milestone.": "Các issue này chưa có hạn chót hoặc milestone có ngày.",
    "No issues match": "Không có issue nào khớp",
    "No open issues": "Không có issue đang mở",
    "No issues": "Không có issue",
    "Try fewer filters or another search.": "Thử bớt bộ lọc hoặc tìm từ khác.",
    "This view has nothing to show right now.": "View này hiện chưa có gì.",
    "Opened by": "Tạo bởi",
    "Opened": "Đã tạo",
    "{done} of {total} tasks done": "Xong {done}/{total} việc",
    "{done} of {total} tasks": "{done}/{total} việc",
    "Activity": "Hoạt động",
    "No comments yet.": "Chưa có bình luận.",
    "{n} comments.": "{n} bình luận.",
    "Open the issue to read the conversation.": "Mở issue để đọc trao đổi.",
    "Resolved": "Đã giải quyết",
    "Unresolved": "Chưa giải quyết",
    "edited": "đã sửa",

    // Status labels as Work shows them ("STATUS - IN REVIEW" → "In Review")
    "Assigned": "Đã phân công",
    "Blocked": "Bị chặn",
    "Cancelled": "Đã huỷ",
    "Done": "Hoàn thành",
    "In Progress": "Đang làm",
    "In progress": "Đang làm",
    "In Review": "Đang review",
    "In review": "Đang review",
    "On Hold": "Tạm dừng",
    "On hold": "Tạm dừng",
    "Ready for QC": "Chờ QC",
    "Rework": "Làm lại",
    "Todo": "Cần làm",
    "To Do": "Cần làm",
    "To do": "Cần làm",
    "Backlog": "Backlog",

    // ── Work: detail header ─────────────────────────────────────────────
    "Copy link": "Sao chép link",
    "Link copied": "Đã sao chép link",
    "Add to chat": "Thêm vào chat",
    "Put this reference in the chat box": "Đưa tham chiếu này vào ô chat",
    "Open in browser": "Mở trong trình duyệt",
    "Open in Codex's browser (Shift+click: system browser)": "Mở trong trình duyệt của Codex (Shift+click: trình duyệt hệ thống)",
    "More ways to open": "Cách mở khác",
    "Open in Codex browser": "Mở trong trình duyệt Codex",
    "Open in system browser": "Mở trong trình duyệt hệ thống",
    "Full width": "Toàn chiều rộng",
    "Side by side": "Song song",
    "Close (Esc)": "Đóng (Esc)",
    "Use the full page (covers the browser pane)": "Dùng cả trang (che khung trình duyệt)",

    // ── Work: merge requests ────────────────────────────────────────────
    "Merge requests": "Merge request",
    "Merge request {key}": "Merge request {key}",
    "Draft": "Nháp",
    "Conflicts": "Xung đột",
    "Merged": "Đã merge",
    "merged": "đã merge",
    "Reviewers": "Reviewer",
    "Reviewers: {names}": "Reviewer: {names}",
    "Reviewer": "Reviewer",
    "Author": "Tác giả",
    "Target": "Nhánh đích",
    "Target branch": "Nhánh đích",
    "Merge status": "Trạng thái merge",
    "Merge status: {status}": "Trạng thái merge: {status}",
    "Hide drafts": "Ẩn MR nháp",
    "Drafts hidden": "Đã ẩn MR nháp",
    "No merge requests match": "Không có merge request nào khớp",
    "No open merge requests": "Không có merge request đang mở",
    "Nothing is waiting here.": "Không có gì đang chờ.",
    "Overview": "Tổng quan",
    "Changes": "Thay đổi",
    "Commits": "Commit",
    "Commit": "Commit",
    "wants to merge": "yêu cầu merge",
    "into": "vào",
    "Merge checks": "Kiểm tra trước merge",
    "Ready to merge": "Sẵn sàng merge",
    "Pipeline {status}": "Pipeline {status}",
    "No pipeline for this head": "Commit mới nhất chưa có pipeline",
    "Approved by {names}": "Đã duyệt bởi {names}",
    "No approvals yet": "Chưa có ai duyệt",
    "{n} more needed": "cần thêm {n}",
    "Has merge conflicts": "Có xung đột merge",
    "No conflicts with the target branch": "Không xung đột với nhánh đích",
    "{open} of {total} threads unresolved": "{open}/{total} thread chưa giải quyết",
    "All {total} threads resolved": "Đã giải quyết cả {total} thread",
    "Added": "Thêm mới",
    "Deleted": "Đã xoá",
    "Renamed from {path}": "Đổi tên từ {path}",
    "This diff is too large to show here.": "Diff này quá lớn để hiển thị ở đây.",
    "No text changes (binary file or mode change).": "Không có thay đổi văn bản (file nhị phân hoặc đổi quyền).",
    "No changes.": "Không có thay đổi.",
    // Merge status words (GitLab detailed_merge_status)
    "ready": "sẵn sàng",
    "Ready": "Sẵn sàng",
    "CI running": "CI đang chạy",
    "CI must pass": "CI phải đạt",
    "needs approval": "cần duyệt",
    "Needs approval": "Cần duyệt",
    "conflict": "xung đột",
    "Conflict": "Xung đột",
    "draft": "nháp",
    "open threads": "còn thread mở",
    "Open threads": "Còn thread mở",
    "needs rebase": "cần rebase",
    "Needs rebase": "Cần rebase",
    "checking": "đang kiểm tra",
    "Checking": "Đang kiểm tra",
    "changes requested": "yêu cầu sửa",
    "Changes requested": "Yêu cầu sửa",
    "needs Jira key": "thiếu mã Jira",
    "Needs Jira key": "Thiếu mã Jira",
    "closed": "đã đóng",

    // ── Work: pipelines ─────────────────────────────────────────────────
    "Pipelines": "Pipeline",
    "Pipeline": "Pipeline",
    "Pipeline {key}": "Pipeline {key}",
    "Running": "Đang chạy",
    "Failed": "Thất bại",
    "Passed": "Thành công",
    "Pending": "Đang chờ",
    "Canceled": "Đã huỷ",
    "Canceling": "Đang huỷ",
    "Skipped": "Bỏ qua",
    "Manual": "Thủ công",
    "Scheduled": "Đã lên lịch",
    "Preparing": "Đang chuẩn bị",
    "Waiting": "Đang đợi",
    "Skipped or manual": "Bỏ qua / thủ công",
    // What started a pipeline (GitLab "source")
    "push": "push",
    "web": "chạy tay",
    "schedule": "theo lịch",
    "api": "API",
    "trigger": "trigger",
    "merge request event": "sự kiện merge request",
    "parent pipeline": "pipeline cha",
    "pipeline": "pipeline",
    "chat": "chat",
    "external": "bên ngoài",
    "{n} files changed. Reading only: comment and approve in the tracker.": "{n} file thay đổi. Chỉ xem: bình luận và duyệt trên tracker.",
    "Ref": "Ref",
    "Trigger": "Nguồn kích hoạt",
    "Duration": "Thời lượng",
    "Queued": "Thời gian chờ",
    "Coverage": "Coverage",
    "Jobs": "Job",
    "Open job": "Mở job",
    "Reload log": "Tải lại log",
    "This job has no log yet.": "Job này chưa có log.",
    "This pipeline has no jobs.": "Pipeline này không có job.",
    "Pick a job to read the end of its log.": "Chọn một job để xem phần cuối log.",
    "No pipelines match": "Không có pipeline nào khớp",
    "No pipelines yet": "Chưa có pipeline",
    "Try another status or search.": "Thử trạng thái hoặc từ khoá khác.",
    "Pipelines show up here once the project runs one.": "Pipeline sẽ hiện ở đây khi dự án chạy pipeline đầu tiên.",

    // ── Work: sidebar, views and connections ────────────────────────────
    "Refresh": "Làm mới",
    "Open this list in the tracker": "Mở danh sách này trên tracker",
    "Edit view": "Sửa view",
    "New view": "View mới",
    "Edit connection": "Sửa kết nối",
    "New connection": "Kết nối mới",
    "Connections": "Kết nối",
    "Add connection": "Thêm kết nối",
    "No views yet.": "Chưa có view nào.",
    "Add your first view": "Thêm view đầu tiên",
    "Connect a tracker": "Kết nối một tracker",
    "A view is a saved list: a team's issues, a project's merge requests or its pipelines.":
      "View là một danh sách đã lưu: issue của một team, merge request hoặc pipeline của một dự án.",
    "Work reads issues, merge requests and pipelines from GitLab, GitHub or Linear. It never changes them.":
      "Work đọc issue, merge request và pipeline từ GitLab, GitHub hoặc Linear. Work không bao giờ sửa chúng.",
    "sign-in failed": "đăng nhập lỗi",
    "Signed in as {user}": "Đã đăng nhập: {user}",
    "Checking…": "Đang kiểm tra…",
    "Test sign-in": "Thử đăng nhập",
    "Name": "Tên",
    "Platform": "Nền tảng",
    "Sign-in": "Đăng nhập",
    "Host": "Máy chủ",
    "Leave empty for gitlab.com.": "Để trống nếu dùng gitlab.com.",
    "Token variable": "Biến chứa token",
    "The name of an environment variable. The token itself never enters this app.": "Tên một biến môi trường. Bản thân token không bao giờ đi vào app này.",
    "Company GitLab": "GitLab công ty",
    "Team issues": "Issue của team",
    "Connection": "Kết nối",
    "Shows": "Hiển thị",
    "Team key": "Mã team",
    "For example ENG.": "Ví dụ ENG.",
    "From": "Lấy từ",
    "One project": "Một dự án",
    "A group": "Một group",
    "Repository": "Repository",
    "Group path": "Đường dẫn group",
    "Project path": "Đường dẫn dự án",
    "Whose": "Của ai",
    "Team members": "Thành viên team",
    "Usernames, separated by commas.": "Username, cách nhau bằng dấu phẩy.",
    "Status labels": "Label trạng thái",
    "Optional. The order of the labels that act as statuses, e.g. STATUS::TODO, STATUS::DOING.":
      "Không bắt buộc. Thứ tự các label đóng vai trò trạng thái, ví dụ STATUS::TODO, STATUS::DOING.",
    "Branch": "Nhánh",
    "Optional: only this ref.": "Không bắt buộc: chỉ ref này.",
    "Remove": "Xoá",
    "Really remove": "Chắc chắn xoá",
    "Remove it and its {n} views": "Xoá kết nối và {n} view của nó",
    "Cancel": "Huỷ",
    "Save": "Lưu",
    "API token": "API token",
    "MCP (soon)": "MCP (sắp có)",
    "Assigned to me": "Giao cho tôi",
    "Team": "Team",
    "Mine": "Của tôi",
    "To review": "Cần review",
    // Form checks (work-views.js / work-adapters.js)
    "Choose a connection.": "Chọn một kết nối.",
    "Give the view a name.": "Đặt tên cho view.",
    "Team key, e.g. ENG.": "Mã team, ví dụ ENG.",
    "Repository: owner/name.": "Repository: owner/name.",
    "Group: its path, e.g. company/erp.": "Group: đường dẫn, ví dụ company/erp.",
    "Project: group/name or its numeric id.": "Dự án: group/name hoặc id số.",
    "Repository must be owner/name.": "Repository phải có dạng owner/name.",
    "Pipelines need one project: GitLab lists them per project.": "Pipeline cần một dự án cụ thể: GitLab liệt kê pipeline theo từng dự án.",
    "List the team's usernames.": "Liệt kê username của team.",
    "Usernames are letters, digits, '.', '_' or '-'.": "Username chỉ gồm chữ, số, '.', '_' hoặc '-'.",
    "Choose a platform.": "Chọn nền tảng.",
    "Give the connection a name.": "Đặt tên cho kết nối.",
    "MCP is not available yet: use the CLI or a token.": "Chưa hỗ trợ MCP: dùng CLI hoặc token.",
    "Token variable must look like GITLAB_TOKEN (the token itself stays in your environment).":
      "Biến token phải có dạng GITLAB_TOKEN (token vẫn nằm trong môi trường của bạn).",
    "Host is a bare name like gitlab.example.com.": "Máy chủ chỉ là tên miền, ví dụ gitlab.example.com.",
    // Insights dossier (src/insights)
    "{n} cases share words with this MR's title and files, of {total}.": "{n} case có chung từ khoá với tiêu đề và file của MR này (trên tổng {total}).",
    "{n} of {total} points match": "{n}/{total} ý khớp",
    "No test cases": "Chưa có test case",
    "No commits touched files named {keys} since it was written.": "Chưa có commit nào sửa file tên {keys} từ lúc viết.",
    "May be out of date": "Có thể đã cũ",
    "{n} commits touched files named {keys} after {date}": "{n} commit sửa file tên {keys} sau {date}",
    "Unsorted diagrams": "Sơ đồ chưa gán chủ đề",
    "Diagrams whose file name starts with no topic. Name a file {pattern} to file it under that topic.": "Tên file của các sơ đồ này không bắt đầu bằng chủ đề nào. Đặt tên dạng {pattern} để gom vào chủ đề đó.",
    "Written {date}": "Viết ngày {date}",
    "{n} sources": "{n} nguồn",
    "Written from": "Viết từ",
    "requirements": "yêu cầu",
    "{n} have test cases": "{n} có test case",
    "test cases": "test case",
    "{n} run": "{n} đã chạy",
    "diagrams": "sơ đồ",
    "{n} matched to requirements": "{n} gắn với yêu cầu",
    "The document analysis lists none, and no test case cites one.": "Tài liệu phân tích không liệt kê, cũng không test case nào trỏ tới.",
    "Search requirements…": "Tìm yêu cầu…",
    "No test case": "Thiếu test case",
    "No diagram": "Thiếu sơ đồ",
    "{n} of {total} have a related diagram": "{n}/{total} có sơ đồ liên quan",
    "Related diagrams": "Sơ đồ liên quan",
    "Cited by test cases, not listed in the document.": "Test case có trỏ tới nhưng tài liệu không liệt kê.",
    "Matched by the states, codes and routes both name.": "Ghép tự động theo trạng thái, mã lỗi và route mà cả hai cùng nhắc.",
    "auto-matched": "ghép tự động",
    "Nothing covers this requirement yet.": "Chưa có gì phủ yêu cầu này.",
    "Nothing matches these filters.": "Không có mục nào khớp bộ lọc.",
    "This test case set has never been run": "Bộ test case này chưa từng được chạy",
    "{n} cases written {days} days ago, none marked passed or failed. It is folded so it does not read as current work.": "{n} case viết từ {days} ngày trước, chưa case nào được đánh dấu đạt hay lỗi. Tạm gập lại để không bị hiểu nhầm là việc đang làm.",
    "Show anyway": "Vẫn xem",
    "Copy as checklist": "Copy thành checklist",
    "Search test cases…": "Tìm test case…",
    "Copy {n} as checklist": "Copy {n} case thành checklist",
    "No requirement": "Không gắn yêu cầu",
    "Search the document…": "Tìm trong tài liệu…",
    "Nothing matches \"{q}\".": "Không có gì khớp \"{q}\".",
    "Switch topic": "Đổi chủ đề",
    "{n} topics": "{n} chủ đề",
    "Topics in this project": "Chủ đề trong project này",
    "{n} diagrams": "{n} sơ đồ",
    "{n} requirements": "{n} yêu cầu",
    "{n} test cases": "{n} test case",
    "Pick a project in Codex; Insights reads its docs/insights folder.": "Chọn một project trong Codex, Insights sẽ đọc thư mục docs/insights của nó.",
    "Agents write them to {dir}.": "Agent ghi chúng vào {dir}.",
    "cites {ids}": "nhắc {ids}",
    "changes {n} files named {key}": "sửa {n} file tên {key}",
    "mentions \"{word}\"": "có chữ \"{word}\"",
    "QC checklist": "Checklist QC",
    "Test cases from Insights": "Test case từ Insights",
    "{n} cases cover the requirements this MR cites.": "{n} case phủ các yêu cầu MR này nhắc tới.",
    "{n} Critical and High cases of this topic, of {total}.": "{n} case Critical và High của chủ đề (trên tổng {total}).",
    "and {n} more": "và {n} case nữa",
    "Copy QC checklist": "Copy checklist QC",
    "Copy all {n}": "Copy cả {n}",
    "Open in Insights": "Mở trong Insights",
    "Also touches: {topics}": "Cũng liên quan: {topics}",
    "Show less": "Thu gọn",
    "Show more": "Xem thêm",
    "No requirements in this topic": "Chủ đề này chưa có yêu cầu",
    "No test cases in this topic": "Chủ đề này chưa có test case",
    "No diagrams in this topic": "Chủ đề này chưa có sơ đồ",
    "No document analysis in this topic": "Chủ đề này chưa có tài liệu phân tích",
    "No project open": "Chưa mở project",
    "No insights in this project yet": "Project này chưa có insights",
    "Traceability": "Truy vết",
    "Document": "Tài liệu",
    "Not run": "Chưa chạy",
    "functional": "chức năng",
    "edge": "biên",
    "security": "bảo mật",
  });
})();


;/* app/drag-reorder.js */
// Drag-to-reorder geometry (issue #40): where a dragged tab-bar item,
// sidebar row or Work panel column would land, and how fast the list
// scrolls while the pointer rests at its edge. Pure; the pointer handling
// around it is `design/ui/use-drag-reorder.js`, the reorder itself
// `OMP_PROJECT_NAV`'s `moveGroup` / `moveMember` or `reorderList` here.
//
// Exposes `window.OMP_DRAG_REORDER`; wrapped as an IIFE per the project
// rule for plain <script> tags (see AGENTS.md "IIFE rule").
(function () {
  /** Pointer travel, in CSS px, before a press becomes a drag. Below it the
   *  press stays a click, so a slightly shaky click still selects. */
  const DRAG_THRESHOLD_PX = 5;

  function pastThreshold(dx, dy) {
    return dx * dx + dy * dy >= DRAG_THRESHOLD_PX * DRAG_THRESHOLD_PX;
  }

  /** Drop position for item `srcId` with the pointer at `pos` on the drag
   *  axis. `items` are the list's items in display order, each with its
   *  `start`/`end` on that axis. The pointer goes before the first item whose
   *  middle it has not passed, else after the last item, so a pointer beyond
   *  either end of the list still has a slot. Returns `{ targetId, after }`,
   *  or `null` when `srcId` is not in the list or would stay where it is. */
  function dropSlot(items, srcId, pos) {
    const from = items.findIndex(it => it.id === srcId);
    if (from < 0) return null;
    let slot = items.findIndex(it => pos < (it.start + it.end) / 2);
    if (slot < 0) slot = items.length;
    if (slot === from || slot === from + 1) return null;
    return slot < items.length
      ? { targetId: items[slot].id, after: false }
      : { targetId: items[items.length - 1].id, after: true };
  }

  /** Pointer distance from a scroller's edge, in CSS px, where a drag
   *  starts scrolling it, and the step per frame at the edge itself. */
  const EDGE_SCROLL_ZONE_PX = 48;
  const EDGE_SCROLL_MAX_PX = 18;

  /** Scroll step per frame for a pointer at `pos` on the drag axis, in a
   *  scroller spanning `start`..`end`: 0 away from the edges, growing to
   *  ±EDGE_SCROLL_MAX_PX as the pointer reaches or passes one (negative
   *  towards `start`). The zones never cover more than a third of a small
   *  scroller each, so its middle always holds still. */
  function edgeScroll(pos, start, end) {
    const zone = Math.min(EDGE_SCROLL_ZONE_PX, (end - start) / 3);
    if (!(zone > 0)) return 0;
    const before = start + zone - pos;
    const after = pos - (end - zone);
    const depth = Math.max(before, after);
    if (depth <= 0) return 0;
    const step = Math.ceil(EDGE_SCROLL_MAX_PX * Math.min(1, depth / zone));
    return before > after ? -step : step;
  }

  /** Move `srcId` before/after `targetId` in `values`, or `null` if missing. */
  function reorderList(values, srcId, targetId, after) {
    const from = values.indexOf(srcId);
    if (from < 0) return null;
    const next = values.filter(x => x !== srcId);
    const at = next.indexOf(targetId);
    if (at < 0) return null;
    next.splice(after ? at + 1 : at, 0, srcId);
    return next;
  }

  /** `id` moved `delta` places in `values`, or `null` when it is missing
   *  or would leave the list. */
  function shiftList(values, id, delta) {
    const from = values.indexOf(id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= values.length) return null;
    const next = [...values];
    next.splice(to, 0, next.splice(from, 1)[0]);
    return next;
  }

  window.OMP_DRAG_REORDER = { DRAG_THRESHOLD_PX, EDGE_SCROLL_MAX_PX, pastThreshold, dropSlot, edgeScroll, reorderList, shiftList };
})();


;/* design/ui/use-popover-dismiss.js */
/* ui/use-popover-dismiss.js — outside-click / Escape dismissal shared by the
   dropdown menus (profile-menu.jsx, tab-group-chip.jsx, thinking-menu.jsx,
   path-setting.jsx).

   usePopoverDismiss(open, rootRef, onOutside, onEscape = onOutside): while
   `open`, a mousedown outside `rootRef` calls `onOutside`, and Escape calls
   `onEscape`. Escape is prevented, so the window keymap (use-keymap.jsx
   skips defaultPrevented events) does not also abort the running turn. The
   listeners are attached only while open, and the callbacks are read
   through a ref, so an inline arrow does not re-attach them every render.

   menuKeyNav(e, menu, selector, close): a menu's onKeyDown. Arrows, Home
   and End move focus between the `selector` items in `menu`; Tab closes the
   menu, prevented so Shift+Tab does nothing else. Ctrl/Alt/Meta chords are
   left to the window keymap (Ctrl+Tab, …). */

(function () {
  function usePopoverDismiss(open, rootRef, onOutside, onEscape = onOutside) {
    const handlers = React.useRef(null);
    handlers.current = { onOutside, onEscape };

    React.useEffect(() => {
      if (!open) return undefined;
      const onDown = e => { if (!rootRef.current?.contains(e.target)) handlers.current.onOutside(); };
      const onKey  = e => { if (e.key === "Escape") { e.preventDefault(); handlers.current.onEscape(); } };
      document.addEventListener("mousedown", onDown);
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("mousedown", onDown);
        document.removeEventListener("keydown", onKey);
      };
    }, [open, rootRef]);
  }

  function menuKeyNav(e, menu, selector, close) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "Tab") { e.preventDefault(); close(); return; }
    const all = [...menu.querySelectorAll(selector)];
    if (!all.length) return;
    const i = all.indexOf(document.activeElement);
    const next = e.key === "ArrowDown" ? all[(i + 1) % all.length]
      : e.key === "ArrowUp" ? all[i <= 0 ? all.length - 1 : i - 1]
      : e.key === "Home" ? all[0]
      : e.key === "End" ? all[all.length - 1]
      : null;
    if (!next) return;
    e.preventDefault();
    next.focus();
  }

  window.usePopoverDismiss = usePopoverDismiss;
  window.menuKeyNav = menuKeyNav;
})();


;/* design/ui/use-menu-pick.js */
/* ui/use-menu-pick.js — a dropdown menu whose pick runs an async action and
   stays open on failure (thinking-menu.jsx, branch-menu.jsx).

   useMenuPick(triggerRef, onClose) → { busy, error, pick, close }:
   - pick(action, describe): runs `action()` unless a pick is in flight;
     `busy` while it runs. It resolving closes the menu; it throwing keeps
     the menu open with `describe(error)` as `error`.
   - close(refocus = true): clears busy, error and the pick in flight, calls
     `onClose` (the menu's own reset) and returns focus to `triggerRef`.
   Every close drops the pick in flight, so one that settles after its menu
   closed leaves the next opening alone: no focus pulled back to the
   trigger, no stale error, and the reopened menu takes a new pick. */

(function () {
  function useMenuPick(triggerRef, onClose) {
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState(null);
    const pending = React.useRef(null);
    const onCloseRef = React.useRef(onClose);
    onCloseRef.current = onClose;

    const close = React.useCallback((refocus = true) => {
      pending.current = null;
      setBusy(false);
      setError(null);
      onCloseRef.current();
      if (refocus) triggerRef.current?.focus();
    }, [triggerRef]);

    const pick = async (action, describe) => {
      if (pending.current) return;
      const token = {};
      pending.current = token;
      setBusy(true);
      setError(null);
      try {
        await action();
      } catch (e) {
        if (pending.current !== token) return;
        pending.current = null;
        setBusy(false);
        setError(describe(e));
        return;
      }
      if (pending.current === token) close();
    };

    return { busy, error, pick, close };
  }

  window.useMenuPick = useMenuPick;
})();


;/* design/ui/use-drag-reorder.js */
/* ui/use-drag-reorder.js — pointer drag-to-reorder (#40), shared by the tab
   bar (projects, and a group chip's member list), the project sidebar and
   the Work panel (board columns, on the board and in the view form).

   const reorder = useDragReorder(onDrop):
   - `reorder.onPointerDown` goes on a container; the items inside it carry
     `reorder.itemProps(list, id, axis)` (`axis` "x" or "y"). A press on an
     item becomes a drag once it travels OMP_DRAG_REORDER's threshold, so a
     click still selects. Only items of the same `list` are drop targets: a
     member row never lands among projects.
   - `reorder.dropClass(list, id)` is " reorder-src" for the dragged item,
     " drop-before" / " drop-after" for the slot's neighbour, else "".
   - Releasing over a slot calls `onDrop(list, id, targetId, after)`, in
     display order. The click that release produces is swallowed, so a drop
     never also selects a tab or closes the dropdown. Escape cancels until
     the button is released.
   - A container with `data-reorder-scroll` scrolls its nearest scrolling
     ancestor while the pointer rests near that ancestor's edge
     (OMP_DRAG_REORDER.edgeScroll), for a list longer than its viewport.

   Pointer events, not HTML5 drag and drop: they give the click-vs-drag
   threshold, Escape and capture without the browser's drag image. The
   pointer is captured on the item, so a release outside the window still
   ends the drag. Wrapped as an IIFE (AGENTS.md "IIFE rule"). */

(function () {
  const { pastThreshold, dropSlot, edgeScroll } = window.OMP_DRAG_REORDER;
  // Controls inside an item that keep their own press. `data-no-reorder`
  // marks a region inside an item (a dropdown, a column's cards) that only
  // its own nested items may drag from.
  const NO_DRAG = "input, textarea, .tab-close, .tab-cluster-new, .psb-act, [data-no-reorder]";

  function span(el, axis) {
    const r = el.getBoundingClientRect();
    return axis === "y"
      ? { id: el.dataset.reorderId, start: r.top, end: r.bottom }
      : { id: el.dataset.reorderId, start: r.left, end: r.right };
  }
  /** The nearest ancestor of `el` that can scroll on `axis` right now. */
  function scrollerOf(el, axis) {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const style = getComputedStyle(n);
      const overflow = axis === "y" ? style.overflowY : style.overflowX;
      const room = axis === "y" ? n.scrollHeight - n.clientHeight : n.scrollWidth - n.clientWidth;
      if (room > 0 && (overflow === "auto" || overflow === "scroll")) return n;
    }
    return null;
  }
  function useDragReorder(onDrop) {
    // `{ list, id, targetId, after }` while a drag is past the threshold.
    const [drag, setDrag] = React.useState(null);
    const onDropRef = React.useRef(onDrop);
    onDropRef.current = onDrop;
    const endRef = React.useRef(null);
    React.useEffect(() => () => endRef.current?.(), []);

    const onPointerDown = React.useCallback(e => {
      if (e.button !== 0 || !e.isPrimary || endRef.current) return;
      const container = e.currentTarget;
      const item = e.target.closest("[data-reorder-id]");
      if (!item || !container.contains(item)) return;
      const stop = e.target.closest(NO_DRAG);
      if (stop && item.contains(stop)) return;
      const { reorderList: list, reorderId: id } = item.dataset;
      const axis = item.dataset.reorderAxis === "y" ? "y" : "x";
      const { pointerId, clientX: x0, clientY: y0 } = e;
      let started = false;
      let cancelled = false;
      let slot = null;
      let at = 0; // the pointer on the drag axis
      let scroller = null;
      let frame = 0;

      const show = next => setDrag(prev => (prev && next && prev.targetId === next.targetId && prev.after === next.after ? prev : next));
      const place = () => {
        const items = [...container.querySelectorAll("[data-reorder-id]")]
          .filter(el => el.dataset.reorderList === list)
          .map(el => span(el, axis));
        slot = dropSlot(items, id, at);
        show({ list, id, targetId: slot ? slot.targetId : null, after: !!slot?.after });
      };
      // The pointer rests near the scroller's edge: the list moves under it
      // a step per frame, and the slot follows, until the scroller is at its
      // end or the pointer leaves the edge.
      const creep = () => {
        frame = 0;
        if (cancelled) return;
        const r = scroller.getBoundingClientRect();
        const step = axis === "y" ? edgeScroll(at, r.top, r.bottom) : edgeScroll(at, r.left, r.right);
        if (!step) return;
        const prop = axis === "y" ? "scrollTop" : "scrollLeft";
        const from = scroller[prop];
        scroller[prop] = from + step;
        if (scroller[prop] === from) return;
        place();
        frame = requestAnimationFrame(creep);
      };
      const move = ev => {
        if (ev.pointerId !== pointerId || cancelled) return;
        if (!started) {
          if (!pastThreshold(ev.clientX - x0, ev.clientY - y0)) return;
          started = true;
          try { item.setPointerCapture(pointerId); } catch (_) { /* pointer already gone */ }
          document.body.classList.add("reordering");
          window.getSelection()?.removeAllRanges();
          if ("reorderScroll" in container.dataset) scroller = scrollerOf(container, axis);
        }
        at = axis === "y" ? ev.clientY : ev.clientX;
        place();
        if (scroller && !frame) frame = requestAnimationFrame(creep);
      };
      const end = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", up, true);
        window.removeEventListener("pointercancel", lost, true);
        window.removeEventListener("keydown", key, true);
        item.removeEventListener("lostpointercapture", lost);
        try { if (item.hasPointerCapture(pointerId)) item.releasePointerCapture(pointerId); } catch (_) { /* detached */ }
        document.body.classList.remove("reordering");
        endRef.current = null;
        setDrag(null);
      };
      const up = ev => {
        if (ev.pointerId !== pointerId) return;
        end();
        if (!started) return;
        const swallow = c => { c.stopPropagation(); c.preventDefault(); };
        window.addEventListener("click", swallow, true);
        // The release's click, if any, is dispatched before this runs.
        setTimeout(() => window.removeEventListener("click", swallow, true), 0);
        if (!cancelled && slot) onDropRef.current(list, id, slot.targetId, slot.after);
      };
      // Capture lost (the item unmounted) or the gesture cancelled: no drop.
      const lost = ev => { if (ev.pointerId === pointerId) end(); };
      const key = ev => {
        if (ev.key !== "Escape" || !started) return;
        // Before the window keymap, which would interrupt the turn.
        ev.preventDefault();
        ev.stopPropagation();
        cancelled = true;
        slot = null;
        show(null);
      };
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", lost, true);
      window.addEventListener("keydown", key, true);
      item.addEventListener("lostpointercapture", lost);
      endRef.current = end;
    }, []);

    const itemProps = (list, id, axis) => ({
      "data-reorder-list": list, "data-reorder-id": id, "data-reorder-axis": axis,
    });
    const dropClass = (list, id) => {
      if (!drag || drag.list !== list) return "";
      if (drag.id === id) return " reorder-src";
      if (drag.targetId === id) return drag.after ? " drop-after" : " drop-before";
      return "";
    };
    return { onPointerDown, itemProps, dropClass };
  }

  window.useDragReorder = useDragReorder;
})();


;/* design/ui/use-modal-focus.js */
// ui/use-modal-focus.js — a modal rendered inside #root takes focus when it
// opens and hands it back to what had it when it closes. Used by
// prompt-history-modal.jsx, update-modal.jsx and confirm-close.jsx (their
// capture-phase key guards stay their own). `targetRef` gets focus on the
// next frame, after the modal has mounted. A portal modal that makes #root
// inert uses image-lightbox.jsx's useModalLayer instead.
//
// Wrapped in an IIFE so `useModalFocus` doesn't leak into document scope.
(function () {
  function useModalFocus(targetRef, open = true) {
    React.useEffect(() => {
      if (!open) return undefined;
      const restore = document.activeElement;
      requestAnimationFrame(() => targetRef.current?.focus());
      return () => { restore?.focus?.(); };
    }, [open, targetRef]);
  }

  window.useModalFocus = useModalFocus;
})();


;/* design/ui/use-list-nav.js */
// ui/use-list-nav.js — keyboard-driven popup lists.
//
// useActiveRowIntoView: keep the highlighted row in view as the arrow keys
// move it (the composer's slash menu and `@` mention list, the session and
// prompt history modals). `listRef` is the list element, its children the
// rows; nothing scrolls while `shown` is false.
//
// useListKeys: a modal list's window-level keys while `open` — ↑/↓ move the
// highlight within `count` rows, Enter calls `onEnter(index)` for a row under
// it, Escape `onClose`. `guard` is for a list opened over the composer
// (prompt history): listen in the capture phase and stop the event, so the
// composer's own keydown never sees it; swallow Enter even with nothing to
// pick, so it can never reach send(); and let Ctrl/Alt/Meta chords through to
// the keymap.
//
// Wrapped in an IIFE so neither leaks into document scope.
(function () {
  function useActiveRowIntoView(listRef, index, shown) {
    React.useEffect(() => {
      if (!shown || !listRef.current) return;
      listRef.current.children[index]?.scrollIntoView({ block: "nearest" });
    }, [index, shown, listRef]);
  }

  function useListKeys({ open, count, index, setIndex, onEnter, onClose, guard = false }) {
    // Read through a ref, as usePopoverDismiss does: the callers' inline
    // callbacks and the moving index do not re-attach the listener every render.
    const latest = React.useRef(null);
    latest.current = { count, index, setIndex, onEnter, onClose };
    React.useEffect(() => {
      if (!open) return undefined;
      const take = (e) => { e.preventDefault(); if (guard) e.stopPropagation(); };
      const onKey = (e) => {
        if (guard && (e.ctrlKey || e.altKey || e.metaKey)) return;
        const { count, index, setIndex, onEnter, onClose } = latest.current;
        if (e.key === "Escape") {
          take(e);
          onClose();
        } else if (e.key === "ArrowDown") {
          take(e);
          setIndex(Math.max(0, Math.min(index + 1, count - 1)));
        } else if (e.key === "ArrowUp") {
          take(e);
          setIndex(Math.max(index - 1, 0));
        } else if (e.key === "Enter") {
          const has = index < count;
          if (guard || has) take(e);
          if (has) onEnter(index);
        }
      };
      window.addEventListener("keydown", onKey, guard);
      return () => window.removeEventListener("keydown", onKey, guard);
    }, [open, guard]);
  }

  window.useActiveRowIntoView = useActiveRowIntoView;
  window.useListKeys = useListKeys;
})();


;/* design/ui/icon-paths.js */
/*! @phosphor-icons/core 2.1.1 (bold weight), MIT License, Copyright (c) 2023 Phosphor Icons.
    Generated by scripts/vendor-phosphor.mjs; never hand-edit. */
window.OMP_ICON_PATHS = Object.freeze({
  "plus": "<path d=\"M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z\"/>",
  "minus": "<path d=\"M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z\"/>",
  "close": "<path d=\"M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z\"/>",
  "check": "<path d=\"M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z\"/>",
  "play": "<path d=\"M234.49,111.07,90.41,22.94A20,20,0,0,0,60,39.87V216.13a20,20,0,0,0,30.41,16.93l144.08-88.13a19.82,19.82,0,0,0,0-33.86ZM84,208.85V47.15L216.16,128Z\"/>",
  "pause": "<path d=\"M200,28H160a20,20,0,0,0-20,20V208a20,20,0,0,0,20,20h40a20,20,0,0,0,20-20V48A20,20,0,0,0,200,28Zm-4,176H164V52h32ZM96,28H56A20,20,0,0,0,36,48V208a20,20,0,0,0,20,20H96a20,20,0,0,0,20-20V48A20,20,0,0,0,96,28ZM92,204H60V52H92Z\"/>",
  "stop": "<path d=\"M200,36H56A20,20,0,0,0,36,56V200a20,20,0,0,0,20,20H200a20,20,0,0,0,20-20V56A20,20,0,0,0,200,36Zm-4,160H60V60H196Z\"/>",
  "refresh": "<path d=\"M228,48V96a12,12,0,0,1-12,12H168a12,12,0,0,1,0-24h19l-7.8-7.8a75.55,75.55,0,0,0-53.32-22.26h-.43A75.49,75.49,0,0,0,72.39,75.57,12,12,0,1,1,55.61,58.41a99.38,99.38,0,0,1,69.87-28.47H126A99.42,99.42,0,0,1,196.2,59.23L204,67V48a12,12,0,0,1,24,0ZM183.61,180.43a75.49,75.49,0,0,1-53.09,21.63h-.43A75.55,75.55,0,0,1,76.77,179.8L69,172H88a12,12,0,0,0,0-24H40a12,12,0,0,0-12,12v48a12,12,0,0,0,24,0V189l7.8,7.8A99.42,99.42,0,0,0,130,226.06h.56a99.38,99.38,0,0,0,69.87-28.47,12,12,0,0,0-16.78-17.16Z\"/>",
  "copy": "<path d=\"M216,28H88A12,12,0,0,0,76,40V76H40A12,12,0,0,0,28,88V216a12,12,0,0,0,12,12H168a12,12,0,0,0,12-12V180h36a12,12,0,0,0,12-12V40A12,12,0,0,0,216,28ZM156,204H52V100H156Zm48-48H180V88a12,12,0,0,0-12-12H100V52H204Z\"/>",
  "trash": "<path d=\"M216,48H180V36A28,28,0,0,0,152,8H104A28,28,0,0,0,76,36V48H40a12,12,0,0,0,0,24h4V208a20,20,0,0,0,20,20H192a20,20,0,0,0,20-20V72h4a12,12,0,0,0,0-24ZM100,36a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4V48H100Zm88,168H68V72H188ZM116,104v64a12,12,0,0,1-24,0V104a12,12,0,0,1,24,0Zm48,0v64a12,12,0,0,1-24,0V104a12,12,0,0,1,24,0Z\"/>",
  "file": "<path d=\"M216.49,79.52l-56-56A12,12,0,0,0,152,20H56A20,20,0,0,0,36,40V216a20,20,0,0,0,20,20H200a20,20,0,0,0,20-20V88A12,12,0,0,0,216.49,79.52ZM160,57l23,23H160ZM60,212V44h76V92a12,12,0,0,0,12,12h48V212Zm112-80a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h64A12,12,0,0,1,172,132Zm0,40a12,12,0,0,1-12,12H96a12,12,0,0,1,0-24h64A12,12,0,0,1,172,172Z\"/>",
  "folder": "<path d=\"M216,68H132L105.33,48a20.12,20.12,0,0,0-12-4H40A20,20,0,0,0,20,64V200a20,20,0,0,0,20,20H216.89A19.13,19.13,0,0,0,236,200.89V88A20,20,0,0,0,216,68Zm-4,128H44V68H92l28.8,21.6A12,12,0,0,0,128,92h84Z\"/>",
  "edit": "<path d=\"M230.14,70.54,185.46,25.85a20,20,0,0,0-28.29,0L33.86,149.17A19.85,19.85,0,0,0,28,163.31V208a20,20,0,0,0,20,20H92.69a19.86,19.86,0,0,0,14.14-5.86L230.14,98.82a20,20,0,0,0,0-28.28ZM91,204H52V165l84-84,39,39ZM192,103,153,64l18.34-18.34,39,39Z\"/>",
  "diff": "<path d=\"M208.49,64.49l-144,144a12,12,0,0,1-17-17l144-144a12,12,0,0,1,17,17ZM60,112a12,12,0,0,0,24,0V84h28a12,12,0,0,0,0-24H84V32a12,12,0,0,0-24,0V60H32a12,12,0,0,0,0,24H60Zm164,60H144a12,12,0,0,0,0,24h80a12,12,0,0,0,0-24Z\"/>",
  "bash": "<path d=\"M120,137,48,201A12,12,0,1,1,32,183l61.91-55L32,73A12,12,0,1,1,48,55l72,64A12,12,0,0,1,120,137Zm96,43H120a12,12,0,0,0,0,24h96a12,12,0,0,0,0-24Z\"/>",
  "search": "<path d=\"M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z\"/>",
  "grep": "<path d=\"M28,64A12,12,0,0,1,40,52H216a12,12,0,0,1,0,24H40A12,12,0,0,1,28,64Zm12,76h64a12,12,0,0,0,0-24H40a12,12,0,0,0,0,24Zm80,40H40a12,12,0,0,0,0,24h80a12,12,0,0,0,0-24Zm120.49,20.49a12,12,0,0,1-17,0l-18.08-18.08a44,44,0,1,1,17-17l18.08,18.07A12,12,0,0,1,240.49,200.49ZM184,164a20,20,0,1,0-20-20A20,20,0,0,0,184,164Z\"/>",
  "test": "<path d=\"M225.15,197.71,164,95.81V44h4a12,12,0,0,0,0-24H88a12,12,0,0,0,0,24h4V95.81L30.85,197.71A20,20,0,0,0,48,228H208a20,20,0,0,0,17.15-30.29ZM140,44V99.14a12,12,0,0,0,1.71,6.17l35.13,58.54c-10.79.86-25.15-1.31-43.42-10.56-14-7.08-27.46-11.33-40.27-12.76l21.14-35.22A12,12,0,0,0,116,99.14V44ZM55.06,204,79,164.19c13-1.11,27.62,2.42,43.62,10.52,19.61,9.92,36.25,13.31,49.85,13.31A75.44,75.44,0,0,0,190.11,186l10.83,18Z\"/>",
  "build": "<path d=\"M250.18,105.17,186.71,41.25a100.11,100.11,0,0,0-141.43,0l-.13.14L31.37,55.61a12,12,0,1,0,17.24,16.7L62.32,58.16A75.68,75.68,0,0,1,77.49,46.43L119,88,25.85,181.16a20,20,0,0,0,0,28.29l20.69,20.69a20,20,0,0,0,28.28,0L168,137l1.51,1.51h0l23.65,23.66a20,20,0,0,0,28.29,0l28.69-28.7A20,20,0,0,0,250.18,105.17ZM60.68,210.34l-15-15L108,133l15,15ZM140,131l-15-15,19.51-19.51a12,12,0,0,0,0-17L102.24,37.24a75.94,75.94,0,0,1,67.47,20.95l31.44,31.67L178,113l-1.51-1.51a12,12,0,0,0-17,0Zm67.32,11.31L195,130l23.09-23.09,12.3,12.39Z\"/>",
  "web": "<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm83.13,96H179.56a144.3,144.3,0,0,0-21.35-66.36A84.22,84.22,0,0,1,211.13,116ZM128,207c-9.36-10.81-24.46-33.13-27.45-67h54.94a119.74,119.74,0,0,1-17.11,52.77A108.61,108.61,0,0,1,128,207Zm-27.45-91a119.74,119.74,0,0,1,17.11-52.77A108.61,108.61,0,0,1,128,49c9.36,10.81,24.46,33.13,27.45,67ZM97.79,49.64A144.3,144.3,0,0,0,76.44,116H44.87A84.22,84.22,0,0,1,97.79,49.64ZM44.87,140H76.44a144.3,144.3,0,0,0,21.35,66.36A84.22,84.22,0,0,1,44.87,140Zm113.34,66.36A144.3,144.3,0,0,0,179.56,140h31.57A84.22,84.22,0,0,1,158.21,206.36Z\"/>",
  "plan": "<path d=\"M228,128a12,12,0,0,1-12,12H128a12,12,0,0,1,0-24h88A12,12,0,0,1,228,128ZM128,76h88a12,12,0,0,0,0-24H128a12,12,0,0,0,0,24Zm88,104H128a12,12,0,0,0,0,24h88a12,12,0,0,0,0-24ZM79.51,39.51,56,63l-7.51-7.52a12,12,0,0,0-17,17l16,16a12,12,0,0,0,17,0l32-32a12,12,0,0,0-17-17Zm0,64L56,127l-7.51-7.52a12,12,0,1,0-17,17l16,16a12,12,0,0,0,17,0l32-32a12,12,0,0,0-17-17Zm0,64L56,191l-7.51-7.52a12,12,0,1,0-17,17l16,16a12,12,0,0,0,17,0l32-32a12,12,0,0,0-17-17Z\"/>",
  "thinking": "<path d=\"M252,124a60.14,60.14,0,0,0-32-53.08,52,52,0,0,0-92-32.11A52,52,0,0,0,36,70.92a60,60,0,0,0,0,106.14,52,52,0,0,0,92,32.13,52,52,0,0,0,92-32.13A60.05,60.05,0,0,0,252,124ZM88,204a28,28,0,0,1-26.85-20.07c1,0,1.89.07,2.85.07h8a12,12,0,0,0,0-24H64A36,36,0,0,1,52,90.05a12,12,0,0,0,8-11.32V72a28,28,0,0,1,56,0v60.18a51.61,51.61,0,0,0-7.2-3.85,12,12,0,1,0-9.6,22A28,28,0,0,1,88,204Zm104-44h-8a12,12,0,0,0,0,24h8c1,0,1.9,0,2.85-.07a28,28,0,1,1-38-33.61,12,12,0,1,0-9.6-22,51.61,51.61,0,0,0-7.2,3.85V72a28,28,0,0,1,56,0v6.73a12,12,0,0,0,8,11.32,36,36,0,0,1-12,70Zm16-44a12,12,0,0,1-12,12,40,40,0,0,1-40-40V84a12,12,0,0,1,24,0v4a16,16,0,0,0,16,16A12,12,0,0,1,208,116ZM100,88a40,40,0,0,1-40,40,12,12,0,0,1,0-24A16,16,0,0,0,76,88V84a12,12,0,0,1,24,0Z\"/>",
  "agent": "<path d=\"M72,104a16,16,0,1,1,16,16A16,16,0,0,1,72,104Zm96,16a16,16,0,1,0-16-16A16,16,0,0,0,168,120Zm68-40V192a36,36,0,0,1-36,36H56a36,36,0,0,1-36-36V80A36,36,0,0,1,56,44h60V16a12,12,0,0,1,24,0V44h60A36,36,0,0,1,236,80Zm-24,0a12,12,0,0,0-12-12H56A12,12,0,0,0,44,80V192a12,12,0,0,0,12,12H200a12,12,0,0,0,12-12Zm-12,82a30,30,0,0,1-30,30H86a30,30,0,0,1,0-60h84A30,30,0,0,1,200,162Zm-80-6v12h16V156ZM86,168H96V156H86a6,6,0,0,0,0,12Zm90-6a6,6,0,0,0-6-6H160v12h10A6,6,0,0,0,176,162Z\"/>",
  "sparkle": "<path d=\"M199,125.31l-49.88-18.39L130.69,57a19.92,19.92,0,0,0-37.38,0L74.92,106.92,25,125.31a19.92,19.92,0,0,0,0,37.38l49.88,18.39L93.31,231a19.92,19.92,0,0,0,37.38,0l18.39-49.88L199,162.69a19.92,19.92,0,0,0,0-37.38Zm-63.38,35.16a12,12,0,0,0-7.11,7.11L112,212.28l-16.47-44.7a12,12,0,0,0-7.11-7.11L43.72,144l44.7-16.47a12,12,0,0,0,7.11-7.11L112,75.72l16.47,44.7a12,12,0,0,0,7.11,7.11L180.28,144ZM140,40a12,12,0,0,1,12-12h12V16a12,12,0,0,1,24,0V28h12a12,12,0,0,1,0,24H188V64a12,12,0,0,1-24,0V52H152A12,12,0,0,1,140,40ZM252,88a12,12,0,0,1-12,12h-4v4a12,12,0,0,1-24,0v-4h-4a12,12,0,0,1,0-24h4V72a12,12,0,0,1,24,0v4h4A12,12,0,0,1,252,88Z\"/>",
  "bolt": "<path d=\"M219.71,117.38a12,12,0,0,0-7.25-8.52L161.28,88.39l10.59-70.61a12,12,0,0,0-20.64-10l-112,120a12,12,0,0,0,4.31,19.33l51.18,20.47L84.13,238.22a12,12,0,0,0,20.64,10l112-120A12,12,0,0,0,219.71,117.38ZM113.6,203.55l6.27-41.77a12,12,0,0,0-7.41-12.92L68.74,131.37,142.4,52.45l-6.27,41.77a12,12,0,0,0,7.41,12.92l43.72,17.49Z\"/>",
  "radar": "<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm12,191.13V184a12,12,0,0,0-24,0v27.13A84.18,84.18,0,0,1,44.87,140H72a12,12,0,0,0,0-24H44.87A84.18,84.18,0,0,1,116,44.87V72a12,12,0,0,0,24,0V44.87A84.18,84.18,0,0,1,211.13,116H184a12,12,0,0,0,0,24h27.13A84.18,84.18,0,0,1,140,211.13Z\"/>",
  "voice": "<path d=\"M128,180a52.06,52.06,0,0,0,52-52V64A52,52,0,0,0,76,64v64A52.06,52.06,0,0,0,128,180ZM100,64a28,28,0,0,1,56,0v64a28,28,0,0,1-56,0Zm40,155.22V240a12,12,0,0,1-24,0V219.22A92.14,92.14,0,0,1,36,128a12,12,0,0,1,24,0,68,68,0,0,0,136,0,12,12,0,0,1,24,0A92.14,92.14,0,0,1,140,219.22Z\"/>",
  "conversation": "<path d=\"M236.34,187.09A84,84,0,0,0,172.29,68.9,84,84,0,0,0,19.66,139.09l-6.84,23.26a20,20,0,0,0,24.83,24.83l23.26-6.84a83.94,83.94,0,0,0,22.76,6.74,84.06,84.06,0,0,0,111.42,41.26l23.26,6.84a20,20,0,0,0,24.83-24.83ZM62,155.5a11.88,11.88,0,0,0-3.39.49l-20.72,6.09L44,141.35a12,12,0,0,0-.93-9A60,60,0,1,1,67.7,156.92,12,12,0,0,0,62,155.5Zm150.89,24.8a12,12,0,0,0-.93,9l6.09,20.73L197.36,204a12,12,0,0,0-9.06.93A60,60,0,0,1,111,186.63a83.93,83.93,0,0,0,68.55-91.37,60,60,0,0,1,33.38,85Z\"/>",
  "context": "<path d=\"M93.82,116.64A12,12,0,0,0,100,106.15V40.74A12,12,0,0,0,83,29.83,108.26,108.26,0,0,0,20,128c0,3.37.16,6.76.47,10.1a12,12,0,0,0,17.76,9.38ZM76,62.06v37L44.81,116.36A84.39,84.39,0,0,1,76,62.06ZM128,20a12,12,0,0,0-12,12v89.53L39.18,166.27a12,12,0,0,0-4.3,16.46A108,108,0,1,0,128,20Zm0,192a84.47,84.47,0,0,1-65.57-31.5L134,138.79a12,12,0,0,0,6-10.37V44.85A84,84,0,0,1,128,212Z\"/>",
  "tokens": "<path d=\"M188,86.11V84c0-14.62-10.83-27.55-30.51-36.4C140.87,40.12,119,36,96,36S51.13,40.12,34.51,47.6C14.83,56.45,4,69.38,4,84v40c0,14.62,10.83,27.55,30.51,36.4A131.67,131.67,0,0,0,68,169.88V172c0,14.62,10.83,27.55,30.51,36.4C115.13,215.88,137,220,160,220s44.87-4.12,61.49-11.6C241.17,199.55,252,186.62,252,172V132C252,109.86,226.71,92.08,188,86.11ZM228,132c0,7.75-21.77,22.48-61.81,23.88C180.33,147.4,188,136.3,188,124V110.44C213.88,115.15,228,125.48,228,132ZM107.37,147.63c-3.63.24-7.42.37-11.37.37-5.08,0-9.89-.22-14.43-.61a10.94,10.94,0,0,0-1.14-.09c-1.51-.14-3-.3-4.43-.48V130.93A187,187,0,0,0,96,132a187,187,0,0,0,20-1.07v15.89c-2.49.3-5.07.56-7.75.75C108,147.58,107.66,147.6,107.37,147.63ZM164,117.14V124c0,4.78-8.28,12.21-24,17.54v-15a115.32,115.32,0,0,0,17.49-6.13Q160.93,118.86,164,117.14ZM96,60c44,0,68,15.85,68,24s-24,24-68,24S28,92.15,28,84,52,60,96,60ZM28,124v-6.86q3.08,1.71,6.51,3.26A115.32,115.32,0,0,0,52,126.53v15C36.28,136.21,28,128.78,28,124Zm64,48v0c1.33,0,2.66,0,4,0q5.44,0,10.77-.32,4.45,1.57,9.23,2.86v15C100.28,184.21,92,176.78,92,172Zm48,22.82V178.94A186.45,186.45,0,0,0,160,180a187,187,0,0,0,20-1.07v15.89a170.08,170.08,0,0,1-40,0Zm64-5.28v-15a115.32,115.32,0,0,0,17.49-6.13q3.44-1.54,6.51-3.26V172C228,176.78,219.72,184.21,204,189.54Z\"/>",
  "cost": "<path d=\"M224,196h-4V40a12,12,0,0,0-12-12H152a12,12,0,0,0-12,12V76H96A12,12,0,0,0,84,88v36H48a12,12,0,0,0-12,12v60H32a12,12,0,0,0,0,24H224a12,12,0,0,0,0-24ZM164,52h32V196H164Zm-56,48h32v96H108ZM60,148H84v48H60Z\"/>",
  "arrow": "<path d=\"M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z\"/>",
  "arrowUp": "<path d=\"M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z\"/>",
  "chev": "<path d=\"M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z\"/>",
  "chevR": "<path d=\"M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z\"/>",
  "home": "<path d=\"M222.14,105.85l-80-80a20,20,0,0,0-28.28,0l-80,80A19.86,19.86,0,0,0,28,120v96a12,12,0,0,0,12,12H216a12,12,0,0,0,12-12V120A19.86,19.86,0,0,0,222.14,105.85ZM204,204H52V121.65l76-76,76,76Z\"/>",
  "back": "<path d=\"M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z\"/>",
  "external": "<path d=\"M228,104a12,12,0,0,1-24,0V69l-59.51,59.51a12,12,0,0,1-17-17L187,52H152a12,12,0,0,1,0-24h64a12,12,0,0,1,12,12Zm-44,24a12,12,0,0,0-12,12v64H52V84h64a12,12,0,0,0,0-24H48A20,20,0,0,0,28,80V208a20,20,0,0,0,20,20H176a20,20,0,0,0,20-20V140A12,12,0,0,0,184,128Z\"/>",
  "sidebar": "<path d=\"M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36ZM44,60H76V196H44ZM212,196H100V60H212Z\"/>",
  "rail": "<g transform=\"matrix(-1 0 0 1 256 0)\"><path d=\"M216,36H40A20,20,0,0,0,20,56V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36ZM44,60H76V196H44ZM212,196H100V60H212Z\"/></g>",
  "split": "<path d=\"M100,28H64A20,20,0,0,0,44,48V208a20,20,0,0,0,20,20h36a20,20,0,0,0,20-20V48A20,20,0,0,0,100,28ZM96,204H68V52H96ZM192,28H156a20,20,0,0,0-20,20V208a20,20,0,0,0,20,20h36a20,20,0,0,0,20-20V48A20,20,0,0,0,192,28Zm-4,176H160V52h28Z\"/>",
  "grid": "<path d=\"M100,36H56A20,20,0,0,0,36,56v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V56A20,20,0,0,0,100,36ZM96,96H60V60H96ZM200,36H156a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V56A20,20,0,0,0,200,36Zm-4,60H160V60h36Zm-96,40H56a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V156A20,20,0,0,0,100,136Zm-4,60H60V160H96Zm104-60H156a20,20,0,0,0-20,20v44a20,20,0,0,0,20,20h44a20,20,0,0,0,20-20V156A20,20,0,0,0,200,136Zm-4,60H160V160h36Z\"/>",
  "minimap": "<path d=\"M231.38,46.54a12,12,0,0,0-10.29-2.18L161.4,59.28l-60-30a12,12,0,0,0-8.28-.91l-64,16A12,12,0,0,0,20,56V200a12,12,0,0,0,14.91,11.64L94.6,196.72l60,30a12,12,0,0,0,8.28.91l64-16A12,12,0,0,0,236,200V56A12,12,0,0,0,231.38,46.54ZM108,59.42l40,20V196.58l-40-20Zm-64,6,40-10V174.63l-40,10ZM212,190.63l-40,10V81.37l40-10Z\"/>",
  "layers": "<path d=\"M10.05,110.42l112,64a12,12,0,0,0,11.9,0l112-64a12,12,0,0,0,0-20.84l-112-64a12,12,0,0,0-11.9,0l-112,64a12,12,0,0,0,0,20.84Zm118-60.6L215.81,100,128,150.18,40.19,100Zm122.42,92.23A12,12,0,0,1,246,158.42l-112,64a12,12,0,0,1-11.9,0l-112-64A12,12,0,1,1,22,137.58l106,60.6,106-60.6A12,12,0,0,1,250.42,142.05Z\"/>",
  "focus": "<path d=\"M220,48V96a12,12,0,0,1-24,0V77l-35.51,35.52a12,12,0,0,1-17-17L179,60H160a12,12,0,0,1,0-24h48A12,12,0,0,1,220,48ZM95.51,143.51,60,179V160a12,12,0,0,0-24,0v48a12,12,0,0,0,12,12H96a12,12,0,0,0,0-24H77l35.52-35.51a12,12,0,0,0-17-17ZM208,148a12,12,0,0,0-12,12v19l-35.51-35.52a12,12,0,0,0-17,17L179,196H160a12,12,0,0,0,0,24h48a12,12,0,0,0,12-12V160A12,12,0,0,0,208,148ZM77,60H96a12,12,0,0,0,0-24H48A12,12,0,0,0,36,48V96a12,12,0,0,0,24,0V77l35.51,35.52a12,12,0,0,0,17-17Z\"/>",
  "circle": "<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Z\"/>",
  "dot": "<path d=\"M128,96a32,32,0,1,0,32,32A32,32,0,0,0,128,96Zm0,40a8,8,0,1,1,8-8A8,8,0,0,1,128,136Z\"/>",
  "warn": "<path d=\"M240.26,186.1,152.81,34.23h0a28.74,28.74,0,0,0-49.62,0L15.74,186.1a27.45,27.45,0,0,0,0,27.71A28.31,28.31,0,0,0,40.55,228h174.9a28.31,28.31,0,0,0,24.79-14.19A27.45,27.45,0,0,0,240.26,186.1Zm-20.8,15.7a4.46,4.46,0,0,1-4,2.2H40.55a4.46,4.46,0,0,1-4-2.2,3.56,3.56,0,0,1,0-3.73L124,46.2a4.77,4.77,0,0,1,8,0l87.44,151.87A3.56,3.56,0,0,1,219.46,201.8ZM116,136V104a12,12,0,0,1,24,0v32a12,12,0,0,1-24,0Zm28,40a16,16,0,1,1-16-16A16,16,0,0,1,144,176Z\"/>",
  "info": "<path d=\"M108,84a16,16,0,1,1,16,16A16,16,0,0,1,108,84Zm128,44A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Zm-72,36.68V132a20,20,0,0,0-20-20,12,12,0,0,0-4,23.32V168a20,20,0,0,0,20,20,12,12,0,0,0,4-23.32Z\"/>",
  "clock": "<path d=\"M140,80v41.21l34.17,20.5a12,12,0,1,1-12.34,20.58l-40-24A12,12,0,0,1,116,128V80a12,12,0,0,1,24,0ZM128,28A99.38,99.38,0,0,0,57.24,57.34c-4.69,4.74-9,9.37-13.24,14V64a12,12,0,0,0-24,0v40a12,12,0,0,0,12,12H72a12,12,0,0,0,0-24H57.77C63,86,68.37,80.22,74.26,74.26a76,76,0,1,1,1.58,109,12,12,0,0,0-16.48,17.46A100,100,0,1,0,128,28Z\"/>",
  "live": "<path d=\"M128,84a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,84Zm0,64a20,20,0,1,1,20-20A20,20,0,0,1,128,148Zm77.39,12.7A83.94,83.94,0,0,1,190.61,184a12,12,0,0,1-17.89-16,59.92,59.92,0,0,0,0-80,12,12,0,0,1,17.89-16,84.07,84.07,0,0,1,14.78,88.7ZM83.28,168a12,12,0,0,1-17.89,16,83.94,83.94,0,0,1,0-112A12,12,0,0,1,83.28,88a59.92,59.92,0,0,0,0,80ZM252,128a123.63,123.63,0,0,1-35.43,86.78A12,12,0,1,1,199.43,198a99.88,99.88,0,0,0,0-140,12,12,0,0,1,17.14-16.8A123.63,123.63,0,0,1,252,128ZM56.57,198a12,12,0,0,1-17.14,16.8,123.89,123.89,0,0,1,0-173.56A12,12,0,0,1,56.57,58a99.88,99.88,0,0,0,0,140Z\"/>",
  "goal": "<path d=\"M229.26,90.4a108,108,0,0,1-177.63,114A108,108,0,0,1,195.41,43.63l20.1-20.11a12,12,0,0,1,17,17l-96,96a12,12,0,1,1-17-17l24-24a36,36,0,1,0,19.76,39.65,12,12,0,0,1,23.53,4.74,60,60,0,1,1-25.73-62L178.3,60.74a84,84,0,1,0,28.46,38,12,12,0,1,1,22.5-8.35Z\"/>",
  "branch": "<path d=\"M236,64a36,36,0,1,0-48,33.94V112a4,4,0,0,1-4,4H96a27.8,27.8,0,0,0-4,.29V97.94a36,36,0,1,0-24,0v60.12a36,36,0,1,0,24,0V144a4,4,0,0,1,4-4h88a28,28,0,0,0,28-28V97.94A36.07,36.07,0,0,0,236,64ZM80,52A12,12,0,1,1,68,64,12,12,0,0,1,80,52Zm0,152a12,12,0,1,1,12-12A12,12,0,0,1,80,204ZM200,76a12,12,0,1,1,12-12A12,12,0,0,1,200,76Z\"/>",
  "merge": "<path d=\"M208,108a36.05,36.05,0,0,0-33.38,22.54l-39-5.57a4,4,0,0,1-2.47-1.35L100.55,85.53A36,36,0,1,0,68,89.94v76.12a36,36,0,1,0,24,0V112.44l23,26.8a28,28,0,0,0,17.3,9.49l41.34,5.91A36,36,0,1,0,208,108ZM80,44A12,12,0,1,1,68,56,12,12,0,0,1,80,44Zm0,168a12,12,0,1,1,12-12A12,12,0,0,1,80,212Zm128-56a12,12,0,1,1,12-12A12,12,0,0,1,208,156Z\"/>",
  "commit": "<path d=\"M244,116H186.79a60,60,0,0,0-117.58,0H12a12,12,0,0,0,0,24H69.21a60,60,0,0,0,117.58,0H244a12,12,0,0,0,0-24ZM128,164a36,36,0,1,1,36-36A36,36,0,0,1,128,164Z\"/>",
  "tag": "<path d=\"M246.15,133.18,146.83,33.86A19.85,19.85,0,0,0,132.69,28H40A12,12,0,0,0,28,40v92.69a19.85,19.85,0,0,0,5.86,14.14l99.32,99.32a20,20,0,0,0,28.28,0l84.69-84.69A20,20,0,0,0,246.15,133.18Zm-98.83,93.17L52,131V52h79l95.32,95.32ZM104,88A16,16,0,1,1,88,72,16,16,0,0,1,104,88Z\"/>",
  "diff2": "<path d=\"M112,148a12,12,0,0,0-12,12v19L69.17,148.2A4,4,0,0,1,68,145.37V97.94a36,36,0,1,0-24,0v47.43a27.81,27.81,0,0,0,8.2,19.8L83,196H64a12,12,0,0,0,0,24h48a12,12,0,0,0,12-12V160A12,12,0,0,0,112,148ZM56,52A12,12,0,1,1,44,64,12,12,0,0,1,56,52ZM212,158.06V110.63a27.81,27.81,0,0,0-8.2-19.8L173,60h19a12,12,0,0,0,0-24H144a12,12,0,0,0-12,12V96a12,12,0,0,0,24,0V77l30.83,30.83a4,4,0,0,1,1.17,2.83v47.43a36,36,0,1,0,24,0ZM200,204a12,12,0,1,1,12-12A12,12,0,0,1,200,204Z\"/>",
  "command": "<path d=\"M180,140H164V116h16a40,40,0,1,0-40-40V92H116V76a40,40,0,1,0-40,40H92v24H76a40,40,0,1,0,40,40V164h24v16a40,40,0,1,0,40-40ZM164,76a16,16,0,1,1,16,16H164ZM60,76a16,16,0,0,1,32,0V92H76A16,16,0,0,1,60,76ZM92,180a16,16,0,1,1-16-16H92Zm24-64h24v24H116Zm64,80a16,16,0,0,1-16-16V164h16a16,16,0,0,1,0,32Z\"/>",
  "image": "<path d=\"M144,96a16,16,0,1,1,16,16A16,16,0,0,1,144,96Zm92-40V200a20,20,0,0,1-20,20H40a20,20,0,0,1-20-20V56A20,20,0,0,1,40,36H216A20,20,0,0,1,236,56ZM44,60v79.72l33.86-33.86a20,20,0,0,1,28.28,0L147.31,147l17.18-17.17a20,20,0,0,1,28.28,0L212,149.09V60Zm0,136H162.34L92,125.66l-48,48Zm168,0V183l-33.37-33.37L164.28,164l32,32Z\"/>",
  "link": "<path d=\"M117.18,188.74a12,12,0,0,1,0,17l-5.12,5.12A58.26,58.26,0,0,1,70.6,228h0A58.62,58.62,0,0,1,29.14,127.92L63.89,93.17a58.64,58.64,0,0,1,98.56,28.11,12,12,0,1,1-23.37,5.44,34.65,34.65,0,0,0-58.22-16.58L46.11,144.89A34.62,34.62,0,0,0,70.57,204h0a34.41,34.41,0,0,0,24.49-10.14l5.11-5.12A12,12,0,0,1,117.18,188.74ZM226.83,45.17a58.65,58.65,0,0,0-82.93,0l-5.11,5.11a12,12,0,0,0,17,17l5.12-5.12a34.63,34.63,0,1,1,49,49L175.1,145.86A34.39,34.39,0,0,1,150.61,156h0a34.63,34.63,0,0,1-33.69-26.72,12,12,0,0,0-23.38,5.44A58.64,58.64,0,0,0,150.56,180h.05a58.28,58.28,0,0,0,41.47-17.17l34.75-34.75a58.62,58.62,0,0,0,0-82.91Z\"/>",
  "send": "<path d=\"M230.14,25.86a20,20,0,0,0-19.57-5.11l-.22.07L18.44,79a20,20,0,0,0-3.06,37.25L99,157l40.71,83.65a19.81,19.81,0,0,0,18,11.38c.57,0,1.15,0,1.73-.07A19.82,19.82,0,0,0,177,237.56L235.18,45.65a1.42,1.42,0,0,0,.07-.22A20,20,0,0,0,230.14,25.86ZM156.91,221.07l-34.37-70.64,46-45.95a12,12,0,0,0-17-17l-46,46L34.93,99.09,210,46Z\"/>",
  "cog": "<path d=\"M128,76a52,52,0,1,0,52,52A52.06,52.06,0,0,0,128,76Zm0,80a28,28,0,1,1,28-28A28,28,0,0,1,128,156Zm113.86-49.57A12,12,0,0,0,236,98.34L208.21,82.49l-.11-31.31a12,12,0,0,0-4.25-9.12,116,116,0,0,0-38-21.41,12,12,0,0,0-9.68.89L128,37.27,99.83,21.53a12,12,0,0,0-9.7-.9,116.06,116.06,0,0,0-38,21.47,12,12,0,0,0-4.24,9.1l-.14,31.34L20,98.35a12,12,0,0,0-5.85,8.11,110.7,110.7,0,0,0,0,43.11A12,12,0,0,0,20,157.66l27.82,15.85.11,31.31a12,12,0,0,0,4.25,9.12,116,116,0,0,0,38,21.41,12,12,0,0,0,9.68-.89L128,218.73l28.14,15.74a12,12,0,0,0,9.7.9,116.06,116.06,0,0,0,38-21.47,12,12,0,0,0,4.24-9.1l.14-31.34,27.81-15.81a12,12,0,0,0,5.85-8.11A110.7,110.7,0,0,0,241.86,106.43Zm-22.63,33.18-26.88,15.28a11.94,11.94,0,0,0-4.55,4.59c-.54,1-1.11,1.93-1.7,2.88a12,12,0,0,0-1.83,6.31L184.13,199a91.83,91.83,0,0,1-21.07,11.87l-27.15-15.19a12,12,0,0,0-5.86-1.53h-.29c-1.14,0-2.3,0-3.44,0a12.08,12.08,0,0,0-6.14,1.51L93,210.82A92.27,92.27,0,0,1,71.88,199l-.11-30.24a12,12,0,0,0-1.83-6.32c-.58-.94-1.16-1.91-1.7-2.88A11.92,11.92,0,0,0,63.7,155L36.8,139.63a86.53,86.53,0,0,1,0-23.24l26.88-15.28a12,12,0,0,0,4.55-4.58c.54-1,1.11-1.94,1.7-2.89a12,12,0,0,0,1.83-6.31L71.87,57A91.83,91.83,0,0,1,92.94,45.17l27.15,15.19a11.92,11.92,0,0,0,6.15,1.52c1.14,0,2.3,0,3.44,0a12.08,12.08,0,0,0,6.14-1.51L163,45.18A92.27,92.27,0,0,1,184.12,57l.11,30.24a12,12,0,0,0,1.83,6.32c.58.94,1.16,1.91,1.7,2.88A11.92,11.92,0,0,0,192.3,101l26.9,15.33A86.53,86.53,0,0,1,219.23,139.61Z\"/>",
  "terminal": "<path d=\"M72.5,150.63,100.79,128,72.5,105.37a12,12,0,1,1,15-18.74l40,32a12,12,0,0,1,0,18.74l-40,32a12,12,0,0,1-15-18.74ZM144,172h32a12,12,0,0,0,0-24H144a12,12,0,0,0,0,24ZM236,56V200a20,20,0,0,1-20,20H40a20,20,0,0,1-20-20V56A20,20,0,0,1,40,36H216A20,20,0,0,1,236,56Zm-24,4H44V196H212Z\"/>",
  "more": "<path d=\"M144,128a16,16,0,1,1-16-16A16,16,0,0,1,144,128ZM60,112a16,16,0,1,0,16,16A16,16,0,0,0,60,112Zm136,0a16,16,0,1,0,16,16A16,16,0,0,0,196,112Z\"/>",
});


;/* design/ui/icons.jsx */
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
var _excluded = ["name", "size", "color", "dotColor", "strokeWidth", "style"];
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
/* ui/icons.jsx — Icon component over the vendored Phosphor icons
   (ui/icon-paths.js, scripts/vendor-phosphor.mjs) + TOOL_META map (tool
   name → colour, icon, label). */

// Props: name, size, color. Phosphor icons are filled shapes, so `color`
// is the fill; `dotColor` and `strokeWidth` (the old stroked pack's) are
// accepted and dropped, so no caller has to change.
// `size` is in px at the default font size; the svg is sized in rem through
// `.ui-icon` (styles.css), so icons grow with the font-size tweak like the
// text beside them. A more specific rule (`.collapse-toggle svg`) still wins.
var Icon = function Icon(_ref) {
  var name = _ref.name,
    _ref$size = _ref.size,
    size = _ref$size === void 0 ? 14 : _ref$size,
    _ref$color = _ref.color,
    color = _ref$color === void 0 ? "currentColor" : _ref$color,
    dotColor = _ref.dotColor,
    strokeWidth = _ref.strokeWidth,
    style = _ref.style,
    rest = _objectWithoutProperties(_ref, _excluded);
  var markup = window.OMP_ICON_PATHS[name];
  if (!markup) return null;
  return /*#__PURE__*/React.createElement("svg", _extends({
    className: "ui-icon",
    style: _objectSpread({
      "--icon-size": "".concat(size / 16, "rem")
    }, style),
    viewBox: "0 0 256 256",
    fill: color
  }, rest), /*#__PURE__*/React.createElement("g", {
    dangerouslySetInnerHTML: {
      __html: markup
    }
  }));
};

// Tool name → color + icon
var TOOL_META = {
  read: {
    color: "var(--cyan)",
    icon: "file",
    label: "read"
  },
  search: {
    color: "var(--lilac)",
    icon: "search",
    label: "find"
  },
  edit: {
    color: "var(--accent)",
    icon: "diff",
    label: "edit"
  },
  bash: {
    color: "var(--amber)",
    icon: "bash",
    label: "bash"
  },
  write: {
    color: "var(--magenta)",
    icon: "edit",
    label: "write"
  },
  todo: {
    color: "var(--lime)",
    icon: "plan",
    label: "todo"
  },
  eval: {
    color: "var(--rose)",
    icon: "test",
    label: "eval"
  },
  task: {
    color: "var(--cyan)",
    icon: "agent",
    label: "task"
  },
  debug: {
    color: "var(--amber)",
    icon: "bolt",
    label: "debug"
  },
  ask: {
    color: "var(--fg-3)",
    icon: "circle",
    label: "ask"
  },
  job: {
    color: "var(--cyan)",
    icon: "refresh",
    label: "job"
  },
  // chat-view.jsx JobRow
  retry: {
    color: "var(--amber)",
    icon: "refresh",
    label: "retry"
  },
  // chat/retry-row.jsx
  goal: {
    color: "var(--lilac)",
    icon: "goal",
    label: "goal"
  },
  // chat/goal-row.jsx, design/goal-strip.jsx
  approval: {
    color: "var(--lime)",
    icon: "check",
    label: "auto-approved"
  } // chat/approval-row.jsx
};
Object.assign(window, {
  Icon: Icon,
  TOOL_META: TOOL_META
});

;/* marked.min.js */
/**
 * marked v18.0.14 - a markdown parser
 * Copyright (c) 2018-2026, MarkedJS. (MIT License)
 * Copyright (c) 2011-2018, Christopher Jeffrey. (MIT License)
 * https://github.com/markedjs/marked
 */

/**
 * DO NOT EDIT THIS FILE
 * The code in this file is generated from files in ./src/
 */
(function(g,f){if(typeof exports=="object"&&typeof module<"u"){module.exports=f()}else if("function"==typeof define && define.amd){define("marked",f)}else {g["marked"]=f()}}(typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : this,function(){var exports={};var __exports=exports;var module={exports};
"use strict";var W=Object.defineProperty;var Le=Object.getOwnPropertyDescriptor;var ze=Object.getOwnPropertyNames;var Ae=Object.prototype.hasOwnProperty;var Ee=(l,e)=>{for(var t in e)W(l,t,{get:e[t],enumerable:!0})},Me=(l,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of ze(e))!Ae.call(l,s)&&s!==t&&W(l,s,{get:()=>e[s],enumerable:!(n=Le(e,s))||n.enumerable});return l};var Ie=l=>Me(W({},"__esModule",{value:!0}),l);var Zt={};Ee(Zt,{Hooks:()=>_,Lexer:()=>b,Marked:()=>v,Parser:()=>R,Renderer:()=>S,TextRenderer:()=>$,Tokenizer:()=>P,defaults:()=>O,getDefaults:()=>A,lexer:()=>vt,marked:()=>k,options:()=>Mt,parse:()=>Dt,parseInline:()=>Bt,parser:()=>qt,setOptions:()=>It,use:()=>Pe,walkTokens:()=>Ct});module.exports=Ie(Zt);function A(){return{async:!1,breaks:!1,extensions:null,gfm:!0,hooks:null,pedantic:!1,renderer:null,silent:!1,tokenizer:null,walkTokens:null}}var O=A();function X(l){O=l}var E={exec:()=>null};function C(l){let e=[];return t=>{let n=Math.max(0,Math.min(3,t-1)),s=e[n];return s||(s=l(n),e[n]=s),s}}function h(l,e=""){let t=typeof l=="string"?l:l.source,n={replace:(s,r)=>{let o=typeof r=="string"?r:r.source;return o=o.replace(x.caret,"$1"),t=t.replace(s,o),n},getRegex:()=>new RegExp(t,e)};return n}var Ce=((l="")=>{try{return!!new RegExp("(?<=1)(?<!1)"+l)}catch{return!1}})(),x={codeRemoveIndent:/^(?: {0,3}\t| {1,4})/gm,outputLinkReplace:/\\([\[\]])/g,indentCodeCompensation:/^(\s+)(?:```)/,beginningSpace:/^\s+/,endingHash:/#$/,startingSpaceChar:/^ /,endingSpaceChar:/ $/,endingSpaceTabChar:/[ \t]$/,nonSpaceChar:/[^ ]/,newLineCharGlobal:/\n/g,tabCharGlobal:/\t/g,leadingSpaceTab:/^[ \t]+/,multipleSpaceGlobal:/\s+/g,blankLine:/^[ \t]*$/,doubleBlankLine:/\n[ \t]*\n[ \t]*$/,blockquoteStart:/^ {0,3}>/,blockquoteSetextReplace:/\n {0,3}((?:=+|-+) *)(?=\n|$)/g,blockquoteSetextReplace2:/^ {0,3}>[ \t]?/gm,listReplaceNesting:/^ {1,4}(?=( {4})*[^ ])/g,listIsTask:/^\[[ xX]\] +\S/,listReplaceTask:/^\[[ xX]\] +/,listTaskCheckbox:/\[[ xX]\]/,anyLine:/\n.*\n/,hrefBrackets:/^<(.*)>$/,tableDelimiter:/[:|]/,tableAlignChars:/^\||\| *$/g,tableRowBlankLine:/\n[ \t]*$/,tableAlignRight:/^ *-+: *$/,tableAlignCenter:/^ *:-+: *$/,tableAlignLeft:/^ *:-+ *$/,startATag:/^<a /i,endATag:/^<\/a>/i,startPreScriptTag:/^<(pre|code|kbd|script)(\s|>)/i,endPreScriptTag:/^<\/(pre|code|kbd|script)(\s|>)/i,startAngleBracket:/^</,endAngleBracket:/>$/,pedanticHrefTitle:/^([^'"]*[^\s])\s+(['"])(.*)\2/,unicodeAlphaNumeric:/[\p{L}\p{N}]/u,numericCharacterReference:/&#(?:(\d{1,7})|[Xx]([A-Fa-f0-9]{1,6}));/g,escapeTest:/[&<>"']/,escapeReplace:/[&<>"']/g,escapeTestNoEncode:/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,escapeReplaceNoEncode:/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,caret:/(^|[^\[])\^/g,percentDecode:/%25/g,findPipe:/\|/g,splitPipe:/ \|/,slashPipe:/\\\|/g,carriageReturn:/\r\n|\r/g,spaceLine:/^ +$/gm,notSpaceStart:/^\S*/,endingNewline:/\n$/,listItemRegex:l=>new RegExp(`^( {0,3}${l})((?:[	 ][^\\n]*)?(?:\\n|$))`),nextBulletRegex:C(l=>new RegExp(`^ {0,${l}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`)),hrRegex:C(l=>new RegExp(`^ {0,${l}}((?:-[ 	]*){3,}|(?:_[ 	]*){3,}|(?:\\*[ 	]*){3,})(?:\\n+|$)`)),fencesBeginRegex:C(l=>new RegExp(`^ {0,${l}}(?:\`\`\`|~~~)`)),headingBeginRegex:C(l=>new RegExp(`^ {0,${l}}#`)),htmlBeginRegex:C(l=>new RegExp(`^ {0,${l}}(?:</?(?:${Q})(?: +|$|/?>)|<(?:script|pre|style|textarea|!--))`,"i")),blockquoteBeginRegex:C(l=>new RegExp(`^ {0,${l}}>`))},Be=/^(?:[ \t]*(?:\n|$))+/,De=/^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/,qe=/^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/,N=/^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/,ve=/^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/,V=/ {0,3}(?:[*+-]|\d{1,9}[.)])/,he=/^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |fences|blockquote|heading|hr|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/,de=h(he).replace(/bull/g,V).replace(/blockCode/g,/(?: {4}| {0,3}\t)/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}(?:\s|$)/).replace(/hr/g,/ {0,3}(?:(?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).replace(/\|table/g,"").getRegex(),Ze=h(he).replace(/bull/g,V).replace(/blockCode/g,/(?: {4}| {0,3}\t)/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}(?:\s|$)/).replace(/hr/g,/ {0,3}(?:(?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).replace(/table/g,/ {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex(),Y=/^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table|[ \t]+\n)[^\n]+)*)/,He=/^[^\n]+/,ee=/(?!\s*\])(?:\\[\s\S]|[^\[\]\\])+/,Ge=h(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label",ee).replace("title",/(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(),Ne=h(/^(bull)([ \t][^\n]*?)?(?:\n|$)/).replace(/bull/g,V).getRegex(),Q="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",te=/<!--(?:-?>|[\s\S]*?(?:-->|$))/,Qe=h("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n*|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>[^\\n]*\\n*|$)|<![A-Z][\\s\\S]*?(?:>[^\\n]*\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>[^\\n]*\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][a-z0-9-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][a-z0-9-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))","i").replace("comment",te).replace("tag",Q).replace("attribute",/ +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(),ke=l=>h(Y).replace("hr",N).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("|table","").replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list",l).replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",Q).getRegex(),je=ke(/ {0,3}(?:[*+-]|1[.)])[ \t]+[^ \t\n]/),Fe=ke(/ {0,3}(?:[*+-]|\d{1,9}[.)])(?:[ \t]|\n|$)/),Ue=h(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph",Fe).getRegex(),ne={blockquote:Ue,code:De,def:Ge,fences:qe,heading:ve,hr:N,html:Qe,lheading:de,list:Ne,newline:Be,paragraph:je,table:E,text:He},ue=h("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr",N).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("blockquote"," {0,3}>").replace("code","(?: {4}| {0,3}	)[^\\n]").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list"," {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",Q).getRegex(),Ke={...ne,lheading:Ze,table:ue,paragraph:h(Y).replace("hr",N).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("table",ue).replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list"," {0,3}(?:[*+-]|1[.)])[ \\t]+[^ \\t\\n]").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",Q).getRegex()},We={...ne,html:h(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment",te).replace(/tag/g,"(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),def:/^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,heading:/^(#{1,6})(.*)(?:\n+|$)/,fences:E,lheading:/^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,paragraph:h(Y).replace("hr",N).replace("heading",` *#{1,6} *[^
]`).replace("lheading",de).replace("|table","").replace("blockquote"," {0,3}>").replace("|fences","").replace("|list","").replace("|html","").replace("|tag","").getRegex()},Xe=/^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/,Je=/^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/,ge=/^( {2,}|\\)\n(?!\s*$)[ \t]*/,Ve=/^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/,L=/[\p{P}\p{S}]/u,B=/[\s\p{P}\p{S}]/u,j=/[^\s\p{P}\p{S}]/u,Ye=h(/^((?![*_])punctSpace)/,"u").replace(/punctSpace/g,B).getRegex(),et=/[\p{Pi}\p{Ps}"']/u,fe=/(?!~)[\p{P}\p{S}]/u,tt=/(?!~)[\s\p{P}\p{S}]/u,nt=/(?:[^\s\p{P}\p{S}]|~)/u,rt=h(/link|precode-code|html/,"g").replace("link",/\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-",Ce?"(?<!`)()":"(^^|[^`])").replace("code",/(?<b>`+)[^`]+\k<b>(?!`)/).replace("html",/<(?! )[^<>]*?>/).getRegex(),me=/^(?:\*+(?:((?!\*)punct)|([^\s*]))?)|^_+(?:((?!_)punct)|([^\s_]))?/,st=h(me,"u").replace(/punct/g,L).getRegex(),it=h(me,"u").replace(/punct/g,fe).getRegex(),ot=/^(?:\*+(?:((?!\*)(?!openQuote)punct)|([^\s*]))?)|^_+(?:((?!_)(?!openQuote)punct)|([^\s_]))?/,at=h(ot,"u").replace(/openQuote/g,et).replace(/punct/g,L).getRegex(),xe="^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)",lt=h(xe,"gu").replace(/notPunctSpace/g,j).replace(/punctSpace/g,B).replace(/punct/g,L).getRegex(),ut=h(xe,"gu").replace(/notPunctSpace/g,nt).replace(/punctSpace/g,tt).replace(/punct/g,fe).getRegex(),pt="^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)[\\s](\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|(?:(?!\\*)punct|notPunctSpace)(\\*+)(?!\\*)(?=notPunctSpace)",ct=h(pt,"gu").replace(/notPunctSpace/g,j).replace(/punctSpace/g,B).replace(/punct/g,L).getRegex(),ht=h("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)","gu").replace(/notPunctSpace/g,j).replace(/punctSpace/g,B).replace(/punct/g,L).getRegex(),dt="^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)[\\s](_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)|(?:(?!_)punct|notPunctSpace)(_+)(?!_)(?=notPunctSpace)",kt=h(dt,"gu").replace(/notPunctSpace/g,j).replace(/punctSpace/g,B).replace(/punct/g,L).getRegex(),gt=h(/^~~?(?:((?!~)punct)|[^\s~])/,"u").replace(/punct/g,L).getRegex(),ft="^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)",mt=h(ft,"gu").replace(/notPunctSpace/g,j).replace(/punctSpace/g,B).replace(/punct/g,L).getRegex(),xt=h(/\\(punct)/,"gu").replace(/punct/g,L).getRegex(),bt=h(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme",/[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email",/[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(),Rt=h(te).replace("(?:-->|$)","-->").getRegex(),Tt=h("^comment|^</[a-zA-Z][a-zA-Z0-9-]*\\s*>|^<[a-zA-Z][a-zA-Z0-9-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment",Rt).replace("attribute",/\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(),be=/\[(?:\\[\s\S]|[^\[\]\\])*\]/,U=h(/(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\])|[^\[\]\\`])*?/).replace("brackets",be).getRegex(),Ot=h(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?\s*\)/).replace("label",U).replace("href",/<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]+|(?=\))/).replace("title",/"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(),wt=h(/^!?\[(label)\]\[(ref)\]/).replace("label",U).replace("ref",ee).getRegex(),yt=h(/^!?\[(ref)\](?:\[\])?/).replace("ref",ee).getRegex(),pe=/(?!\s*\])(?:\\[\s\S]|[^\[\]\\]){1,999}/,Pt=h(/(?:[^\[\]\\`]*(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\]))){0,999}?[^\[\]\\`]*?/).replace("brackets",be).getRegex(),St=h("reflink|nolink(?!\\()","g").replace("reflink",h(/^!?\[(label)\]\[(ref)\]/).replace("label",Pt).replace("ref",pe).getRegex()).replace("nolink",h(/^!?\[(ref)\](?:\[\])?/).replace("ref",pe).getRegex()).getRegex(),ce=/[hH][tT][tT][pP][sS]?|[fF][tT][pP]/,_t=/[A-Za-z0-9._+-]+@[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![\w-])/,$t=h(/(?:mailto:email|xmpp:email(?:\/[A-Za-z0-9@.]+)?)/).replace(/email/g,_t).getRegex(),re={_backpedal:E,anyPunctuation:xt,autolink:bt,blockSkip:rt,br:ge,code:Je,del:E,delLDelim:E,delRDelim:E,emStrongLDelim:st,emStrongRDelimAst:lt,emStrongRDelimUnd:ht,escape:Xe,link:Ot,nolink:yt,punctuation:Ye,reflink:wt,reflinkSearch:St,tag:Tt,text:Ve,url:E},Lt={...re,emStrongLDelim:at,emStrongRDelimAst:ct,emStrongRDelimUnd:kt,link:h(/^!?\[(label)\]\((.*?)\)/).replace("label",U).getRegex(),reflink:h(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label",U).getRegex()},J={...re,emStrongRDelimAst:ut,emStrongLDelim:it,delLDelim:gt,delRDelim:mt,url:h(/^emailProtocol|^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("emailProtocol",$t).replace("protocol",ce).replace("email",/[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![\w-])/).getRegex(),_backpedal:/(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,del:/^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/,text:h(/^(?:[^a-zA-Z0-9](?=emailProtocol)|(`+|~+|[^`~])(?:(?=[`~])|(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9](?=emailProtocol)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@))))/).replace("protocol",ce).replace(/emailProtocol/g,/(?:mailto|xmpp):/).getRegex()},zt={...J,br:h(ge).replace("{2,}","*").getRegex(),text:h(J.text).replace("\\b_","\\b_| {2,}\\n").replace(/\{2,\}/g,"*").getRegex()},F={normal:ne,gfm:Ke,pedantic:We},D={normal:re,gfm:J,breaks:zt,pedantic:Lt};var At={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Re=l=>At[l];function w(l,e){if(e){if(x.escapeTest.test(l))return l.replace(x.escapeReplace,Re)}else if(x.escapeTestNoEncode.test(l))return l.replace(x.escapeReplaceNoEncode,Re);return l}function Te(l){return l.replace(x.numericCharacterReference,(e,t,n)=>{let s=t===void 0?Number.parseInt(n,16):Number.parseInt(t,10);return s===0||s>1114111||s>=55296&&s<=57343?"\uFFFD":String.fromCodePoint(s)})}function se(l){try{l=encodeURI(l).replace(x.percentDecode,"%")}catch{return null}return l}function ie(l,e){let t=l.replace(x.findPipe,(r,o,i)=>{let u=!1,a=o;for(;--a>=0&&i[a]==="\\";)u=!u;return u?"|":" |"}),n=t.split(x.splitPipe),s=0;if(n[0].trim()||n.shift(),n.length>0&&!n.at(-1)?.trim()&&n.pop(),e)if(n.length>e)n.splice(e);else for(;n.length<e;)n.push("");for(;s<n.length;s++)n[s]=n[s].trim().replace(x.slashPipe,"|");return n}function z(l,e,t){let n=l.length;if(n===0)return"";let s=0;for(;s<n;){let r=l.charAt(n-s-1);if(r===e&&!t)s++;else if(r!==e&&t)s++;else break}return l.slice(0,n-s)}function oe(l){let e=l.split(`
`),t=e.length-1;for(;t>=0&&x.blankLine.test(e[t]);)t--;return e.length-t<=2?l:e.slice(0,t+1).join(`
`)}function q(l){return l.trim().toLowerCase().toUpperCase().toLowerCase()}function Oe(l,e){if(l.indexOf(e[1])===-1)return-1;let t=0;for(let n=0;n<l.length;n++)if(l[n]==="\\")n++;else if(l[n]===e[0])t++;else if(l[n]===e[1]&&(t--,t<0))return n;return t>0?-2:-1}function ae(l,e=0){let t=e,n="";for(let s of l)if(s==="	"){let r=4-t%4;n+=" ".repeat(r),t+=r}else n+=s,t++;return n}function we(l,e,t,n,s){let r=e.href,o=e.title||null,i=l[1].replace(s.other.outputLinkReplace,"$1"),u=l[0].charAt(0)==="!";n.state.inLink=!0;let a=n.state.linkEmitted,p=n.state.inRawBlock;n.state.linkEmitted=!1;let c=n.inlineTokens(i),d=n.state.linkEmitted;if(n.state.linkEmitted=a,n.state.inLink=!1,!u){if(d){n.state.inRawBlock=p;return}n.state.linkEmitted=!0}return{type:u?"image":"link",raw:t,href:r,title:o,text:i,tokens:c}}function Et(l,e,t){let n=l.match(t.other.indentCodeCompensation);if(n===null)return e;let s=n[1];return e.split(`
`).map(r=>{let o=r.match(t.other.beginningSpace);if(o===null)return r;let[i]=o;return r.slice(Math.min(i.length,s.length))}).join(`
`)}function ye(l,e,t,n){if(!e.includes("<"))return!1;for(let s=0;s<e.length;s++){if(e[s]==="\\"){s++;continue}if(e[s]==="`"){let i=n.inline.code.exec(e.slice(s));if(i){s+=i[0].length-1;continue}}if(e[s]!=="<")continue;let r=l.slice(t+s),o=n.inline.tag.exec(r)||n.inline.autolink.exec(r);if(o){if(o[0].length>e.length-s)return!0;s+=o[0].length-1}}return!1}var P=class{options;rules;lexer;constructor(e){this.options=e||O}space(e){let t=this.rules.block.newline.exec(e);if(t&&t[0].length>0)return{type:"space",raw:t[0]}}code(e){let t=this.rules.block.code.exec(e);if(t){let n=this.options.pedantic?t[0]:oe(t[0]),s=n.replace(this.rules.other.codeRemoveIndent,"");return{type:"code",raw:n,codeBlockStyle:"indented",text:s}}}fences(e){let t=this.rules.block.fences.exec(e);if(t){let n=t[0],s=Et(n,t[3]||"",this.rules);return{type:"code",raw:n,lang:t[2]?t[2].trim().replace(this.rules.inline.anyPunctuation,"$1"):t[2],text:s}}}heading(e){let t=this.rules.block.heading.exec(e);if(t){let n=t[2].trim();if(this.rules.other.endingHash.test(n)){let s=z(n,"#");(this.options.pedantic||!s||this.rules.other.endingSpaceTabChar.test(s))&&(n=s.trim())}return{type:"heading",raw:z(t[0],`
`),depth:t[1].length,text:n,tokens:this.lexer.inline(n)}}}hr(e){let t=this.rules.block.hr.exec(e);if(t)return{type:"hr",raw:z(t[0],`
`)}}blockquote(e){let t=this.rules.block.blockquote.exec(e);if(t){let n=z(t[0],`
`).split(`
`),s="",r="",o=[];for(;n.length>0;){let i=!1,u=[],a;for(a=0;a<n.length;a++)if(this.rules.other.blockquoteStart.test(n[a]))u.push(n[a]),i=!0;else if(!i)u.push(n[a]);else break;n=n.slice(a);let p=u.join(`
`),c=p.replace(this.rules.other.blockquoteSetextReplace,`
    $1`).replace(this.rules.other.blockquoteSetextReplace2,"");s=s?`${s}
${p}`:p,r=r?`${r}
${c}`:c;let d=this.lexer.state.top;if(this.lexer.state.top=!0,this.lexer.blockTokens(c,o,!0),this.lexer.state.top=d,n.length===0)break;let m=o.at(-1);if(m?.type==="code")break;if(m?.type==="blockquote"){let T=m,g=n.join(`
`),y=T.raw+`
`+g.replace(this.rules.other.blockquoteSetextReplace2,""),f=this.blockquote(y);o[o.length-1]=f;let I=y.substring(f.raw.length).replace(/^\n/,""),Z=I?I.split(`
`).length:0,H=Z?n.slice(0,-Z):n;H.length>0&&(s=`${s}
${H.join(`
`)}`),r=r.substring(0,r.length-T.text.length)+f.text;break}else if(m?.type==="list"){let T=m,g=T.raw+`
`+n.join(`
`),y=this.list(g);o[o.length-1]=y,s=s.substring(0,s.length-m.raw.length)+y.raw,r=r.substring(0,r.length-T.raw.length)+y.raw,n=g.substring(o.at(-1).raw.length).split(`
`);continue}}return{type:"blockquote",raw:s,tokens:o,text:r}}}list(e){let t=this.rules.block.list.exec(e);if(t){let n=t[1].trim(),s=n.length>1,r={type:"list",raw:"",ordered:s,start:s?+n.slice(0,-1):"",loose:!1,items:[]};n=s?`\\d{1,9}\\${n.slice(-1)}`:`\\${n}`,this.options.pedantic&&(n=s?n:"[*+-]");let o=this.rules.other.listItemRegex(n),i=!1;for(;e;){let a=!1,p="",c="";if(!(t=o.exec(e))||this.rules.block.hr.test(e))break;p=t[0],e=e.substring(p.length);let d=t[2].split(`
`,1)[0],m=t[1].length,T=this.options.pedantic?ae(d,m):d.replace(this.rules.other.leadingSpaceTab,I=>ae(I,m)),g=e.split(`
`,1)[0],y=!T.trim(),f=0;if(this.options.pedantic?(f=2,c=T.trimStart()):y?f=m+1:(f=T.search(this.rules.other.nonSpaceChar),f=f>4?1:f,c=T.slice(f),f+=m),y&&this.rules.other.blankLine.test(g)&&(p+=g+`
`,e=e.substring(g.length+1),a=!0),!a){let I=this.rules.other.nextBulletRegex(f),Z=this.rules.other.hrRegex(f),H=this.rules.other.fencesBeginRegex(f),le=this.rules.other.headingBeginRegex(f),Se=this.rules.other.htmlBeginRegex(f),_e=this.rules.other.blockquoteBeginRegex(f);for(;e;){let K=e.split(`
`,1)[0],G;if(g=K,this.options.pedantic?(g=g.replace(this.rules.other.listReplaceNesting,"  "),G=g):G=g.replace(this.rules.other.leadingSpaceTab,$e=>$e.replace(this.rules.other.tabCharGlobal,"    ")),H.test(g)||le.test(g)||Se.test(g)||_e.test(g)||I.test(g)||Z.test(g))break;if(G.search(this.rules.other.nonSpaceChar)>=f||!g.trim())c+=`
`+G.slice(f);else{if(y||T.replace(this.rules.other.tabCharGlobal,"    ").search(this.rules.other.nonSpaceChar)>=4||H.test(T)||le.test(T)||Z.test(T))break;c+=`
`+g}y=!g.trim(),p+=K+`
`,e=e.substring(K.length+1),T=G.slice(f)}}r.loose||(i?r.loose=!0:this.rules.other.doubleBlankLine.test(p)&&(i=!0)),r.items.push({type:"list_item",raw:p,task:!!this.options.gfm&&this.rules.other.listIsTask.test(c),loose:!1,text:c,tokens:[]}),r.raw+=p}let u=r.items.at(-1);if(u)u.raw=u.raw.trimEnd(),u.text=u.text.trimEnd();else return;r.raw=r.raw.trimEnd();for(let a of r.items)if(this.lexer.state.top=!1,a.tokens=this.lexer.blockTokens(a.text,[]),!r.loose){let p=a.tokens.filter(d=>d.type==="space"),c=p.length>0&&p.some(d=>this.rules.other.anyLine.test(d.raw));r.loose=c}for(let a of r.items){let p=a.tokens[0];if(a.task&&(p?.type==="text"||p?.type==="paragraph")){a.text=a.text.replace(this.rules.other.listReplaceTask,""),p.raw=p.raw.replace(this.rules.other.listReplaceTask,""),p.text=p.text.replace(this.rules.other.listReplaceTask,"");for(let d=this.lexer.inlineQueue.length-1;d>=0;d--)if(this.rules.other.listIsTask.test(this.lexer.inlineQueue[d].src)){this.lexer.inlineQueue[d].src=this.lexer.inlineQueue[d].src.replace(this.rules.other.listReplaceTask,"");break}let c=this.rules.other.listTaskCheckbox.exec(a.raw);if(c){let d={type:"checkbox",raw:c[0]+" ",checked:c[0]!=="[ ]"};a.checked=d.checked,r.loose?a.tokens[0]&&["paragraph","text"].includes(a.tokens[0].type)&&"tokens"in a.tokens[0]&&a.tokens[0].tokens?(a.tokens[0].raw=d.raw+a.tokens[0].raw,a.tokens[0].text=d.raw+a.tokens[0].text,a.tokens[0].tokens.unshift(d)):a.tokens.unshift({type:"paragraph",raw:d.raw,text:d.raw,tokens:[d]}):a.tokens.unshift(d)}}else a.task&&(a.task=!1)}if(r.loose)for(let a of r.items){a.loose=!0;for(let p of a.tokens)p.type==="text"&&(p.type="paragraph")}return r}}html(e){let t=this.rules.block.html.exec(e);if(t){let n=oe(t[0]);return{type:"html",block:!0,raw:n,pre:t[1]==="pre"||t[1]==="script"||t[1]==="style",text:n}}}def(e){let t=this.rules.block.def.exec(e);if(t){let n=q(t[1]).replace(this.rules.other.multipleSpaceGlobal," "),s=t[2]?t[2].replace(this.rules.other.hrefBrackets,"$1").replace(this.rules.inline.anyPunctuation,"$1"):"",r=t[3]?t[3].substring(1,t[3].length-1).replace(this.rules.inline.anyPunctuation,"$1"):t[3];return{type:"def",tag:n,raw:z(t[0],`
`),href:s,title:r}}}table(e){let t=this.rules.block.table.exec(e);if(!t||!this.rules.other.tableDelimiter.test(t[2]))return;let n=ie(t[1]),s=t[2].replace(this.rules.other.tableAlignChars,"").split("|"),r=t[3]?.trim()?t[3].replace(this.rules.other.tableRowBlankLine,"").split(`
`):[],o={type:"table",raw:z(t[0],`
`),header:[],align:[],rows:[]};if(n.length===s.length){for(let i of s)this.rules.other.tableAlignRight.test(i)?o.align.push("right"):this.rules.other.tableAlignCenter.test(i)?o.align.push("center"):this.rules.other.tableAlignLeft.test(i)?o.align.push("left"):o.align.push(null);for(let i=0;i<n.length;i++)o.header.push({text:n[i],tokens:this.lexer.inline(n[i]),header:!0,align:o.align[i]});for(let i of r)o.rows.push(ie(i,o.header.length).map((u,a)=>({text:u,tokens:this.lexer.inline(u),header:!1,align:o.align[a]})));return o}}lheading(e){let t=this.rules.block.lheading.exec(e);if(t){let n=t[1].trim();return{type:"heading",raw:z(t[0],`
`),depth:t[2].charAt(0)==="="?1:2,text:n,tokens:this.lexer.inline(n)}}}paragraph(e){let t=this.rules.block.paragraph.exec(e);if(t){let n=t[1].charAt(t[1].length-1)===`
`?t[1].slice(0,-1):t[1];return{type:"paragraph",raw:t[0],text:n,tokens:this.lexer.inline(n)}}}text(e){let t=this.rules.block.text.exec(e);if(t)return{type:"text",raw:t[0],text:t[0],tokens:this.lexer.inline(t[0])}}escape(e){let t=this.rules.inline.escape.exec(e);if(t)return{type:"escape",raw:t[0],text:t[1]}}tag(e){let t=this.rules.inline.tag.exec(e);if(t)return!this.lexer.state.inLink&&this.rules.other.startATag.test(t[0])?this.lexer.state.inLink=!0:this.lexer.state.inLink&&this.rules.other.endATag.test(t[0])&&(this.lexer.state.inLink=!1),!this.lexer.state.inRawBlock&&this.rules.other.startPreScriptTag.test(t[0])?this.lexer.state.inRawBlock=!0:this.lexer.state.inRawBlock&&this.rules.other.endPreScriptTag.test(t[0])&&(this.lexer.state.inRawBlock=!1),{type:"html",raw:t[0],inLink:this.lexer.state.inLink,inRawBlock:this.lexer.state.inRawBlock,block:!1,text:t[0]}}link(e){let t=this.rules.inline.link.exec(e);if(t){let n=t[0].charAt(0)==="!"?2:1;if(!this.options.pedantic&&ye(e,t[1],n,this.rules))return;let s=t[2].trim();if(!this.options.pedantic&&this.rules.other.startAngleBracket.test(s)){if(!this.rules.other.endAngleBracket.test(s))return;let i=z(s.slice(0,-1),"\\");if((s.length-i.length)%2===0)return}else{let i=Oe(t[2],"()");if(i===-2)return;if(i>-1){let a=(t[0].indexOf("!")===0?5:4)+t[1].length+i;t[2]=t[2].substring(0,i),t[0]=t[0].substring(0,a).trim(),t[3]=""}}let r=t[2],o="";if(this.options.pedantic){let i=this.rules.other.pedanticHrefTitle.exec(r);i&&(r=i[1],o=i[3])}else o=t[3]?t[3].slice(1,-1):"";return r=r.trim(),this.rules.other.startAngleBracket.test(r)&&(this.options.pedantic&&!this.rules.other.endAngleBracket.test(s)?r=r.slice(1):r=r.slice(1,-1)),we(t,{href:r&&r.replace(this.rules.inline.anyPunctuation,"$1"),title:o&&o.replace(this.rules.inline.anyPunctuation,"$1")},t[0],this.lexer,this.rules)}}reflink(e,t){let n;if((n=this.rules.inline.reflink.exec(e))||(n=this.rules.inline.nolink.exec(e))){let s=n[0].charAt(0)==="!"?2:1;if(!this.options.pedantic&&ye(e,n[1],s,this.rules))return;let r=(n[2]||n[1]).replace(this.rules.other.multipleSpaceGlobal," "),o=t[q(r)];if(!o){let i=n[0].charAt(0);return{type:"text",raw:i,text:i}}return we(n,o,n[0],this.lexer,this.rules)}}emStrong(e,t,n=""){let s=this.rules.inline.emStrongLDelim.exec(e);if(!s||!s[1]&&!s[2]&&!s[3]&&!s[4]||s[4]&&n.match(this.rules.other.unicodeAlphaNumeric))return;if(!(s[1]||s[3]||"")||!n||this.rules.inline.punctuation.exec(n)){let o=[...s[0]].length-1,i,u,a=o,p=0,c=s[0][0],d=n===c,m=c==="*"?this.rules.inline.emStrongRDelimAst:this.rules.inline.emStrongRDelimUnd;for(m.lastIndex=0,t=t.slice(-1*e.length+o);(s=m.exec(t))!==null;){if(i=s[1]||s[2]||s[3]||s[4]||s[5]||s[6],!i)continue;if(u=[...i].length,s[3]||s[4]){a+=u;continue}else if(s[5]||s[6]){if(o%3&&!((o+u)%3)){p+=u;continue}if(d)break}if(a-=u,a>0)continue;u=Math.min(u,u+a+p);let T=[...s[0]][0].length,g=e.slice(0,o+s.index+T+u);if(Math.min(o,u)%2){let f=g.slice(1,-1);return{type:"em",raw:g,text:f,tokens:this.lexer.inlineTokens(f)}}let y=g.slice(2,-2);return{type:"strong",raw:g,text:y,tokens:this.lexer.inlineTokens(y)}}}}codespan(e){let t=this.rules.inline.code.exec(e);if(t){let n=t[2].replace(this.rules.other.newLineCharGlobal," "),s=this.rules.other.nonSpaceChar.test(n),r=this.rules.other.startingSpaceChar.test(n)&&this.rules.other.endingSpaceChar.test(n);return s&&r&&(n=n.substring(1,n.length-1)),{type:"codespan",raw:t[0],text:n}}}br(e){let t=this.rules.inline.br.exec(e);if(t)return{type:"br",raw:t[0]}}del(e,t,n=""){let s=this.rules.inline.delLDelim.exec(e);if(!s)return;if(!(s[1]||"")||!n||this.rules.inline.punctuation.exec(n)){let o=[...s[0]].length-1,i,u,a=o,p=this.rules.inline.delRDelim;for(p.lastIndex=0,t=t.slice(-1*e.length+o);(s=p.exec(t))!==null;){if(i=s[1]||s[2]||s[3]||s[4]||s[5]||s[6],!i||(u=[...i].length,u!==o))continue;if(s[3]||s[4]){a+=u;continue}if(a-=u,a>0)continue;u=Math.min(u,u+a);let c=[...s[0]][0].length,d=e.slice(0,o+s.index+c+u),m=d.slice(o,-o);return{type:"del",raw:d,text:m,tokens:this.lexer.inlineTokens(m)}}}}autolink(e){let t=this.rules.inline.autolink.exec(e);if(t){let n,s;return t[2]==="@"?(n=t[1],s="mailto:"+n):(n=t[1],s=n),{type:"link",raw:t[0],text:n,href:s,autolink:!0,tokens:[{type:"text",raw:n,text:n}]}}}url(e){let t;if(t=this.rules.inline.url.exec(e)){let n,s;if(t[2]==="@")n=t[0],s="mailto:"+n;else{let r;do r=t[0],t[0]=this.rules.inline._backpedal.exec(t[0])?.[0]??"";while(r!==t[0]);n=t[0],t[1]==="www."?s="http://"+t[0]:s=t[0]}return{type:"link",raw:t[0],text:n,href:s,autolink:!0,tokens:[{type:"text",raw:n,text:n}]}}}inlineText(e){let t=this.rules.inline.text.exec(e);if(t){let n=this.lexer.state.inRawBlock;return{type:"text",raw:t[0],text:n?t[0]:Te(t[0]),escaped:n}}}};var b=class l{tokens;options;state;inlineQueue;tokenizer;constructor(e){this.tokens=[],this.tokens.links=Object.create(null),this.options=e||O,this.options.tokenizer=this.options.tokenizer||new P,this.tokenizer=this.options.tokenizer,this.tokenizer.options=this.options,this.tokenizer.lexer=this,this.inlineQueue=[],this.state={inLink:!1,inRawBlock:!1,linkEmitted:!1,top:!0};let t={other:x,block:F.normal,inline:D.normal};this.options.pedantic?(t.block=F.pedantic,t.inline=D.pedantic):this.options.gfm&&(t.block=F.gfm,this.options.breaks?t.inline=D.breaks:t.inline=D.gfm),this.tokenizer.rules=t}static get rules(){return{block:F,inline:D}}static lex(e,t){return new l(t).lex(e)}static lexInline(e,t){return new l(t).inlineTokens(e)}lex(e){e=e.replace(x.carriageReturn,`
`),this.blockTokens(e,this.tokens);for(let t=0;t<this.inlineQueue.length;t++){let n=this.inlineQueue[t];this.inlineTokens(n.src,n.tokens)}return this.inlineQueue=[],this.tokens}blockTokens(e,t=[],n=!1){this.tokenizer.lexer=this,this.options.pedantic&&(e=e.replace(x.tabCharGlobal,"    ").replace(x.spaceLine,""));let s=1/0;for(;e;){if(e.length<s)s=e.length;else{this.infiniteLoopError(e.charCodeAt(0));break}let r;if(this.options.extensions?.block?.some(i=>(r=i.call({lexer:this},e,t))?(e=e.substring(r.raw.length),t.push(r),!0):!1))continue;if(r=this.tokenizer.space(e)){e=e.substring(r.raw.length);let i=t.at(-1);r.raw.length===1&&i!==void 0?i.raw+=`
`:t.push(r);continue}if(r=this.tokenizer.code(e)){e=e.substring(r.raw.length);let i=t.at(-1);i?.type==="paragraph"||i?.type==="text"?(i.raw+=(i.raw.endsWith(`
`)?"":`
`)+r.raw,i.text+=`
`+r.text,this.inlineQueue.at(-1).src=i.text):t.push(r);continue}if(r=this.tokenizer.fences(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.heading(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.hr(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.blockquote(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.list(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.html(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.def(e)){e=e.substring(r.raw.length);let i=t.at(-1);i?.type==="paragraph"||i?.type==="text"?(i.raw+=(i.raw.endsWith(`
`)?"":`
`)+r.raw,i.text+=`
`+r.raw,this.inlineQueue.at(-1).src=i.text):this.tokens.links[r.tag]||(this.tokens.links[r.tag]={href:r.href,title:r.title},t.push(r));continue}if(r=this.tokenizer.table(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.lheading(e)){e=e.substring(r.raw.length),t.push(r);continue}let o=e;if(this.options.extensions?.startBlock){let i=1/0,u=e.slice(1),a;this.options.extensions.startBlock.forEach(p=>{a=p.call({lexer:this},u),typeof a=="number"&&a>=0&&(i=Math.min(i,a))}),i<1/0&&i>=0&&(o=e.substring(0,i+1))}if(this.state.top&&(r=this.tokenizer.paragraph(o))){let i=t.at(-1);n&&i?.type==="paragraph"?(i.raw+=(i.raw.endsWith(`
`)?"":`
`)+r.raw,i.text+=`
`+r.text,this.inlineQueue.pop(),this.inlineQueue.at(-1).src=i.text):t.push(r),n=o.length!==e.length,e=e.substring(r.raw.length);continue}if(r=this.tokenizer.text(e)){e=e.substring(r.raw.length);let i=t.at(-1);i?.type==="text"?(i.raw+=(i.raw.endsWith(`
`)?"":`
`)+r.raw,i.text+=`
`+r.text,this.inlineQueue.pop(),this.inlineQueue.at(-1).src=i.text):t.push(r);continue}if(e){this.infiniteLoopError(e.charCodeAt(0));break}}return this.state.top=!0,t}inline(e,t=[]){return this.inlineQueue.push({src:e,tokens:t}),t}linkInText(e){if(!e.includes("["))return!1;let t=this.tokenizer.rules.inline.link;for(let n of e.matchAll(this.tokenizer.rules.inline.blockSkip))if(t.test(n[0])&&e.charAt(n.index-1)!=="!")return!0;for(let n of e.matchAll(this.tokenizer.rules.inline.reflinkSearch)){let s=n[0],r=s.lastIndexOf("[");if(!(s.charAt(0)==="!"||!Object.hasOwn(this.tokens.links,q(s.slice(r+1,-1))))&&!(r>1&&this.linkInText(s.slice(1,r-1))))return!0}return!1}inlineTokens(e,t=[]){this.tokenizer.lexer=this;let n=e;if(this.tokens.links&&e.includes("[")){let i=this.tokenizer.rules.inline.reflinkSearch,u=a=>{let p=a.lastIndexOf("[");if(!Object.hasOwn(this.tokens.links,q(a.slice(p+1,-1))))return a;if(p>1&&a.charAt(0)!=="!"){let c=a.slice(1,p-1);if(this.linkInText(c))return"["+c.replace(i,u)+"]["+"a".repeat(a.length-p-2)+"]"}return"["+"a".repeat(a.length-2)+"]"};n=n.replace(i,u)}n=n.replace(this.tokenizer.rules.inline.anyPunctuation,i=>"+".repeat(i.length)),n=n.replace(this.tokenizer.rules.inline.blockSkip,(i,u,a)=>{let p=a?a.length:0;return i.slice(0,p)+"["+"a".repeat(i.length-p-2)+"]"}),n=this.options.hooks?.emStrongMask?.call({lexer:this},n)??n;let s=!1,r="",o=1/0;for(;e;){if(e.length<o)o=e.length;else{this.infiniteLoopError(e.charCodeAt(0));break}s||(r=""),s=!1;let i;if(this.options.extensions?.inline?.some(a=>(i=a.call({lexer:this},e,t))?(e=e.substring(i.raw.length),t.push(i),!0):!1))continue;if(i=this.tokenizer.escape(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.tag(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.link(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.reflink(e,this.tokens.links)){e=e.substring(i.raw.length);let a=t.at(-1);i.type==="text"&&a?.type==="text"?(a.raw+=i.raw,a.text+=i.text):t.push(i);continue}if(i=this.tokenizer.emStrong(e,n,r)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.codespan(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.br(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.del(e,n,r)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.autolink(e)){e=e.substring(i.raw.length),t.push(i);continue}if(!this.state.inLink&&(i=this.tokenizer.url(e))){e=e.substring(i.raw.length),t.push(i);continue}let u=e;if(this.options.extensions?.startInline){let a=1/0,p=e.slice(1),c;this.options.extensions.startInline.forEach(d=>{c=d.call({lexer:this},p),typeof c=="number"&&c>=0&&(a=Math.min(a,c))}),a<1/0&&a>=0&&(u=e.substring(0,a+1))}if(i=this.tokenizer.inlineText(u)){e=e.substring(i.raw.length),i.raw.slice(-1)!=="_"&&(r=i.raw.slice(-1)),s=!0;let a=t.at(-1);a?.type==="text"?(a.raw+=i.raw,a.text+=i.text):t.push(i);continue}if(e){this.infiniteLoopError(e.charCodeAt(0));break}}return t}infiniteLoopError(e){let t="Infinite loop on byte: "+e;if(this.options.silent)console.error(t);else throw new Error(t)}};var S=class{options;parser;constructor(e){this.options=e||O}space(e){return""}code({text:e,lang:t,escaped:n}){let s=(t||"").match(x.notSpaceStart)?.[0],r=e?e.replace(x.endingNewline,"")+`
`:"";return s?'<pre><code class="language-'+w(s)+'">'+(n?r:w(r,!0))+`</code></pre>
`:"<pre><code>"+(n?r:w(r,!0))+`</code></pre>
`}blockquote({tokens:e}){return`<blockquote>
${this.parser.parse(e)}</blockquote>
`}html({text:e}){return e}def(e){return""}heading({tokens:e,depth:t}){return`<h${t}>${this.parser.parseInline(e)}</h${t}>
`}hr(e){return`<hr>
`}list(e){let t=e.ordered,n=e.start,s="";for(let i=0;i<e.items.length;i++){let u=e.items[i];s+=this.listitem(u)}let r=t?"ol":"ul",o=t&&n!==1?' start="'+n+'"':"";return"<"+r+o+`>
`+s+"</"+r+`>
`}listitem(e){return`<li>${this.parser.parse(e.tokens)}</li>
`}checkbox({checked:e}){return"<input "+(e?'checked="" ':"")+'disabled="" type="checkbox"> '}paragraph({tokens:e}){return`<p>${this.parser.parseInline(e)}</p>
`}table(e){let t="",n="";for(let r=0;r<e.header.length;r++)n+=this.tablecell(e.header[r]);t+=this.tablerow({text:n});let s="";for(let r=0;r<e.rows.length;r++){let o=e.rows[r];n="";for(let i=0;i<o.length;i++)n+=this.tablecell(o[i]);s+=this.tablerow({text:n})}return s&&(s=`<tbody>${s}</tbody>`),`<table>
<thead>
`+t+`</thead>
`+s+`</table>
`}tablerow({text:e}){return`<tr>
${e}</tr>
`}tablecell(e){let t=this.parser.parseInline(e.tokens),n=e.header?"th":"td";return(e.align?`<${n} align="${e.align}">`:`<${n}>`)+t+`</${n}>
`}strong({tokens:e}){return`<strong>${this.parser.parseInline(e)}</strong>`}em({tokens:e}){return`<em>${this.parser.parseInline(e)}</em>`}codespan({text:e}){return`<code>${w(e,!0)}</code>`}br(e){return"<br>"}del({tokens:e}){return`<del>${this.parser.parseInline(e)}</del>`}link({href:e,title:t,text:n,tokens:s,autolink:r}){let o=r?w(n,!0):this.parser.parseInline(s),i=se(e);if(i===null)return o;e=w(i,r);let u='<a href="'+e+'"';return t&&(u+=' title="'+w(t)+'"'),u+=">"+o+"</a>",u}image({href:e,title:t,text:n,tokens:s}){s&&(n=this.parser.parseInline(s,this.parser.textRenderer));let r=se(e);if(r===null)return w(n);e=r;let o=`<img src="${w(e)}" alt="${w(n)}"`;return t&&(o+=` title="${w(t)}"`),o+=">",o}text(e){return"tokens"in e&&e.tokens?this.parser.parseInline(e.tokens):"escaped"in e&&e.escaped?e.text:w(e.text)}};var $=class{strong({text:e}){return e}em({text:e}){return e}codespan({text:e}){return e}del({text:e}){return e}html({text:e}){return e}text({text:e}){return e}link({text:e}){return""+e}image({text:e}){return""+e}br(){return""}checkbox({raw:e}){return e}};var R=class l{options;renderer;textRenderer;constructor(e){this.options=e||O,this.options.renderer=this.options.renderer||new S,this.renderer=this.options.renderer,this.renderer.options=this.options,this.renderer.parser=this,this.textRenderer=new $}static parse(e,t){return new l(t).parse(e)}static parseInline(e,t){return new l(t).parseInline(e)}parse(e){this.renderer.parser=this;let t="";for(let n=0;n<e.length;n++){let s=e[n];if(this.options.extensions?.renderers?.[s.type]){let o=s,i=this.options.extensions.renderers[o.type].call({parser:this},o);if(i!==!1||!["space","hr","heading","code","table","blockquote","list","checkbox","html","def","paragraph","text"].includes(o.type)){t+=i||"";continue}}let r=s;switch(r.type){case"space":{t+=this.renderer.space(r);break}case"hr":{t+=this.renderer.hr(r);break}case"heading":{t+=this.renderer.heading(r);break}case"code":{t+=this.renderer.code(r);break}case"table":{t+=this.renderer.table(r);break}case"blockquote":{t+=this.renderer.blockquote(r);break}case"list":{t+=this.renderer.list(r);break}case"checkbox":{t+=this.renderer.checkbox(r);break}case"html":{t+=this.renderer.html(r);break}case"def":{t+=this.renderer.def(r);break}case"paragraph":{t+=this.renderer.paragraph(r);break}case"text":{t+=this.renderer.text(r);break}default:{let o='Token with "'+r.type+'" type was not found.';if(this.options.silent)return console.error(o),"";throw new Error(o)}}}return t}parseInline(e,t=this.renderer){this.renderer.parser=this;let n="";for(let s=0;s<e.length;s++){let r=e[s];if(this.options.extensions?.renderers?.[r.type]){let i=this.options.extensions.renderers[r.type].call({parser:this},r);if(i!==!1||!["escape","html","link","image","checkbox","strong","em","codespan","br","del","text"].includes(r.type)){n+=i||"";continue}}let o=r;switch(o.type){case"escape":{n+=t.text(o);break}case"html":{n+=t.html(o);break}case"link":{n+=t.link(o);break}case"image":{n+=t.image(o);break}case"checkbox":{n+=t.checkbox(o);break}case"strong":{n+=t.strong(o);break}case"em":{n+=t.em(o);break}case"codespan":{n+=t.codespan(o);break}case"br":{n+=t.br(o);break}case"del":{n+=t.del(o);break}case"text":{n+=t.text(o);break}default:{let i='Token with "'+o.type+'" type was not found.';if(this.options.silent)return console.error(i),"";throw new Error(i)}}}return n}};var _=class{options;block;constructor(e){this.options=e||O}static passThroughHooks=new Set(["preprocess","postprocess","processAllTokens","emStrongMask"]);static passThroughHooksRespectAsync=new Set(["preprocess","postprocess","processAllTokens"]);preprocess(e){return e}postprocess(e){return e}processAllTokens(e){return e}emStrongMask(e){return e}provideLexer(e=this.block){return e?b.lex:b.lexInline}provideParser(e=this.block){return e?R.parse:R.parseInline}};var v=class{defaults=A();options=this.setOptions;parse=this.parseMarkdown(!0);parseInline=this.parseMarkdown(!1);Parser=R;Renderer=S;TextRenderer=$;Lexer=b;Tokenizer=P;Hooks=_;constructor(...e){this.use(...e)}walkTokens(e,t){let n=[];for(let s of e)switch(n=n.concat(t.call(this,s)),s.type){case"table":{let r=s;for(let o of r.header)n=n.concat(this.walkTokens(o.tokens,t));for(let o of r.rows)for(let i of o)n=n.concat(this.walkTokens(i.tokens,t));break}case"list":{let r=s;n=n.concat(this.walkTokens(r.items,t));break}default:{let r=s;this.defaults.extensions?.childTokens?.[r.type]?this.defaults.extensions.childTokens[r.type].forEach(o=>{let i=r[o].flat(1/0);n=n.concat(this.walkTokens(i,t))}):r.tokens&&(n=n.concat(this.walkTokens(r.tokens,t)))}}return n}use(...e){let t=this.defaults.extensions||{renderers:{},childTokens:{}};return e.forEach(n=>{let s={...n};if(s.async=this.defaults.async||s.async||!1,n.extensions&&(n.extensions.forEach(r=>{if(!r.name)throw new Error("extension name required");if("renderer"in r){let o=t.renderers[r.name];o?t.renderers[r.name]=function(...i){let u=r.renderer.apply(this,i);return u===!1&&(u=o.apply(this,i)),u}:t.renderers[r.name]=r.renderer}if("tokenizer"in r){if(!r.level||r.level!=="block"&&r.level!=="inline")throw new Error("extension level must be 'block' or 'inline'");let o=t[r.level];o?o.unshift(r.tokenizer):t[r.level]=[r.tokenizer],r.start&&(r.level==="block"?t.startBlock?t.startBlock.push(r.start):t.startBlock=[r.start]:r.level==="inline"&&(t.startInline?t.startInline.push(r.start):t.startInline=[r.start]))}"childTokens"in r&&r.childTokens&&(t.childTokens[r.name]=r.childTokens)}),s.extensions=t),n.renderer){let r=this.defaults.renderer||new S(this.defaults);for(let o in n.renderer){if(!(o in r))throw new Error(`renderer '${o}' does not exist`);if(["options","parser"].includes(o))continue;let i=o,u=n.renderer[i],a=r[i];r[i]=(...p)=>{let c=u.apply(r,p);return c===!1&&(c=a.apply(r,p)),c||""}}s.renderer=r}if(n.tokenizer){let r=this.defaults.tokenizer||new P(this.defaults);for(let o in n.tokenizer){if(!(o in r))throw new Error(`tokenizer '${o}' does not exist`);if(["options","rules","lexer"].includes(o))continue;let i=o,u=n.tokenizer[i],a=r[i];r[i]=(...p)=>{let c=u.apply(r,p);return c===!1&&(c=a.apply(r,p)),c}}s.tokenizer=r}if(n.hooks){let r=this.defaults.hooks||new _;for(let o in n.hooks){if(!(o in r))throw new Error(`hook '${o}' does not exist`);if(["options","block"].includes(o))continue;let i=o,u=n.hooks[i],a=r[i];_.passThroughHooks.has(o)?r[i]=p=>{if(this.defaults.async&&_.passThroughHooksRespectAsync.has(o))return(async()=>{let d=await u.call(r,p);return a.call(r,d)})();let c=u.call(r,p);return a.call(r,c)}:r[i]=(...p)=>{if(this.defaults.async)return(async()=>{let d=await u.apply(r,p);return d===!1&&(d=await a.apply(r,p)),d})();let c=u.apply(r,p);return c===!1&&(c=a.apply(r,p)),c}}s.hooks=r}if(n.walkTokens){let r=this.defaults.walkTokens,o=n.walkTokens;s.walkTokens=function(i){let u=[];return u.push(o.call(this,i)),r&&(u=u.concat(r.call(this,i))),u}}this.defaults={...this.defaults,...s}}),this}setOptions(e){return this.defaults={...this.defaults,...e},this}lexer(e,t){return b.lex(e,t??this.defaults)}parser(e,t){return R.parse(e,t??this.defaults)}parseMarkdown(e){return(n,s)=>{let r={...s},o={...this.defaults,...r},i=this.onError(!!o.silent,!!o.async);if(this.defaults.async===!0&&r.async===!1)return i(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));if(typeof n>"u"||n===null)return i(new Error("marked(): input parameter is undefined or null"));if(typeof n!="string")return i(new Error("marked(): input parameter is of type "+Object.prototype.toString.call(n)+", string expected"));if(o.hooks&&(o.hooks.options=o,o.hooks.block=e),o.async)return(async()=>{let u=o.hooks?await o.hooks.preprocess(n):n,p=await(o.hooks?await o.hooks.provideLexer(e):e?b.lex:b.lexInline)(u,o),c=o.hooks?await o.hooks.processAllTokens(p):p;o.walkTokens&&await Promise.all(this.walkTokens(c,o.walkTokens));let m=await(o.hooks?await o.hooks.provideParser(e):e?R.parse:R.parseInline)(c,o);return o.hooks?await o.hooks.postprocess(m):m})().catch(i);try{o.hooks&&(n=o.hooks.preprocess(n));let a=(o.hooks?o.hooks.provideLexer(e):e?b.lex:b.lexInline)(n,o);o.hooks&&(a=o.hooks.processAllTokens(a)),o.walkTokens&&this.walkTokens(a,o.walkTokens);let c=(o.hooks?o.hooks.provideParser(e):e?R.parse:R.parseInline)(a,o);return o.hooks&&(c=o.hooks.postprocess(c)),c}catch(u){return i(u)}}}onError(e,t){return n=>{if(n.message+=`
Please report this to https://github.com/markedjs/marked.`,e){let s="<p>An error occurred:</p><pre>"+w(n.message+"",!0)+"</pre>";return t?Promise.resolve(s):s}if(t)return Promise.reject(n);throw n}}};var M=new v;function k(l,e){return M.parse(l,e)}k.options=k.setOptions=function(l){return M.setOptions(l),k.defaults=M.defaults,X(k.defaults),k};k.getDefaults=A;k.defaults=O;function Pe(...l){return M.use(...l),k.defaults=M.defaults,X(k.defaults),k}k.use=Pe;k.walkTokens=function(l,e){return M.walkTokens(l,e)};k.parseInline=M.parseInline;k.Parser=R;k.parser=R.parse;k.Renderer=S;k.TextRenderer=$;k.Lexer=b;k.lexer=b.lex;k.Tokenizer=P;k.Hooks=_;k.parse=k;var Mt=k.options,It=k.setOptions,Ct=k.walkTokens,Bt=k.parseInline,Dt=k,qt=R.parse,vt=b.lex;

if(__exports != exports)module.exports = exports;return module.exports}));
//# sourceMappingURL=marked.umd.js.map


;/* app/work-adapters.js */
/* ═════════════════════════════════════════════════════════════════════
   app/work-adapters.js — the Work panel's platforms (fork). Pure: each
   adapter turns an intent (list / get / save / move / comment) into
   transport calls and parses the reply into one Ticket shape, so the panel
   never knows which tracker it is talking to. The transport is injected
   (`run(req)` → raw text): in the app it is Rust (`work_cli` / `work_http`,
   src-tauri/src/work.rs); in tests a fake.

   Adapters take a view resolved onto its connection (app/work-views.js):
     { platform: "gitlab"|"github"|"linear", via: "cli"|"token", host?,
       tokenEnv?, project?, team?, columns?, scope?, who?, members? }
   GitLab `scope: "group"` reads `project` as a group path and lists the
   issues of every project under it (one tracker spread over many repos);
   a ticket's id is then "<project_id>:<iid>". GitLab `who`: "mine"
   (assigned to me), "team" (assigned to any of `members`, one request per
   username: the API ANDs a username list) or "all".
   `columns`: labels that act as board columns (GitLab / GitHub), e.g.
   "STATUS::TODO, STATUS::DOING". Empty: the board is Open / Closed.
   Linear's columns are its workflow states.

   Ticket: { id, key, title, body, state: "open"|"closed", stateName,
             column, labels[], assignees[], url, updatedAt, raw }
   ═════════════════════════════════════════════════════════════════════ */
(function () {
  const OPEN = "Open", CLOSED = "Closed";

  function columnsOf(conn) {
    return String(conn.columns ?? "").split(",").map(s => s.trim()).filter(Boolean);
  }
  // The board column a ticket sits in: closed → Closed; else the first
  // configured column label it carries; else Open.
  function columnFor(conn, state, labels) {
    if (state === "closed") return CLOSED;
    const cols = columnsOf(conn);
    return cols.find(c => labels.includes(c)) ?? OPEN;
  }
  function boardColumns(conn) { return [OPEN, ...columnsOf(conn), CLOSED]; }

  // ── GitLab ──────────────────────────────────────────────────────────────
  const gitlab = {
    label: "GitLab",
    hint: "gitlab.com or self-hosted. CLI: glab (signed in). Token: a personal access token with api scope.",
    fields: ["host", "project"],
    group: conn => conn.scope === "group",
    listPath(conn, filter = "") {
      return `${gitlab.group(conn) ? "groups" : "projects"}/${encodeURIComponent(conn.project)}/issues?state=all&per_page=100&order_by=updated_at${filter}`;
    },
    // One issue: by the group-mode "<project_id>:<iid>" id, or in the project.
    path(conn, id, rest = "") {
      const [pid, iid] = gitlab.group(conn) ? String(id).split(":") : [encodeURIComponent(conn.project), id];
      return `projects/${pid}/issues/${iid}${rest}`;
    },
    req(conn, method, path, fields) {
      if (conn.via === "cli") {
        const args = ["api"];
        if (conn.host) args.push("--hostname", conn.host);
        if (method !== "GET") args.push("-X", method);
        args.push(path);
        for (const [k, v] of Object.entries(fields ?? {})) args.push("-f", `${k}=${v}`);
        return { kind: "cli", tool: "glab", args };
      }
      const base = `https://${conn.host || "gitlab.com"}/api/v4/`;
      return { kind: "http", url: base + path, method, auth: "private-token", tokenEnv: conn.tokenEnv,
        body: fields ? JSON.stringify(fields) : null };
    },
    parse(conn, it) {
      const labels = it.labels ?? [];
      const state = it.state === "closed" ? "closed" : "open";
      const group = gitlab.group(conn);
      // Group mode: tag the repo, e.g. "kho#36" for ".../erp/kho#36".
      const key = group && it.references?.full ? it.references.full.split("/").pop() : `#${it.iid}`;
      return {
        id: group ? `${it.project_id}:${it.iid}` : String(it.iid), key, title: it.title ?? "", body: it.description ?? "",
        state, stateName: state, column: columnFor(conn, state, labels), labels,
        assignees: (it.assignees ?? []).map(a => a.username), url: it.web_url, updatedAt: it.updated_at, raw: it,
      };
    },
    list(conn) {
      if (conn.who === "mine") return [gitlab.req(conn, "GET", gitlab.listPath(conn, "&scope=assigned_to_me"))];
      if (conn.who === "team") return members(conn).map(u => gitlab.req(conn, "GET", gitlab.listPath(conn, `&scope=all&assignee_username=${encodeURIComponent(u)}`)));
      return [gitlab.req(conn, "GET", gitlab.listPath(conn))];
    },
    whoami: conn => gitlab.req(conn, "GET", "user"),
    me: v => v.username,
    get: (conn, id) => gitlab.req(conn, "GET", gitlab.path(conn, id)),
    save(conn, t, edit) {
      const f = {};
      if (edit.title != null && edit.title !== t.title) f.title = edit.title;
      if (edit.body != null && edit.body !== t.body) f.description = edit.body;
      if (edit.labels) f.labels = edit.labels.join(",");
      if (edit.state && edit.state !== t.state) f.state_event = edit.state === "closed" ? "close" : "reopen";
      return Object.keys(f).length ? gitlab.req(conn, "PUT", gitlab.path(conn, t.id), f) : null;
    },
    move(conn, t, column) { return gitlab.save(conn, t, moveEdit(conn, t, column)); },
    comment: (conn, t, body) => gitlab.req(conn, "POST", gitlab.path(conn, t.id, "/notes"), { body }),
    // shortcut: first 100 threads only, page on when a ticket outgrows it.
    discussions: (conn, t) => gitlab.req(conn, "GET", gitlab.path(conn, t.id, "/discussions?per_page=100")),
  };

  /** GitLab discussions → threads of notes, oldest first, system notes
   *  ("changed the description", "added label") dropped. A diff thread
   *  carries its `file:line`. Threads left without notes are dropped. */
  function parseDiscussions(list) {
    const out = [];
    for (const d of Array.isArray(list) ? list : []) {
      const notes = (d.notes ?? []).filter(n => !n.system).map(n => ({
        id: n.id, author: n.author?.username ?? "", name: n.author?.name ?? "", body: n.body ?? "",
        createdAt: n.created_at, edited: !!n.updated_at && n.updated_at !== n.created_at,
      }));
      if (!notes.length) continue;
      const pos = d.notes[0]?.position;
      const line = pos?.new_line ?? pos?.old_line;
      out.push({
        id: d.id, notes, resolvable: !!d.notes[0]?.resolvable, resolved: !!d.notes.every(n => !n.resolvable || n.resolved),
        file: pos ? `${pos.new_path ?? pos.old_path}${line ? `:${line}` : ""}` : null,
      });
    }
    return out.sort((a, b) => String(a.notes[0].createdAt).localeCompare(String(b.notes[0].createdAt)));
  }

  // ── GitHub ──────────────────────────────────────────────────────────────
  const github = {
    label: "GitHub",
    hint: "github.com repository issues. CLI: gh (signed in). Token: fine-grained token with Issues read/write.",
    fields: ["project"],
    path(conn, rest = "") { return `repos/${conn.project}/issues${rest}`; },
    req(conn, method, path, fields) {
      if (conn.via === "cli") {
        const args = ["api"];
        if (method !== "GET") args.push("-X", method);
        args.push(path);
        for (const [k, v] of Object.entries(fields ?? {})) {
          // `labels` must arrive as an array: one -f labels[]=x per label.
          if (Array.isArray(v)) { if (!v.length) args.push("-f", `${k}[]`); for (const x of v) args.push("-f", `${k}[]=${x}`); }
          else args.push("-f", `${k}=${v}`);
        }
        return { kind: "cli", tool: "gh", args };
      }
      return { kind: "http", url: `https://${conn.host || "api.github.com"}/${path}`, method, auth: "bearer",
        tokenEnv: conn.tokenEnv, body: fields ? JSON.stringify(fields) : null };
    },
    parse(conn, it) {
      const labels = (it.labels ?? []).map(l => (typeof l === "string" ? l : l.name));
      const state = it.state === "closed" ? "closed" : "open";
      return {
        id: String(it.number), key: `#${it.number}`, title: it.title ?? "", body: it.body ?? "",
        state, stateName: state, column: columnFor(conn, state, labels), labels,
        assignees: (it.assignees ?? []).map(a => a.login), url: it.html_url, updatedAt: it.updated_at, raw: it,
      };
    },
    list: conn => [github.req(conn, "GET", github.path(conn, "?state=all&per_page=100&sort=updated"))],
    whoami: conn => github.req(conn, "GET", "user"),
    me: v => v.login,
    get: (conn, id) => github.req(conn, "GET", github.path(conn, `/${id}`)),
    save(conn, t, edit) {
      const f = {};
      if (edit.title != null && edit.title !== t.title) f.title = edit.title;
      if (edit.body != null && edit.body !== t.body) f.body = edit.body;
      if (edit.labels) f.labels = edit.labels;
      if (edit.state && edit.state !== t.state) f.state = edit.state;
      return Object.keys(f).length ? github.req(conn, "PATCH", github.path(conn, `/${t.id}`), f) : null;
    },
    move(conn, t, column) { return github.save(conn, t, moveEdit(conn, t, column)); },
    comment: (conn, t, body) => github.req(conn, "POST", github.path(conn, `/${t.id}/comments`), { body }),
  };

  // Moving between label columns: drop every column label, add the target
  // one; Closed closes, Open reopens with no column label.
  function moveEdit(conn, t, column) {
    const cols = columnsOf(conn);
    const kept = t.labels.filter(l => !cols.includes(l));
    if (column === CLOSED) return { state: "closed" };
    return { state: "open", labels: column === OPEN ? kept : [...kept, column] };
  }

  // ── Linear (GraphQL, token only) ────────────────────────────────────────
  const LINEAR_URL = "https://api.linear.app/graphql";
  const LINEAR_FIELDS = "id identifier title description url createdAt updatedAt dueDate completedAt state { id name type } labels { nodes { name } } assignee { name }";
  const linear = {
    label: "Linear",
    hint: "Personal API key (Settings → Security & access → API). Team: its key, e.g. ENG.",
    fields: ["team"],
    gql(conn, query, variables) {
      return { kind: "http", url: LINEAR_URL, method: "POST", auth: "plain", tokenEnv: conn.tokenEnv,
        body: JSON.stringify({ query, variables }) };
    },
    parse(conn, it) {
      const type = it.state?.type;
      const state = type === "completed" || type === "canceled" ? "closed" : "open";
      return {
        id: it.id, key: it.identifier, title: it.title ?? "", body: it.description ?? "",
        state, stateName: it.state?.name ?? "", column: it.state?.name ?? OPEN,
        labels: (it.labels?.nodes ?? []).map(l => l.name), assignees: it.assignee ? [it.assignee.name] : [],
        url: it.url, updatedAt: it.updatedAt, raw: it,
      };
    },
    list: conn => [
      linear.gql(conn, `query($team: String!) { issues(first: 100, orderBy: updatedAt, filter: { team: { key: { eq: $team } } }) { nodes { ${LINEAR_FIELDS} } }
        workflowStates(filter: { team: { key: { eq: $team } } }) { nodes { id name type position } } }`, { team: conn.team }),
    ],
    whoami: conn => linear.gql(conn, "{ viewer { name } }", {}),
    me: v => v.data?.viewer?.name,
    get: (conn, id) => linear.gql(conn, `query($id: String!) { issue(id: $id) { ${LINEAR_FIELDS} } }`, { id }),
    save(conn, t, edit) {
      const input = {};
      if (edit.title != null && edit.title !== t.title) input.title = edit.title;
      if (edit.body != null && edit.body !== t.body) input.description = edit.body;
      if (edit.stateId) input.stateId = edit.stateId;
      if (!Object.keys(input).length) return null;
      return linear.gql(conn, `mutation($id: String!, $input: IssueUpdateInput!) { issueUpdate(id: $id, input: $input) { success issue { ${LINEAR_FIELDS} } } }`,
        { id: t.id, input });
    },
    move(conn, t, column, ctx) {
      const st = (ctx?.states ?? []).find(s => s.name === column);
      return st ? linear.save(conn, t, { stateId: st.id }) : null;
    },
    comment: (conn, t, body) => linear.gql(conn, `mutation($input: CommentCreateInput!) { commentCreate(input: $input) { success } }`,
      { input: { issueId: t.id, body } }),
  };

  const PLATFORMS = { gitlab, github, linear };

  /** Transports a platform offers. MCP is listed so the choice is visible,
   *  disabled until the app has an MCP client. */
  function transports(platform) {
    if (platform === "linear") return [{ id: "token", label: "API token" }, { id: "mcp", label: "MCP (soon)", disabled: true }];
    return [{ id: "cli", label: platform === "github" ? "gh CLI" : "glab CLI" },
      { id: "token", label: "API token" }, { id: "mcp", label: "MCP (soon)", disabled: true }];
  }

  /** Usernames of a view's team: comma/space separated, "@" optional. */
  function members(v) {
    return [...new Set(String(v.members ?? "").split(/[\s,]+/).map(s => s.replace(/^@/, "")).filter(Boolean))];
  }

  /** Problems with a connection, in words, before anything runs. What it
   *  tracks (project, team key, columns) is the view's: work-views.js. */
  function validate(conn) {
    const p = PLATFORMS[conn.platform];
    const out = [];
    if (!p) return ["Choose a platform."];
    if (!conn.name?.trim()) out.push("Give the connection a name.");
    if (conn.via === "mcp") out.push("MCP is not available yet: use the CLI or a token.");
    if (conn.via === "token" && !/^[A-Z_][A-Z0-9_]*$/.test(conn.tokenEnv ?? "")) out.push("Token variable must look like GITLAB_TOKEN (the token itself stays in your environment).");
    if (conn.host && !/^[a-z0-9.-]+(:\d+)?$/i.test(conn.host)) out.push("Host is a bare name like gitlab.example.com.");
    return out;
  }

  function parseJson(text) {
    const v = JSON.parse(text);
    if (v && Array.isArray(v.errors) && v.errors.length) throw new Error(v.errors.map(e => e.message).join("; "));
    return v;
  }

  /** Bind a connection to a transport: async methods returning Tickets. */
  function client(conn, run) {
    const p = PLATFORMS[conn.platform];
    if (!p) throw new Error(`unknown platform ${conn.platform}`);
    const ctx = { states: [] };
    const one = text => {
      const v = parseJson(text);
      const it = conn.platform === "linear" ? (v.data?.issue ?? v.data?.issueUpdate?.issue) : v;
      return it ? p.parse(conn, it) : null;
    };
    return {
      ctx,
      hasNotes: !!p.discussions,
      async list() {
        const replies = await Promise.all(p.list(conn).map(async req => parseJson(await run(req))));
        if (conn.platform === "linear") {
          const v = replies[0];
          ctx.states = (v.data?.workflowStates?.nodes ?? []).slice().sort((a, b) => a.position - b.position);
          return (v.data?.issues?.nodes ?? []).map(it => p.parse(conn, it));
        }
        // GitHub lists pull requests as issues too: keep issues only.
        const seen = new Map();
        for (const v of replies) for (const it of Array.isArray(v) ? v : []) if (!it.pull_request) { const t = p.parse(conn, it); seen.set(t.id, t); }
        const out = [...seen.values()];
        // Several requests (a team): newest first across them.
        if (replies.length > 1) out.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
        return out;
      },
      /** The signed-in user's name: the connection test. */
      async whoami() { return p.me(parseJson(await run(p.whoami(conn)))) ?? "?"; },
      columns() { return conn.platform === "linear" ? ctx.states.map(s => s.name) : boardColumns(conn); },
      async get(id) { return one(await run(p.get(conn, id))); },
      /** Save edits. Refuses when the ticket changed on the server since it
       *  was opened (`updatedAt`), so nobody's edit is overwritten blind. */
      async save(t, edit) {
        const fresh = await this.get(t.id);
        if (fresh && t.updatedAt && fresh.updatedAt !== t.updatedAt) {
          const err = new Error("This ticket changed on the server since you opened it. Reload it, then edit again.");
          err.conflict = fresh; throw err;
        }
        const req = p.save(conn, t, edit);
        if (!req) return t;
        const out = one(await run(req));
        return out ?? (await this.get(t.id));
      },
      async move(t, column) {
        const req = p.move(conn, t, column, ctx);
        if (!req) return t;
        const out = one(await run(req));
        return out ?? (await this.get(t.id));
      },
      async comment(t, body) { parseJson(await run(p.comment(conn, t, body))); },
      /** Comment threads (`hasNotes`: GitLab only for now). */
      async notes(t) { return parseDiscussions(parseJson(await run(p.discussions(conn, t)))); },
    };
  }

  /** Clean single-line issue reference, e.g. "phan-quyen-xac-thuc#31".
   *  Uses the tail segment of `raw.references.full` when available so even
   *  single-project tickets include their repo slug, falling back to `key`. */
  function formatIssueRef(ticket) {
    if (!ticket) return "";
    const full = String(ticket.raw?.references?.full ?? "").trim();
    if (full) return full.split("/").filter(Boolean).pop() || full;
    const key = String(ticket.key ?? "").trim();
    if (key) return key;
    return ticket.id != null ? `#${ticket.id}` : "";
  }

  /** Draft text inserted into the chat composer by "Add to chat". */
  function formatIssueChatDraft(ticket) {
    if (!ticket) return "";
    const ref = formatIssueRef(ticket);
    const title = String(ticket.title ?? "").trim();
    const url = String(ticket.url ?? "").trim();
    const head = title ? `${ref}: ${title}` : ref;
    return url ? `${head}\n${url}` : head;
  }

  const api = { PLATFORMS, OPEN, CLOSED, transports, validate, members, client, columnsOf, boardColumns, columnFor, moveEdit, parseJson, parseDiscussions, formatIssueRef, formatIssueChatDraft };
  if (typeof window !== "undefined") window.OMP_WORK = api;
  if (typeof module !== "undefined") module.exports = api;
})();


;/* app/work-views.js */
/* ═════════════════════════════════════════════════════════════════════
   app/work-views.js — the Work panel's saved views (fork). Pure.

   A connection says how to reach a platform (work-adapters.js); a view
   says what to show from it, so one sign-in serves issues spread over a
   group, the merge requests of another and a project's pipelines:
     { id, connId, name, kind: "issues"|"mrs"|"pipelines",
       project, scope: "project"|"group", who, members, columns, team,
       branch }
   `who` — issues: mine | team | all; MRs: mine | review | team | all.
   `members`: the team's usernames. `team`: a Linear team key. `branch`:
   pipelines of one ref only. Merge requests and pipelines are GitLab's.
   ═════════════════════════════════════════════════════════════════════ */
(function () {
  const KINDS = { issues: "Issues", mrs: "Merge requests", pipelines: "Pipelines" };
  const WHO = {
    issues: [["mine", "Assigned to me"], ["team", "Team"], ["all", "All"]],
    mrs: [["mine", "Mine"], ["review", "To review"], ["team", "Team"], ["all", "All"]],
    pipelines: [],
  };

  const kinds = platform => (platform === "gitlab" ? ["issues", "mrs", "pipelines"] : ["issues"]);
  const whoOptions = (kind, platform) => (platform === "gitlab" ? WHO[kind] ?? [] : []);

  /** Before views existed a connection held one issue tracker: split each
   *  into the connection and its Issues view. `views` already stored: as is. */
  function migrate(conns, views) {
    if (Array.isArray(views)) return { conns, views };
    const out = { conns: [], views: [] };
    for (const c of conns) {
      const { project, team, columns, scope, mine, ...conn } = c;
      out.conns.push(conn);
      out.views.push({ id: `v${c.id}`, connId: c.id, name: c.name, kind: "issues", project: project ?? "",
        team: team ?? "", columns: columns ?? "", scope: scope ?? "project", who: mine ? "mine" : "all", members: "", branch: "" });
    }
    return out;
  }

  /** The object the adapters take: connection fields, then the view's. */
  function resolve(view, conns) {
    const conn = conns.find(c => c.id === view?.connId);
    return conn ? { ...conn, ...view } : null;
  }

  function validateView(view, conn) {
    if (!conn) return ["Choose a connection."];
    const out = [];
    const members = window.OMP_WORK.members(view);
    if (!view.name?.trim()) out.push("Give the view a name.");
    if (!kinds(conn.platform).includes(view.kind)) out.push(`${KINDS[view.kind] ?? view.kind} are not available for this platform.`);
    if (conn.platform === "linear") { if (!view.team?.trim()) out.push("Team key, e.g. ENG."); return out; }
    if (!view.project?.trim()) out.push(conn.platform === "github" ? "Repository: owner/name." : view.scope === "group" ? "Group: its path, e.g. company/erp." : "Project: group/name or its numeric id.");
    if (conn.platform === "github" && view.project && !/^[\w.-]+\/[\w.-]+$/.test(view.project)) out.push("Repository must be owner/name.");
    if (view.kind === "pipelines" && view.scope === "group") out.push("Pipelines need one project: GitLab lists them per project.");
    if (view.who === "team" && whoOptions(view.kind, conn.platform).length && !members.length) out.push("List the team's usernames.");
    if (members.some(u => !/^[\w.-]+$/.test(u))) out.push("Usernames are letters, digits, '.', '_' or '-'.");
    return out;
  }

  // ── Choices for the view form, read from the platform ────────────────────
  // Each kind → [{ value, label?, hint? }]. Typing stays allowed: these only
  // spare remembering paths, usernames, labels and branch names.
  const enc = encodeURIComponent;
  const P = () => window.OMP_WORK.PLATFORMS;
  const uniq = rows => { const m = new Map(); for (const r of rows) if (r?.value && !m.has(r.value)) m.set(r.value, r); return [...m.values()]; };
  const person = u => u && { value: u.username ?? u.login, label: u.name && u.name !== (u.username ?? u.login) ? u.name : undefined };

  /** Requests for one kind of choice, or null when it does not apply.
   *  `where`: GitLab "groups" | "projects" for the view's scope. */
  function choiceRequests(kind, v) {
    const gl = P().gitlab, gh = P().github;
    const where = v.scope === "group" ? "groups" : "projects";
    const at = `${where}/${enc(v.project ?? "")}`;
    if (v.platform === "gitlab") {
      if (kind === "places") return [gl.req(v, "GET", v.scope === "group" ? "groups?per_page=100&order_by=path" : "projects?membership=true&simple=true&per_page=100&order_by=last_activity_at")];
      if (!v.project) return null;
      if (kind === "people") return [gl.req(v, "GET", `${at}/members/all?per_page=100`)];
      if (kind === "labels") return [gl.req(v, "GET", `${at}/labels?per_page=100`)];
      if (kind === "branches") return v.scope === "group" ? null : [gl.req(v, "GET", `${at}/repository/branches?per_page=100`)];
      return null;
    }
    if (v.platform === "github") {
      if (kind === "places") return [gh.req(v, "GET", "user/repos?per_page=100&sort=updated")];
      if (!/^[\w.-]+\/[\w.-]+$/.test(v.project ?? "")) return null;
      if (kind === "people") return [gh.req(v, "GET", `repos/${v.project}/assignees?per_page=100`)];
      if (kind === "labels") return [gh.req(v, "GET", `repos/${v.project}/labels?per_page=100`)];
      return null;
    }
    if (v.platform === "linear" && kind === "places") return [P().linear.gql(v, "{ teams(first: 100) { nodes { key name } } }", {})];
    return null;
  }

  function parseChoices(kind, v, reply) {
    if (v.platform === "linear") return (reply.data?.teams?.nodes ?? []).map(t => ({ value: t.key, label: t.name }));
    const rows = Array.isArray(reply) ? reply : [];
    if (kind === "places") return rows.map(x => ({ value: x.full_path ?? x.path_with_namespace ?? x.full_name, label: x.name }));
    if (kind === "people") return uniq(rows.filter(u => u.state !== "blocked" && !u.bot && u.type !== "Bot").map(person));
    if (kind === "labels") return rows.map(l => ({ value: l.name, hint: l.description || undefined }));
    return rows.map(b => ({ value: b.name, hint: b.default ? "default" : undefined }));
  }

  /** People seen on a GitLab group's recent issues and merge requests: the
   *  fallback when the group's member list is not readable (403 below the
   *  Maintainer role on some instances). */
  async function gitlabActivePeople(v, get) {
    const gl = P().gitlab, at = `groups/${enc(v.project)}`;
    const [issues, mrs] = await Promise.all([
      get(gl.req(v, "GET", `${at}/issues?state=all&per_page=100&order_by=updated_at`)).catch(() => []),
      get(gl.req(v, "GET", `${at}/merge_requests?state=all&scope=all&per_page=100&order_by=updated_at`)).catch(() => []),
    ]);
    const users = [...issues.flatMap(i => [...(i.assignees ?? []), i.author]), ...mrs.flatMap(m => [m.author, ...(m.reviewers ?? [])])];
    return uniq(users.filter(Boolean).map(person)).sort((a, b) => a.value.localeCompare(b.value));
  }

  /** Choices of one kind for a resolved view; [] when none apply. */
  async function loadChoices(kind, v, run) {
    const reqs = choiceRequests(kind, v);
    if (!reqs) return [];
    const get = async r => window.OMP_WORK.parseJson(await run(r));
    try { return parseChoices(kind, v, await get(reqs[0])); }
    catch (e) {
      if (kind === "people" && v.platform === "gitlab" && v.scope === "group") return gitlabActivePeople(v, get);
      throw e;
    }
  }

  // ── Board columns ───────────────────────────────────────────────────────
  /** How the board names and tones a column: a "status" scope is dropped
   *  ("STATUS - ON HOLD" → "On Hold"), and the name picks the dot's tone. */
  function columnMeta(col) {
    const raw = String(col ?? "");
    const cleaned = raw.replace(/^(?:status\s*(?:-|::|:|\/)\s*)/i, "").trim() || raw;
    const label = cleaned === cleaned.toUpperCase() && cleaned.length > 3
      ? cleaned.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
      : cleaned;
    const low = raw.toLowerCase();
    const tone = /block|reject|fail|hold|stuck/.test(low) ? "blocked"
      : /done|close|resolv|merg|complete|ship/.test(low) ? "done"
      : /assign|progress|doing|active|review|test|qa|wip/.test(low) ? "active"
      : "idle";
    return { label, tone };
  }

  /** The scope of a scoped label, as written ("status::doing" → "status",
   *  "STATUS - ON HOLD" → "STATUS", "workflow/ready" → "workflow"); "" for
   *  a plain one. A bare hyphen is part of a name ("front-end"). */
  function labelScope(label) {
    const m = /^(.+?)(?:\s*::\s*|\s*:\s*|\s+-\s+|\s*\/\s*)\S/.exec(String(label ?? ""));
    return m ? m[1].trim() : "";
  }
  const FLOW_SCOPES = ["status", "state", "stage", "workflow", "column", "board"];

  /** The labels that would finish a board in one step: those sharing the
   *  scope of a column already picked, or, with no scoped column yet, a
   *  workflow scope the tracker holds at least two labels of. `labels` are
   *  the tracker's choices (`{ value }`), `chosen` the picked columns.
   *  `{ scope, labels }` (the scope as its first label writes it, the
   *  labels in the tracker's order, without the picked ones), or `null`. */
  function columnSuggestion(labels, chosen) {
    const values = labels.map(o => o.value);
    const low = v => labelScope(v).toLowerCase();
    const want = chosen.map(low).find(Boolean)
      ?? FLOW_SCOPES.find(s => values.filter(v => low(v) === s).length > 1);
    if (!want) return null;
    const rest = values.filter(v => low(v) === want && !chosen.includes(v));
    return rest.length ? { scope: labelScope(rest[0]), labels: rest } : null;
  }
  // ── Filter & Search helpers ──────────────────────────────────────────────
  function filterPeople(items, kind, query) {
    const counts = new Map();
    let unassigned = 0;
    for (const it of items ?? []) {
      const people = kind === "mrs" ? (it.author ? [it.author] : []) : (it.assignees ?? []);
      if (!people.length) unassigned++;
      for (const p of people) counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    const people = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const needle = (query || "").trim().toLowerCase();
    const filteredPeople = needle ? people.filter(([name]) => name.toLowerCase().includes(needle)) : people;
    return { people, filteredPeople, unassigned, needle };
  }

  function filterLabels(items, columns, query) {
    const colSet = new Set(columns ?? []);
    const counts = new Map();
    for (const it of items ?? []) {
      for (const l of it.labels ?? []) {
        if (!colSet.has(l)) counts.set(l, (counts.get(l) ?? 0) + 1);
      }
    }
    const labels = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const needle = (query || "").trim().toLowerCase();
    const filteredLabels = needle ? labels.filter(([name]) => name.toLowerCase().includes(needle)) : labels;
    return { labels, filteredLabels, needle };
  }

  function filterViews(views, query) {
    const list = views ?? [];
    const needle = (query || "").trim().toLowerCase();
    const filteredViews = needle
      ? list.filter(v => `${v.name} ${v.kind}`.toLowerCase().includes(needle))
      : list;
    return { filteredViews, needle, showSearch: list.length > 5 };
  }

  const api = { KINDS, kinds, whoOptions, migrate, resolve, validateView, choiceRequests, parseChoices, loadChoices, columnMeta, columnSuggestion, filterPeople, filterLabels, filterViews };
  if (typeof window !== "undefined") window.OMP_WORK_VIEWS = api;
  if (typeof module !== "undefined") module.exports = api;
})();


;/* app/work-review.js */
/* ═════════════════════════════════════════════════════════════════════
   app/work-review.js — GitLab merge requests and pipelines for the Work
   panel (fork). Pure like work-adapters.js, whose GitLab transport
   (`glab api` or a token over HTTPS) it reuses; `run` is injected.

   MR:       { id: "<project_id>:<iid>", key: "repo!iid", title, body, author,
               reviewers[], draft, conflicts, status, tone, source, target,
               sha, labels[], url, updatedAt, pipeline, raw }
   Pipeline: { id: "<project_id>:<id>", key: "#id", status, tone, ref, sha,
               source, user, url, updatedAt, raw }

   Writes: comment, approve / unapprove and merge, each pinned to the HEAD
   the user saw (`sha`), so a push in between makes GitLab refuse instead
   of acting on unseen commits; retry a pipeline. No auto-merge, no cancel.
   ═════════════════════════════════════════════════════════════════════ */
(function () {
  const enc = encodeURIComponent;
  const req = (v, method, path, fields) => window.OMP_WORK.PLATFORMS.gitlab.req(v, method, path, fields);
  const json = text => window.OMP_WORK.parseJson(text);
  const repoOf = (full, fallback) => String(full ?? "").split("/").pop() || fallback;
  const base = v => `${v.scope === "group" ? "groups" : "projects"}/${enc(v.project)}`;
  const mrPath = id => { const [p, i] = String(id).split(":"); return `projects/${p}/merge_requests/${i}`; };
  const pipePath = id => { const [p, i] = String(id).split(":"); return `projects/${p}/pipelines/${i}`; };

  // detailed_merge_status → words and a tone (ok / warn / bad / idle).
  const MERGE = {
    mergeable: ["ready", "ok"], ci_still_running: ["CI running", "warn"], ci_must_pass: ["CI must pass", "bad"],
    not_approved: ["needs approval", "warn"], conflict: ["conflict", "bad"], draft_status: ["draft", "idle"],
    discussions_not_resolved: ["open threads", "warn"], need_rebase: ["needs rebase", "bad"], checking: ["checking", "idle"],
    unchecked: ["checking", "idle"], blocked_status: ["blocked", "bad"], requested_changes: ["changes requested", "bad"],
    jira_association_missing: ["needs Jira key", "warn"], not_open: ["closed", "idle"],
  };
  const PIPE = { success: "ok", failed: "bad", canceled: "idle", skipped: "idle", manual: "idle",
    running: "warn", pending: "warn", created: "warn", preparing: "warn", waiting_for_resource: "warn", scheduled: "warn" };
  const pipeTone = s => PIPE[s] ?? "idle";

  function parseMr(it) {
    const status = it.detailed_merge_status ?? it.merge_status ?? "";
    const [label, tone] = it.state === "merged" ? ["merged", "ok"] : MERGE[status] ?? [status.replace(/_/g, " "), "idle"];
    const hp = it.head_pipeline;
    return {
      id: `${it.project_id}:${it.iid}`, key: repoOf(it.references?.full, `!${it.iid}`),
      title: it.title ?? "", body: it.description ?? "", state: it.state, author: it.author?.username ?? "",
      reviewers: (it.reviewers ?? []).map(r => r.username), draft: !!it.draft, conflicts: !!it.has_conflicts,
      status, statusLabel: label, tone, source: it.source_branch, target: it.target_branch, sha: it.sha,
      labels: it.labels ?? [], url: it.web_url, updatedAt: it.updated_at,
      pipeline: hp ? { id: `${hp.project_id ?? it.project_id}:${hp.id}`, status: hp.status, tone: pipeTone(hp.status), url: hp.web_url } : null,
      raw: it,
    };
  }

  function parsePipe(it) {
    const mr = /^refs\/merge-requests\/(\d+)\/head$/.exec(it.ref ?? "");
    return {
      id: `${it.project_id}:${it.id}`, key: `#${it.id}`, status: it.status, tone: pipeTone(it.status),
      ref: mr ? `!${mr[1]}` : it.ref ?? "", sha: String(it.sha ?? "").slice(0, 8), source: it.source ?? "",
      user: it.user?.username ?? "", url: it.web_url, updatedAt: it.updated_at, raw: it,
    };
  }

  const parseJob = it => ({ id: it.id, name: it.name, stage: it.stage, status: it.status, tone: pipeTone(it.status),
    duration: it.duration, url: it.web_url });

  /** Requests listing a view's MRs. `me`: the signed-in username ("To review"). */
  function mrLists(v, me) {
    const p = `${base(v)}/merge_requests?state=opened&per_page=100&order_by=updated_at`;
    if (v.who === "mine") return [req(v, "GET", `${p}&scope=created_by_me`)];
    if (v.who === "review") return [req(v, "GET", `${p}&scope=all&reviewer_username=${enc(me)}`)];
    if (v.who === "team") return window.OMP_WORK.members(v).map(u => req(v, "GET", `${p}&scope=all&author_username=${enc(u)}`));
    return [req(v, "GET", `${p}&scope=all`)];
  }
  const pipeList = v => req(v, "GET", `projects/${enc(v.project)}/pipelines?per_page=50&order_by=id&sort=desc${v.branch ? `&ref=${enc(v.branch)}` : ""}`);

  /** Stage order as the pipeline runs: first appearance by job id. */
  function stages(jobs) {
    const order = [];
    for (const j of [...jobs].sort((a, b) => a.id - b.id)) {
      let s = order.find(x => x.name === j.stage);
      if (!s) order.push((s = { name: j.stage, jobs: [] }));
      s.jobs.push(j);
    }
    return order;
  }

  function client(v, run) {
    let me = null;
    const get = async r => json(await run(r));
    return {
      async list() {
        if (v.kind === "pipelines") return (await get(pipeList(v))).map(parsePipe);
        if (v.who === "review" && !me) me = (await get(req(v, "GET", "user"))).username;
        const seen = new Map();
        for (const page of await Promise.all(mrLists(v, me).map(get))) for (const it of page) { const m = parseMr(it); seen.set(m.id, m); }
        return [...seen.values()].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
      },
      getMr: async id => parseMr(await get(req(v, "GET", mrPath(id)))),
      async approvals(id) {
        const a = await get(req(v, "GET", `${mrPath(id)}/approvals`));
        return { by: (a.approved_by ?? []).map(x => x.user?.username), left: a.approvals_left ?? 0,
          mine: !!a.user_has_approved, can: !!a.user_can_approve };
      },
      approve: async m => { await get(req(v, "POST", `${mrPath(m.id)}/approve`, { sha: m.sha })); },
      unapprove: async m => { await get(req(v, "POST", `${mrPath(m.id)}/unapprove`)); },
      merge: async m => parseMr(await get(req(v, "PUT", `${mrPath(m.id)}/merge`, { sha: m.sha }))),
      comment: async (m, body) => { await get(req(v, "POST", `${mrPath(m.id)}/notes`, { body })); },
      // shortcut: first 100 threads only, page on when an MR outgrows it.
      notes: async id => window.OMP_WORK.parseDiscussions(await get(req(v, "GET", `${mrPath(id)}/discussions?per_page=100`))),
      jobs: async id => (await get(req(v, "GET", `${pipePath(id)}/jobs?per_page=100`))).map(parseJob),
      retry: async id => parsePipe(await get(req(v, "POST", `${pipePath(id)}/retry`))),
    };
  }

  const api = { parseMr, parsePipe, parseJob, mrLists, pipeList, stages, client };
  if (typeof window !== "undefined") window.OMP_WORK_REVIEW = api;
  if (typeof module !== "undefined") module.exports = api;
})();


;(function(){
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t["return"] || t["return"](); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* core/10-core.js */
/* Work page, core: transport, saved views, the issue model and small helpers.
   Read-only: every request here is a GET (or a Linear GraphQL query). The data
   adapters (window.OMP_WORK*) come from omp-desktop; the controller refuses
   anything that writes. */
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useLayoutEffect = _React.useLayoutEffect,
  useMemo = _React.useMemo,
  useRef = _React.useRef,
  useCallback = _React.useCallback;
var invoke = function invoke(cmd, args) {
  return window.__cdxTabs.invoke(cmd, args || {});
};
/** The UI text in Codex's language (app/i18n.js). Call while rendering, never cache the result:
 *  the panel remounts when the language changes, but loaded data stays in the cache. */
var tx = function tx(text, vars) {
  return window.OMP_TR ? window.OMP_TR(text, vars) : text;
};
/** The BCP 47 tag dates and numbers are formatted with. */
var intlLocale = function intlLocale() {
  var _window$OMP_I18N, _window$OMP_I18N2;
  return ((_window$OMP_I18N = window.OMP_I18N) === null || _window$OMP_I18N === void 0 ? void 0 : _window$OMP_I18N.locale) === "vi" ? "vi-VN" : ((_window$OMP_I18N2 = window.OMP_I18N) === null || _window$OMP_I18N2 === void 0 ? void 0 : _window$OMP_I18N2.locale) || undefined;
};
var WRITE_ARGS = new Set(["-X", "--method", "-f", "-F", "--field", "--raw-field", "--input"]);
/** True when a request built by the adapters only reads. */
function readsOnly(req) {
  var _req$args;
  if (req.kind === "cli") return ((_req$args = req.args) === null || _req$args === void 0 ? void 0 : _req$args[0]) === "api" && !req.args.some(function (a) {
    return WRITE_ARGS.has(a);
  });
  if (req.method === "GET") return true;
  // Linear speaks GraphQL over POST: queries pass, mutations do not.
  var query = "";
  try {
    var _JSON$parse$query, _req$body;
    query = String((_JSON$parse$query = JSON.parse((_req$body = req.body) !== null && _req$body !== void 0 ? _req$body : "{}").query) !== null && _JSON$parse$query !== void 0 ? _JSON$parse$query : "");
  } catch (_unused) {/* not a GraphQL body: refused below */}
  return req.method === "POST" && /^https:\/\/api\.linear\.app\//.test(req.url) && /^\s*(query\b|\{)/.test(query);
}
var run = function run(req) {
  var _req$body2;
  if (!readsOnly(req)) return Promise.reject(new Error(tx("Work is read-only here: change this in the tracker.")));
  return req.kind === "cli" ? invoke("work_cli", {
    tool: req.tool,
    args: req.args
  }) : invoke("work_http", {
    url: req.url,
    method: req.method,
    auth: req.auth,
    tokenEnv: req.tokenEnv,
    body: (_req$body2 = req.body) !== null && _req$body2 !== void 0 ? _req$body2 : null
  });
};
var getJson = /*#__PURE__*/function () {
  var _ref = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(req) {
    var _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          _t = window.OMP_WORK;
          _context.n = 1;
          return run(req);
        case 1:
          return _context.a(2, _t.parseJson.call(_t, _context.v));
      }
    }, _callee);
  }));
  return function getJson(_x) {
    return _ref.apply(this, arguments);
  };
}();
var glReq = function glReq(v, path) {
  return window.OMP_WORK.PLATFORMS.gitlab.req(v, "GET", path);
};
var enc = encodeURIComponent;

// ── Storage ────────────────────────────────────────────────────────────────
// Connections and views share omp-desktop's keys, so a view saved there shows here.
var K_CONNS = "omp.work.connections",
  K_VIEWS = "omp.work.views",
  K_ACTIVE = "omp.work.active",
  K_PREFS = "cdx.work.prefs";
var readLs = function readLs(k, d) {
  try {
    var _JSON$parse, _localStorage$getItem;
    return (_JSON$parse = JSON.parse((_localStorage$getItem = localStorage.getItem(k)) !== null && _localStorage$getItem !== void 0 ? _localStorage$getItem : "null")) !== null && _JSON$parse !== void 0 ? _JSON$parse : d;
  } catch (_unused2) {
    return d;
  }
};
var writeLs = function writeLs(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (_unused3) {/* quota: prefs are optional */}
};
function loadConfig() {
  var _m$conns, _m$views;
  var m = window.OMP_WORK_VIEWS.migrate(readLs(K_CONNS, []), readLs(K_VIEWS, null));
  return {
    conns: (_m$conns = m.conns) !== null && _m$conns !== void 0 ? _m$conns : [],
    views: (_m$views = m.views) !== null && _m$views !== void 0 ? _m$views : []
  };
}
var uid = function uid(p) {
  return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
};

// ── Time ───────────────────────────────────────────────────────────────────
var DAY = 86400000;
var startOfDay = function startOfDay(d) {
  var x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
function ago(iso) {
  var t = Date.parse(iso !== null && iso !== void 0 ? iso : "");
  if (!t) return "";
  var s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return tx("now");
  if (s < 3600) return tx("{n}m", {
    n: Math.round(s / 60)
  });
  if (s < 86400) return tx("{n}h", {
    n: Math.round(s / 3600)
  });
  if (s < 86400 * 30) return tx("{n}d", {
    n: Math.round(s / 86400)
  });
  if (s < 86400 * 365) return tx("{n}mo", {
    n: Math.round(s / (86400 * 30))
  });
  return tx("{n}y", {
    n: Math.round(s / (86400 * 365))
  });
}
var agoLong = function agoLong(iso) {
  var a = ago(iso);
  return a === tx("now") ? tx("just now") : a ? tx("{time} ago", {
    time: a
  }) : "";
};
var fmtDate = function fmtDate(d, year) {
  return new Date(d).toLocaleDateString(intlLocale(), _objectSpread({
    month: "short",
    day: "numeric"
  }, year ? {
    year: "numeric"
  } : {}));
};
var fmtFull = function fmtFull(iso) {
  return iso ? new Date(iso).toLocaleString(intlLocale(), {
    dateStyle: "medium",
    timeStyle: "short"
  }) : "";
};
/** A due date in words and how urgent it is: over | soon | later. */
function dueInfo(due, closed) {
  if (!due) return null;
  var d = startOfDay(/^\d{4}-\d\d-\d\d$/.test(due) ? "".concat(due, "T00:00:00") : due);
  var days = Math.round((d - startOfDay(new Date())) / DAY);
  var sameYear = d.getFullYear() === new Date().getFullYear();
  var label = days === 0 ? tx("Today") : days === 1 ? tx("Tomorrow") : days === -1 ? tx("Yesterday") : fmtDate(d, !sameYear);
  return {
    date: d,
    days: days,
    label: label,
    tone: closed ? "later" : days < 0 ? "over" : days <= 3 ? "soon" : "later"
  };
}
function fmtDuration(sec) {
  if (sec == null) return "";
  var s = Math.round(sec);
  if (s < 60) return "".concat(s, "s");
  if (s < 3600) return "".concat(Math.floor(s / 60), "m ").concat(String(s % 60).padStart(2, "0"), "s");
  return "".concat(Math.floor(s / 3600), "h ").concat(String(Math.floor(s % 3600 / 60)).padStart(2, "0"), "m");
}

// ── Labels ─────────────────────────────────────────────────────────────────
var SMALL = new Set(["for", "of", "the", "and", "in", "on", "to", "a"]);
/** "READY FOR QC" → "Ready for QC": shouted labels read as words, acronyms stay. */
function pretty(s) {
  s = String(s !== null && s !== void 0 ? s : "");
  if (s !== s.toUpperCase() || s.length <= 3) return s;
  return s.split(/(\s+)/).map(function (w, i) {
    if (!/(?:[A-Za-z\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0560-\u0588\u05D0-\u05EA\u05EF-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u0870-\u0887\u0889-\u088F\u08A0-\u08C9\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C5C\u0C5D\u0C60\u0C61\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDC-\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D04-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D5F-\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E86-\u0E8A\u0E8C-\u0EA3\u0EA5\u0EA7-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16F1-\u16F8\u1700-\u1711\u171F-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1878\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4C\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1C80-\u1C8A\u1C90-\u1CBA\u1CBD-\u1CBF\u1CE9-\u1CEC\u1CEE-\u1CF3\u1CF5\u1CF6\u1CFA\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2183\u2184\u2C00-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005\u3006\u3031-\u3035\u303B\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u31A0-\u31BF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6E5\uA717-\uA71F\uA722-\uA788\uA78B-\uA7DC\uA7F1-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA8FD\uA8FE\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uA9E0-\uA9E4\uA9E6-\uA9EF\uA9FA-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB69\uAB70-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDE80-\uDE9C\uDEA0-\uDED0\uDF00-\uDF1F\uDF2D-\uDF40\uDF42-\uDF49\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF]|\uD801[\uDC00-\uDC9D\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDD70-\uDD7A\uDD7C-\uDD8A\uDD8C-\uDD92\uDD94\uDD95\uDD97-\uDDA1\uDDA3-\uDDB1\uDDB3-\uDDB9\uDDBB\uDDBC\uDDC0-\uDDF3\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67\uDF80-\uDF85\uDF87-\uDFB0\uDFB2-\uDFBA]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC60-\uDC76\uDC80-\uDC9E\uDCE0-\uDCF2\uDCF4\uDCF5\uDD00-\uDD15\uDD20-\uDD39\uDD40-\uDD59\uDD80-\uDDB7\uDDBE\uDDBF\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE35\uDE60-\uDE7C\uDE80-\uDE9C\uDEC0-\uDEC7\uDEC9-\uDEE4\uDF00-\uDF35\uDF40-\uDF55\uDF60-\uDF72\uDF80-\uDF91]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2\uDD00-\uDD23\uDD4A-\uDD65\uDD6F-\uDD85\uDE80-\uDEA9\uDEB0\uDEB1\uDEC2-\uDEC7\uDF00-\uDF1C\uDF27\uDF30-\uDF45\uDF70-\uDF81\uDFB0-\uDFC4\uDFE0-\uDFF6]|\uD804[\uDC03-\uDC37\uDC71\uDC72\uDC75\uDC83-\uDCAF\uDCD0-\uDCE8\uDD03-\uDD26\uDD44\uDD47\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDDA\uDDDC\uDE00-\uDE11\uDE13-\uDE2B\uDE3F\uDE40\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61\uDF80-\uDF89\uDF8B\uDF8E\uDF90-\uDFB5\uDFB7\uDFD1\uDFD3]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC5F-\uDC61\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE80-\uDEAA\uDEB8\uDF00-\uDF1A\uDF40-\uDF46]|\uD806[\uDC00-\uDC2B\uDCA0-\uDCDF\uDCFF-\uDD06\uDD09\uDD0C-\uDD13\uDD15\uDD16\uDD18-\uDD2F\uDD3F\uDD41\uDDA0-\uDDA7\uDDAA-\uDDD0\uDDE1\uDDE3\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE89\uDE9D\uDEB0-\uDEF8\uDFC0-\uDFE0]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46\uDD60-\uDD65\uDD67\uDD68\uDD6A-\uDD89\uDD98\uDDB0-\uDDDB\uDEE0-\uDEF2\uDF02\uDF04-\uDF10\uDF12-\uDF33\uDFB0]|\uD808[\uDC00-\uDF99]|\uD809[\uDC80-\uDD43]|\uD80B[\uDF90-\uDFF0]|[\uD80C\uD80E\uD80F\uD81C-\uD822\uD840-\uD868\uD86A-\uD86D\uD86F-\uD872\uD874-\uD879\uD880-\uD883\uD885-\uD88C][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2F\uDC41-\uDC46\uDC60-\uDFFF]|\uD810[\uDC00-\uDFFA]|\uD811[\uDC00-\uDE46]|\uD818[\uDD00-\uDD1D]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDE70-\uDEBE\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDD40-\uDD6C\uDE40-\uDE7F\uDEA0-\uDEB8\uDEBB-\uDED3\uDF00-\uDF4A\uDF50\uDF93-\uDF9F\uDFE0\uDFE1\uDFE3\uDFF2\uDFF3]|\uD823[\uDC00-\uDCD5\uDCFF-\uDD1E\uDD80-\uDDF2]|\uD82B[\uDFF0-\uDFF3\uDFF5-\uDFFB\uDFFD\uDFFE]|\uD82C[\uDC00-\uDD22\uDD32\uDD50-\uDD52\uDD55\uDD64-\uDD67\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB]|\uD837[\uDF00-\uDF1E\uDF25-\uDF2A]|\uD838[\uDC30-\uDC6D\uDD00-\uDD2C\uDD37-\uDD3D\uDD4E\uDE90-\uDEAD\uDEC0-\uDEEB]|\uD839[\uDCD0-\uDCEB\uDDD0-\uDDED\uDDF0\uDEC0-\uDEDE\uDEE0-\uDEE2\uDEE4\uDEE5\uDEE7-\uDEED\uDEF0-\uDEF4\uDEFE\uDEFF\uDFE0-\uDFE6\uDFE8-\uDFEB\uDFED\uDFEE\uDFF0-\uDFFE]|\uD83A[\uDC00-\uDCC4\uDD00-\uDD43\uDD4B]|\uD83B[\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD869[\uDC00-\uDEDF\uDF00-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEAD\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0\uDFF0-\uDFFF]|\uD87B[\uDC00-\uDE5D]|\uD87E[\uDC00-\uDE1D]|\uD884[\uDC00-\uDF4A\uDF50-\uDFFF]|\uD88D[\uDC00-\uDC79])/.test(w)) return w;
    var low = w.toLowerCase();
    if (i && SMALL.has(low)) return low;
    if (w.length <= 3) return i === 0 && SMALL.has(low) ? low[0].toUpperCase() + low.slice(1) : w;
    return low[0].toUpperCase() + low.slice(1);
  }).join("");
}
/** A scoped label in its two parts: "STATUS - IN REVIEW" / "status::in review". */
function splitLabel(name) {
  var m = /^(.+?)(?:\s*::\s*|\s+-\s+)(.+)$/.exec(String(name !== null && name !== void 0 ? name : ""));
  return m ? {
    scope: m[1].trim(),
    value: m[2].trim()
  } : {
    scope: "",
    value: String(name !== null && name !== void 0 ? name : "")
  };
}
var isScope = function isScope(name, re) {
  return re.test(splitLabel(name).scope);
};
var RE_STATUS = /^(status|state|workflow)$/i,
  RE_PRIORITY = /^(priority|prio)$/i;
var KIND_ORDER = ["review", "progress", "rework", "blocked", "paused", "todo", "backlog", "done", "cancelled"];
/** What a status name means, so it gets the right glyph and place in the list. */
function statusKind(name) {
  var s = String(name !== null && name !== void 0 ? name : "").toLowerCase();
  if (/cancel|won.?t|duplicate|invalid|reject/.test(s)) return "cancelled";
  if (/block|stuck|fail/.test(s)) return "blocked";
  if (/hold|pause|wait/.test(s)) return "paused";
  if (/rework|reopen|changes/.test(s)) return "rework";
  if (/review|qc|qa|test|uat|verif|accept/.test(s)) return "review";
  if (/progress|doing|develop|active|wip|started/.test(s)) return "progress";
  if (/done|closed|complete|resolv|merged|releas|shipped/.test(s)) return "done";
  if (/backlog|intake|triage|icebox|analysis/.test(s)) return "backlog";
  return "todo";
}
var LINEAR_KIND = {
  backlog: "backlog",
  unstarted: "todo",
  started: "progress",
  completed: "done",
  canceled: "cancelled",
  triage: "backlog"
};
var PRIORITIES = [
// Getters: the name is read while rendering, so it follows the language.
{
  level: 0,
  get name() {
    return tx("Urgent");
  }
}, {
  level: 1,
  get name() {
    return tx("High");
  }
}, {
  level: 2,
  get name() {
    return tx("Medium");
  }
}, {
  level: 3,
  get name() {
    return tx("Low");
  }
}, {
  level: 4,
  get name() {
    return tx("No priority");
  }
}];
function priorityOf(labels, raw) {
  if (typeof (raw === null || raw === void 0 ? void 0 : raw.priority) === "number") return raw.priority === 0 ? 4 : Math.min(3, raw.priority - 1); // Linear: 1 urgent … 4 low
  var l = labels.find(function (x) {
    return isScope(x, RE_PRIORITY);
  });
  if (!l) return 4;
  var v = splitLabel(l).value.toLowerCase();
  var p = /^p?(\d)$/.exec(v);
  if (p) return Math.min(3, Number(p[1]));
  return /urgent|critical|blocker/.test(v) ? 0 : /high/.test(v) ? 1 : /med|normal/.test(v) ? 2 : /low/.test(v) ? 3 : 4;
}

// ── People ─────────────────────────────────────────────────────────────────
var person = function person(u) {
  var _ref2, _ref3, _u$username, _ref4, _ref5, _ref6, _u$name, _ref7, _u$avatar_url;
  return u ? {
    username: (_ref2 = (_ref3 = (_u$username = u.username) !== null && _u$username !== void 0 ? _u$username : u.login) !== null && _ref3 !== void 0 ? _ref3 : u.name) !== null && _ref2 !== void 0 ? _ref2 : "",
    name: (_ref4 = (_ref5 = (_ref6 = (_u$name = u.name) !== null && _u$name !== void 0 ? _u$name : u.displayName) !== null && _ref6 !== void 0 ? _ref6 : u.username) !== null && _ref5 !== void 0 ? _ref5 : u.login) !== null && _ref4 !== void 0 ? _ref4 : "",
    avatar: (_ref7 = (_u$avatar_url = u.avatar_url) !== null && _u$avatar_url !== void 0 ? _u$avatar_url : u.avatarUrl) !== null && _ref7 !== void 0 ? _ref7 : ""
  } : null;
};
function hue(str) {
  var h = 0;
  var _iterator = _createForOfIteratorHelper(String(str)),
    _step;
  try {
    for (_iterator.s(); !(_step = _iterator.n()).done;) {
      var c = _step.value;
      h = (h * 31 + c.charCodeAt(0)) % 360;
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
  return h;
}
var initials = function initials(name) {
  return String(name || "?").trim().split(/[\s._-]+/).filter(Boolean).slice(0, 2).map(function (w) {
    return w[0];
  }).join("").toUpperCase() || "?";
};

// ── Issue model ────────────────────────────────────────────────────────────
/** A Ticket from the adapters, read for display. `status` is the tracker's
 *  own (a status label, a Linear state) or Open / Closed. */
function readIssue(t, v) {
  var _t$raw, _raw$assignees, _raw$references$full, _raw$references, _v$project, _raw$task_completion_, _ref8, _raw$author, _ref9, _raw$due_date, _raw$start_date, _ref0, _ms$due_date, _ref1, _ms$web_url, _ref10, _raw$iid, _ref11, _raw$created_at, _ref12, _raw$closed_at, _ref13, _raw$user_notes_count, _raw$merge_requests_c, _raw$weight, _ref14, _raw$issue_type, _raw$time_stats$human, _raw$time_stats, _raw$time_stats$human2, _raw$time_stats2;
  var raw = (_t$raw = t.raw) !== null && _t$raw !== void 0 ? _t$raw : {};
  var closed = t.state === "closed";
  var statusLabel = t.labels.find(function (l) {
    return isScope(l, RE_STATUS);
  });
  var statusName, kind, statusKey;
  if (v.platform === "linear") {
    var _LINEAR_KIND$raw$stat, _raw$state;
    statusName = t.stateName || "Open";
    kind = (_LINEAR_KIND$raw$stat = LINEAR_KIND[(_raw$state = raw.state) === null || _raw$state === void 0 ? void 0 : _raw$state.type]) !== null && _LINEAR_KIND$raw$stat !== void 0 ? _LINEAR_KIND$raw$stat : statusKind(statusName);
    statusKey = statusName;
  } else if (statusLabel) {
    statusName = pretty(splitLabel(statusLabel).value);
    kind = statusKind(statusName);
    statusKey = statusLabel;
    if (closed && kind !== "done" && kind !== "cancelled") {
      statusName = "Closed";
      kind = "done";
      statusKey = "Closed";
    }
  } else if (!closed && t.column && t.column !== "Open") {
    statusName = window.OMP_WORK_VIEWS.columnMeta(t.column).label;
    kind = statusKind(statusName);
    statusKey = t.column;
  } else {
    statusName = closed ? "Closed" : "Open";
    kind = closed ? "done" : "todo";
    statusKey = statusName;
  }
  var people = ((_raw$assignees = raw.assignees) !== null && _raw$assignees !== void 0 ? _raw$assignees : raw.assignee ? [raw.assignee] : []).map(person).filter(Boolean);
  var ms = raw.milestone;
  var full = String((_raw$references$full = (_raw$references = raw.references) === null || _raw$references === void 0 ? void 0 : _raw$references.full) !== null && _raw$references$full !== void 0 ? _raw$references$full : "");
  var repo = full ? full.split("#")[0].split("/").pop() : v.platform === "github" ? String((_v$project = v.project) !== null && _v$project !== void 0 ? _v$project : "").split("/").pop() : "";
  var tasks = (_raw$task_completion_ = raw.task_completion_status) !== null && _raw$task_completion_ !== void 0 && _raw$task_completion_.count ? raw.task_completion_status : null;
  return _objectSpread(_objectSpread({}, t), {}, {
    closed: closed,
    status: {
      key: statusKey,
      name: statusName,
      kind: kind,
      label: statusLabel !== null && statusLabel !== void 0 ? statusLabel : null
    },
    priority: priorityOf(t.labels, raw),
    people: people,
    author: person((_ref8 = (_raw$author = raw.author) !== null && _raw$author !== void 0 ? _raw$author : raw.user) !== null && _ref8 !== void 0 ? _ref8 : raw.creator),
    due: (_ref9 = (_raw$due_date = raw.due_date) !== null && _raw$due_date !== void 0 ? _raw$due_date : raw.dueDate) !== null && _ref9 !== void 0 ? _ref9 : null,
    start: (_raw$start_date = raw.start_date) !== null && _raw$start_date !== void 0 ? _raw$start_date : null,
    milestone: ms ? {
      title: ms.title,
      due: (_ref0 = (_ms$due_date = ms.due_date) !== null && _ms$due_date !== void 0 ? _ms$due_date : ms.due_on) !== null && _ref0 !== void 0 ? _ref0 : null,
      url: (_ref1 = (_ms$web_url = ms.web_url) !== null && _ms$web_url !== void 0 ? _ms$web_url : ms.html_url) !== null && _ref1 !== void 0 ? _ref1 : null
    } : null,
    repo: repo,
    number: (_ref10 = (_raw$iid = raw.iid) !== null && _raw$iid !== void 0 ? _raw$iid : raw.number) !== null && _ref10 !== void 0 ? _ref10 : null,
    createdAt: (_ref11 = (_raw$created_at = raw.created_at) !== null && _raw$created_at !== void 0 ? _raw$created_at : raw.createdAt) !== null && _ref11 !== void 0 ? _ref11 : null,
    closedAt: (_ref12 = (_raw$closed_at = raw.closed_at) !== null && _raw$closed_at !== void 0 ? _raw$closed_at : raw.completedAt) !== null && _ref12 !== void 0 ? _ref12 : null,
    comments: (_ref13 = (_raw$user_notes_count = raw.user_notes_count) !== null && _raw$user_notes_count !== void 0 ? _raw$user_notes_count : raw.comments) !== null && _ref13 !== void 0 ? _ref13 : 0,
    tasks: tasks,
    mrCount: (_raw$merge_requests_c = raw.merge_requests_count) !== null && _raw$merge_requests_c !== void 0 ? _raw$merge_requests_c : 0,
    weight: (_raw$weight = raw.weight) !== null && _raw$weight !== void 0 ? _raw$weight : null,
    confidential: !!raw.confidential,
    type: String((_ref14 = (_raw$issue_type = raw.issue_type) !== null && _raw$issue_type !== void 0 ? _raw$issue_type : raw.type) !== null && _ref14 !== void 0 ? _ref14 : "issue").toLowerCase(),
    tags: t.labels.filter(function (l) {
      return l !== statusLabel && !isScope(l, RE_PRIORITY);
    }),
    timeSpent: (_raw$time_stats$human = (_raw$time_stats = raw.time_stats) === null || _raw$time_stats === void 0 ? void 0 : _raw$time_stats.human_total_time_spent) !== null && _raw$time_stats$human !== void 0 ? _raw$time_stats$human : null,
    timeEstimate: (_raw$time_stats$human2 = (_raw$time_stats2 = raw.time_stats) === null || _raw$time_stats2 === void 0 ? void 0 : _raw$time_stats2.human_time_estimate) !== null && _raw$time_stats$human2 !== void 0 ? _raw$time_stats$human2 : null
  });
}

// ── Grouping, sorting, filtering ───────────────────────────────────────────
var GROUPS = [["status", "Status"], ["priority", "Priority"], ["assignee", "Assignee"], ["project", "Project"], ["milestone", "Milestone"], ["none", "No grouping"]];
var SORTS = [["updated", "Last updated"], ["created", "Created"], ["priority", "Priority"], ["due", "Due date"], ["title", "Title"]];
var cmp = {
  updated: function updated(a, b) {
    return String(b.updatedAt).localeCompare(String(a.updatedAt));
  },
  created: function created(a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  },
  priority: function priority(a, b) {
    return a.priority - b.priority || String(b.updatedAt).localeCompare(String(a.updatedAt));
  },
  due: function due(a, b) {
    var _a$due, _b$due;
    return String((_a$due = a.due) !== null && _a$due !== void 0 ? _a$due : "9999").localeCompare(String((_b$due = b.due) !== null && _b$due !== void 0 ? _b$due : "9999"));
  },
  title: function title(a, b) {
    return a.title.localeCompare(b.title);
  }
};
/** Scopes that every label shares on enough issues to group by ("Team", "Stage"). */
function labelScopes(items) {
  var n = new Map();
  var _iterator2 = _createForOfIteratorHelper(items),
    _step2;
  try {
    for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
      var it = _step2.value;
      var _iterator3 = _createForOfIteratorHelper(new Set(it.tags.map(function (l) {
          return splitLabel(l).scope;
        }).filter(Boolean))),
        _step3;
      try {
        for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
          var _n$get;
          var s = _step3.value;
          n.set(s, ((_n$get = n.get(s)) !== null && _n$get !== void 0 ? _n$get : 0) + 1);
        }
      } catch (err) {
        _iterator3.e(err);
      } finally {
        _iterator3.f();
      }
    }
  } catch (err) {
    _iterator2.e(err);
  } finally {
    _iterator2.f();
  }
  return _toConsumableArray(n.entries()).filter(function (_ref15) {
    var _ref16 = _slicedToArray(_ref15, 2),
      c = _ref16[1];
    return c >= 2;
  }).sort(function (a, b) {
    return b[1] - a[1];
  }).map(function (_ref17) {
    var _ref18 = _slicedToArray(_ref17, 1),
      s = _ref18[0];
    return s;
  });
}
/** → [{ key, name, kind?, level?, person?, items }] in display order. */
function groupIssues(items, by, order) {
  var groups = new Map();
  var add = function add(key, meta, it) {
    var g = groups.get(key);
    if (!g) groups.set(key, g = _objectSpread(_objectSpread({
      key: key
    }, meta), {}, {
      items: []
    }));
    g.items.push(it);
  };
  var _iterator4 = _createForOfIteratorHelper(items),
    _step4;
  try {
    var _loop = function _loop() {
      var _it$milestone$title, _it$milestone, _it$milestone$title2, _it$milestone2, _it$milestone3;
      var it = _step4.value;
      if (by === "status") add(it.status.key, {
        name: tx(it.status.name),
        kind: it.status.kind,
        label: it.status.label
      }, it);else if (by === "priority") add(String(it.priority), {
        name: PRIORITIES[it.priority].name,
        level: it.priority
      }, it);else if (by === "assignee") {
        if (it.people.length) {
          var _iterator5 = _createForOfIteratorHelper(it.people),
            _step5;
          try {
            for (_iterator5.s(); !(_step5 = _iterator5.n()).done;) {
              var p = _step5.value;
              add(p.username, {
                name: p.name || p.username,
                person: p
              }, it);
            }
          } catch (err) {
            _iterator5.e(err);
          } finally {
            _iterator5.f();
          }
        } else add("", {
          name: tx("Unassigned")
        }, it);
      } else if (by === "project") add(it.repo || "", {
        name: it.repo || tx("No project")
      }, it);else if (by === "milestone") add((_it$milestone$title = (_it$milestone = it.milestone) === null || _it$milestone === void 0 ? void 0 : _it$milestone.title) !== null && _it$milestone$title !== void 0 ? _it$milestone$title : "", {
        name: (_it$milestone$title2 = (_it$milestone2 = it.milestone) === null || _it$milestone2 === void 0 ? void 0 : _it$milestone2.title) !== null && _it$milestone$title2 !== void 0 ? _it$milestone$title2 : tx("No milestone"),
        due: (_it$milestone3 = it.milestone) === null || _it$milestone3 === void 0 ? void 0 : _it$milestone3.due
      }, it);else if (by.startsWith("label:")) {
        var scope = by.slice(6),
          hit = it.tags.filter(function (l) {
            return splitLabel(l).scope === scope;
          });
        if (hit.length) {
          var _iterator6 = _createForOfIteratorHelper(hit),
            _step6;
          try {
            for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
              var l = _step6.value;
              add(l, {
                name: pretty(splitLabel(l).value),
                label: l
              }, it);
            }
          } catch (err) {
            _iterator6.e(err);
          } finally {
            _iterator6.f();
          }
        } else add("", {
          name: tx("No {scope}", {
            scope: pretty(scope).toLowerCase()
          })
        }, it);
      } else add("all", {
        name: tx("All issues")
      }, it);
    };
    for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
      _loop();
    }
  } catch (err) {
    _iterator4.e(err);
  } finally {
    _iterator4.f();
  }
  var out = _toConsumableArray(groups.values());
  if (by === "status") {
    var pos = function pos(k) {
      var i = (order !== null && order !== void 0 ? order : []).indexOf(k);
      return i === -1 ? 999 : i;
    };
    out.sort(function (a, b) {
      return (order !== null && order !== void 0 && order.length ? pos(a.key) - pos(b.key) : 0) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.name.localeCompare(b.name);
    });
  } else if (by === "priority") out.sort(function (a, b) {
    return a.level - b.level;
  });else if (by !== "none") out.sort(function (a, b) {
    return (a.key === "") - (b.key === "") || b.items.length - a.items.length || a.name.localeCompare(b.name);
  });
  return out;
}
function matchQuery(q) {
  var words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  for (var _len = arguments.length, fields = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
    fields[_key - 1] = arguments[_key];
  }
  var hay = fields.filter(Boolean).join(" ").toLowerCase();
  return words.every(function (w) {
    return hay.includes(w);
  });
}

// ── Markdown ───────────────────────────────────────────────────────────────
var MD_TAGS = new Set(["p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "blockquote", "pre", "code", "em", "strong", "del", "s", "a", "img", "table", "thead", "tbody", "tr", "th", "td", "input", "span", "div", "details", "summary", "sup", "sub", "kbd", "b", "i", "u", "mark"]);
var MD_DROP = new Set(["script", "style", "iframe", "object", "embed", "form", "link", "meta", "svg", "math", "template", "noscript", "video", "audio"]);
/** Where a tracker reference written in prose points: `#12`, `!7`, `sibling#12`, `group/project#12`.
 *  `base` is the web URL of the item the text belongs to. GitLab and GitHub only. */
function refUrl(ref, base) {
  var m = /^([\w.-]+(?:\/[\w.-]+)*)?([#!])(\d+)$/.exec(ref);
  var u;
  try {
    u = new URL(base);
  } catch (_unused4) {
    return null;
  }
  if (!m) return null;
  var _m = _slicedToArray(m, 4),
    path = _m[1],
    sigil = _m[2],
    n = _m[3];
  if (u.hostname === "github.com") {
    var _own = u.pathname.split("/").slice(1, 3);
    var repo = !path ? _own.join("/") : path.includes("/") ? path : "".concat(_own[0], "/").concat(path);
    return sigil === "#" && repo.split("/").length === 2 ? "".concat(u.origin, "/").concat(repo, "/issues/").concat(n) : null;
  }
  var at = u.pathname.indexOf("/-/");
  if (at < 0) return null;
  var own = u.pathname.slice(1, at);
  var project = !path ? own : path.includes("/") ? path : "".concat(own.split("/").slice(0, -1).join("/"), "/").concat(path);
  return "".concat(u.origin, "/").concat(project, "/-/").concat(sigil === "!" ? "merge_requests" : "issues", "/").concat(n);
}
var REF_RE = /(^|[\s(\[,;:])((?:[\w.-]+(?:\/[\w.-]+)*)?[#!]\d+)(?=$|[\s)\].,;:!?])/g;
/** Turn references in plain text into links. Text inside links and code is left alone. */
function linkRefs(doc, base) {
  var tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, {
    acceptNode: function acceptNode(n) {
      return n.parentElement.closest("a, code, pre") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    }
  });
  var nodes = [];
  while (tw.nextNode()) nodes.push(tw.currentNode);
  for (var _i = 0, _nodes = nodes; _i < _nodes.length; _i++) {
    var node = _nodes[_i];
    var text = node.nodeValue;
    var last = 0,
      out = null;
    REF_RE.lastIndex = 0;
    for (var m; m = REF_RE.exec(text);) {
      var href = refUrl(m[2], base);
      if (!href) continue;
      var start = m.index + m[1].length;
      out !== null && out !== void 0 ? out : out = doc.createDocumentFragment();
      out.append(text.slice(last, start));
      var a = doc.createElement("a");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.className = "wk-ref";
      a.textContent = m[2];
      out.append(a);
      last = start + m[2].length;
    }
    if (out) {
      out.append(text.slice(last));
      node.replaceWith(out);
    }
  }
}

/** Markdown → safe HTML: an allow-list of tags and attributes, http(s) links only.
 *  `base`: the item's web URL, so tracker-relative links and uploads resolve. */
function renderMarkdown(src, base) {
  if (!src) return "";
  var html;
  try {
    html = window.marked.parse(String(src), {
      gfm: true,
      breaks: true,
      async: false
    });
  } catch (_unused5) {
    return "";
  }
  var doc = new DOMParser().parseFromString("<body>".concat(html, "</body>"), "text/html");
  var abs = function abs(href) {
    try {
      var u = new URL(href, base || "https://invalid.invalid/");
      return /^https?:$/.test(u.protocol) && u.hostname !== "invalid.invalid" ? u.href : null;
    } catch (_unused6) {
      return null;
    }
  };
  var _walk = function walk(node) {
    for (var _i2 = 0, _arr = _toConsumableArray(node.children); _i2 < _arr.length; _i2++) {
      var _el$getAttribute3;
      var el = _arr[_i2];
      var tag = el.tagName.toLowerCase();
      if (MD_DROP.has(tag)) {
        el.remove();
        continue;
      }
      _walk(el);
      if (!MD_TAGS.has(tag)) {
        el.replaceWith.apply(el, _toConsumableArray(el.childNodes));
        continue;
      }
      var keep = {};
      if (tag === "a") {
        var _el$getAttribute;
        var h = abs((_el$getAttribute = el.getAttribute("href")) !== null && _el$getAttribute !== void 0 ? _el$getAttribute : "");
        if (h) {
          keep.href = h;
          keep.target = "_blank";
          keep.rel = "noopener noreferrer";
        }
      }
      if (tag === "img") {
        var _el$getAttribute2;
        // Uploads sit behind the tracker's sign-in, which this window does not have: link to them instead.
        var _h = abs((_el$getAttribute2 = el.getAttribute("src")) !== null && _el$getAttribute2 !== void 0 ? _el$getAttribute2 : "");
        var a = doc.createElement("a");
        a.textContent = el.getAttribute("alt") || "image";
        a.className = "wk-md-img";
        if (_h) {
          a.href = _h;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        el.replaceWith(a);
        continue;
      }
      if (tag === "input") {
        if (el.getAttribute("type") !== "checkbox") {
          el.remove();
          continue;
        }
        keep.type = "checkbox";
        keep.disabled = "";
        if (el.hasAttribute("checked")) keep.checked = "";
      }
      if ((tag === "td" || tag === "th") && /^(left|right|center)$/.test((_el$getAttribute3 = el.getAttribute("align")) !== null && _el$getAttribute3 !== void 0 ? _el$getAttribute3 : "")) keep.align = el.getAttribute("align");
      if (tag === "code" && /^language-[\w-]+$/.test(el.className)) keep["class"] = el.className;
      if (tag === "details" && el.hasAttribute("open")) keep.open = "";
      for (var _i3 = 0, _arr2 = _toConsumableArray(el.attributes); _i3 < _arr2.length; _i3++) {
        var _a = _arr2[_i3];
        el.removeAttribute(_a.name);
      }
      for (var _i4 = 0, _Object$entries = Object.entries(keep); _i4 < _Object$entries.length; _i4++) {
        var _Object$entries$_i = _slicedToArray(_Object$entries[_i4], 2),
          k = _Object$entries$_i[0],
          val = _Object$entries$_i[1];
        el.setAttribute(k, val);
      }
    }
  };
  _walk(doc.body);
  if (base) linkRefs(doc, base);
  return doc.body.innerHTML;
}

// ── Links ──────────────────────────────────────────────────────────────────
/** Open a link: Codex's built-in browser by default, the system browser when asked. */
function openUrl(url, external) {
  var _window$__cdxTabs$sho, _window$__cdxTabs;
  if (!/^https?:\/\//.test(url !== null && url !== void 0 ? url : "")) return;
  // If the system browser cannot start, the link still opens (in Codex's) and the reason is logged.
  if (external) {
    invoke("open_url_external", {
      url: url
    })["catch"](function (e) {
      console.warn("[work]", e.message);
      openUrl(url, false);
    });
    return;
  }
  (_window$__cdxTabs$sho = (_window$__cdxTabs = window.__cdxTabs).showBrowser) === null || _window$__cdxTabs$sho === void 0 || _window$__cdxTabs$sho.call(_window$__cdxTabs); // Work makes room for Codex's browser pane
  var a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
var copyText = function copyText(text) {
  var _navigator$clipboard;
  return (_navigator$clipboard = navigator.clipboard) === null || _navigator$clipboard === void 0 ? void 0 : _navigator$clipboard.writeText(text)["catch"](function () {});
};

// ── Views ──────────────────────────────────────────────────────────────────
var viewKey = function viewKey(v) {
  return v ? "view:".concat(v.id, ":").concat(JSON.stringify([v.connId, v.platform, v.via, v.host, v.kind, v.project, v.scope, v.who, v.members, v.columns, v.team, v.branch])) : "";
};
/** A merge request as the MR list and its detail page read it. */
function readMr(m) {
  var _m$raw, _raw$reviewers, _raw$references$full2, _raw$references2, _raw$user_notes_count2, _raw$milestone$title, _raw$milestone;
  var raw = (_m$raw = m.raw) !== null && _m$raw !== void 0 ? _m$raw : {};
  return _objectSpread(_objectSpread({}, m), {}, {
    authorP: person(raw.author),
    reviewerPs: ((_raw$reviewers = raw.reviewers) !== null && _raw$reviewers !== void 0 ? _raw$reviewers : []).map(person).filter(Boolean),
    repo: String((_raw$references$full2 = (_raw$references2 = raw.references) === null || _raw$references2 === void 0 ? void 0 : _raw$references2.full) !== null && _raw$references$full2 !== void 0 ? _raw$references$full2 : "").split("!")[0].split("/").pop(),
    number: raw.iid,
    comments: (_raw$user_notes_count2 = raw.user_notes_count) !== null && _raw$user_notes_count2 !== void 0 ? _raw$user_notes_count2 : 0,
    createdAt: raw.created_at,
    milestone: (_raw$milestone$title = (_raw$milestone = raw.milestone) === null || _raw$milestone === void 0 ? void 0 : _raw$milestone.title) !== null && _raw$milestone$title !== void 0 ? _raw$milestone$title : null,
    tags: m.labels.filter(function (l) {
      return !isScope(l, RE_STATUS);
    }),
    group: m.draft ? "Draft" : pretty(m.statusLabel || "open").replace(/^./, function (c) {
      return c.toUpperCase();
    })
  });
}
function loadView(_x2) {
  return _loadView.apply(this, arguments);
}
/** GitLab paths drop Vietnamese diacritics ("hi-u-su-t"); a group view shows each project by its real name instead. */
function _loadView() {
  _loadView = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(v) {
    var _yield$Promise$all, _yield$Promise$all2, list, _names, items, _yield$Promise$all3, _yield$Promise$all4, names;
    return _regenerator().w(function (_context3) {
      while (1) switch (_context3.n) {
        case 0:
          if (!(v.kind === "issues")) {
            _context3.n = 2;
            break;
          }
          _context3.n = 1;
          return Promise.all([window.OMP_WORK.client(v, run).list(), projectNames(v)]);
        case 1:
          _yield$Promise$all = _context3.v;
          _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
          list = _yield$Promise$all2[0];
          _names = _yield$Promise$all2[1];
          return _context3.a(2, list.map(function (t) {
            return named(readIssue(t, v), t.raw, _names);
          }));
        case 2:
          _context3.n = 3;
          return window.OMP_WORK_REVIEW.client(v, run).list();
        case 3:
          items = _context3.v;
          if (!(v.kind !== "mrs")) {
            _context3.n = 4;
            break;
          }
          return _context3.a(2, items);
        case 4:
          _context3.n = 5;
          return Promise.all([projectNames(v), v.platform === "gitlab" ? attachPipelines(v, items) : null]);
        case 5:
          _yield$Promise$all3 = _context3.v;
          _yield$Promise$all4 = _slicedToArray(_yield$Promise$all3, 1);
          names = _yield$Promise$all4[0];
          return _context3.a(2, items.map(function (m) {
            return named(readMr(m), m.raw, names);
          }));
      }
    }, _callee3);
  }));
  return _loadView.apply(this, arguments);
}
var _projNames = new Map();
function projectNames(v) {
  if (v.platform !== "gitlab" || v.scope !== "group" || !v.project) return Promise.resolve(new Map());
  var k = "".concat(v.connId, "|").concat(v.project);
  if (!_projNames.has(k)) {
    _projNames.set(k, getJson(glReq(v, "groups/".concat(enc(v.project), "/projects?include_subgroups=true&simple=true&per_page=100"))).then(function (ps) {
      return new Map(ps.map(function (p) {
        return [p.id, String(p.name).trim()];
      }));
    })["catch"](function () {
      _projNames["delete"](k);
      return new Map();
    }));
  }
  return _projNames.get(k);
}
var named = function named(it, raw, names) {
  var n = names.get(raw === null || raw === void 0 ? void 0 : raw.project_id);
  return n ? _objectSpread(_objectSpread({}, it), {}, {
    repo: n,
    repoPath: it.repo
  }) : it;
};
/** GitLab's MR list carries no pipeline: match each MR's head commit against its project's recent pipelines.
 *  One request per project, the six busiest only; a failure leaves the list without CI marks. */
function attachPipelines(_x3, _x4) {
  return _attachPipelines.apply(this, arguments);
}
/** Where the view lives in the tracker's own UI. */
function _attachPipelines() {
  _attachPipelines = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5(v, mrs) {
    var count, _iterator8, _step8, _count$get, m, pid, pids;
    return _regenerator().w(function (_context5) {
      while (1) switch (_context5.n) {
        case 0:
          count = new Map();
          _iterator8 = _createForOfIteratorHelper(mrs);
          try {
            for (_iterator8.s(); !(_step8 = _iterator8.n()).done;) {
              m = _step8.value;
              pid = m.raw.project_id;
              count.set(pid, ((_count$get = count.get(pid)) !== null && _count$get !== void 0 ? _count$get : 0) + 1);
            }
          } catch (err) {
            _iterator8.e(err);
          } finally {
            _iterator8.f();
          }
          pids = _toConsumableArray(count.entries()).sort(function (a, b) {
            return b[1] - a[1];
          }).slice(0, 6).map(function (_ref43) {
            var _ref44 = _slicedToArray(_ref43, 1),
              pid = _ref44[0];
            return pid;
          });
          _context5.n = 1;
          return Promise.all(pids.map(/*#__PURE__*/function () {
            var _ref45 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(pid) {
              var pipes, bySha, _iterator9, _step9, p, _iterator0, _step0, m, _p, x, _t3;
              return _regenerator().w(function (_context4) {
                while (1) switch (_context4.p = _context4.n) {
                  case 0:
                    _context4.p = 0;
                    _context4.n = 1;
                    return getJson(glReq(v, "projects/".concat(pid, "/pipelines?per_page=100&order_by=id&sort=desc")));
                  case 1:
                    pipes = _context4.v;
                    _context4.n = 3;
                    break;
                  case 2:
                    _context4.p = 2;
                    _t3 = _context4.v;
                    return _context4.a(2);
                  case 3:
                    bySha = new Map();
                    _iterator9 = _createForOfIteratorHelper(pipes);
                    try {
                      for (_iterator9.s(); !(_step9 = _iterator9.n()).done;) {
                        p = _step9.value;
                        if (!bySha.has(p.sha)) bySha.set(p.sha, p);
                      } // newest first
                    } catch (err) {
                      _iterator9.e(err);
                    } finally {
                      _iterator9.f();
                    }
                    _iterator0 = _createForOfIteratorHelper(mrs);
                    try {
                      for (_iterator0.s(); !(_step0 = _iterator0.n()).done;) {
                        m = _step0.value;
                        _p = m.raw.project_id === pid && !m.pipeline ? bySha.get(m.sha) : null;
                        if (_p) {
                          x = window.OMP_WORK_REVIEW.parsePipe(_objectSpread(_objectSpread({}, _p), {}, {
                            project_id: pid
                          }));
                          m.pipeline = {
                            id: x.id,
                            status: x.status,
                            tone: x.tone,
                            url: x.url
                          };
                        }
                      }
                    } catch (err) {
                      _iterator0.e(err);
                    } finally {
                      _iterator0.f();
                    }
                  case 4:
                    return _context4.a(2);
                }
              }, _callee4, null, [[0, 2]]);
            }));
            return function (_x8) {
              return _ref45.apply(this, arguments);
            };
          }()));
        case 1:
          return _context5.a(2);
      }
    }, _callee5);
  }));
  return _attachPipelines.apply(this, arguments);
}
function trackerUrl(v) {
  if (v.platform === "gitlab" && v.project) {
    var page = v.kind === "issues" ? "issues" : v.kind === "mrs" ? "merge_requests" : "pipelines";
    return "https://".concat(v.host || "gitlab.com", "/").concat(v.scope === "group" ? "groups/" : "").concat(v.project, "/-/").concat(page);
  }
  if (v.platform === "github" && v.project) return "https://github.com/".concat(v.project, "/issues");
  if (v.platform === "linear") return "https://linear.app/";
  return null;
}
/** Label name → colour, as the tracker defines them. */
function loadLabelColors(_x5) {
  return _loadLabelColors.apply(this, arguments);
} // ── Loading ────────────────────────────────────────────────────────────────
function _loadLabelColors() {
  _loadLabelColors = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee6(v) {
    var out, _iterator1, _step1, l, _iterator10, _step10, _l, _t4, _t5;
    return _regenerator().w(function (_context6) {
      while (1) switch (_context6.n) {
        case 0:
          out = new Map();
          if (!(v.platform === "gitlab" && v.project)) {
            _context6.n = 2;
            break;
          }
          _t4 = _createForOfIteratorHelper;
          _context6.n = 1;
          return getJson(glReq(v, "".concat(v.scope === "group" ? "groups" : "projects", "/").concat(enc(v.project), "/labels?per_page=100")));
        case 1:
          _iterator1 = _t4(_context6.v);
          try {
            for (_iterator1.s(); !(_step1 = _iterator1.n()).done;) {
              l = _step1.value;
              out.set(l.name, l.color);
            }
          } catch (err) {
            _iterator1.e(err);
          } finally {
            _iterator1.f();
          }
          _context6.n = 4;
          break;
        case 2:
          if (!(v.platform === "github" && v.project)) {
            _context6.n = 4;
            break;
          }
          _t5 = _createForOfIteratorHelper;
          _context6.n = 3;
          return getJson(window.OMP_WORK.PLATFORMS.github.req(v, "GET", "repos/".concat(v.project, "/labels?per_page=100")));
        case 3:
          _iterator10 = _t5(_context6.v);
          try {
            for (_iterator10.s(); !(_step10 = _iterator10.n()).done;) {
              _l = _step10.value;
              out.set(_l.name, "#".concat(_l.color));
            }
          } catch (err) {
            _iterator10.e(err);
          } finally {
            _iterator10.f();
          }
        case 4:
          return _context6.a(2, out);
      }
    }, _callee6);
  }));
  return _loadLabelColors.apply(this, arguments);
}
var _cache = new Map(); // key → { value, at }
var _subs = new Set();
var _put = function _put(key, value) {
  _cache.set(key, {
    value: value,
    at: Date.now()
  });
  var _iterator7 = _createForOfIteratorHelper(_subs),
    _step7;
  try {
    for (_iterator7.s(); !(_step7 = _iterator7.n()).done;) {
      var f = _step7.value;
      f();
    }
  } catch (err) {
    _iterator7.e(err);
  } finally {
    _iterator7.f();
  }
};
var _subscribe = function _subscribe(f) {
  _subs.add(f);
  return function () {
    return _subs["delete"](f);
  };
};
/** What is cached under `key` right now (re-renders when the cache changes). */
var useCached = function useCached(key) {
  return React.useSyncExternalStore(_subscribe, function () {
    var _cache$get$value, _cache$get;
    return (_cache$get$value = (_cache$get = _cache.get(key)) === null || _cache$get === void 0 ? void 0 : _cache$get.value) !== null && _cache$get$value !== void 0 ? _cache$get$value : null;
  });
};
/** Load into the cache without a component, unless it is already there. */
function prefetch(_x6, _x7) {
  return _prefetch.apply(this, arguments);
}
/** Stale-while-revalidate: shows what was loaded last, then refreshes.
 *  `load` must be stable for a given key. `every`: refresh interval (ms). */
function _prefetch() {
  _prefetch = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee7(key, load) {
    var _t6, _t7, _t8;
    return _regenerator().w(function (_context7) {
      while (1) switch (_context7.p = _context7.n) {
        case 0:
          if (!(key && !_cache.has(key))) {
            _context7.n = 4;
            break;
          }
          _context7.p = 1;
          _t6 = _put;
          _t7 = key;
          _context7.n = 2;
          return load();
        case 2:
          _t6(_t7, _context7.v);
          _context7.n = 4;
          break;
        case 3:
          _context7.p = 3;
          _t8 = _context7.v;
        case 4:
          return _context7.a(2);
      }
    }, _callee7, null, [[1, 3]]);
  }));
  return _prefetch.apply(this, arguments);
}
function useLoad(key, load, every) {
  var fresh = function fresh(k) {
    var _cache$get$value2, _cache$get2, _cache$get$at, _cache$get3;
    return {
      key: k,
      value: (_cache$get$value2 = (_cache$get2 = _cache.get(k)) === null || _cache$get2 === void 0 ? void 0 : _cache$get2.value) !== null && _cache$get$value2 !== void 0 ? _cache$get$value2 : null,
      at: (_cache$get$at = (_cache$get3 = _cache.get(k)) === null || _cache$get3 === void 0 ? void 0 : _cache$get3.at) !== null && _cache$get$at !== void 0 ? _cache$get$at : 0,
      loading: !!k,
      error: null
    };
  };
  var _useState = useState(function () {
      return fresh(key);
    }),
    _useState2 = _slicedToArray(_useState, 2),
    held = _useState2[0],
    setSt = _useState2[1];
  // The render in which the key changes must not hand out the old key's value (a list of another kind).
  var st = held.key === key ? held : fresh(key);
  var seq = useRef(0);
  var fn = useRef(load);
  fn.current = load;
  var reload = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
    var my, value, _t2;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.p = _context2.n) {
        case 0:
          if (key) {
            _context2.n = 1;
            break;
          }
          return _context2.a(2);
        case 1:
          my = ++seq.current;
          setSt(function (s) {
            return _objectSpread(_objectSpread({}, s.key === key ? s : fresh(key)), {}, {
              loading: true
            });
          });
          _context2.p = 2;
          _context2.n = 3;
          return fn.current();
        case 3:
          value = _context2.v;
          _put(key, value);
          if (my === seq.current) setSt({
            key: key,
            value: value,
            at: Date.now(),
            loading: false,
            error: null
          });
          _context2.n = 5;
          break;
        case 4:
          _context2.p = 4;
          _t2 = _context2.v;
          if (my === seq.current) setSt(function (s) {
            var _e$message;
            return _objectSpread(_objectSpread({}, s.key === key ? s : fresh(key)), {}, {
              loading: false,
              error: String((_e$message = _t2 === null || _t2 === void 0 ? void 0 : _t2.message) !== null && _e$message !== void 0 ? _e$message : _t2)
            });
          });
        case 5:
          return _context2.a(2);
      }
    }, _callee2, null, [[2, 4]]);
  })), [key]);
  useEffect(function () {
    seq.current++;
    setSt(fresh(key));
    if (!key) return undefined;
    reload();
    if (!every) return undefined;
    // Only while the page is on screen: a hidden Work page does not keep calling the tracker.
    var t = setInterval(function () {
      var _document$getElementB;
      if (document.visibilityState === "visible" && (_document$getElementB = document.getElementById("cdx-work")) !== null && _document$getElementB !== void 0 && _document$getElementB.getClientRects().length) reload();
    }, every);
    return function () {
      return clearInterval(t);
    };
  }, [key, every, reload]);
  return _objectSpread(_objectSpread({}, st), {}, {
    reload: reload
  });
}

/* core/20-ui.jsx */
/* Work page, shared pieces: icons, status / priority glyphs, avatars, labels,
   menus. One stroke weight (1.5) on a 16px grid, like Codex's own icons. */
var ICONS = {
  issues: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "8",
    r: "5.75"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "8",
    r: "1.25",
    fill: "currentColor",
    stroke: "none"
  })),
  mrs: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "4",
    cy: "3.75",
    r: "1.75"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "4",
    cy: "12.25",
    r: "1.75"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12.25",
    r: "1.75"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M4 5.5v5M12 10.5V7a2.5 2.5 0 0 0-2.5-2.5H8m1.75-1.75L8 4.5l1.75 1.75"
  })),
  pipelines: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "3.25",
    cy: "8",
    r: "1.75"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12.75",
    cy: "8",
    r: "1.75"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M5 8h1.25M9.75 8H11M6.25 6.25h3.5v3.5h-3.5z"
  })),
  list: /*#__PURE__*/React.createElement("path", {
    d: "M2.75 4h10.5M2.75 8h10.5M2.75 12h10.5"
  }),
  server: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
    x: "2.75",
    y: "2.75",
    width: "10.5",
    height: "4.5",
    rx: "1.25"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2.75",
    y: "8.75",
    width: "10.5",
    height: "4.5",
    rx: "1.25"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M5.25 5h.01M5.25 11h.01"
  })),
  more: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "3.5",
    cy: "8",
    r: "1.1",
    fill: "currentColor",
    stroke: "none"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "8",
    r: "1.1",
    fill: "currentColor",
    stroke: "none"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12.5",
    cy: "8",
    r: "1.1",
    fill: "currentColor",
    stroke: "none"
  })),
  board: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
    x: "2.25",
    y: "2.75",
    width: "4.5",
    height: "10.5",
    rx: "1.25"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.25",
    y: "2.75",
    width: "4.5",
    height: "6.5",
    rx: "1.25"
  })),
  timeline: /*#__PURE__*/React.createElement("path", {
    d: "M2.5 4h6M5.5 8h8M3.5 12h5"
  }),
  search: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "7",
    cy: "7",
    r: "4.25"
  }), /*#__PURE__*/React.createElement("path", {
    d: "m10.25 10.25 3 3"
  })),
  refresh: /*#__PURE__*/React.createElement("path", {
    d: "M13.25 8a5.25 5.25 0 1 1-1.6-3.77M13.25 2.75v2.5h-2.5"
  }),
  external: /*#__PURE__*/React.createElement("path", {
    d: "M9.25 2.75h4v4M13 3 7.75 8.25M11.25 9.5v2.25a1.5 1.5 0 0 1-1.5 1.5h-5.5a1.5 1.5 0 0 1-1.5-1.5v-5.5a1.5 1.5 0 0 1 1.5-1.5H6.5"
  }),
  close: /*#__PURE__*/React.createElement("path", {
    d: "m4 4 8 8M12 4l-8 8"
  }),
  chevron: /*#__PURE__*/React.createElement("path", {
    d: "m6 4 4 4-4 4"
  }),
  down: /*#__PURE__*/React.createElement("path", {
    d: "m4 6 4 4 4-4"
  }),
  check: /*#__PURE__*/React.createElement("path", {
    d: "m3.5 8.5 3 3 6-7"
  }),
  plus: /*#__PURE__*/React.createElement("path", {
    d: "M8 3.25v9.5M3.25 8h9.5"
  }),
  link: /*#__PURE__*/React.createElement("path", {
    d: "M6.75 9.25a2.75 2.75 0 0 0 3.9 0l2-2a2.75 2.75 0 0 0-3.9-3.9l-.75.75M9.25 6.75a2.75 2.75 0 0 0-3.9 0l-2 2a2.75 2.75 0 0 0 3.9 3.9l.75-.75"
  }),
  comment: /*#__PURE__*/React.createElement("path", {
    d: "M2.75 4.25a1.5 1.5 0 0 1 1.5-1.5h7.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H7.5l-3 2.5v-2.5h-.25a1.5 1.5 0 0 1-1.5-1.5z"
  }),
  calendar: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
    x: "2.5",
    y: "3.25",
    width: "11",
    height: "10",
    rx: "1.75"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M2.5 6.5h11M5.5 1.75v2.5M10.5 1.75v2.5"
  })),
  milestone: /*#__PURE__*/React.createElement("path", {
    d: "M3.5 13.5v-11M3.5 3.25h8l-2 2.75 2 2.75h-8"
  }),
  branch: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "4.25",
    cy: "3.75",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "4.25",
    cy: "12.25",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11.75",
    cy: "5.75",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M4.25 5.25v5.5M11.75 7.25c0 2-3 2.25-5.5 2.5"
  })),
  filter: /*#__PURE__*/React.createElement("path", {
    d: "M2.5 4h11M4.75 8h6.5M6.75 12h2.5"
  }),
  sliders: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    d: "M2.5 5h4M9.5 5h4M2.5 11h2M7.5 11h6"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "5",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "6",
    cy: "11",
    r: "1.5"
  })),
  user: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "5.5",
    r: "2.5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M3 13.25c.6-2.2 2.6-3.5 5-3.5s4.4 1.3 5 3.5"
  })),
  tag: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    d: "M2.75 7.4V3.75a1 1 0 0 1 1-1H7.4a1 1 0 0 1 .7.3l5 5a1 1 0 0 1 0 1.4L9.45 13.1a1 1 0 0 1-1.4 0l-5-5a1 1 0 0 1-.3-.7z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "5.5",
    cy: "5.5",
    r: ".9",
    fill: "currentColor",
    stroke: "none"
  })),
  expand: /*#__PURE__*/React.createElement("path", {
    d: "M9.5 2.75h3.75V6.5M6.5 13.25H2.75V9.5M13 3 9.25 6.75M3 13l3.75-3.75"
  }),
  collapse: /*#__PURE__*/React.createElement("path", {
    d: "M13.25 6.5H9.5V2.75M2.75 9.5H6.5v3.75M9.75 6.25 13.25 2.75M6.25 9.75l-3.5 3.5"
  }),
  tasks: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
    x: "2.5",
    y: "2.5",
    width: "11",
    height: "11",
    rx: "2.5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "m5.5 8.25 1.75 1.75 3.25-3.75"
  })),
  commit: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "8",
    r: "2.5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M1.75 8H5.5M10.5 8h3.75"
  })),
  file: /*#__PURE__*/React.createElement("path", {
    d: "M4.25 2.5h4.5l3 3v7a1 1 0 0 1-1 1h-6.5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM8.5 2.75V5.5h2.75"
  }),
  clock: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "8",
    r: "5.5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8 5v3.25l2 1.25"
  })),
  settings: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "8",
    r: "2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M3.6 12.4l1.05-1.05M11.35 4.65l1.05-1.05"
  })),
  edit: /*#__PURE__*/React.createElement("path", {
    d: "M9.9 3.6 12.4 6.1M2.75 13.25l.6-3 7.3-7.3a1.2 1.2 0 0 1 1.7 0l.7.7a1.2 1.2 0 0 1 0 1.7l-7.3 7.3z"
  }),
  trash: /*#__PURE__*/React.createElement("path", {
    d: "M3 4.5h10M6.25 4.5V3a.5.5 0 0 1 .5-.5h2.5a.5.5 0 0 1 .5.5v1.5M4.5 4.5l.5 8a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1l.5-8"
  }),
  lock: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
    x: "3.5",
    y: "7",
    width: "9",
    height: "6.5",
    rx: "1.5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M5.5 7V5.25a2.5 2.5 0 0 1 5 0V7"
  })),
  alert: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "8",
    r: "5.75"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8 5v3.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "10.9",
    r: ".8",
    fill: "currentColor",
    stroke: "none"
  })),
  eye: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    d: "M1.75 8s2.25-4.25 6.25-4.25S14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "8",
    r: "1.75"
  })),
  merge: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "4.25",
    cy: "3.75",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "4.25",
    cy: "12.25",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11.75",
    cy: "8",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M4.25 5.25v5.5M4.25 5.25c0 2.75 3 2.75 6 2.75"
  }))
};
function Icon(_ref20) {
  var name = _ref20.name,
    _ref20$size = _ref20.size,
    size = _ref20$size === void 0 ? 16 : _ref20$size,
    _ref20$className = _ref20.className,
    className = _ref20$className === void 0 ? "" : _ref20$className;
  return /*#__PURE__*/React.createElement("svg", {
    className: "wk-ico ".concat(className),
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.5",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, ICONS[name]);
}

// ── Status glyph ───────────────────────────────────────────────────────────
// The tracker's workflow drawn as a ring that fills as work advances. The
// colour is the tracker's own label colour when it has one.
var KIND_FILL = {
  backlog: 0,
  todo: 0,
  progress: 0.5,
  rework: 0.35,
  review: 0.75,
  blocked: 0,
  paused: 0,
  done: 1,
  cancelled: 1
};
function StatusIcon(_ref21) {
  var _ref21$kind = _ref21.kind,
    kind = _ref21$kind === void 0 ? "todo" : _ref21$kind,
    color = _ref21.color,
    _ref21$size = _ref21.size,
    size = _ref21$size === void 0 ? 14 : _ref21$size,
    title = _ref21.title;
  var style = color ? {
    color: color
  } : undefined;
  var r = 5.25,
    c = 2 * Math.PI * 2.1;
  var inner = null;
  if (kind === "done") inner = /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "7",
    cy: "7",
    r: "6",
    fill: "currentColor",
    stroke: "none"
  }), /*#__PURE__*/React.createElement("path", {
    d: "m4.4 7.2 1.8 1.8 3.4-3.9",
    stroke: "var(--wk-surface)",
    strokeWidth: "1.6",
    fill: "none"
  }));else if (kind === "cancelled") inner = /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "7",
    cy: "7",
    r: "6",
    fill: "currentColor",
    stroke: "none"
  }), /*#__PURE__*/React.createElement("path", {
    d: "m4.9 4.9 4.2 4.2M9.1 4.9 4.9 9.1",
    stroke: "var(--wk-surface)",
    strokeWidth: "1.6"
  }));else if (kind === "blocked") inner = /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "7",
    cy: "7",
    r: r
  }), /*#__PURE__*/React.createElement("path", {
    d: "M4.4 7h5.2",
    strokeWidth: "1.8"
  }));else if (kind === "paused") inner = /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "7",
    cy: "7",
    r: r
  }), /*#__PURE__*/React.createElement("path", {
    d: "M5.6 5v4M8.4 5v4"
  }));else if (kind === "backlog") inner = /*#__PURE__*/React.createElement("circle", {
    cx: "7",
    cy: "7",
    r: r,
    strokeDasharray: "1.9 2.2"
  });else {
    var _KIND_FILL$kind;
    var f = (_KIND_FILL$kind = KIND_FILL[kind]) !== null && _KIND_FILL$kind !== void 0 ? _KIND_FILL$kind : 0;
    inner = /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
      cx: "7",
      cy: "7",
      r: r
    }), f > 0 && /*#__PURE__*/React.createElement("circle", {
      cx: "7",
      cy: "7",
      r: "2.1",
      stroke: "currentColor",
      strokeWidth: "4.2",
      strokeDasharray: "".concat(c * f, " ").concat(c),
      transform: "rotate(-90 7 7)",
      fill: "none",
      strokeLinecap: "butt"
    }));
  }
  return /*#__PURE__*/React.createElement("svg", {
    className: "wk-status wk-status-".concat(kind),
    style: style,
    width: size,
    height: size,
    viewBox: "0 0 14 14",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.5",
    strokeLinecap: "round",
    role: "img",
    "aria-label": title !== null && title !== void 0 ? title : kind
  }, title && /*#__PURE__*/React.createElement("title", null, title), inner);
}
function PriorityIcon(_ref22) {
  var _ref22$level = _ref22.level,
    level = _ref22$level === void 0 ? 4 : _ref22$level,
    _ref22$size = _ref22.size,
    size = _ref22$size === void 0 ? 14 : _ref22$size;
  var name = PRIORITIES[level].name;
  if (level === 0) return /*#__PURE__*/React.createElement("svg", {
    className: "wk-prio wk-prio-0",
    width: size,
    height: size,
    viewBox: "0 0 14 14",
    role: "img",
    "aria-label": name
  }, /*#__PURE__*/React.createElement("title", null, name), /*#__PURE__*/React.createElement("rect", {
    x: "1",
    y: "1",
    width: "12",
    height: "12",
    rx: "3",
    fill: "currentColor"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M7 3.75v4",
    stroke: "var(--wk-surface)",
    strokeWidth: "1.7",
    strokeLinecap: "round"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "7",
    cy: "10.1",
    r: ".95",
    fill: "var(--wk-surface)"
  }));
  if (level === 4) return /*#__PURE__*/React.createElement("svg", {
    className: "wk-prio wk-prio-4",
    width: size,
    height: size,
    viewBox: "0 0 14 14",
    role: "img",
    "aria-label": name
  }, /*#__PURE__*/React.createElement("title", null, name), /*#__PURE__*/React.createElement("path", {
    d: "M2.5 7h1.5M6.25 7h1.5M10 7h1.5",
    stroke: "currentColor",
    strokeWidth: "1.6",
    strokeLinecap: "round"
  }));
  var on = 4 - level; // high: 3 bars, medium: 2, low: 1
  return /*#__PURE__*/React.createElement("svg", {
    className: "wk-prio wk-prio-".concat(level),
    width: size,
    height: size,
    viewBox: "0 0 14 14",
    role: "img",
    "aria-label": name
  }, /*#__PURE__*/React.createElement("title", null, name), [0, 1, 2].map(function (i) {
    return /*#__PURE__*/React.createElement("rect", {
      key: i,
      x: 2 + i * 3.75,
      y: 9 - i * 3,
      width: "2.5",
      height: 3 + i * 3,
      rx: ".8",
      fill: "currentColor",
      opacity: i < on ? 1 : 0.28
    });
  }));
}

// ── People ─────────────────────────────────────────────────────────────────
function Avatar(_ref23) {
  var p = _ref23.person,
    _ref23$size = _ref23.size,
    size = _ref23$size === void 0 ? 20 : _ref23$size;
  var _useState3 = useState(false),
    _useState4 = _slicedToArray(_useState3, 2),
    broken = _useState4[0],
    setBroken = _useState4[1];
  if (!p) return null;
  var label = p.name || p.username;
  var style = {
    width: size,
    height: size,
    fontSize: Math.max(9, Math.round(size * 0.42))
  };
  if (p.avatar && !broken) return /*#__PURE__*/React.createElement("img", {
    className: "wk-avatar",
    style: style,
    src: p.avatar,
    alt: "",
    title: label,
    loading: "lazy",
    referrerPolicy: "no-referrer",
    onError: function onError() {
      return setBroken(true);
    }
  });
  return /*#__PURE__*/React.createElement("span", {
    className: "wk-avatar wk-avatar-text",
    style: _objectSpread(_objectSpread({}, style), {}, {
      "--h": hue(p.username || label)
    }),
    title: label,
    "aria-label": label
  }, initials(label));
}
function AvatarStack(_ref24) {
  var people = _ref24.people,
    _ref24$max = _ref24.max,
    max = _ref24$max === void 0 ? 3 : _ref24$max,
    _ref24$size = _ref24.size,
    size = _ref24$size === void 0 ? 20 : _ref24$size;
  if (!(people !== null && people !== void 0 && people.length)) return null;
  var shown = people.slice(0, max);
  return /*#__PURE__*/React.createElement("span", {
    className: "wk-avatars"
  }, shown.map(function (p) {
    return /*#__PURE__*/React.createElement(Avatar, {
      key: p.username,
      person: p,
      size: size
    });
  }), people.length > max && /*#__PURE__*/React.createElement("span", {
    className: "wk-avatar wk-avatar-more",
    style: {
      width: size,
      height: size
    }
  }, "+", people.length - max));
}

/** "[TASK][FE] Do the thing": the bracket tags recede so the words that differ lead. */
function TitleText(_ref25) {
  var text = _ref25.text;
  var m = /^((?:\[[^\]]{1,48}\]\s*)+)(.+)$/.exec(text !== null && text !== void 0 ? text : "");
  return m ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "wk-title-pre"
  }, m[1].trim()), " ", m[2]) : text !== null && text !== void 0 ? text : "";
}

// ── Labels ─────────────────────────────────────────────────────────────────
var LabelColors = React.createContext(new Map());
function Label(_ref26) {
  var _colors$get;
  var name = _ref26.name,
    onClick = _ref26.onClick;
  var colors = React.useContext(LabelColors);
  var _splitLabel = splitLabel(name),
    scope = _splitLabel.scope,
    value = _splitLabel.value;
  var C = onClick ? "button" : "span";
  return /*#__PURE__*/React.createElement(C, {
    className: "wk-label",
    title: name,
    onClick: onClick,
    type: onClick ? "button" : undefined
  }, /*#__PURE__*/React.createElement("i", {
    className: "wk-label-dot",
    style: {
      background: (_colors$get = colors.get(name)) !== null && _colors$get !== void 0 ? _colors$get : "hsl(".concat(hue(scope || name), " 45% 55%)")
    }
  }), scope && /*#__PURE__*/React.createElement("span", {
    className: "wk-label-scope"
  }, pretty(scope)), /*#__PURE__*/React.createElement("span", {
    className: "wk-label-value"
  }, pretty(value)));
}
function Labels(_ref27) {
  var names = _ref27.names,
    _ref27$max = _ref27.max,
    max = _ref27$max === void 0 ? 3 : _ref27$max;
  if (!(names !== null && names !== void 0 && names.length)) return null;
  return /*#__PURE__*/React.createElement("span", {
    className: "wk-labels"
  }, names.slice(0, max).map(function (n) {
    return /*#__PURE__*/React.createElement(Label, {
      key: n,
      name: n
    });
  }), names.length > max && /*#__PURE__*/React.createElement("span", {
    className: "wk-label wk-label-more",
    title: names.slice(max).join("\n")
  }, "+", names.length - max));
}

// ── Controls ───────────────────────────────────────────────────────────────
// Shared controls translate the English labels they are given (tx passes tracker data through unchanged).
function IconButton(_ref28) {
  var icon = _ref28.icon,
    label = _ref28.label,
    onClick = _ref28.onClick,
    active = _ref28.active,
    disabled = _ref28.disabled,
    spin = _ref28.spin,
    act = _ref28.act;
  label = tx(label);
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-act": act,
    className: "wk-iconbtn".concat(active ? " on" : ""),
    "aria-label": label,
    title: label,
    onClick: onClick,
    disabled: disabled,
    "aria-pressed": active !== null && active !== void 0 ? active : undefined
  }, /*#__PURE__*/React.createElement(Icon, {
    name: icon,
    className: spin ? "wk-spin" : ""
  }));
}
function Tabs(_ref29) {
  var value = _ref29.value,
    onChange = _ref29.onChange,
    options = _ref29.options;
  return /*#__PURE__*/React.createElement("div", {
    className: "wk-tabs",
    role: "tablist"
  }, options.map(function (_ref30) {
    var _ref31 = _slicedToArray(_ref30, 4),
      id = _ref31[0],
      label = _ref31[1],
      icon = _ref31[2],
      count = _ref31[3];
    return /*#__PURE__*/React.createElement("button", {
      key: id,
      type: "button",
      role: "tab",
      "aria-selected": value === id,
      className: value === id ? "on" : "",
      onClick: function onClick() {
        return onChange(id);
      }
    }, icon && /*#__PURE__*/React.createElement(Icon, {
      name: icon
    }), tx(label), count != null && /*#__PURE__*/React.createElement("span", {
      className: "wk-tab-count"
    }, count));
  }));
}
/** A button that opens a menu below it. `children(close)` renders the menu body. */
function Popover(_ref32) {
  var button = _ref32.button,
    children = _ref32.children,
    _ref32$align = _ref32.align,
    align = _ref32$align === void 0 ? "start" : _ref32$align,
    _ref32$className = _ref32.className,
    className = _ref32$className === void 0 ? "" : _ref32$className;
  var _useState5 = useState(false),
    _useState6 = _slicedToArray(_useState5, 2),
    open = _useState6[0],
    setOpen = _useState6[1];
  var ref = useRef(null);
  useEffect(function () {
    if (!open) return undefined;
    var down = function down(e) {
      var _ref$current;
      if (!((_ref$current = ref.current) !== null && _ref$current !== void 0 && _ref$current.contains(e.target))) setOpen(false);
    };
    var key = function key(e) {
      if (e.key === "Escape") {
        var _ref$current2;
        e.stopPropagation();
        setOpen(false);
        (_ref$current2 = ref.current) === null || _ref$current2 === void 0 || (_ref$current2 = _ref$current2.querySelector("button")) === null || _ref$current2 === void 0 || _ref$current2.focus();
      }
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key, true);
    return function () {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key, true);
    };
  }, [open]);
  return /*#__PURE__*/React.createElement("span", {
    className: "wk-pop ".concat(className),
    ref: ref
  }, button({
    open: open,
    toggle: function toggle() {
      return setOpen(function (o) {
        return !o;
      });
    }
  }), open && /*#__PURE__*/React.createElement("div", {
    className: "wk-menu wk-menu-".concat(align),
    role: "menu"
  }, children(function () {
    return setOpen(false);
  })));
}
function MenuItem(_ref33) {
  var icon = _ref33.icon,
    children = _ref33.children,
    checked = _ref33.checked,
    onClick = _ref33.onClick,
    hint = _ref33.hint,
    danger = _ref33.danger;
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    role: "menuitemcheckbox",
    "aria-checked": !!checked,
    className: "wk-menu-item".concat(danger ? " danger" : ""),
    onClick: onClick
  }, icon !== undefined && /*#__PURE__*/React.createElement("span", {
    className: "wk-menu-ico"
  }, icon), /*#__PURE__*/React.createElement("span", {
    className: "wk-menu-label"
  }, typeof children === "string" ? tx(children) : children), hint != null && /*#__PURE__*/React.createElement("span", {
    className: "wk-menu-hint"
  }, hint), checked && /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 14
  }));
}
/** A filter chip with a searchable multi-select menu. `options`: [{ value, label, count, icon }]. */
function FilterMenu(_ref34) {
  var icon = _ref34.icon,
    label = _ref34.label,
    options = _ref34.options,
    selected = _ref34.selected,
    onChange = _ref34.onChange,
    _ref34$searchable = _ref34.searchable,
    searchable = _ref34$searchable === void 0 ? true : _ref34$searchable;
  var _useState7 = useState(""),
    _useState8 = _slicedToArray(_useState7, 2),
    q = _useState8[0],
    setQ = _useState8[1];
  var shown = q ? options.filter(function (o) {
    return o.label.toLowerCase().includes(q.toLowerCase());
  }) : options;
  var toggle = function toggle(v) {
    return onChange(selected.includes(v) ? selected.filter(function (x) {
      return x !== v;
    }) : [].concat(_toConsumableArray(selected), [v]));
  };
  var names = selected.map(function (v) {
    var _options$find$label, _options$find;
    return (_options$find$label = (_options$find = options.find(function (o) {
      return o.value === v;
    })) === null || _options$find === void 0 ? void 0 : _options$find.label) !== null && _options$find$label !== void 0 ? _options$find$label : v;
  });
  label = tx(label);
  return /*#__PURE__*/React.createElement(Popover, {
    button: function button(_ref35) {
      var open = _ref35.open,
        t = _ref35.toggle;
      return /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "wk-chip".concat(selected.length ? " on" : ""),
        "aria-expanded": open,
        onClick: t
      }, /*#__PURE__*/React.createElement(Icon, {
        name: icon,
        size: 14
      }), selected.length ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        className: "wk-chip-key"
      }, label), /*#__PURE__*/React.createElement("span", {
        className: "wk-chip-val"
      }, names.length > 1 ? tx("{n} selected", {
        n: names.length
      }) : names[0])) : label, /*#__PURE__*/React.createElement(Icon, {
        name: "down",
        size: 12,
        className: "wk-chip-caret"
      }));
    }
  }, function () {
    return /*#__PURE__*/React.createElement(React.Fragment, null, searchable && options.length > 7 && /*#__PURE__*/React.createElement("div", {
      className: "wk-menu-search"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "search",
      size: 14
    }), /*#__PURE__*/React.createElement("input", {
      autoFocus: true,
      value: q,
      onChange: function onChange(e) {
        return setQ(e.target.value);
      },
      placeholder: tx("Filter {what}…", {
        what: label.toLowerCase()
      }),
      "aria-label": tx("Filter {what}…", {
        what: label.toLowerCase()
      })
    })), /*#__PURE__*/React.createElement("div", {
      className: "wk-menu-scroll"
    }, shown.map(function (o) {
      var _o$icon;
      return /*#__PURE__*/React.createElement(MenuItem, {
        key: o.value,
        icon: (_o$icon = o.icon) !== null && _o$icon !== void 0 ? _o$icon : null,
        checked: selected.includes(o.value),
        hint: o.count,
        onClick: function onClick() {
          return toggle(o.value);
        }
      }, o.label);
    }), !shown.length && /*#__PURE__*/React.createElement("div", {
      className: "wk-menu-empty"
    }, tx("Nothing matches"))), selected.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "wk-menu-foot"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "wk-linkbtn",
      onClick: function onClick() {
        return onChange([]);
      }
    }, tx("Clear"))));
  });
}
function Search(_ref36) {
  var value = _ref36.value,
    _onChange = _ref36.onChange,
    placeholder = _ref36.placeholder,
    inputRef = _ref36.inputRef;
  return /*#__PURE__*/React.createElement("label", {
    className: "wk-search"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "search",
    size: 14
  }), /*#__PURE__*/React.createElement("input", {
    ref: inputRef,
    value: value,
    onChange: function onChange(e) {
      return _onChange(e.target.value);
    },
    placeholder: placeholder,
    "aria-label": placeholder,
    spellCheck: false
  }), value ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-search-clear",
    "aria-label": tx("Clear search"),
    onClick: function onClick() {
      return _onChange("");
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "close",
    size: 12
  })) : /*#__PURE__*/React.createElement("kbd", null, "/"));
}
function Empty(_ref37) {
  var icon = _ref37.icon,
    title = _ref37.title,
    children = _ref37.children,
    action = _ref37.action;
  return /*#__PURE__*/React.createElement("div", {
    className: "wk-empty"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: icon,
    size: 28
  }), /*#__PURE__*/React.createElement("h3", null, tx(title)), children && /*#__PURE__*/React.createElement("p", null, typeof children === "string" ? tx(children) : children), action);
}
/** A view that fails to draw shows this instead of taking the whole page down. Keyed by view, so switching views recovers. */
var ViewBoundary = /*#__PURE__*/function (_React$Component) {
  function ViewBoundary(props) {
    var _this;
    _classCallCheck(this, ViewBoundary);
    _this = _callSuper(this, ViewBoundary, [props]);
    _this.state = {
      error: null
    };
    return _this;
  }
  _inherits(ViewBoundary, _React$Component);
  return _createClass(ViewBoundary, [{
    key: "render",
    value: function render() {
      var _this2 = this,
        _this$state$error$mes,
        _this$state$error;
      if (!this.state.error) return this.props.children;
      return /*#__PURE__*/React.createElement(Empty, {
        icon: "alert",
        title: "This view could not be shown",
        action: /*#__PURE__*/React.createElement("button", {
          type: "button",
          className: "wk-btn",
          onClick: function onClick() {
            return _this2.setState({
              error: null
            });
          }
        }, tx("Try again"))
      }, String((_this$state$error$mes = (_this$state$error = this.state.error) === null || _this$state$error === void 0 ? void 0 : _this$state$error.message) !== null && _this$state$error$mes !== void 0 ? _this$state$error$mes : this.state.error));
    }
  }], [{
    key: "getDerivedStateFromError",
    value: function getDerivedStateFromError(error) {
      return {
        error: error
      };
    }
  }]);
}(React.Component);
function ErrorBanner(_ref38) {
  var message = _ref38.message,
    onRetry = _ref38.onRetry;
  if (!message) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "wk-error",
    role: "alert"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "alert"
  }), /*#__PURE__*/React.createElement("span", null, message), onRetry && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "wk-linkbtn",
    onClick: onRetry
  }, tx("Try again")));
}
function Skeleton(_ref39) {
  var _ref39$rows = _ref39.rows,
    rows = _ref39$rows === void 0 ? 8 : _ref39$rows;
  return /*#__PURE__*/React.createElement("div", {
    className: "wk-skel",
    "aria-hidden": "true"
  }, Array.from({
    length: rows
  }, function (_, i) {
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "wk-skel-row"
    }, /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", {
      style: {
        width: "".concat(34 + i * 37 % 40, "%")
      }
    }), /*#__PURE__*/React.createElement("i", null));
  }));
}
/** Markdown from the tracker, rendered. Shift/Ctrl+click on a link opens the system browser. */
function Markdown(_ref40) {
  var source = _ref40.source,
    base = _ref40.base;
  var html = useMemo(function () {
    return renderMarkdown(source, base);
  }, [source, base]);
  if (!html) return /*#__PURE__*/React.createElement("p", {
    className: "wk-muted"
  }, tx("No description."));
  // Safe to inject: renderMarkdown rebuilds the HTML from an allow-list of tags and
  // attributes (no handlers, no styles, http(s) links only), and Codex's CSP blocks inline script.
  return /*#__PURE__*/React.createElement("div", {
    className: "wk-md",
    dangerouslySetInnerHTML: {
      __html: html
    }
  });
}
/** A link to the tracker. Plain click: Codex's browser. Shift/Ctrl/Cmd+click: system browser. */
function ExtLink(_ref41) {
  var href = _ref41.href,
    children = _ref41.children,
    _ref41$className = _ref41.className,
    className = _ref41$className === void 0 ? "" : _ref41$className,
    title = _ref41.title;
  return /*#__PURE__*/React.createElement("a", {
    className: "wk-link ".concat(className),
    href: href,
    target: "_blank",
    rel: "noopener noreferrer",
    title: title
  }, children);
}
function DueChip(_ref42) {
  var due = _ref42.due,
    closed = _ref42.closed;
  var d = dueInfo(due, closed);
  if (!d) return null;
  return /*#__PURE__*/React.createElement("span", {
    className: "wk-due wk-due-".concat(d.tone),
    title: tx("Due {date}", {
      date: fmtDate(d.date, true)
    }) + (d.tone === "over" ? " \xB7 ".concat(tx("{n}d overdue", {
      n: -d.days
    })) : "")
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "calendar",
    size: 13
  }), d.label);
}
window.__cdxKit = {
  useState: useState,
  useEffect: useEffect,
  useLayoutEffect: useLayoutEffect,
  useMemo: useMemo,
  useRef: useRef,
  useCallback: useCallback,
  invoke: invoke,
  tx: tx,
  intlLocale: intlLocale,
  WRITE_ARGS: WRITE_ARGS,
  readsOnly: readsOnly,
  run: run,
  getJson: getJson,
  glReq: glReq,
  enc: enc,
  K_CONNS: K_CONNS,
  K_VIEWS: K_VIEWS,
  K_ACTIVE: K_ACTIVE,
  K_PREFS: K_PREFS,
  readLs: readLs,
  writeLs: writeLs,
  loadConfig: loadConfig,
  uid: uid,
  DAY: DAY,
  startOfDay: startOfDay,
  ago: ago,
  agoLong: agoLong,
  fmtDate: fmtDate,
  fmtFull: fmtFull,
  dueInfo: dueInfo,
  fmtDuration: fmtDuration,
  SMALL: SMALL,
  pretty: pretty,
  splitLabel: splitLabel,
  isScope: isScope,
  RE_STATUS: RE_STATUS,
  RE_PRIORITY: RE_PRIORITY,
  KIND_ORDER: KIND_ORDER,
  statusKind: statusKind,
  LINEAR_KIND: LINEAR_KIND,
  PRIORITIES: PRIORITIES,
  priorityOf: priorityOf,
  person: person,
  hue: hue,
  initials: initials,
  readIssue: readIssue,
  GROUPS: GROUPS,
  SORTS: SORTS,
  cmp: cmp,
  labelScopes: labelScopes,
  groupIssues: groupIssues,
  matchQuery: matchQuery,
  MD_TAGS: MD_TAGS,
  MD_DROP: MD_DROP,
  refUrl: refUrl,
  REF_RE: REF_RE,
  linkRefs: linkRefs,
  renderMarkdown: renderMarkdown,
  openUrl: openUrl,
  copyText: copyText,
  viewKey: viewKey,
  readMr: readMr,
  loadView: loadView,
  _projNames: _projNames,
  projectNames: projectNames,
  named: named,
  attachPipelines: attachPipelines,
  trackerUrl: trackerUrl,
  loadLabelColors: loadLabelColors,
  _cache: _cache,
  _subs: _subs,
  _put: _put,
  _subscribe: _subscribe,
  useCached: useCached,
  prefetch: prefetch,
  useLoad: useLoad,
  ICONS: ICONS,
  Icon: Icon,
  KIND_FILL: KIND_FILL,
  StatusIcon: StatusIcon,
  PriorityIcon: PriorityIcon,
  Avatar: Avatar,
  AvatarStack: AvatarStack,
  TitleText: TitleText,
  LabelColors: LabelColors,
  Label: Label,
  Labels: Labels,
  IconButton: IconButton,
  Tabs: Tabs,
  Popover: Popover,
  MenuItem: MenuItem,
  FilterMenu: FilterMenu,
  Search: Search,
  Empty: Empty,
  ViewBoundary: ViewBoundary,
  ErrorBanner: ErrorBanner,
  Skeleton: Skeleton,
  Markdown: Markdown,
  ExtLink: ExtLink,
  DueChip: DueChip
};
})();

// The language follows Codex's (the controller calls OMP_I18N.set). A switch remounts the panel,
// so every string, date and memoised row is drawn again in the new language.
function __Localised({ C, props }) {
  const locale = window.OMP_I18N.useLocale();
  return React.createElement(C, Object.assign({ key: locale }, props));
}

// Public surface for the host script: mount a panel into a container.
// A rebuilt bundle replaces this object while panels are open. Their roots belong to the old
// React, so it unmounts them first; a root's owner is kept on its element for that reason.
window.__cdxPanels?.unmountAll?.();
const __roots = new Set();
// Feature layers (work.js, insights.js) register what they bring: a panel, or a slot another panel draws
// when present (Work's MR page shows Insights' test cases only when the Insights plugin is installed).
const __panels = new Map(), __slots = new Map();
window.__cdxPanels = {
  register(kind, C) { __panels.set(kind, C); },
  slot(name, C) { if (C === undefined) return __slots.get(name) ?? null; __slots.set(name, C); return C; },
  mount(kind, el, props) {
    if (el.__cdxRoot && !__roots.has(el.__cdxRoot)) el.__cdxRoot = null; // left by an older bundle
    if (!el.__cdxRoot) { el.replaceChildren(); el.__cdxRoot = ReactDOM.createRoot(el); __roots.add(el.__cdxRoot); }
    const C = __panels.get(kind);
    if (!C) throw new Error(`No ${kind} panel is installed`);
    el.__cdxRoot.render(React.createElement(__Localised, { C, props }));
  },
  unmount(el) { const r = el.__cdxRoot; if (r) { r.unmount(); __roots.delete(r); el.__cdxRoot = null; } },
  unmountAll() { for (const r of __roots) r.unmount(); __roots.clear(); for (const id of ["cdx-mount", "cdx-work"]) { const el = document.getElementById(id); if (el) el.__cdxRoot = null; } },
};

})();
