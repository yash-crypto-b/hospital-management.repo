import React from 'react';
import{
  BrowserRouter as Router,
  Routes , Route,
  Link , useNavigate
}from 'react-router-dom';
import Appointments
from './components/Appointments';
import Doctors from './components/Doctors';
import Patients from './components/Patients';
import './App.css'
const App =()=>{
  const isLinkActive =(path)=>{
    window.location.pathname === path;
    return(
     <Router>
      <div className ="container"> 
        <h1 style={{color:"green"}}>
          HOSPITYA
        </h1>
        <nav>
          <ul>
            <li className={isLinkActive('./appointment')? 'active' :''}>
            <link to = "/appointments">Appointments</link>

            </li>
            <li className={isLinkActive('/doctors')}>Doctors</li>
            <li className={isLinkActive('/patietns')?'active' : ''}>
              <link to ="patients">Patients</link>
            </li>
          </ul>
        </nav>
        <Routes>
          <Route path="/" element={<Appointments/>}>

          </Route>
          <Route path="/appointments" element={<Appointments/>}>

          </Route>
          <Route path="/doctors" element={<Doctor/>}>

          </Route>
          <Route path="/patients" elements={<Patients/>}></Route>
        </Routes>
        
          
        
      

      </div>
     </Router>
    );
};
};
export default App;

