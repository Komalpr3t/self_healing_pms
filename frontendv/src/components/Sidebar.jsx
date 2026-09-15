import {
    LayoutDashboard,
    FolderKanban,
    CheckSquare,
    Activity,
    Bell,
    HeartPulse,
    Settings
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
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

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <div className="logo-mark">
                    SH
                </div>

                <div>
                    <h2>Self-Healing</h2>
                    <span>Project Management</span>
                </div>
            </div>

            <nav className="sidebar-nav">

                <p className="nav-section-title">
                    WORKSPACE
                </p>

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

                <p className="nav-section-title system-section">
                    SYSTEM
                </p>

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
                <div className="user-avatar">
                    A
                </div>

                <div>
                    <strong>Alex Morgan</strong>
                    <span>Administrator</span>
                </div>
            </div>

        </aside>
    );
}

export default Sidebar;