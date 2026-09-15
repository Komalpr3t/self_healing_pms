import { Bell, Search } from "lucide-react";

function Navbar() {
    return (
        <header className="navbar">

            <div className="navbar-search">
                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search projects, tasks..."
                />
            </div>

            <div className="navbar-actions">

                <button className="icon-button">
                    <Bell size={20} />
                    <span className="notification-dot"></span>
                </button>

                <div className="navbar-user">
                    <div className="user-avatar">
                        A
                    </div>

                    <div>
                        <strong>Alex Morgan</strong>
                        <span>Administrator</span>
                    </div>
                </div>

            </div>

        </header>
    );
}

export default Navbar;