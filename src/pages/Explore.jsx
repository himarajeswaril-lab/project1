import { useState, useEffect } from 'react';
import { fetchProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import { Search, Mic } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Explore = () => {
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [isListening, setIsListening] = useState(false);
    const { t, i18n } = useTranslation();

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await fetchProducts();
                setProducts(data);
            } catch (error) {
                console.error("Failed to load products", error);
            } finally {
                setLoading(false);
            }
        };
        loadProducts();
    }, []);

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.vendor.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const startListening = () => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();

            const langMap = {
                'en': 'en-US',
                'hi': 'hi-IN',
                'bn': 'bn-IN',
                'te': 'te-IN',
                'ta': 'ta-IN',
                'mr': 'mr-IN',
                'kn': 'kn-IN',
                'gu': 'gu-IN',
                'ml': 'ml-IN',
                'pa': 'pa-IN',
                'ur': 'ur-IN'
            };

            recognition.lang = langMap[i18n.language] || 'en-US';
            recognition.continuous = false;
            recognition.interimResults = false;

            recognition.onstart = () => {
                setIsListening(true);
            };

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setSearchTerm(transcript);
                setIsListening(false);
            };

            recognition.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                setIsListening(false);
                alert(t('voice_search_error'));
            };

            recognition.onend = () => {
                setIsListening(false);
            };

            recognition.start();
        } else {
            alert("Browser does not support speech recognition.");
        }
    };

    return (
        <div className="container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
            <h1 style={{ marginBottom: '2rem' }}>{t('explore_title')}</h1>

            <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
                <div className="searchBar" style={{ width: '100%', maxWidth: '500px', display: 'flex', alignItems: 'center', background: 'var(--color-surface)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-surface-hover)' }}>
                    <Search size={20} style={{ color: 'var(--color-text-muted)', marginRight: '0.5rem' }} />
                    <input
                        type="text"
                        placeholder={isListening ? t('voice_search_listening') : t('search_placeholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ border: 'none', background: 'transparent', width: '100%', padding: 0 }}
                    />
                    <button
                        onClick={startListening}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: isListening ? 'var(--color-primary)' : 'var(--color-text-muted)', display: 'flex', alignItems: 'center' }}
                        title="Voice Search"
                    >
                        <Mic size={20} className={isListening ? 'animate-pulse' : ''} />
                    </button>
                </div>
            </div>

            {loading ? (
                <p>{t('loading')}</p>
            ) : (
                <div className="grid-cards">
                    {filteredProducts.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}

            {!loading && filteredProducts.length === 0 && (
                <p>{t('no_products')}</p>
            )}
        </div>
    );
};

export default Explore;
