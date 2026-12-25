import { useAuth } from "../context/authContext";

function Header() {
    const { user, logout } = useAuth();

    return (
        <nav className="navbar navbar-dark bg-dark">
            <div className="container">

                <span className="navbar-brand">
                    Team Task Manager
                </span>

                {user && (
                    <div className="d-flex align-items-center gap-3">

                        <span className="text-white">
                            Welcome, {user.name}
                        </span>

                        <button
                            className="btn btn-outline-light btn-sm"
                            onClick={logout}
                        >
                            Logout
                        </button>

                    </div>
                )}

            </div>
        </nav>
    );
}

export default Header;