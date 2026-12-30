import {useState} from 'react';
import './contact.css';

export default function Contact({shop,wa}){
  const [form,setForm]=useState({name:'',phone:'',msg:''});
  const set=k=>e=>setForm({...form,[k]:e.target.value});
  const send=e=>{
    e.preventDefault();
    window.open(wa(`Hello, I am ${form.name}.\nMobile: ${form.phone}\n${form.msg}`),'_blank','noopener');
  };
  const map=encodeURIComponent(`${shop.name}, ${shop.address}`);
  const cards=[
    ['📍','Visit us',shop.address,`https://www.google.com/maps/search/?api=1&query=${map}`,'Get directions'],
    ['📞','Call us',shop.display,'tel:+'+shop.phone,'Call now'],
    ['💬','WhatsApp','Send your prescription photo',wa('Hello, I want to send my prescription.'),'Open chat'],
    ['🕘','Opening hours',shop.hours]
  ];
  return <div className="ct">
    <header className="ct-head">
      <h1>Contact {shop.name}</h1>
      <p>Ask about a medicine, send your prescription or visit the shop.</p>
    </header>

    <div className="ct-cards">{cards.map(([icon,title,text,href,action])=>
      <div className="ct-card" key={title}>
        <span className="ct-icon" aria-hidden="true">{icon}</span>
        <h3>{title}</h3>
        <p>{text}</p>
        {href&&<a href={href} target={href.startsWith('http')?'_blank':undefined} rel="noreferrer">{action}</a>}
      </div>)}
    </div>

    <div className="ct-main">
      <form className="ct-form" onSubmit={send}>
        <h2>Send us a message</h2>
        <label>Your name<input required autoComplete="name" value={form.name} onChange={set('name')}/></label>
        <label>Mobile number<input required type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[0-9]{10}" title="Enter a 10 digit mobile number" maxLength="10" value={form.phone} onChange={set('phone')}/></label>
        <label>Message<textarea required rows="5" value={form.msg} onChange={set('msg')}/></label>
        <button type="submit">Send on WhatsApp</button>
      </form>
      <iframe className="ct-map" title="Shop location" loading="lazy" src={`https://maps.google.com/maps?q=${map}&output=embed`}/>
    </div>
  </div>;
}
