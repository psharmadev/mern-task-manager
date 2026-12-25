import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import AuthProvider from "./context/AuthProvider";

import ProtectedRoute from "./components/ProtectedRoute";

import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Header from "./components/Header";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Header />

                <Routes>
                    <Route
                        path="/login"
                        element={
                            <AuthPage
                                key="login"
                                mode="login"
                            />
                        }
                    />

                    <Route
                        path="/register"
                        element={
                            <AuthPage
                                key="register"
                                mode="register"
                            />
                        }
                    />

                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;