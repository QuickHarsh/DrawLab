import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import keycloak from '../auth/Keycloak';
import Loader from '../components/common/Loader';

interface AuthContextType {
    isAuthenticated: boolean;
    token: string | undefined;
    username: string | undefined;
    userId: string | undefined;
    login: () => void;
    logout: () => void;
    register: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [token, setToken] = useState<string | undefined>(undefined);
    const [username, setUsername] = useState<string | undefined>(undefined);
    const [userId, setUserId] = useState<string | undefined>(undefined);
    const [isInitialized, setIsInitialized] = useState<boolean>(false);

    const isRun = React.useRef(false);

    useEffect(() => {
        if (isRun.current) return;
        isRun.current = true;

        const initKeycloak = async () => {
            try {
                const authenticated = await keycloak.init({
                    onLoad: 'check-sso',
                    silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
                    pkceMethod: 'S256',
                });

                setIsAuthenticated(authenticated);
                if (authenticated) {
                    setToken(keycloak.token);
                    setUsername(keycloak.tokenParsed?.preferred_username);
                    setUserId(keycloak.tokenParsed?.sub);
                }
            } catch (error) {
                console.error("Failed to initialize Keycloak", error);
            } finally {
                setIsInitialized(true);
            }
        };

        initKeycloak();
    }, []);

    const login = () => keycloak.login();
    const logout = () => keycloak.logout();
    const register = () => keycloak.register();

    if (!isInitialized) {
        return <Loader />;
    }

    return (
        <AuthContext.Provider value={{ isAuthenticated, token, username, userId, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
