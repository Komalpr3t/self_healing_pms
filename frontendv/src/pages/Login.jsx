import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowRight, Loader2 } from "lucide-react";

import { loginUser, saveAuthData } from "../services/authService";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        if (!formData.email || !formData.password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const data = await loginUser(formData);

            saveAuthData(data);

            navigate("/dashboard");

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-container">

                <div className="auth-brand">
                    <div className="auth-logo">
                        <ShieldCheck size={28} />
                    </div>

                    <div>
                        <h1>Self-Healing PMS</h1>
                        <p>Project Management Platform</p>
                    </div>
                </div>

                <div className="auth-card">

                    <div className="auth-header">
                        <h2>Welcome back</h2>

                        <p>
                            Sign in to access your project workspace.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="form-group">
                            <label htmlFor="email">
                                Email address
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">
                                Password
                            </label>

                            <input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>

                        {error && (
                            <div className="auth-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2
                                        size={18}
                                        className="loading-icon"
                                    />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign in
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                    </form>

                    <div className="auth-footer">
                        <span>Don't have an account?</span>

                        <Link to="/register">
                            Create account
                        </Link>
                    </div>

                </div>

                <div className="auth-security">
                    <ShieldCheck size={16} />
                    <span>
                        Your credentials are securely protected.
                    </span>
                </div>

            </div>

        </div>
    );
}

export default Login;