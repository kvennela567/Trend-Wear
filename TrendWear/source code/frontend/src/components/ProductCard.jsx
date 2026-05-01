import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useContext(AppContext);

  return (
    <div className="product-card">
      <img src={product.image} alt={product.name} className="product-img" loading="lazy" />
      <div className="product-info">
        <h3 className="product-title">{product.name}</h3>
        <p style={{color: '#666', fontSize: '0.9rem', marginBottom: '5px'}}>{product.category}</p>
        <div className="product-price">${product.price}</div>
        <button 
          className="btn btn-primary" 
          style={{width: '100%'}}
          onClick={() => addToCart(product)}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
