import React from 'react';

export default function Cart({ items = [], total = 0, onRemove, onQtyChange, onCheckout }) {
  return (
    <div className="cart">
      <h2>Cart</h2>
      {items.length === 0 ? <p>Cart is empty</p> : (
        <div>
          {items.map(it => (
            <div className="cart-item" key={it.id}>
              <div>{it.name}</div>
              <div>₹{it.price} x
                <input type="number" min="1" value={it.qty} onChange={(e) => onQtyChange(it.id, Number(e.target.value))} style={{width:60, marginLeft:8}} />
                = ₹{it.lineTotal}
              </div>
              <div>
                <button onClick={() => onRemove(it.id)}>Remove</button>
              </div>
            </div>
          ))}
          <div className="cart-total">Total: ₹{total}</div>
          <div style={{marginTop:10}}>
            <button onClick={onCheckout}>Checkout</button>
          </div>
        </div>
      )}
    </div>
  );
}
