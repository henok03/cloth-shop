// src/App.jsx
import React from 'react';
import UsersDashboard from './users-dashbord';
import Admin from './admin';
import Contact from './contact';
import About from './about';

function App() {
  // Grab the current URL path (e.g., "/admin", "/about", "/contact", or "/")
  const currentPath = window.location.pathname;

  // Render the matching component based on the URL path
  const renderPage = () => {
    switch (currentPath) {
      case '/admin':
        return <Admin />;
      case '/about':
        return <About />;
      case '/contact':
        return <Contact />;
      default:
        // Any other URL (like "/" or empty) defaults to the main shop
        return <UsersDashboard />;
    }
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', backgroundColor: '#000' }}>
      {renderPage()}
    </div>
  );
}

export default App;