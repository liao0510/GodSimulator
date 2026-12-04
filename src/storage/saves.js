const DB='god-simulator-v01:'+location.pathname.replace(/index\.html$/,'');
function open(){return new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('worlds',{keyPath:'slot'});q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function transaction(mode,fn){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('worlds',mode),store=tx.objectStore('worlds');let result;tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||Error('Storage failed'));};fn(store,v=>result=v);});}
export function put(slot,save){return transaction('readwrite',(s,done)=>{const q=s.get(slot);q.onsuccess=()=>{s.put({slot,save,previous:q.result?.save||null,updated:Date.now()});done(true);};});}
export function get(slot){return transaction('readonly',(s,done)=>{const q=s.get(slot);q.onsuccess=()=>done(q.result);});}
