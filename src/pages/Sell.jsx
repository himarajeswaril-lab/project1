import { useState } from 'react';
import { addProduct } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Utensils, Store, Tag, Hash, Clock, Image as ImageIcon, FileText } from 'lucide-react';

const Sell = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        name: '',
        vendor: '',
        originalPrice: '',
        price: '',
        qty: '',
        pickupTime: '',
        image: '',
        description: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() + 3);

            await addProduct({
                ...formData,
                originalPrice: Number(formData.originalPrice),
                price: Number(formData.price),
                qty: Number(formData.qty),
                expiryDate: expiryDate.toISOString()
            });
            alert(t('product_added'));
            navigate('/explore');
        } catch (error) {
            alert(t('product_failed'));
        }
    };

    return (
        <div className="container" style={{ paddingTop: '120px', paddingBottom: '4rem', maxWidth: '700px' }}>
            <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>{t('sell_page_title')} 🍎</h1>
            <div className="card" style={{ padding: '2.5rem' }}>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                <Utensils size={18} color="var(--color-primary)" /> {t('item_name')}
                            </label>
                            <input name="name" required placeholder="e.g. Vegetable Biryani" onChange={handleChange} style={{ padding: '1rem' }} />
                        </div>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                <Store size={18} color="var(--color-primary)" /> {t('vendor_name')}
                            </label>
                            <input name="vendor" required placeholder="e.g. My Kitchen" onChange={handleChange} style={{ padding: '1rem' }} />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                <Tag size={18} color="var(--color-secondary)" /> {t('original_price')} (₹)
                            </label>
                            <input name="originalPrice" type="number" required onChange={handleChange} style={{ padding: '1rem' }} />
                        </div>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                <Tag size={18} color="var(--color-primary)" /> {t('sale_price')} (₹)
                            </label>
                            <input name="price" type="number" required onChange={handleChange} style={{ padding: '1rem' }} />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                <Hash size={18} color="var(--color-secondary)" /> {t('quantity')}
                            </label>
                            <input name="qty" type="number" required onChange={handleChange} style={{ padding: '1rem' }} />
                        </div>
                        <div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                <Clock size={18} color="var(--color-primary)" /> {t('pickup_time_label')}
                            </label>
                            <input name="pickupTime" placeholder="e.g. 9:00 PM - 10:00 PM" required onChange={handleChange} style={{ padding: '1rem' }} />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                            <ImageIcon size={18} color="var(--color-secondary)" /> {t('image_url')}
                        </label>
                        <input name="image" required placeholder="https://..." onChange={handleChange} style={{ padding: '1rem' }} />
                    </div>

                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                            <FileText size={18} color="var(--color-primary)" /> {t('description')}
                        </label>
                        <textarea name="description" rows="4" onChange={handleChange} style={{ padding: '1rem', fontSize: '1.1rem' }} placeholder="Describe the freshness and contents..."></textarea>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ padding: '1.25rem', fontSize: '1.25rem', borderRadius: '3rem', marginTop: '1rem' }}>
                        {t('list_item')} 🚀
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Sell;
