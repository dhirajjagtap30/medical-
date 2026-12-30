const fields=[['name','Shop name'],['phone','WhatsApp number with country code'],['display','Phone shown on website'],['address','Address'],['hours','Opening hours'],['title','Home page heading'],['intro','Home page text'],['about','About page text'],['tagline','Footer text']];
const lists=[['items','Products',['Icon','Name','Description']],['faqs','FAQ',['Question','Answer']]];

export default function Editor({site,setSite,reset}){
  const set=(k,v)=>setSite(s=>({...s,[k]:v}));
  return <>
    <p>Changes are saved as you type. They show only in this browser until a backend is connected.</p>
    <form onSubmit={e=>e.preventDefault()}><h2>Shop and page text</h2>
      {fields.map(([k,l])=><label key={k}>{l}<input value={site[k]} onChange={e=>set(k,e.target.value)}/></label>)}</form>
    {lists.map(([k,title,cols])=><form key={k} onSubmit={e=>e.preventDefault()}><h2>{title}</h2>
      {site[k].map((row,i)=><div className="row" key={i}>
        {cols.map((c,j)=><input key={c} aria-label={c} placeholder={c} value={row[j]} onChange={e=>set(k,site[k].map((r,n)=>n===i?r.map((v,m)=>m===j?e.target.value:v):r))}/>)}
        <button type="button" onClick={()=>confirm('Delete this entry?')&&set(k,site[k].filter((_,n)=>n!==i))}>Delete</button></div>)}
      <button type="button" onClick={()=>set(k,[...site[k],cols.map(()=>'')])}>Add new</button></form>)}
    <button onClick={()=>confirm('Restore the original website text?')&&reset()}>Restore original text</button>
  </>;
}
