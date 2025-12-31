import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Search, User, LogOut, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';
import styles from './Navbar.module.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { cart } = useCart();
    const { t, i18n } = useTranslation();

    const changeLanguage = (e) => {
        i18n.changeLanguage(e.target.value);
    };

    return (
        <nav className={styles.navbar}>
            <div className={`container ${styles.navContainer}`}>
                <Link to="/" className={styles.logo}>
                    Leftover<span>Bites</span>
                </Link>

                <ul className={styles.navLinks}>
                    <li><NavLink to="/" className={({ isActive }) => isActive ? styles.active : ''}>{t('home')}</NavLink></li>
                    <li><NavLink to="/explore" className={({ isActive }) => isActive ? styles.active : ''}>{t('explore')}</NavLink></li>
                    {user && (
                        <li><NavLink to="/sell" className={({ isActive }) => isActive ? styles.active : ''}>{t('sell_food')}</NavLink></li>
                    )}
                </ul>

                <div className={styles.actions}>
                    <div className={styles.searchBar}>
                        <Search size={18} />
                        <input type="text" placeholder={t('search_placeholder')} />
                    </div>

                    <div className={styles.langSelector}>
                        <Globe size={18} className={styles.langIcon} />
                        <select onChange={changeLanguage} value={i18n.language} className={styles.langSelect}>
                            <option value="en">English</option>
                            <option value="hi">Hindi</option>
                            <option value="bn">Bengali</option>
                            <option value="te">Telugu</option>
                            <option value="ta">Tamil</option>
                            <option value="mr">Marathi</option>
                            <option value="kn">Kannada</option>
                            <option value="gu">Gujarati</option>
                            <option value="ml">Malayalam</option>
                            <option value="pa">Punjabi</option>
                            <option value="ur">Urdu</option>
                        </select>
                    </div>

                    <Link to="/cart" className={styles.cartBtn}>
                        <ShoppingBag size={24} />
                        {cart.length > 0 && <span className={styles.badge}>{cart.length}</span>}
                    </Link>

                    <div className={styles.authActions}>
                        {user ? (
                            <>
                                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{t('hi')}, {user.name.split(' ')[0]}</span>
                                <button onClick={logout} className={styles.iconBtn} title={t('logout')}>
                                    <LogOut size={20} />
                                </button>
                            </>
                        ) : (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <Link to="/login" className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                                    {t('login')}
                                </Link>
                                <Link to="/signup" className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                                    {t('signup')}
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
