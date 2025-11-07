import React, { useEffect, useState } from 'react';
import { fetchProducts, fetchCart, addToCart, removeFromCart, updateCartQty, checkout } from './api';
import Products from './components/Products';
import Cart from './components/Cart';
import CheckoutModal from './components/CheckoutModal';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [showCheckout, setShowCheckout] = useState(false);
  const [receipt, setReceipt] = useState(null);

  async function loadProducts() {
    const data = await fetchProducts();
    setProducts(data);
  }
  async function loadCart() {
    const data = await fetchCart();
    setCart(data);
  }

  useEffect(() => { loadProducts(); loadCart(); }, []);

  async function handleAdd(productId) {
    await addToCart(productId, 1);
    await loadCart();
  }

  async function handleRemove(cartId) {
    await removeFromCart(cartId);
    await loadCart();
  }

  async function handleQtyChange(cartId, qty) {
    if (qty <= 0) return;
    await updateCartQty(cartId, qty);
    await loadCart();
  }

  async function handleCheckout(form) {
    const cartItems = cart.items.map(i => ({ productId: i.productId, qty: i.qty }));
    const res = await checkout(cartItems, form.name, form.email);
    if (res && res.receipt) {
      setReceipt(res.receipt);
      setShowCheckout(true);
      await loadCart();
    }
  }

  return (
    <div className="container">
      <h1>Vibe Commerce - Mock Cart (MongoDB)</h1>
      <div className="layout">
        <Products products={products} onAdd={handleAdd} />
        <Cart items={cart.items} total={cart.total} onRemove={handleRemove} onQtyChange={handleQtyChange} onCheckout={() => setShowCheckout(true)} />
      </div>

      <CheckoutModal
        open={showCheckout}
        onClose={() => { setShowCheckout(false); setReceipt(null); }}
        onSubmit={handleCheckout}
        receipt={receipt}
      />

      <footer style={{marginTop:20}}>Built for Vibe Commerce screening - mock checkout only.</footer>
    </div>
  );
}
