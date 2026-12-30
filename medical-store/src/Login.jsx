import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {admin} from './shop';
import './login.css';

const Icon=({d})=><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>;
const userIcon='M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0';
const lockIcon='M6 11h12v9H6Zm2 0V8a4 4 0 0 1 8 0v3';
const eyeIcon='M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Zm10 2.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z';

export default function Login({onLogin}){
  const [error,setError]=useState(''),[show,setShow]=useState(false),go=useNavigate();
  const submit=e=>{e.preventDefault();const f=new FormData(e.target);
    if(f.get('user')===admin.user&&f.get('pass')===admin.pass){onLogin(true);go('/admin');}else setError('Wrong username or password.');};
  return <div className="gl">
    <form className="gl-card" onSubmit={submit}>
      <h1>Admin <em>Login</em></h1>
      <p className="gl-sub">Sign in to manage your store</p>
      <label htmlFor="gl-user">Username</label>
      <div className="gl-field"><Icon d={userIcon}/><input id="gl-user" name="user" placeholder="Enter username" autoComplete="username" required/></div>
      <label htmlFor="gl-pass">Password</label>
      <div className="gl-field"><Icon d={lockIcon}/><input id="gl-pass" name="pass" type={show?'text':'password'} placeholder="Enter password" autoComplete="current-password" required/>
        <button type="button" className="gl-eye" aria-label={show?'Hide password':'Show password'} aria-pressed={show} onClick={()=>setShow(!show)}><Icon d={eyeIcon}/></button></div>
      {error&&<p className="gl-error" role="alert">{error}</p>}
      <button type="submit" className="gl-go">Sign In →</button>
      <p className="gl-back"><Link to="/">← Back to website</Link></p>
    </form>
  </div>;
}
