import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const Admin = () => {
  const { user } = useContext(AppContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('products');
  
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  
  const [formData, setFormData] = useState({ id: null, name: '', price: '', category: 'Men', image: '' });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
    } else {
      fetchProducts();
      fetchOrders();
    }
  }, [user, navigate]);

  const fetchProducts = () => {
    fetch('http://localhost:5000/products')
      .then(res => res.json())
      .then(data => setProducts(data));
  };

  const fetchOrders = () => {
    fetch('http://localhost:5000/orders')
      .then(res => res.json())
      .then(data => setOrders(data));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEditing) {
      await fetch(`http://localhost:5000/products/${formData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name, 
          price: formData.price, 
          category: formData.category, 
          image: formData.image
        })
      });
    } else {
      await fetch('http://localhost:5000/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name, 
          price: formData.price, 
          category: formData.category, 
          image: formData.image
        })
      });
    }
    
    // Reset Form
    setFormData({ id: null, name: '', price: '', category: 'Men', image: '' });
    setIsEditing(false);
    fetchProducts();
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:5000/products/${id}`, {
      method: 'DELETE'
    });
    fetchProducts();
  };

  const startEdit = (p) => {
    setIsEditing(true);
    setFormData({ id: p.id, name: p.name, price: p.price, category: p.category, image: p.image });
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div>
      <h2 style={{fontSize: '2.5rem', marginBottom: '10px'}}>Admin Dashboard</h2>
      
      <div className="admin-tabs">
        <div className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
          Manage Products
        </div>
        <div className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
          Customer Orders
        </div>
      </div>

      {activeTab === 'products' && (
        <div style={{display: 'flex', gap: '40px', flexWrap: 'wrap', alignItems: 'flex-start'}}>
          
          <div className="form-container" style={{margin: '0', flex: '1', minWidth: '300px'}}>
            <h3>{isEditing ? '✎ Edit Product' : '+ Add New Product'}</h3>
            <form onSubmit={handleSubmit} style={{marginTop: '20px'}}>
              <div className="form-group">
                <label>Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Price</label>
                <input required type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select 
                  value={formData.category} 
                  onChange={e => setFormData({...formData, category: e.target.value})}
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                </select>
              </div>
              <div className="form-group">
                <label>Image URL</label>
                <input required type="text" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
              </div>
              <button type="submit" className="btn btn-primary" style={{width: '100%'}}>
                {isEditing ? 'Update Product' : 'Add Product'}
              </button>
              {isEditing && (
                <button 
                  type="button" 
                  className="btn" 
                  style={{width: '100%', marginTop: '10px', background: '#e0e0e0', color: '#333'}}
                  onClick={() => { setIsEditing(false); setFormData({ id: null, name: '', price: '', category: 'Men', image: '' }); }}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </div>

          <div style={{flex: '2', minWidth: '500px'}}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td><img src={p.image} alt={p.name} style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px'}} /></td>
                    <td style={{fontWeight: '600'}}>{p.name}</td>
                    <td>{p.category}</td>
                    <td style={{color: 'var(--primary)', fontWeight: '700'}}>${p.price}</td>
                    <td>
                      <div style={{display: 'flex', gap: '10px'}}>
                        <button className="btn" style={{padding: '6px 12px', fontSize: '0.85rem', background: '#f0f0f0', border: '1px solid #ccc'}} onClick={() => startEdit(p)}>
                          Edit
                        </button>
                        <button className="btn btn-danger" style={{padding: '6px 12px', fontSize: '0.85rem'}} onClick={() => handleDelete(p.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div style={{background: 'white', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid var(--secondary)'}}>
          {orders.length === 0 ? (
            <p style={{textAlign: 'center', color: '#666', padding: '30px'}}>No orders have been placed yet.</p>
          ) : (
            <div style={{display: 'grid', gap: '20px'}}>
              {orders.map(order => (
                <div key={order.id} style={{border: '1px solid #eee', padding: '20px', borderRadius: '8px', background: '#fafafa'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ddd', paddingBottom: '15px', marginBottom: '15px'}}>
                    <div>
                      <h3 style={{fontSize: '1.2rem'}}>Order #{order.id}</h3>
                      <p style={{color: '#666', fontSize: '0.9rem'}}>{new Date(order.date).toLocaleString()}</p>
                    </div>
                    <div style={{textAlign: 'right'}}>
                      <span style={{background: 'var(--success)', color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold'}}>{order.status}</span>
                      <h3 style={{color: 'var(--primary)', marginTop: '5px'}}>${order.total.toFixed(2)}</h3>
                    </div>
                  </div>
                  
                  <div style={{display: 'flex', gap: '30px', flexWrap: 'wrap'}}>
                    <div style={{flex: '1'}}>
                      <h4 style={{marginBottom: '5px', color: '#555'}}>Customer (COD)</h4>
                      <p><strong>Name:</strong> {order.customerInfo.name}</p>
                      <p><strong>Email:</strong> {order.email}</p>
                      <p><strong>Phone:</strong> {order.customerInfo.phone}</p>
                      <p><strong>Address:</strong> {order.customerInfo.address}</p>
                    </div>
                    <div style={{flex: '1'}}>
                      <h4 style={{marginBottom: '5px', color: '#555'}}>Items Purchased</h4>
                      <ul style={{listStyle: 'none', padding: 0}}>
                        {order.items.map((item, i) => (
                          <li key={i} style={{display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.95rem'}}>
                            <span>{item.name}</span>
                            <strong>${item.price}</strong>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default Admin;
