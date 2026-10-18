import {useEffect,useState} from 'react';
import {watchForUpdates} from './pwaUpdates';
export function PwaUpdate(){
  const[apply,setApply]=useState<(()=>void)|null>(null);
  useEffect(()=>{
    if(!import.meta.env.PROD||!('serviceWorker' in navigator))return;
    return watchForUpdates(update=>setApply(()=>update));
  },[]);
  if(!apply)return null;
  return <aside className="updatebanner" role="status"><span>En ny version er klar.</span><button className="small" onClick={apply}>Opdatér</button></aside>;
}
