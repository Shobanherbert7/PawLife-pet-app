import React from 'react';
import { CheckCircle, X, ShoppingCart } from 'lucide-react';

export default function CartModal({ cart, setShowCartModal, promoCode, setPromoCode, discountPercent, orderSuccess, handleApplyPromo, handleCheckout }) {
  return (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 250 }}>
    <div className="glass-panel" style={{ width: '480px', padding: '32px', maxHeight: '90vh', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShoppingCart size={22} color="var(--color-primary)" />
          <h3 style={{ margin: 0 }}>PawLife Cart & Refill</h3>
        </div>
        <button onClick={() => setShowCartModal(false)} style={{ background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' }}>
          <X size={20} />
        </button>
      </div>

      {orderSuccess ? (
        <div style={{ textAlign: 'center', padding: '32px 16px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', border: '2px solid var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--color-primary)' }}>
            <CheckCircle size={36} />
          </div>
          <h2 style={{ fontSize: '22px', margin: '0 0 8px' }}>Order Placed Successfully!</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
            Smart Pantry auto-refill confirmed. Expected delivery in 2 business days. Inventory level restored to 100%.
          </p>
        </div>
      ) : (
        <div>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--color-text-secondary)' }}>
              Your cart is currently empty. Add products from the marketplace or tap 1-Click Auto Refill.
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>{item.icon}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '14px' }}>{item.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Qty: {item.qty} • ₹{item.price} each</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                      ₹{item.price * item.qty}
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code Form */}
              <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                <input
                  placeholder="Enter Promo Code (e.g. PAWFIRST)"
                  value={promoCode}
                  onChange={e => setPromoCode(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--color-card-border)',
                    color: '#FFF',
                    fontSize: '13px'
                  }}
                />
                <button type="submit" style={{ padding: '10px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.1)', color: '#FFF', border: '1px solid var(--color-card-border)', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>
                  Apply
                </button>
              </form>

              {discountPercent > 0 && (
                <div style={{ fontSize: '12px', color: 'var(--color-success)', background: 'rgba(74, 222, 128, 0.1)', padding: '6px 12px', borderRadius: '8px', marginBottom: '16px' }}>
                  🎉 Promo Code '{promoCode.toUpperCase()}' applied: 20% discount activated!
                </div>
              )}

              {/* Cost Calculation */}
              <div style={{ borderTop: '1px solid var(--color-card-border)', paddingTop: '16px', marginBottom: '20px', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(() => {
                  const subtotal = cart.reduce((a, b) => a + (b.price * b.qty), 0);
                  const discount = Math.round(subtotal * (discountPercent / 100));
                  const total = subtotal - discount;
                  return (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
                        <span>Subtotal:</span>
                        <span>₹{subtotal}</span>
                      </div>
                      {discountPercent > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-success)' }}>
                          <span>Discount (20%):</span>
                          <span>-₹{discount}</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '18px', color: '#FFF', marginTop: '4px' }}>
                        <span>Total Due:</span>
                        <span style={{ color: 'var(--color-primary)' }}>₹{total}</span>
                      </div>
                    </>
                  );
                })()}
              </div>

              <button
                onClick={handleCheckout}
                className="btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '15px' }}
              >
                Complete 1-Click Order & Auto-Refill
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  </div>
  );
}
