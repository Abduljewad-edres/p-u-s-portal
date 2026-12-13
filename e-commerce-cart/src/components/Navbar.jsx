import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="uf-navbar">
      <h2 className="uf-navbar-brand">UniFlow 🏛️</h2>
      <div className="uf-navbar-actions">
        <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Home</Link>
        <button 
          onClick={() => navigate("/")}
          style={{ backgroundColor: '#ff1744', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;