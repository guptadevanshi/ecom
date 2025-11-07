import React from 'react';

export default function Products({ products = [], onAdd }) {
  return (
    <div className="products">
      <h2>Products</h2>
      <div className="grid">
        {products.map(p => (
          <div className="card" key={p._id || p.id}>
            <div className="card-body">
              <h3>{p.name}</h3>
              <p>₹{p.price}</p>
              <button onClick={() => onAdd(p._id || p.id)}>Add to cart</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
