// This public client uses short-lived bearer sessions, never a GitHub credential.
(() => {
 const configURL = new URL('./endpoint.json',document.currentScript.src);
 const freshURL = 'https://raw.githubusercontent.com/JingweiLiu-AIMusic/jingweiliu-aimusic.github.io/main/meco-demo/endpoint.json';
 let current=null,loading,session='',opening,lastRead=0;
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const offline=()=>new Error(document.documentElement.lang==='en'?'Connection interrupted. Please retry shortly.':'演示线路暂时中断，请稍后重试。');
 async function read(url) {
   const target=new URL(url);
   target.searchParams.set('v',String(Math.floor(Date.now()/15000)));
   const res=await fetch(target,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7500)});
   if(!res.ok)throw offline();
   const config=await res.json();
   if(!/^https:\/\/[a-z0-9-]{8,}\.(?:app\.)?lhr\.life$/.test(config.url)||!Number.isSafeInteger(config.revision))throw offline();
   if(!current||current.revision<config.revision)current=config;
 }
 async function config(force=false) {
   if(current&&!force&&Date.now()-lastRead<60000)return current.url;
   if(!loading)loading=(async()=>{
     try {await read(force?freshURL:configURL)}
     catch(e){if(!current)await read(force?configURL:freshURL)}
     lastRead=Date.now();
   })().finally(()=>{loading=null});
   await loading;
   if(!current)throw offline();
   return current.url;
 }
 async function request(path,opts,attempts) {
   for(let i=0;i<attempts;i++){
     try{
       const host=await config(i>0);
       const res=await fetch(host+path,{...opts,mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
          signal:AbortSignal.timeout(opts.method==='POST'?120000:30000)});
       if(!(res.headers.get('content-type')||'').includes('application/json'))throw offline();
       if(res.status===503&&i+1<attempts)throw offline();
       return res;
     }catch(e){
       if(i+1===attempts){lastRead=0;throw offline()}
       await pause(500*(i+1));
     }
   }
 }
 async function token(){
   if(session)return session;
   if(!opening)opening=(async()=>{
     const r=await request('/api/session',{},3);
     if(!r.ok)throw offline();
     const item=await r.json();
     if(!/^[0-9a-f]{64}$/.test(item.token))throw offline();
     session=item.token;
     return session;
   })().finally(()=>{opening=null});
   return opening;
 }
 window.mecoDemoRequest=async function(path,opts={}){
    if(!/^\/api\/[a-z0-9/-]+$/.test(path))throw offline();
    const run=async()=>request(path,{...opts,headers:{...(opts.headers||{}),Authorization:'Bearer '+await token()}},
            opts.method==='POST'?(path.endsWith('/analyze')?2:1):3);
    let res=await run();
    if(res.status===401){session='';res=await run()}
    return res;
 };
 window.addEventListener('online',()=>{lastRead=0;void config(true).catch(()=>{})});
})();
