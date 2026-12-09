import React from 'react';
import { ShoppingBag, ShoppingCart } from 'lucide-react';

export default function MarketplaceTab({ pantryLevel, marketplaceItems, cart, setShowCartModal, handleAddToCart }) {
  return (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', margin: 0 }}>Smart Pantry & Marketplace</h1>
          <span style={{ background: 'rgba(245, 158, 11, 0.2)', color: 'var(--color-warning)', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
            Auto-Refill & Delivery
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px' }}>
          Smart kibble inventory level tracking, one-click automated refills, and veterinary pet products.
        </p>
      </div>

      <button 
        onClick={() => setShowCartModal(true)}
        className="btn-primary" 
        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px' }}
      >
        <ShoppingCart size={18} />
        <span>View Cart ({cart.reduce((a, b) => a + b.qty, 0)})</span>
      </button>
    </div>

    {/* Smart Pantry Level Monitor Card */}
    <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px', border: pantryLevel.remainingGrams < 1000 ? '1px solid rgba(251, 191, 36, 0.4)' : '1px solid var(--color-card-border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: 'rgba(251, 191, 36, 0.15)', color: 'var(--color-warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingBag size={28} />
          </div>
          <div>
            <h2 style={{ fontSize: '20px', margin: 0 }}>Smart Pantry Scale: {pantryLevel.foodName}</h2>
            <p style={{ color: 'var(--color-text-secondary)', margin: '4px 0 0', fontSize: '14px' }}>
              IoT Pantry Scale sensor monitoring real-time remaining food
            </p>
          </div>
        </div>

        <button 
          onClick={() => handleAddToCart(marketplaceItems[0])}
          className="btn-primary" 
          style={{ padding: '10px 18px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <ShoppingCart size={16} />
          <span>1-Click Auto Refill</span>
        </button>
      </div>

      {/* Gauge Bar */}
      <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Inventory Fill Level:</span>
          <span style={{ fontSize: '16px', fontWeight: 800, color: pantryLevel.remainingGrams < 1000 ? 'var(--color-warning)' : 'var(--color-primary)' }}>
            {pantryLevel.remainingGrams}g remaining of {pantryLevel.totalCapacityGrams}g ({Math.round((pantryLevel.remainingGrams / pantryLevel.totalCapacityGrams) * 100)}%)
          </span>
        </div>
        <div style={{ width: '100%', height: '14px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '7px', overflow: 'hidden' }}>
          <div style={{
            width: `${Math.round((pantryLevel.remainingGrams / pantryLevel.totalCapacityGrams) * 100)}%`,
            height: '100%',
            background: pantryLevel.remainingGrams < 1000 ? 'linear-gradient(90deg, #F59E0B, #EF4444)' : 'linear-gradient(90deg, #10B981, #059669)',
            borderRadius: '7px',
            transition: 'width 0.4s ease'
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '8px' }}>
          <span>Estimated: ~{pantryLevel.daysLeft} days until empty at daily portion (240g/day)</span>
          <span style={{ color: pantryLevel.remainingGrams < 1000 ? 'var(--color-warning)' : 'var(--color-primary)', fontWeight: 600 }}>
            {pantryLevel.remainingGrams < 1000 ? '⚠️ LOW INVENTORY WARNING' : 'HEALTHY SUPPLY'}
          </span>
        </div>
      </div>
    </div>

    {/* Product Catalog Grid */}
    <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>Curated Veterinary Pet Essentials</h3>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
      {marketplaceItems.map(product => (
        <div 
          key={product.id}
          className="glass-panel"
          style={{
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transition: 'transform 0.2s ease'
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ fontSize: '36px' }}>{product.icon}</span>
              <span style={{ background: 'rgba(255,255,255,0.06)', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                {product.category}
              </span>
            </div>
            <h4 style={{ fontSize: '16px', margin: '0 0 6px' }}>{product.name}</h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
              {product.desc}
            </p>
          </div>

          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-primary)' }}>
                ₹{product.price}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>★ {product.rating} rating</div>
            </div>

            <button
              onClick={() => handleAddToCart(product)}
              className="btn-primary"
              style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <ShoppingCart size={14} />
              <span>Add</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
  );
}
