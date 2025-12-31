import { createContext, useContext, useState, useEffect } from 'react';
import {
    fetchCart,
    addToCartAPI,
    updateCartItemAPI,
    removeFromCartAPI
} from '../utils/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadCart();
    }, []);

    const loadCart = async () => {
        try {
            const data = await fetchCart();
            setCart(data);
        } catch (error) {
            console.error("Failed to load cart", error);
        }
    };

    const addToCart = async (product) => {
        // Check if item is already in cart
        const existing = cart.find(item => item.id === product.id);

        try {
            if (existing) {
                // Update quantity
                const newQty = existing.qty + 1;
                await updateCartItemAPI(existing.id, { qty: newQty });
                setCart(prev => prev.map(item => item.id === product.id ? { ...item, qty: newQty } : item));
            } else {
                // Add new item
                const newItem = { ...product, qty: 1 };
                await addToCartAPI(newItem);
                setCart(prev => [...prev, newItem]);
            }
        } catch (error) {
            console.error("Failed to add to cart", error);
        }
    };

    const removeFromCart = async (id) => {
        try {
            console.log('Removing item:', id);
            await removeFromCartAPI(id);
            // Optimistic update often fails if ID is mismatched, so let's filter
            setCart(prev => prev.filter(item => item.id !== id));
            // Reload to ensure sync
            loadCart();
        } catch (error) {
            console.error("Failed to remove from cart", error);
            alert("Failed to remove item. Please try again.");
            loadCart(); // Sync back
        }
    };

    const updateQty = async (id, newQty) => {
        if (newQty < 1) return;
        try {
            await updateCartItemAPI(id, { qty: newQty });
            setCart(prev => prev.map(item => item.id === id ? { ...item, qty: newQty } : item));
        } catch (error) {
            console.error("Failed to update qty", error);
        }
    };

    const clearCart = async () => {
        try {
            // Delete all items one by one (limitations of json-server)
            await Promise.all(cart.map(item => removeFromCartAPI(item.id)));
            setCart([]);
        } catch (error) {
            console.error("Failed to clear cart", error);
        }
    };

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, total, loading }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
