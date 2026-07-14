// src/App.jsx
import React from 'react';
import UsersDashboard from './users-dashbord';
import Admin from './admin'; // Import your admin page component

function App() {
  // Checks if the current browser URL ends with "/admin"
  const isAdminPath = window.location.pathname === '/admin';

  return (
    <div style={{ width: '100%', minHeight: '100vh', backgroundColor: '#000' }}>
      {isAdminPath ? <Admin /> : <UsersDashboard />}
    </div>
  );
}

export default App;