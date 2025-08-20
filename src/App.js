import './App.css';
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import EmployeeList from './components/EmployeeList';
import ProjectList from './components/ProjectList';
import LoginForm from './components/LoginForm';
import AssignEmployee from './components/AssignEmployee';

function App() {
  return (
    
    <Router>
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/employees" element={<EmployeeList />} />
        <Route path="/projects" element={<ProjectList />} />
        <Route path="/assign" element={<AssignEmployee />} />
      </Routes>
    </Router>
  );
}

export default App;