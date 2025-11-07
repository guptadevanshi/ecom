import React, { useState } from 'react';

export default function CheckoutModal({ open, onClose, onSubmit, receipt }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({ name, email });
  }

  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <button className="close" onClick={onClose}>×</button>
        {!receipt ? (
          <form onSubmit={handleSubmit}>
            <h3>Checkout</h3>
            <label>Name</label>
            <input required value={name} onChange={e => setName(e.target.value)} />
            <label>Email</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} />
            <button type="submit">Confirm</button>
          </form>
        ) : (
          <div>
            <h3>Receipt</h3>
            <div>ID: {receipt.id}</div>
            <div>Name: {receipt.name}</div>
            <div>Time: {new Date(receipt.timestamp).toLocaleString()}</div>
            <ul>
              {receipt.items.map(it => (
                <li key={it.productId}>{it.name} x {it.qty} = ₹{it.lineTotal}</li>
              ))}
            </ul>
            <div>Total: ₹{receipt.total}</div>
            <div style={{marginTop:10}}>
              <button onClick={onClose}>Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
