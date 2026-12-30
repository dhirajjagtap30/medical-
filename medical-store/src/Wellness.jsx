import {Link} from 'react-router-dom';
import './wellness.css';
const VIDEO='https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260715_082433_69699cf8-444b-4484-93cc-053e57896dfd.mp4';

export default function Wellness(){
  return <div className="wl">
    <video autoPlay loop muted playsInline src={VIDEO}/>
    <div className="wl-chips" aria-hidden="true">{['💊 Medicines','❤️ Heart health','😴 Better sleep','🏃 Stay active'].map((t,n)=><span className="wl-glass" key={t} style={{'--n':n}}>{t}</span>)}</div>
    <div className="wl-body">
      <div>
        <h2>Heal Your Body<br/>Naturally</h2>
        <p>Holistic wellness. Transformative results.</p>
        <Link className="wl-btn wl-glass" to="/contact">Begin Your Journey</Link>
        <ul className="wl-list">{[['🌿','Ayurvedic care','Common herbal and ayurvedic items.'],['🥛','Daily nutrition','Health drinks and supplements.'],['🩺','Health checks','BP monitors and glucometers for home.'],['🧴','Personal care','Skin, hair and hygiene products.']].map(([i,t,d])=>
          <li className="wl-glass" key={t}><span aria-hidden="true">{i}</span><div><b>{t}</b><small>{d}</small></div></li>)}</ul>
      </div>
      <div className="wl-stats">
        <div><strong>48 Hours</strong><span>Initial Consultation</span></div>
        <div><strong>Pharmacist</strong><span>Guidance on everyday products</span></div>
      </div>
    </div>
  </div>;
}
