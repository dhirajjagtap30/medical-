import {useEffect,useRef,useState} from 'react';
import {demo} from './demo';
import {brandOf} from './brandOf';
import './brandstock.css';

function Count({to}){
  const [n,setN]=useState(0);
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setN(to);return;}
    let id,start;const step=t=>{start??=t;const p=Math.min(1,(t-start)/1100);setN(Math.round(to*(1-(1-p)**3)));if(p<1)id=requestAnimationFrame(step);};
    id=requestAnimationFrame(step);return ()=>cancelAnimationFrame(id);
  },[to]);
  return n;
}
function Card({brand,items,n}){
  const ref=useRef(null),[seen,setSeen]=useState(false);
  useEffect(()=>{const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setSeen(true);io.disconnect();}},{threshold:.15});io.observe(ref.current);return ()=>io.disconnect();},[]);
  const total=items.reduce((t,m)=>t+m.qty,0),peak=Math.max(1,...items.map(m=>m.qty));
  return <div ref={ref} className={seen?'bs-wrap in':'bs-wrap'} style={{'--d':(n%3)*.12+'s','--h':(n*67+165)%360}}>
    <article className="bs-card">
      <header><span className="bs-logo" aria-hidden="true">{brand[0]}</span><div><h3>{brand}</h3><p>{items.length} {items.length>1?'products':'product'}</p></div>
        <div className="bs-total"><b>{seen?<Count to={total}/>:0}</b><p>units</p></div></header>
      <ul>{items.map((m,i)=><li key={m.name} style={{'--i':i}}>
        <div><span>{m.name}</span><em>₹{m.price}</em></div>
        <div className="bs-bar"><i style={{width:m.qty/peak*100+'%'}}/></div>
        <p className={m.qty===0?'out':m.qty<=10?'low':''}>{m.qty===0?'Out of stock':m.qty<=10?`Only ${m.qty} left`:`${m.qty} in stock`}</p></li>)}</ul>
    </article></div>;
}
// Brand-wise stock from dashboard data. Cost price is never displayed.
export default function Medicines({limit}){
  const [pick,setPick]=useState('All'),[q,setQ]=useState('');
  let batches=[];
  try{batches=(JSON.parse(localStorage.getItem('medshop-v1'))||demo()).batches;}catch{}
  const today=new Date().toLocaleDateString('en-CA'),map=new Map();
  batches.filter(b=>b.expiry>=today).forEach(b=>{const brand=brandOf(b),k=(brand+'|'+b.name).toLowerCase();map.set(k,{brand,name:b.name,price:b.price,qty:b.qty+(map.get(k)?.qty||0)});});
  const all=[...map.values()],names=[...new Set(all.map(m=>m.brand))].sort();
  if(!all.length)return null;
  const find=q.trim().toLowerCase();
  const shown=names.filter(b=>pick==='All'||b===pick).map(b=>[b,all.filter(m=>m.brand===b&&(m.name+' '+b).toLowerCase().includes(find))]).filter(([,l])=>l.length).slice(0,limit);
  return <section className="bs"><h2>Brand wise stock</h2>
    {!limit&&<><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search medicine or brand" aria-label="Search medicine or brand"/>
      <div className="bs-chips">{['All',...names].map(b=><button key={b} className={pick===b?'on':''} aria-pressed={pick===b} onClick={()=>setPick(b)}>{b}</button>)}</div></>}
    <div className="bs-grid">{shown.map(([b,l],n)=><Card key={b} brand={b} items={l} n={n}/>)}</div>
    {!shown.length&&<p>No matching medicine.</p>}
  </section>;
}
