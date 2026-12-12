export function siteOrigin(){
 const raw=process.env.DROPLY_SITE_URL?.trim()||(process.env.NODE_ENV==="development"?"http://localhost:3000":"");
 try{const u=new URL(raw);if(u.username||u.password||u.pathname!=="/"||u.search||u.hash)return null;if(u.protocol!=="https:"&&!(u.protocol==="http:"&&["localhost","127.0.0.1"].includes(u.hostname)))return null;return u.origin;}catch{return null;}
}
