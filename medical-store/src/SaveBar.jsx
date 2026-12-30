import {useEffect,useState} from 'react';

// Changes are stored in this browser as soon as they are made. This bar shows it and handles backups.
export default function SaveBar({db,setDb,site,setSite}){
  const [msg,setMsg]=useState('');
  const save=()=>{try{
    localStorage.setItem('medshop-v1',JSON.stringify(db));localStorage.setItem('medshop-site',JSON.stringify(site));
    setMsg('✓ Saved at '+new Date().toLocaleTimeString('en-IN'));
  }catch{setMsg('Not saved. This browser is blocking storage.');}};
  useEffect(save,[db,site]);
  const backup=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({db,site})],{type:'application/json'}));a.download=`medshop-backup-${new Date().toLocaleDateString('en-CA')}.json`;a.click();};
  const restore=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
    try{const data=JSON.parse(await file.text()),next=data.db||data;
      if(!Array.isArray(next.batches)||!Array.isArray(next.sales))throw 0;
      if(!confirm('Replace the current data with this backup?'))return;
      setDb(next);if(data.site)setSite(data.site);
    }catch{alert('This is not a valid backup file.');}};
  return <div className="savebar">
    <button onClick={save}>💾 Save changes</button><button onClick={backup}>Download backup</button>
    <label>Restore backup<input type="file" accept=".json" onChange={restore}/></label>
    <span role="status">{msg}</span></div>;
}
