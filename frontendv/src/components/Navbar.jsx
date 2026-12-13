import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, FolderKanban, CheckSquare, LogOut, Moon, Search, Sun } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getCurrentUser, logoutUser } from "../services/authService";
import { getProjects } from "../services/projectService";
import { getTasks } from "../services/taskService";
import { getUserNotifications } from "../services/notificationService";
import { useTheme } from "../context/useTheme";

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { theme, toggleTheme } = useTheme();

    const [user, setUser] = useState(() => getCurrentUser());
    const [query, setQuery] = useState("");
    const [openResults, setOpenResults] = useState(false);
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const searchRef = useRef(null);

    useEffect(() => {
        const handleUserUpdate = () => setUser(getCurrentUser());
        window.addEventListener("user-updated", handleUserUpdate);
        return () => window.removeEventListener("user-updated", handleUserUpdate);
    }, []);

    useEffect(() => {
        let active = true;
        const currentUser = getCurrentUser();

        Promise.allSettled([
            getProjects(),
            getTasks(),
            currentUser?.id ? getUserNotifications(currentUser.id) : Promise.resolve([])
        ]).then(([projRes, taskRes, notifRes]) => {
            if (!active) return;

            if (projRes.status === "fulfilled") {
                const p = projRes.value;
                setProjects(Array.isArray(p) ? p : p.projects || []);
            }
            if (taskRes.status === "fulfilled") {
                const t = taskRes.value;
                setTasks(Array.isArray(t) ? t : t.tasks || []);
            }
            if (notifRes.status === "fulfilled") {
                const n = notifRes.value;
                const list = Array.isArray(n) ? n : n.notifications || [];
                setUnreadCount(list.filter((item) => !item.is_read).length);
            }
        });

        return () => {
            active = false;
        };
    }, [location.pathname]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setOpenResults(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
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

    const searchResults = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return [];

        const matchedProjects = projects
            .filter((p) => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
            .slice(0, 3)
            .map((p) => ({
                id: `project-${p.id}`,
                type: "Project",
                title: p.name,
                to: `/projects/${p.id}`
            }));

        const matchedTasks = tasks
            .filter((t) => t.title?.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))
            .slice(0, 4)
            .map((t) => ({
                id: `task-${t.id}`,
                type: "Task",
                title: t.title,
                to: `/tasks?search=${encodeURIComponent(t.title)}`
            }));

        return [...matchedProjects, ...matchedTasks];
    }, [query, projects, tasks]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const trimmed = query.trim();
        if (!trimmed) return;
        setOpenResults(false);
        navigate(`/tasks?search=${encodeURIComponent(trimmed)}`);
    };

    const handleLogout = () => {
        logoutUser();
        navigate("/login", { replace: true });
    };

    return (
        <header className="navbar">
            <div className="navbar-search-wrapper" ref={searchRef}>
                <form className="navbar-search" onSubmit={handleSearchSubmit}>
                    <Search size={17} />
                    <input
                        type="text"
                        value={query}
                        onFocus={() => setOpenResults(true)}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setOpenResults(true);
                        }}
                        placeholder="Search projects, tasks..."
                    />
                </form>

                {openResults && query.trim() && (
                    <div className="navbar-search-dropdown">
                        {searchResults.length === 0 ? (
                            <div className="navbar-search-item" style={{ color: "var(--text-muted)", cursor: "default" }}>
                                No matching projects or tasks
                            </div>
                        ) : (
                            searchResults.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className="navbar-search-item"
                                    onClick={() => {
                                        setOpenResults(false);
                                        setQuery("");
                                        navigate(item.to);
                                    }}
                                >
                                    <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                                        {item.type === "Project" ? <FolderKanban size={14} style={{ color: "var(--primary)", flexShrink: 0 }} /> : <CheckSquare size={14} style={{ color: "var(--success)", flexShrink: 0 }} />}
                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</span>
                                    </span>
                                    <span className="badge badge-neutral">{item.type}</span>
                                </button>
                            ))
                        )}
                    </div>
                )}
            </div>

            <div className="navbar-actions">
                <button
                    type="button"
                    className="icon-button"
                    onClick={toggleTheme}
                    title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                >
                    {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
                </button>

                <Link
                    to="/notifications"
                    className="icon-button"
                    title={unreadCount > 0 ? `${unreadCount} unread notifications` : "Notifications"}
                >
                    <Bell size={19} />
                    {unreadCount > 0 && <span className="notification-dot" />}
                </Link>

                <div className="navbar-user">
                    <div className="user-avatar">{initials || "U"}</div>
                    <div style={{ maxWidth: 140 }}>
                        <strong>{userName}</strong>
                        <span>{userSubtitle}</span>
                    </div>
                </div>

                <button
                    type="button"
                    className="icon-button"
                    onClick={handleLogout}
                    title="Sign out"
                >
                    <LogOut size={18} />
                </button>
            </div>
        </header>
    );
}

export default Navbar;
