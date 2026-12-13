import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    FolderKanban,
    CheckSquare,
    Activity,
    Bell,
    HeartPulse,
    Settings,
    LogOut
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

import { getCurrentUser, logoutUser } from "../services/authService";

function Sidebar() {
    const navigate = useNavigate();
    const [user, setUser] = useState(() => getCurrentUser());

    useEffect(() => {
        const handleUserUpdate = () => setUser(getCurrentUser());
        window.addEventListener("user-updated", handleUserUpdate);
        return () => window.removeEventListener("user-updated", handleUserUpdate);
    }, []);

    const userName = user?.name || "User";
    const userSubtitle = user?.email || "Workspace Member";

    const initials = userName
        .split(" ")
        .filter(Boolean)
        .map((name) => name[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const navItems = [
        {
            name: "Overview",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Projects",
            path: "/projects",
            icon: FolderKanban
        },
        {
            name: "My Tasks",
            path: "/tasks",
            icon: CheckSquare
        },
        {
            name: "Activity",
            path: "/activity",
            icon: Activity
        },
        {
            name: "Notifications",
            path: "/notifications",
            icon: Bell
        }
    ];

    const handleLogout = () => {
        logoutUser();
        navigate("/login", { replace: true });
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="logo-mark">SH</div>
                <div>
                    <h2>Self-Healing</h2>
                    <span>Project Management</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                <p className="nav-section-title">WORKSPACE</p>

                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `nav-item ${isActive ? "active" : ""}`
                            }
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}

                <p className="nav-section-title system-section">SYSTEM</p>

                <NavLink
                    to="/system-health"
                    className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                    }
                >
                    <HeartPulse size={19} />
                    <span>System Health</span>
                </NavLink>

                <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                    }
                >
                    <Settings size={19} />
                    <span>Settings</span>
                </NavLink>
            </nav>

            <div className="sidebar-user">
                <div className="sidebar-user-info">
                    <div className="user-avatar">{initials || "U"}</div>
                    <div style={{ minWidth: 0 }}>
                        <strong>{userName}</strong>
                        <span>{userSubtitle}</span>
                    </div>
                </div>
                <button
                    type="button"
                    className="icon-button sidebar-user-logout"
                    onClick={handleLogout}
                    title="Sign out"
                >
                    <LogOut size={16} />
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
