import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import styles from './Home.module.css';
import { motion } from 'framer-motion';
import { fetchProducts } from '../utils/api';
import { useTranslation } from 'react-i18next';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t } = useTranslation();

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await fetchProducts();
                setProducts(data);
            } catch (error) {
                console.error("Failed to fetch products:", error);
            } finally {
                setLoading(false);
            }
        };
        loadProducts();
    }, []);

    return (
        <div>
            <section className={styles.hero}>
                <div className="container">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        {t('save_food')}, <span style={{ color: 'var(--color-primary)' }}>{t('save_money')}</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        {t('hero_subtitle')}
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <a href="#featured" className="btn btn-primary">{t('find_surprise_bags')}</a>
                    </motion.div>
                </div>
            </section>

            <section id="featured" className={styles.section}>
                <div className="container">
                    <div className={styles.sectionHeader}>
                        <h2>{t('featured_surprise_bags')}</h2>
                    </div>
                    {loading ? (
                        <p>{t('loading_leftovers')}</p>
                    ) : (
                        <div className="grid-cards">
                            {products.slice(0, 6).map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                    <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                        <a href="/explore" className="btn btn-outline">{t('view_all_deals')}</a>
                    </div>
                </div>
            </section>
        </div>
    );
};
export default Home;
