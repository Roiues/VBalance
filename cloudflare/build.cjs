const fs=require("node:fs");
const path=require("node:path");
const cp=require("node:child_process");
const root=path.resolve(__dirname,"..");
const out=path.join(root,"dist-cloudflare");
cp.execFileSync(process.execPath,[path.join(root,"build.js")],{cwd:root,stdio:"inherit"});
// Never upload project root, env files, server source, scripts or Git metadata.
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(path.join(out,"js"),{recursive:true});
for(const dir of ["assets","styles"]){
  fs.cpSync(path.join(root,dir),path.join(out,dir),{recursive:true,filter:p=>!path.basename(p).startsWith(".")});
}
fs.copyFileSync(path.join(root,"js/app.bundle.js"),path.join(out,"js/app.bundle.js"));
fs.copyFileSync(path.join(root,"cloudflare/admin.js"),path.join(out,"js/admin.cloudflare.js"));
let revision=String(process.env.CF_PAGES_COMMIT_SHA||process.env.CLOUDFLARE_BUILD_COMMIT_SHA||Date.now()).replace(/[^A-Za-z0-9-]/g,"").slice(0,40);
const rev=s=>s.replace(/\?v=\d+/g,"?v="+revision);
fs.writeFileSync(path.join(out,"index.html"),rev(fs.readFileSync(path.join(root,"index.html"),"utf8")));
let admin=fs.readFileSync(path.join(root,"admin.html"),"utf8");
admin=admin.replace("一键拉取 Git 更新、实时日志追踪与一键部署","Cloudflare Workers · 服务状态与访问统计")
  .replace("请在服务器执行 <code>bash install.sh</code> 或在 <code>.env</code> 中设置 <code>ADMIN_PASSWORD</code> 后重启服务。","请在 Worker 的 Secrets 中设置 <code>ADMIN_PASSWORD</code>。")
  .replace("· 本地零第三方追踪，IP 单向哈希去重","· Cloudflare 原生数据存储，IP 单向哈希去重");
const opsStart=admin.indexOf('<div id="paneOps">');
const opsEnd=admin.indexOf('<!-- Pane 2: Traffic Analytics -->',opsStart);
if(opsStart<0||opsEnd<0)throw Error("admin markup changed");
admin=admin.slice(0,opsStart)+`<div id="paneOps">
<div class="admin-stats-grid">
<div class="admin-stat-card surface"><div class="stat-top">服务状态<span class="led-dot"></span></div><div class="stat-main" id="serviceStateText">检查中…</div><div class="stat-sub">Cloudflare Workers</div></div>
<div class="admin-stat-card surface"><div class="stat-top">部署模式</div><div class="stat-main" id="deploymentText">GitHub 自动部署</div><div class="stat-sub">Roiues/VBalance</div></div>
<div class="admin-stat-card surface"><div class="stat-top">统计存储</div><div class="stat-main">SQLite</div><div class="stat-sub">Durable Object · UTC+8</div></div>
</div>
<div class="panel-card surface" style="margin-top:18px;padding:24px">
<h2>版本与部署</h2><p style="color:var(--muted-foreground);margin:10px 0 20px">每次推送生产分支，Cloudflare 自动构建与部署；在 Cloudflare 控制台查看部署记录、日志和回滚版本。</p>
<div class="action-buttons-bar"><button class="btn-ghost" id="checkUpdateBtn">↻ 刷新状态</button><a class="btn-ghost" href="https://github.com/Roiues/VBalance" target="_blank" rel="noopener noreferrer">GitHub 仓库</a><a class="btn-deploy" href="https://dash.cloudflare.com/" target="_blank" rel="noopener noreferrer">Cloudflare 控制台</a></div>
</div></div>
`+admin.slice(opsEnd);
admin=admin.replace(/js\/admin\.bundle\.js(\?v=\d+)?/,"js/admin.cloudflare.js?v="+revision);
fs.writeFileSync(path.join(out,"admin.html"),rev(admin));
console.log("Cloudflare public assets built:",out);
