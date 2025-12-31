import { createContext, useContext, useState } from 'react';
import { loginAPI, signupAPI } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const login = async (email, password) => {
        try {
            const data = await loginAPI(email, password);
            if (data.success) {
                setUser(data.user);
                return { success: true };
            }
        } catch (error) {
            console.error("Login error:", error);
            return { success: false, message: error.message };
        }
    };

    const signup = async (name, email, password) => {
        try {
            const data = await signupAPI(name, email, password);
            if (data.success) {
                setUser(data.user);
                return { success: true };
            }
        } catch (error) {
            console.error("Signup error:", error);
            return { success: false, message: error.message };
        }
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, signup }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
