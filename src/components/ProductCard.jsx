import { Clock, Calendar, Volume2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import styles from './ProductCard.module.css';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { t, i18n } = useTranslation();
    const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

    const speak = (text) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = i18n.language === 'en' ? 'en-US' :
            i18n.language === 'hi' ? 'hi-IN' :
                i18n.language === 'te' ? 'te-IN' :
                    i18n.language === 'bn' ? 'bn-IN' : 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    // Calculate expiry
    const expiryDate = new Date(product.expiryDate);
    const now = new Date();
    const diffTime = Math.abs(expiryDate - now);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let expiryText = t('expires_in_days', { days: diffDays });
    if (diffDays === 0) expiryText = t('expires_today');
    if (diffDays === 1) expiryText = t('expires_tomorrow');
    if (now > expiryDate) expiryText = t('expired');

    return (
        <div className={styles.card}>
            <Link to={`/product/${product.id}`} style={{ display: 'block' }}>
                <div className={styles.imageContainer}>
                    <img src={product.image} alt={product.name} />
                    <span className={styles.discountBadge}>-{discount}%</span>
                </div>
            </Link>
            <div className={styles.content}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <Link to={`/product/${product.id}`} style={{ flexGrow: 1 }}>
                        <h3 style={{ margin: 0 }}>{t(product.name, { defaultValue: product.name })}</h3>
                    </Link>
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            speak(t(product.name, { defaultValue: product.name }));
                        }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)' }}
                        title="Listen Name"
                    >
                        <Volume2 size={20} />
                    </button>
                </div>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>{product.vendor}</h4>

                <Link to={`/product/${product.id}`} style={{ color: 'inherit' }}>
                    <div className={styles.meta} style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Clock size={14} />
                            <span>{t('pickup')}: {product.pickupTime}</span>
                        </div>
                        {product.expiryDate && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f43f5e', fontWeight: 'bold' }}>
                                <Calendar size={14} />
                                <span>{expiryText}</span>
                            </div>
                        )}
                    </div>

                    <div className={styles.priceRow}>
                        <div className={styles.prices}>
                            <span className={styles.price} style={{ fontSize: '1.5rem' }}>₹{product.price.toFixed(0)}</span>
                            <span className={styles.originalPrice}>₹{product.originalPrice.toFixed(0)}</span>
                        </div>
                    </div>
                </Link>
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.8rem', fontSize: '1.1rem', borderRadius: '2rem' }} onClick={() => addToCart(product)}>
                    {t('add_to_cart')} 🛒
                </button>
            </div>
        </div>
    );
};
export default ProductCard;
