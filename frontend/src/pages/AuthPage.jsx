import { useState } from "react";
import {
    Link,
    Navigate,
    useNavigate,
    useLocation
} from "react-router-dom";

import { useAuth } from "../context/authContext";

function AuthPage({ mode }) {
    const isRegister = mode === "register";

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login, register, isAuthenticated } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            if (isRegister) {
                await register(formData);

                navigate("/login", {
                    replace: true,
                    state: { registered: true }
                });
            } else {
                await login({
                    email: formData.email,
                    password: formData.password
                });

                navigate("/", { replace: true });
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-5">
                    <div className="card shadow-sm">
                        <div className="card-body p-4">

                            <h3 className="text-center mb-4">
                                {isRegister ? "Register" : "Login"}
                            </h3>

                            {error && (
                                <div className="alert alert-danger">
                                    {error}
                                </div>
                            )}

                            {!isRegister &&
                                location.state?.registered && (
                                    <div className="alert alert-success">
                                        Registration successful.
                                        Please log in.
                                    </div>
                                )}

                            <form onSubmit={handleSubmit}>

                                {isRegister && (
                                    <div className="mb-3">
                                        <label htmlFor="name">
                                            Name
                                        </label>
                                        <input
                                            id="name"
                                            type="text"
                                            name="name"
                                            className="form-control"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                )}

                                <div className="mb-3">
                                    <label htmlFor="email">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        autoComplete="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="password">
                                        Password
                                    </label>
                                    <input
                                        id="password"
                                        type="password"
                                        name="password"
                                        className="form-control"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete={
                                            isRegister
                                                ? "new-password"
                                                : "current-password"
                                        }
                                        minLength={
                                            isRegister ? 15 : undefined
                                        }
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={loading}
                                >
                                    {loading
                                        ? "Please wait..."
                                        : isRegister
                                            ? "Register"
                                            : "Login"}
                                </button>

                            </form>

                            <div className="text-center mt-3">
                                {isRegister ? (
                                    <Link to="/login">
                                        Already registered? Login
                                    </Link>
                                ) : (
                                    <Link to="/register">
                                        Create an account
                                    </Link>
                                )}
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AuthPage;