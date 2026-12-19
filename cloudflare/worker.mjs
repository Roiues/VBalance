import {renderCard} from "./card.mjs";
export {VBalanceStore} from "./store.mjs";

const COOKIE="__Host-vb_admin";
const JSON_HEADERS={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const json=(body,status=200,headers={})=>Response.json(body,{status,headers:{...JSON_HEADERS,...headers}});
const cookie=(value,ttl)=>COOKIE+"="+value+"; Path=/; Max-Age="+ttl+"; HttpOnly; Secure; SameSite=Strict";
const token=req=>(req.headers.get("Cookie")||"").match(new RegExp("(?:^|;\\s*)"+COOKIE+"=([0-9a-f]{64})(?:;|$)"))?.[1]||"";
const ip=req=>req.headers.get("CF-Connecting-IP")||"unknown";
const isSameOrigin=req=>{
  const origin=req.headers.get("Origin"), site=req.headers.get("Sec-Fetch-Site");
  return (!origin||origin===new URL(req.url).origin)&&(!site||site==="same-origin"||site==="none");
};
async function body(req,max=2048) {
  if(Number(req.headers.get("Content-Length")||0)>max)throw new Error("too large");
  if(!req.body)return {};
  const r=req.body.getReader(),dec=new TextDecoder();let n=0,s="";
  try{while(true){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>max){await r.cancel();throw new Error("too large");}s+=dec.decode(value,{stream:true});}return JSON.parse(s+dec.decode());}
  finally{r.releaseLock();}
}
async function validPassword(input,secret){
  if(typeof input!=="string"||!secret||input.length>512)return false;
  const enc=new TextEncoder();
  const [a,b]=await Promise.all([input,secret].map(s=>crypto.subtle.digest("SHA-256",enc.encode(s))));
  const x=new Uint8Array(a),y=new Uint8Array(b);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0;
}
const store=(env,path,data)=>env.STORE.get(env.STORE.idFromName("vbalance-v1")).fetch("https://vbalance.internal"+path,{method:"POST",body:JSON.stringify(data),headers:{"Content-Type":"application/json"}});
function referrer(req){
  try{const u=new URL(req.headers.get("Referer")||"");return u.hostname===new URL(req.url).hostname?"direct":u.hostname.toLowerCase().replace(/^www\./,"").slice(0,64);}
  catch{return "direct";}
}
function pageView(req,env,ctx){
  const ua=(req.headers.get("User-Agent")||"").slice(0,512);
  if(req.method!=="GET"||/healthcheck|bot|spider|crawler/i.test(ua)||req.headers.has("Purpose")||req.headers.has("Sec-Purpose"))return;
  ctx.waitUntil(store(env,"/page",{ip:ip(req),ua,ref:referrer(req)}).catch(()=>{}));
}
function asset(req,env,path){
  if(path){const u=new URL(req.url);u.pathname=path;return env.ASSETS.fetch(new Request(u,req));}
  return env.ASSETS.fetch(req);
}
export default {async fetch(req,env,ctx){
  const url=new URL(req.url),p=url.pathname,method=req.method;
  try {
    if(p==="/card.svg")return renderCard(req);
    if(p==="/api/health"&&method==="GET")return json({ok:true,platform:"cloudflare-workers",analytics:true});
    if(p.startsWith("/api/")&&method==="POST"&&!isSameOrigin(req))return json({error:"非法来源请求"},403);
    if(p==="/api/analytics/event"&&method==="POST"){
      try{const b=await body(req);return store(env,"/event",{type:b.type,theme:b.meta?.theme});}catch{return json({ok:false},400);}
    }
    if(p.startsWith("/api/admin/")){
      const t=token(req), configured=Boolean(env.ADMIN_PASSWORD);
      const version=configured?Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(env.ADMIN_PASSWORD))),b=>b.toString(16).padStart(2,"0")).join(""):"";
      if(p==="/api/admin/auth-state"&&method==="GET"){
        const r=configured&&t?await (await store(env,"/auth",{token:t,version})).json():{authenticated:false};
        return json({configured,authenticated:r.authenticated});
      }
      if(p==="/api/admin/login"&&method==="POST"){
        if(!configured)return json({error:"请在 Worker Secrets 中配置 ADMIN_PASSWORD"},503);
        let b;try{b=await body(req);}catch{return json({error:"请求格式无效"},400);}
        const r=await store(env,"/login",{ip:ip(req),version,valid:await validPassword(b.password,env.ADMIN_PASSWORD)});
        const res=await r.json();if(!r.ok)return json({error:res.error},r.status);
        return json({ok:true},200,{"Set-Cookie":cookie(res.token,86400)});
      }
      if(p==="/api/admin/logout"&&method==="POST"){
        if(t)await store(env,"/logout",{token:t,version});return json({ok:true},200,{"Set-Cookie":cookie("",0)});
      }
      if(!configured||!t)return json({error:"未登录或会话过期"},401);
      if(p==="/api/admin/analytics"&&method==="GET")return store(env,"/report",{token:t,version,days:Number(url.searchParams.get("days"))});
      const auth=await (await store(env,"/auth",{token:t,version})).json();
      if(!auth.authenticated)return json({error:"未登录或会话过期"},401);
      if(p==="/api/admin/status"&&method==="GET")return json({platform:"Cloudflare Workers",repository:"Roiues/VBalance",deployMode:"GitHub 自动部署"});
      return json({error:"请在 Cloudflare Dashboard 管理部署"},404);
    }
    if(p.startsWith("/api/"))return json({error:"Not Found"},404);
    if(method!=="GET"&&method!=="HEAD")return new Response("Method Not Allowed",{status:405});
    if(p==="/"||p==="/index"||p==="/index.html"){pageView(req,env,ctx);return asset(req,env,"/index.html");}
    if(p==="/favicon.ico")return asset(req,env,"/assets/favicon.png");
    if(p==="/admin/"){url.pathname="/admin";return Response.redirect(url,308);}
    if(p==="/admin"||p==="/admin.html")return asset(req,env,"/admin.html");
    if(p.startsWith("/admin"))return new Response("Not Found",{status:404});
    return asset(req,env);
  }catch(err){console.error("Request failed",err.message);return json({error:"Service unavailable"},503);}
}};
