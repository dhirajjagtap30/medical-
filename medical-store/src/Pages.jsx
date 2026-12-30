import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import './contact.css';
import './pages.css';

function useReveal(){
  const ref=useRef(null);
  useEffect(()=>{
    const io=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.15});
    ref.current.querySelectorAll('.rv').forEach(el=>io.observe(el));
    return ()=>io.disconnect();
  },[]);
  return ref;
}
const Head=({title,text,icons})=><header className="ct-head pg-head">
  <h1>{title}</h1><p>{text}</p>
  <div className="pg-float" aria-hidden="true">{icons.map((i,n)=><span key={i} style={{'--n':n}}>{i}</span>)}</div>
</header>;

const Cards=({list})=><div className="pg-cards">{list.map(([i,t,d],n)=>
  <div className="pg-card rv" style={{'--n':n}} key={t}><span aria-hidden="true">{i}</span><h3>{t}</h3><p>{d}</p></div>)}</div>;

const Cta=({title,href,label})=><div className="pg-cta rv"><h2>{title}</h2><a href={href} target="_blank" rel="noreferrer">{label}</a></div>;

export function About({shop,items,wa}){
  const ref=useReveal();
  return <div className="ct pg" ref={ref}>
    <Head title={`About ${shop.name}`} text={shop.about} icons={['💊','🩺','🌿','❤️']}/>
    <h2 className="pg-title rv">How we look after you</h2>
    <Cards list={[['🧑‍⚕️','Pharmacist checks','Your prescription is checked before medicines are given.'],['🔎','Availability first','We tell you what is in stock before you visit.'],['💰','Price confirmed','You know the price before pickup.'],['🔒','Safe dispensing','Prescription medicines need a valid prescription.']]}/>
    <h2 className="pg-title rv">What you will find here</h2>
    <div className="pg-marquee" aria-hidden="true"><div>{[...items,...items].map(([i,t],n)=><span key={n}>{i} {t}</span>)}</div></div>
    <p className="rv"><Link className="pg-link" to="/products">See all products</Link></p>
    <Cta title="Need a medicine today?" href={wa('Hello, I want to check if a medicine is available.')} label="Ask on WhatsApp"/>
  </div>;
}

const more=[
  ['What should the prescription photo show?','The doctor’s name and signature, the date, the patient’s name and every medicine, all readable.'],
  ['How do I know if a medicine is in stock?','Send us the name or your prescription on WhatsApp and we will check.'],
  ['When will I know the price?','We confirm the price before you buy.'],
  ['Can I change a medicine or dose myself?','No. Please ask your doctor before changing any medicine or dose.'],
  ['What if I have a serious symptom?','Do not wait for a message reply. See a doctor or go to the nearest hospital.']
];
export function Faq({faqs,wa}){
  const ref=useReveal();
  const [q,setQ]=useState('');
  const list=[...faqs,...more].filter(f=>f.join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  return <div className="ct pg" ref={ref}>
    <Head title="Common questions" text="Search for your question or browse the answers below." icons={['❓','💬','💡','🩹']}/>
    <input className="pg-search" type="search" aria-label="Search questions" placeholder="Search, for example: price" value={q} onChange={e=>setQ(e.target.value)}/>
    <div className="pg-faq">{list.map(([a,b],n)=><details key={a} style={{'--n':n}}><summary>{a}</summary><p>{b}</p></details>)}
      {!list.length&&<p>No matching question. Ask us on WhatsApp.</p>}</div>
    <Cta title="Still have a question?" href={wa('Hello, I have a question.')} label="Ask us"/>
  </div>;
}
