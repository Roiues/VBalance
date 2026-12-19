const TTL=24*60*60*1000;
const LOCK=15*60*1000;
const THEME=new Set(["squad","tangerine","obsidian","sunset","aurora","terminal","matcha","glacier","sakura","minimal","poster"]);
const EVENTS=new Set(["calc","card","split"]);
const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const bytesHex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
const sha=async s=>bytesHex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
const dateKey=(n=Date.now())=>new Date(n+8*3600000).toISOString().slice(0,10);
const hourKey=()=>new Date(Date.now()+8*3600000).getUTCHours();
const keys=["pv","uv","calc","card","split"];
const blank=()=>Object.fromEntries(keys.map(k=>[k,0]));
export class VBalanceStore {
  constructor(ctx) {
    this.ctx=ctx;this.sql=ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS counters(day TEXT NOT NULL, kind TEXT NOT NULL, label TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(day,kind,label))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS visitors(day TEXT NOT NULL, hash TEXT NOT NULL, PRIMARY KEY(day,hash))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS attempts(hash TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, until INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL)");
    const salt=bytesHex(crypto.getRandomValues(new Uint8Array(32)));
    this.sql.exec("INSERT OR IGNORE INTO settings VALUES ('salt',?)",salt);
    this.salt=this.sql.exec("SELECT value FROM settings WHERE key='salt'").one().value;
  }
  bump(day,kind,label="") { this.sql.exec("INSERT INTO counters VALUES(?,?,?,1) ON CONFLICT(day,kind,label) DO UPDATE SET count=count+1",day,kind,label); }
  prune() {
    const day=dateKey(), prior=this.sql.exec("SELECT value FROM settings WHERE key='prune'").toArray()[0]?.value;
    if (prior===day) return;
    this.sql.exec("DELETE FROM counters WHERE day<?",dateKey(Date.now()-95*86400000));
    this.sql.exec("DELETE FROM visitors WHERE day<?",dateKey(Date.now()-95*86400000));
    this.sql.exec("DELETE FROM attempts WHERE until<?",Date.now());
    this.sql.exec("DELETE FROM sessions WHERE until<?",Date.now());
    this.sql.exec("INSERT INTO settings VALUES('prune',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",day);
  }
  async hash(value) {
    const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(this.salt),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
    return bytesHex(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value)));
  }
  report(range) {
    const days=[7,30,90].includes(range)?range:7, today=dateKey();
    const start=dateKey(Date.now()-(days-1)*86400000);
    const series=Array.from({length:days},(_,i)=>{const date=dateKey(Date.now()-(days-1-i)*86400000);return {date,label:date.slice(5),...blank()};});
    const by=new Map(series.map(v=>[v.date,v])), totals=blank(), hourly=Array(24).fill(0);
    for(const row of this.sql.exec("SELECT day,kind,SUM(count) AS n FROM counters WHERE day>=? AND kind IN ('pv','calc','card','split') GROUP BY day,kind",start)) {
      if(by.has(row.day)) by.get(row.day)[row.kind]=row.n;
    }
    for(const row of this.sql.exec("SELECT day,COUNT(*) AS n FROM visitors WHERE day>=? GROUP BY day",start)) if(by.has(row.day)) by.get(row.day).uv=row.n;
    for(const row of series) for(const k of keys) totals[k]+=row[k];
    for(const row of this.sql.exec("SELECT label,count FROM counters WHERE day=? AND kind='hour'",today)) hourly[Number(row.label)]=row.count;
    const top=(kind,limit,key)=>this.sql.exec("SELECT label,SUM(count) AS count FROM counters WHERE day>=? AND kind=? GROUP BY label ORDER BY count DESC LIMIT ?",start,kind,limit).toArray().map(r=>({[key]:r.label,count:r.count}));
    return {days,today:Object.fromEntries(keys.map(k=>[k,series.at(-1)[k]])),totals,series,hourly,topReferrers:top("ref",8,"domain"),topThemes:top("theme",9,"theme")};
  }
  async fetch(req) {
    const path=new URL(req.url).pathname;
    const b=await req.json();
    const now=Date.now(),day=dateKey(now);
    this.prune();
    if(path==="/page"){
      const visitor=await this.hash(day+"|"+b.ip+"|"+b.ua);
      this.ctx.storage.transactionSync(()=>{
        this.bump(day,"pv");this.bump(day,"hour",String(hourKey()));
        this.bump(day,"ref",b.ref);
        this.sql.exec("INSERT OR IGNORE INTO visitors VALUES (?,?)",day,visitor);
      });return json({ok:true});
    }
    if(path==="/event"){
      if(!EVENTS.has(b.type))return json({ok:false},400);
      this.ctx.storage.transactionSync(()=>{
        this.bump(day,b.type);if(b.type==="card"&&THEME.has(b.theme))this.bump(day,"theme",b.theme);
      });return json({ok:true});
    }
    if(path==="/login"){
      const iphash=await this.hash("login|"+b.ip);
      const token=bytesHex(crypto.getRandomValues(new Uint8Array(32)));
      const tokenHash=await sha(b.version+"|"+token);
      return this.ctx.storage.transactionSync(()=>{
        const rec=this.sql.exec("SELECT count,until FROM attempts WHERE hash=?",iphash).toArray()[0];
        if(rec&&rec.until>now&&rec.count>=5)return json({error:"尝试次数过多，请 15 分钟后再试"},429);
        if(!b.valid){
          const count=rec&&rec.until>now?rec.count+1:1;
          this.sql.exec("INSERT INTO attempts VALUES(?,?,?) ON CONFLICT(hash) DO UPDATE SET count=excluded.count,until=excluded.until",iphash,count,now+LOCK);
          return json({error:"管理密码不正确"},401);
        }
        this.sql.exec("DELETE FROM attempts WHERE hash=?",iphash);
        this.sql.exec("INSERT INTO sessions VALUES (?,?)",tokenHash,now+TTL);
        return json({ok:true,token});
      });
    }
    const token=typeof b.token==="string"&&/^[0-9a-f]{64}$/.test(b.token)?b.token:"";
    const hash=token?await sha(b.version+"|"+token):"";
    const authed=hash&&Boolean(this.sql.exec("SELECT 1 FROM sessions WHERE hash=? AND until>?",hash,now).toArray()[0]);
    if(path==="/auth")return json({authenticated:authed===true});
    if(path==="/logout"){if(hash)this.sql.exec("DELETE FROM sessions WHERE hash=?",hash);return json({ok:true});}
    if(!authed)return json({error:"未登录或会话过期"},401);
    if(path==="/report")return json(this.report(Number(b.days)));
    return json({error:"Not Found"},404);
  }
}
