import {createRoot} from 'react-dom/client';
import {HashRouter} from 'react-router-dom';
import App from './App';import './style.css';import './spatial.css';
import './tilt';
import './seed';
createRoot(document.getElementById('root')).render(<HashRouter><App/></HashRouter>);
