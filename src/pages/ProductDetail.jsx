import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProductById } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';
import { Clock, Calendar, Volume2, ArrowLeft, ShoppingCart, ShieldCheck } from 'lucide-react';
import styles from './ProductDetail.module.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { t, i18n } = useTranslation();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getProduct = async () => {
            try {
                const data = await fetchProductById(id);
                setProduct(data);
            } catch (error) {
                console.error("Error fetching product details", error);
            } finally {
                setLoading(false);
            }
        };
        getProduct();
    }, [id]);

    const speak = (text) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = i18n.language === 'en' ? 'en-US' :
            i18n.language === 'hi' ? 'hi-IN' :
                i18n.language === 'te' ? 'te-IN' :
                    i18n.language === 'bn' ? 'bn-IN' : 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    if (loading) return <div className="container" style={{ paddingTop: '120px' }}>{t('loading')}</div>;
    if (!product) return <div className="container" style={{ paddingTop: '120px' }}>Product not found</div>;

    const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    const expiryDate = new Date(product.expiryDate);
    const now = new Date();
    const diffTime = Math.abs(expiryDate - now);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let expiryText = t('expires_in_days', { days: diffDays });
    if (diffDays === 0) expiryText = t('expires_today');
    if (diffDays === 1) expiryText = t('expires_tomorrow');
    if (now > expiryDate) expiryText = t('expired');

    return (
        <div className="container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
            <button onClick={() => navigate(-1)} className={styles.backBtn}>
                <ArrowLeft size={20} /> {t('home')}
            </button>

            <div className={styles.detailGrid}>
                <div className={styles.imageSection}>
                    <img src={product.image} alt={product.name} className={styles.mainImage} />
                    <span className={styles.discountBadge}>-{discount}%</span>
                </div>

                <div className={styles.infoSection}>
                    <div className={styles.header}>
                        <div>
                            <h1>{t(product.name, { defaultValue: product.name })}</h1>
                            <p className={styles.vendorName}>{product.vendor}</p>
                        </div>
                        <button
                            onClick={() => speak(t(product.name, { defaultValue: product.name }))}
                            className={styles.speakBtn}
                            title="Listen Name"
                        >
                            <Volume2 size={24} />
                        </button>
                    </div>

                    <div className={styles.priceContainer}>
                        <span className={styles.currentPrice}>₹{product.price.toFixed(0)}</span>
                        <span className={styles.oldPrice}>₹{product.originalPrice.toFixed(0)}</span>
                        <span className={styles.savings}>{t('save_money')}!</span>
                    </div>

                    <div className={styles.statsCard}>
                        <div className={styles.statItem}>
                            <Clock size={20} />
                            <div>
                                <p className={styles.statLabel}>{t('pickup')}</p>
                                <p className={styles.statValue}>{product.pickupTime}</p>
                            </div>
                        </div>
                        <div className={styles.statItem} style={{ color: now > expiryDate ? '#f43f5e' : 'inherit' }}>
                            <Calendar size={20} />
                            <div>
                                <p className={styles.statLabel}>Freshness</p>
                                <p className={styles.statValue}>{expiryText}</p>
                            </div>
                        </div>
                    </div>

                    <div className={styles.description}>
                        <h3>Description</h3>
                        <p>{product.description}</p>
                    </div>

                    <div className={styles.safetyCard}>
                        <ShieldCheck size={20} color="var(--color-secondary)" />
                        <p>Fully inspected and safely packed by {product.vendor}.</p>
                    </div>

                    <button
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '1.25rem', fontSize: '1.25rem', borderRadius: '3rem', marginTop: '2rem' }}
                        onClick={() => addToCart(product)}
                    >
                        {t('add_to_cart')} 🛒
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
