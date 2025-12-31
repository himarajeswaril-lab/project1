import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { createOrderAPI } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Truck, CreditCard, Banknote, Smartphone } from 'lucide-react';

const Checkout = () => {
    const { cart, total, clearCart } = useCart();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);

    if (cart.length === 0) {
        return (
            <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2rem' }}>{t('cart_empty')}</h2>
                <button className="btn btn-primary" style={{ marginTop: '2rem', padding: '1rem 2rem' }} onClick={() => navigate('/')}>
                    {t('go_shopping')} 🛍️
                </button>
            </div>
        );
    }

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setLoading(true);

        const order = {
            items: cart,
            total,
            address,
            date: new Date().toISOString(),
            status: 'Pending'
        };

        try {
            await createOrderAPI(order);
            await clearCart();
            alert(t('order_placed_success'));
            navigate('/');
        } catch (error) {
            alert(t('order_placed_failed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ paddingTop: '120px', paddingBottom: '4rem', maxWidth: '800px' }}>
            <h1 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                {t('proceed_checkout')} ✅
            </h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                <div className="card" style={{ height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {t('order_summary')} 📋
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {cart.map(item => (
                            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-surface-hover)' }}>
                                <div>
                                    <p style={{ fontWeight: '600' }}>{item.qty}x {t(item.name, { defaultValue: item.name })}</p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{item.vendor}</p>
                                </div>
                                <span style={{ fontWeight: 'bold' }}>₹{(item.price * item.qty).toFixed(0)}</span>
                            </div>
                        ))}
                        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', fontWeight: '800', fontSize: '1.5rem', color: 'var(--color-primary)' }}>
                            <span>{t('total')}</span>
                            <span>₹{total.toFixed(0)}</span>
                        </div>
                    </div>
                </div>

                <form onSubmit={handlePlaceOrder} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.1rem', fontWeight: '600' }}>
                            <Truck size={20} color="var(--color-primary)" /> {t('delivery_address')}
                        </label>
                        <textarea
                            rows="4"
                            required
                            style={{ fontSize: '1.1rem', padding: '1rem' }}
                            placeholder={t('enter_address')}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                        ></textarea>
                    </div>

                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.1rem', fontWeight: '600' }}>
                            <CreditCard size={20} color="var(--color-secondary)" /> {t('payment_method')}
                        </label>
                        <select style={{ fontSize: '1.1rem', padding: '1rem' }}>
                            <option value="cod">💵 {t('cash_on_delivery')}</option>
                            <option value="upi">📱 {t('upi')}</option>
                            <option value="card">💳 {t('card')}</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ width: '100%', padding: '1.25rem', fontSize: '1.25rem', borderRadius: '3rem', marginTop: '1rem' }}
                    >
                        {loading ? t('placing_order') : `${t('place_order')} ➔`}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Checkout;
