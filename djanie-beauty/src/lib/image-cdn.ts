// Images resized by Cloudflare instead of Supabase (T-0291, founder 02/12/2026).
//
// The live API (cherie_backend, _shared/image-cdn.ts) hands out Supabase render
// URLs today (`/storage/v1/render/image/public/...?width=600&quality=80&format=webp&resize=contain`).
// When its switch IMAGE_CDN=cloudflare is on, it hands out the Cloudflare
// equivalent: `https://<zone>/cdn-cgi/image/width=600,quality=80,format=webp,fit=scale-down/<Supabase public object URL>`.
//
// IMAGE_CDN_FALLBACK_SCRIPT goes inline in <head>: it listens (capture phase,
// before any image loads) for images that fail, and swaps a failed Cloudflare
// image back to the Supabase render URL with the same size, quality and
// format, once per URL (the flag holds the URL that failed, so an <img> reused
// with another Cloudflare URL can fall back again). A Cloudflare URL without a
// format kept the source format, so the fallback asks Supabase for
// format=origin (Supabase without a format would send WebP). With the switch
// off there is no Cloudflare URL, so it does nothing. Only <img> elements get
// the fallback: render API images with <img>, never as a CSS background.
// Plain ES5 on purpose: it runs before the app's bundle.
export const IMAGE_CDN_FALLBACK_SCRIPT = `(function(){var C="/cdn-cgi/image/",O="/storage/v1/object/public/",R="/storage/v1/render/image/public/";function f(s){var a=s.indexOf(C);if(a<0)return null;var r=s.slice(a+C.length),k=r.indexOf("/");if(k<0)return null;var o={},p=r.slice(0,k).split(","),u=r.slice(k+1),i,e;for(i=0;i<p.length;i++){e=p[i].indexOf("=");if(e>0)o[p[i].slice(0,e)]=p[i].slice(e+1)}var m=/^(https:\\/\\/[^\\/]+)(\\/.*)$/.exec(u);if(!m)return null;var j=m[2].indexOf(O);if(j<0)return null;var n=function(x){return /^\\d{1,5}$/.test(o[x]||"")?o[x]:null},q=[];if(n("width"))q.push("width="+n("width"));if(n("height"))q.push("height="+n("height"));if(!q.length)return null;if(n("quality"))q.push("quality="+n("quality"));q.push(o.format==="webp"?"format=webp":"format=origin");q.push("resize=contain");return m[1]+m[2].slice(0,j)+R+m[2].slice(j+O.length).split("?")[0]+"?"+q.join("&")}document.addEventListener("error",function(ev){var t=ev.target;if(!t||t.tagName!=="IMG")return;var s=t.getAttribute("src")||"";if(t.getAttribute("data-cdn-fallback")===s)return;var b=f(s);if(!b)return;t.setAttribute("data-cdn-fallback",s);t.removeAttribute("srcset");t.setAttribute("src",b)},true)})();`;
