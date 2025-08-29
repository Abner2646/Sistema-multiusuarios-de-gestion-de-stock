import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    // ✅ Nueva función para actualizar datos del usuario
    const updateUser = (updatedUserData) => {
        setUser(updatedUserData);
        localStorage.setItem('user', JSON.stringify(updatedUserData));
    };


    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token'); // <------- new
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            setUser: updateUser, // ✅ Exponemos setUser como updateUser
            login, 
            logout 
        }}>
            {children}
        </AuthContext.Provider>
    );
};