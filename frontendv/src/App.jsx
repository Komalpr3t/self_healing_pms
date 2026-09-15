import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import Tasks from "./pages/Tasks";
import Activity from "./pages/Activity";
import Notifications from "./pages/Notifications";
import SystemHealth from "./pages/SystemHealth";
import Settings from "./pages/Settings";

function App() {
    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                <Route
                    path="/dashboard"
                    element={
                        <Layout>
                            <Dashboard />
                        </Layout>
                    }
                />

                <Route
                    path="/projects"
                    element={
                        <Layout>
                            <Projects />
                        </Layout>
                    }
                />

                <Route
                    path="/projects/:id"
                    element={
                        <Layout>
                            <ProjectDetails />
                        </Layout>
                    }
                />

                <Route
                    path="/tasks"
                    element={
                        <Layout>
                            <Tasks />
                        </Layout>
                    }
                />

                <Route
                    path="/activity"
                    element={
                        <Layout>
                            <Activity />
                        </Layout>
                    }
                />

                <Route
                    path="/notifications"
                    element={
                        <Layout>
                            <Notifications />
                        </Layout>
                    }
                />

                <Route
                    path="/system-health"
                    element={
                        <Layout>
                            <SystemHealth />
                        </Layout>
                    }
                />

                <Route
                    path="/settings"
                    element={
                        <Layout>
                            <Settings />
                        </Layout>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;