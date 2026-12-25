import { useEffect, useState } from "react";

import { AuthContext } from "./authContext";

import api, {
    setAccessToken,
    getAccessToken
} from "../services/axiosInstance";

function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    const login = async (credentials) => {
        const response = await api.post(
            "/auth/login",
            credentials
        );

        const { token, user } = response.data.data;

        setAccessToken(token);
        setUser(user);
    };

    const register = async (userData) => {
        const response = await api.post(
            "/auth/register",
            userData
        );

        return response.data;
    };

    const logout = () => {
        setAccessToken(null);
        setUser(null);
    };

    useEffect(() => {
        const interceptor = api.interceptors.response.use(
            (response) => response,
            (error) => {
                const token = getAccessToken();

                const requestAuth =
                    error.config?.headers?.Authorization;

                if (
                    error.response?.status === 401 &&
                    token &&
                    requestAuth === `Bearer ${token}`
                ) {
                    setAccessToken(null);
                    setUser(null);
                }

                return Promise.reject(error);
            }
        );

        return () => {
            api.interceptors.response.eject(interceptor);
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                logout,
                isAuthenticated: Boolean(user)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;