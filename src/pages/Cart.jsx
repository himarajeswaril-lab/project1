import { useCart } from '../context/CartContext';
import { Trash2, PlusCircle, MinusCircle, Volume2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Cart = () => {
    const { cart, removeFromCart, updateQty, total } = useCart();
    const { t, i18n } = useTranslation();

    const speak = (text) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = i18n.language === 'en' ? 'en-US' :
            i18n.language === 'hi' ? 'hi-IN' :
                i18n.language === 'te' ? 'te-IN' :
                    i18n.language === 'bn' ? 'bn-IN' : 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    if (cart.length === 0) {
        return (
            <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
                <h2>{t('cart_empty')}</h2>
                <p style={{ color: 'var(--color-text-muted)', marginTop: '1rem' }}>
                    {t('cart_empty_msg')}
                </p>
                <Link to="/" className="btn btn-primary" style={{ marginTop: '2rem' }}>{t('home')}</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
            <h1 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {t('your_cart')} 🛒
            </h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {cart.map(item => (
                        <div key={item.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', borderLeft: '5px solid var(--color-primary)' }}>
                            <Link to={`/product/${item.id}`}>
                                <img src={item.image} alt={item.name} style={{ width: '100px', height: '100px', borderRadius: '0.75rem', objectFit: 'cover' }} />
                            </Link>
                            <div style={{ flexGrow: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Link to={`/product/${item.id}`} style={{ color: 'inherit' }}>
                                        <h3 style={{ fontSize: '1.2rem' }}>{t(item.name, { defaultValue: item.name })}</h3>
                                    </Link>
                                    <button
                                        onClick={() => speak(t(item.name, { defaultValue: item.name }))}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)' }}
                                        title="Listen Name"
                                    >
                                        <Volume2 size={18} />
                                    </button>
                                </div>
                                <p style={{ color: 'var(--color-primary)', fontWeight: 'bold', fontSize: '1.1rem' }}>₹{item.price.toFixed(0)}</p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <button
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#f43f5e', padding: 0 }}
                                    onClick={() => updateQty(item.id, item.qty - 1)}
                                >
                                    <MinusCircle size={32} />
                                </button>
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', minWidth: '30px', textAlign: 'center' }}>{item.qty}</span>
                                <button
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#10b981', padding: 0 }}
                                    onClick={() => updateQty(item.id, item.qty + 1)}
                                >
                                    <PlusCircle size={32} />
                                </button>
                            </div>
                            <button
                                onClick={() => removeFromCart(item.id)}
                                style={{ color: '#94a3b8', border: 'none', background: 'none', cursor: 'pointer' }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#f43f5e'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
                            >
                                <Trash2 size={28} />
                            </button>
                        </div>
                    ))}
                </div>

                <div>
                    <div className="card" style={{ height: 'fit-content', padding: '2rem', background: 'var(--color-surface)', borderRadius: '1rem', border: '1px solid var(--color-surface-hover)' }}>
                        <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--color-surface-hover)', paddingBottom: '0.5rem' }}>{t('order_summary')} 📋</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--color-text-muted)' }}>
                            <span>{t('subtotal')}</span>
                            <span>₹{total.toFixed(0)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-text-main)' }}>
                            <span>{t('total')}</span>
                            <span>₹{total.toFixed(0)}</span>
                        </div>
                        <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', textAlign: 'center', padding: '1rem', fontSize: '1.1rem', borderRadius: '2rem' }}>
                            {t('proceed_checkout')} ➔
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Cart;
