import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const Navbar = () => {
  const { cart, user, logout } = useContext(AppContext);

  return (
    <nav className="navbar container">
      <Link to="/" className="nav-brand">Vennela's</Link>
      <div className="nav-links">
        <Link to="/" className="nav-link">Shop</Link>
        <Link to="/cart" className="nav-link">Cart ({cart.length})</Link>
        
        {user ? (
          <>
            {user.role === 'admin' && <Link to="/admin" className="nav-link">Admin</Link>}
            <button onClick={logout} className="btn btn-danger" style={{marginLeft: '10px', padding: '5px 10px'}}>Logout</button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary">Login</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
