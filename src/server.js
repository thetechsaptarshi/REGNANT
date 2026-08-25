const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { openDatabase } = require('./db');
const { hashPassword, verifyPassword, createToken, tokenHash, expiresAt, cookie } = require('./auth');

const ROOT = path.resolve(__dirname, '..');
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) { const match=line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/); if(match && !process.env[match[1]]) process.env[match[1]]=match[2].replace(/^['"]|['"]$/g,''); }
const PUBLIC = path.join(ROOT, 'public');
const port = Number(process.env.PORT || 3000);
const secure = process.env.NODE_ENV === 'production';
const appOrigin = new URL(process.env.APP_ORIGIN || `http://localhost:${port}`).origin;
const exposeDevelopmentResetToken = process.env.NODE_ENV === 'development' && process.env.EXPOSE_DEV_RESET_TOKEN === 'true';
const db = openDatabase(path.resolve(ROOT, process.env.DATABASE_PATH || 'data/regnant.sqlite'));
const buckets = new Map();
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Frame-Options': 'DENY',
  ...(secure ? { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' } : {})
};

function response(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...securityHeaders, ...headers });
  res.end(JSON.stringify(body));
}
function parseCookies(req) { const parsed={};for(const value of (req.headers.cookie||'').split(';')){const i=value.indexOf('=');if(i<1)continue;try{parsed[value.slice(0,i).trim()]=decodeURIComponent(value.slice(i+1));}catch{}}return parsed; }
function userFor(req) {
  const token = parseCookies(req).regnant_session;
  if (!token) return null;
  return db.prepare(`SELECT u.id,u.name,u.email,u.role,u.verified_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at > ?`).get(tokenHash(token), new Date().toISOString()) || null;
}
function log(user, action, target = null) { db.prepare('INSERT INTO activity_log(user_id,action,target) VALUES(?,?,?)').run(user?.id || null, action, target); }
function body(req) { return new Promise((resolve, reject) => { let raw=''; let rejected=false; req.on('data', c => { if(rejected)return; raw += c; if(Buffer.byteLength(raw)>65536){rejected=true;const error=new Error('Request is too large.');error.statusCode=413;reject(error);} }); req.on('end', () => { if(rejected)return;try { resolve(raw ? JSON.parse(raw) : {}); } catch { const error=new Error('Invalid JSON body.');error.statusCode=400;reject(error); } }); }); }
function publicUser(user) { return user && { id:user.id, name:user.name, email:user.email, role:user.role, verified:Boolean(user.verified_at) }; }
function text(value,max) { if(typeof value!=='string')return null;const cleaned=value.trim();return cleaned && cleaned.length<=max?cleaned:null; }
function email(value) { const cleaned=text(value,254)?.toLowerCase();return cleaned&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)?cleaned:null; }
function password(value) { return typeof value==='string'&&value.length>=10&&value.length<=128?value:null; }
function limiter(req, res) { const key = `${req.socket.remoteAddress}:${req.url.split('?')[0]}`; const now=Date.now(); const item=buckets.get(key)||{count:0,start:now}; if(now-item.start>60000){item.count=0;item.start=now;} item.count++; buckets.set(key,item); if(item.count>30){response(res,429,{error:'Too many requests. Please try again shortly.'},{'Retry-After':'60'});return false;} return true; }
function sameOrigin(req) { if(['GET','HEAD','OPTIONS'].includes(req.method))return true;const origin=req.headers.origin;if(origin&&origin!==appOrigin)return false;return req.headers['sec-fetch-site']!=='cross-site'; }
function requireRole(req,res,roles) { const user=userFor(req); if(!user){response(res,401,{error:'Sign in is required.'});return null;} if(roles && !roles.includes(user.role)){response(res,403,{error:'You do not have permission for this action.'});return null;} return user; }
function session(res, user) { const token=createToken(); db.prepare('DELETE FROM sessions WHERE user_id=? OR expires_at<?').run(user.id,new Date().toISOString()); db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run(tokenHash(token),user.id,expiresAt()); return cookie('regnant_session',token,{secure,maxAge:604800}); }
function productRows(query='') { const like=`%${query.trim()}%`; return db.prepare('SELECT * FROM products WHERE active=1 AND (name LIKE ? OR category LIKE ?) ORDER BY featured DESC, id DESC').all(like,like).map(p=>({...p,specs:JSON.parse(p.specs)})); }

async function api(req,res,url) {
  if(!limiter(req,res)) return;
  if(!sameOrigin(req)) return response(res,403,{error:'Cross-site requests are not allowed.'});
  const method=req.method; const route=url.pathname;
  if(method==='GET' && route==='/api/health') return response(res,200,{ok:true});
  if(method==='GET' && route==='/api/session') return response(res,200,{user:publicUser(userFor(req))});
  if(method==='GET' && route==='/api/products') return response(res,200,{products:productRows(url.searchParams.get('q')||'')});
  const productMatch=route.match(/^\/api\/products\/([\w-]+)$/);
  if(method==='GET' && productMatch){const p=db.prepare('SELECT * FROM products WHERE slug=? AND active=1').get(productMatch[1]); return p?response(res,200,{product:{...p,specs:JSON.parse(p.specs)}}):response(res,404,{error:'Product not found.'});}
  if(method==='GET' && route==='/api/posts') return response(res,200,{posts:db.prepare('SELECT slug,title,excerpt,published_at FROM posts WHERE published_at IS NOT NULL ORDER BY published_at DESC').all()});
  if(method==='GET' && route==='/api/posts/manifest') return response(res,200,{posts:[]});
  if(method==='POST' && route==='/api/auth/register') { const d=await body(req);const name=text(d.name,120);const address=email(d.email);const pass=password(d.password);if(!name||!address||!pass) return response(res,422,{error:'Enter a name, valid email, and password of 10 to 128 characters.'}); try { const info=db.prepare('INSERT INTO users(name,email,password_hash) VALUES(?,?,?)').run(name,address,hashPassword(pass)); const user=db.prepare('SELECT * FROM users WHERE id=?').get(info.lastInsertRowid); log(user,'account.registered'); return response(res,201,{user:publicUser(user),message:'Account created.'},{'Set-Cookie':session(res,user)}); } catch { return response(res,409,{error:'An account with this email already exists.'}); } }
  if(method==='POST' && route==='/api/auth/login') { const d=await body(req);const address=email(d.email);const pass=typeof d.password==='string'&&d.password.length<=128?d.password:''; const user=address?db.prepare('SELECT * FROM users WHERE email=?').get(address):null; if(!user||!verifyPassword(pass,user.password_hash)) return response(res,401,{error:'Email or password is incorrect.'}); log(user,'account.signed_in'); return response(res,200,{user:publicUser(user)},{'Set-Cookie':session(res,user)}); }
  if(method==='POST' && route==='/api/auth/logout') { const token=parseCookies(req).regnant_session; if(token) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(tokenHash(token)); return response(res,200,{message:'Signed out.'},{'Set-Cookie':cookie('regnant_session','',{secure,expire:true})}); }
  if(method==='POST' && route==='/api/auth/forgot-password') { const d=await body(req);const address=email(d.email); const user=address?db.prepare('SELECT * FROM users WHERE email=?').get(address):null; if(user){const t=createToken();db.prepare('INSERT OR REPLACE INTO password_resets(token_hash,user_id,expires_at) VALUES(?,?,?)').run(tokenHash(t),user.id,expiresAt(1)); log(user,'password.reset_requested'); if(exposeDevelopmentResetToken) return response(res,200,{message:'If that address exists, a reset link has been sent.',developmentToken:t});} return response(res,200,{message:'If that address exists, a reset link has been sent.'}); }
  if(method==='POST' && route==='/api/auth/reset-password') { const d=await body(req);const pass=password(d.password);const resetToken=text(d.token,256);if(!pass)return response(res,422,{error:'Password must be 10 to 128 characters.'}); if(!resetToken)return response(res,400,{error:'This reset link is invalid or expired.'});const reset=db.prepare('SELECT * FROM password_resets WHERE token_hash=? AND expires_at>?').get(tokenHash(resetToken),new Date().toISOString()); if(!reset)return response(res,400,{error:'This reset link is invalid or expired.'});try{db.exec('BEGIN IMMEDIATE');db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hashPassword(pass),reset.user_id);db.prepare('DELETE FROM password_resets WHERE user_id=?').run(reset.user_id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(reset.user_id);db.exec('COMMIT');}catch(error){try{db.exec('ROLLBACK')}catch{}throw error}return response(res,200,{message:'Password updated. You can now sign in.'}); }
  if(method==='POST' && route==='/api/contact') { const d=await body(req);const name=text(d.name,120);const address=email(d.email);const message=text(d.message,5000);if(!name||!address||!message||message.length<12)return response(res,422,{error:'Please enter your name, a valid email, and a message of 12 to 5000 characters.'});db.prepare('INSERT INTO contact_messages(name,email,message) VALUES(?,?,?)').run(name,address,message);log(userFor(req),'contact.sent');return response(res,201,{message:'Thank you. Our concierge will respond shortly.'}); }
  if(method==='POST' && route==='/api/orders') { const user=requireRole(req,res);if(!user)return;const d=await body(req);if(!Array.isArray(d.items)||!d.items.length||d.items.length>50)return response(res,422,{error:'Your selection must contain between 1 and 50 items.'});const requestedItems=new Map();for(const requested of d.items){const id=Number(requested.productId);if(!Number.isInteger(id)||id<1)continue;const quantity=Math.max(1,Math.min(5,Number(requested.quantity)||1));requestedItems.set(id,Math.min(5,(requestedItems.get(id)||0)+quantity));}const ids=[...requestedItems.keys()];const placeholders=ids.map(()=>'?').join(',');const products=ids.length?db.prepare(`SELECT * FROM products WHERE id IN (${placeholders}) AND active=1`).all(...ids):[];let total=0;const items=[];for(const p of products){const q=requestedItems.get(p.id);total+=p.price*q;items.push([p.id,p.name,p.price,q]);}if(!items.length)return response(res,422,{error:'No available selections were found.'});const reference=`REG-${crypto.randomUUID().slice(0,8).toUpperCase()}`;try{db.exec('BEGIN IMMEDIATE');const order=db.prepare('INSERT INTO orders(reference,user_id,customer_name,email,total) VALUES(?,?,?,?,?)').run(reference,user.id,user.name,user.email,total);const insert=db.prepare('INSERT INTO order_items(order_id,product_id,name,unit_price,quantity) VALUES(?,?,?,?,?)');items.forEach(i=>insert.run(order.lastInsertRowid,...i));db.exec('COMMIT');}catch(error){try{db.exec('ROLLBACK')}catch{}throw error}log(user,'order.requested',reference);return response(res,201,{reference,message:'Your concierge request is confirmed.'}); }
  if(method==='GET' && route==='/api/me/orders') { const user=requireRole(req,res);if(!user)return;return response(res,200,{orders:db.prepare('SELECT reference,total,status,created_at FROM orders WHERE user_id=? ORDER BY id DESC').all(user.id)}); }
  if(method==='PATCH' && route==='/api/me') {const user=requireRole(req,res);if(!user)return;const d=await body(req);const name=text(d.name,120);if(!name)return response(res,422,{error:'Name must be between 1 and 120 characters.'});db.prepare('UPDATE users SET name=? WHERE id=?').run(name,user.id);return response(res,200,{user:publicUser(userFor(req)),message:'Profile saved.'});}
  if(method==='GET'&&route==='/api/admin/overview'){const admin=requireRole(req,res,['EDITOR','ADMIN','SUPER_ADMIN']);if(!admin)return;return response(res,200,{users:db.prepare('SELECT COUNT(*) c FROM users').get().c,orders:db.prepare('SELECT COUNT(*) c FROM orders').get().c,messages:db.prepare("SELECT COUNT(*) c FROM contact_messages WHERE status='NEW'").get().c,revenue:db.prepare('SELECT COALESCE(SUM(total),0) c FROM orders').get().c,recent:db.prepare('SELECT action,target,created_at FROM activity_log ORDER BY id DESC LIMIT 8').all()});}
  if(method==='GET'&&route==='/api/admin/users'){const admin=requireRole(req,res,['ADMIN','SUPER_ADMIN']);if(!admin)return;return response(res,200,{users:db.prepare('SELECT id,name,email,role,created_at FROM users ORDER BY id DESC').all()});}
  if(method==='GET'&&route==='/api/admin/messages'){const admin=requireRole(req,res,['ADMIN','SUPER_ADMIN']);if(!admin)return;return response(res,200,{messages:db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all()});}
  return response(res,404,{error:'Endpoint not found.'});
}
function staticFile(req,res,url) { let pathname=url.pathname==='/'?'/index.html':url.pathname; if(pathname.includes('..'))return response(res,400,{error:'Invalid path.'}); const file=path.join(PUBLIC,pathname); const ext=path.extname(file); const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml'};const headers={...securityHeaders,'Content-Security-Policy':"default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"}; if(fs.existsSync(file)&&fs.statSync(file).isFile()){res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream',...headers});return fs.createReadStream(file).pipe(res);} const shell=path.join(PUBLIC,'index.html');res.writeHead(404,{'Content-Type':'text/html; charset=utf-8',...headers});res.end(fs.readFileSync(shell,'utf8').replace('<main id="app">','<main id="app"><section class="not-found"><p class="eyebrow">404</p><h1>That route has drifted beyond the horizon.</h1><a class="button" href="/">Return home</a></section>')) }
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,appOrigin);if(url.pathname.startsWith('/api/'))return await api(req,res,url);staticFile(req,res,url);}catch(error){console.error(error);response(res,error.statusCode||500,{error:error.statusCode?error.message:'Something unexpected happened. Please try again.'});}});
if(require.main===module)server.listen(port,()=>console.log(`Regnant is listening on http://localhost:${port}`));
module.exports={server,db};
