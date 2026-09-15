import {
    HeartPulse,
    CheckCircle2,
    Server,
    Cpu,
    HardDrive,
    Activity,
    RefreshCw,
    AlertTriangle,
    ShieldCheck,
    Zap,
    Container,
    Clock3
} from "lucide-react";

function SystemHealth() {
    const services = [
        {
            name: "Auth Service",
            port: "4001",
            status: "Healthy",
            uptime: "99.98%",
            response: "42 ms"
        },
        {
            name: "Project Service",
            port: "4002",
            status: "Healthy",
            uptime: "99.99%",
            response: "38 ms"
        },
        {
            name: "Task Service",
            port: "4003",
            status: "Healthy",
            uptime: "99.97%",
            response: "51 ms"
        },
        {
            name: "Activity Service",
            port: "4004",
            status: "Healthy",
            uptime: "99.99%",
            response: "35 ms"
        },
        {
            name: "Notification Service",
            port: "4005",
            status: "Healthy",
            uptime: "99.96%",
            response: "44 ms"
        }
    ];

    const healingEvents = [
        {
            title: "Task service pod recovered",
            description:
                "An unhealthy pod was replaced automatically by Kubernetes.",
            time: "2 hours ago",
            duration: "18 seconds",
            type: "success"
        },
        {
            title: "Notification service restarted",
            description:
                "Container restarted after failing its health check.",
            time: "Yesterday",
            duration: "11 seconds",
            type: "success"
        },
        {
            title: "Task service scaled",
            description:
                "Horizontal Pod Autoscaler increased replicas from 1 to 2.",
            time: "Yesterday",
            duration: "24 seconds",
            type: "scale"
        }
    ];

    const pods = [
        {
            name: "auth-service-7f84c8d9b5",
            service: "auth-service",
            status: "Running",
            restarts: 0,
            age: "2h 14m"
        },
        {
            name: "project-service-65f7cdbf8c",
            service: "project-service",
            status: "Running",
            restarts: 0,
            age: "2h 14m"
        },
        {
            name: "task-service-74b8d9f6c7",
            service: "task-service",
            status: "Running",
            restarts: 1,
            age: "2h 12m"
        },
        {
            name: "activity-service-6c9f8d7b5",
            service: "activity-service",
            status: "Running",
            restarts: 0,
            age: "2h 14m"
        }
    ];

    return (
        <div>

            {/* Header */}

            <div className="page-header">

                <div>
                    <h1>System Health</h1>

                    <p>
                        Monitor application services, infrastructure and
                        self-healing activity.
                    </p>
                </div>

                <button className="btn btn-secondary">
                    <RefreshCw size={14} />
                    Refresh
                </button>

            </div>


            {/* Overall status */}

            <div
                className="card"
                style={{
                    padding: "20px",
                    marginBottom: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "20px"
                }}
            >

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px"
                    }}
                >

                    <div
                        style={{
                            width: "46px",
                            height: "46px",
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "var(--success-soft)",
                            color: "var(--success)"
                        }}
                    >
                        <HeartPulse size={23} />
                    </div>

                    <div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px"
                            }}
                        >

                            <h2
                                style={{
                                    margin: 0,
                                    fontSize: "16px"
                                }}
                            >
                                All systems operational
                            </h2>

                            <span className="badge badge-success">
                                Healthy
                            </span>

                        </div>

                        <p
                            style={{
                                margin: "5px 0 0",
                                fontSize: "10px",
                                color: "var(--text-muted)"
                            }}
                        >
                            Last health check completed just now
                        </p>

                    </div>

                </div>


                <div
                    style={{
                        textAlign: "right"
                    }}
                >

                    <div
                        style={{
                            fontSize: "10px",
                            color: "var(--text-muted)"
                        }}
                    >
                        SYSTEM UPTIME
                    </div>

                    <strong
                        style={{
                            display: "block",
                            marginTop: "3px",
                            fontSize: "18px"
                        }}
                    >
                        99.98%
                    </strong>

                </div>

            </div>


            {/* Resource statistics */}

            <div className="stats-grid">

                <div className="card stat-card">

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between"
                        }}
                    >

                        <span className="stat-label">
                            CPU Usage
                        </span>

                        <Cpu
                            size={17}
                            style={{
                                color: "var(--primary)"
                            }}
                        />

                    </div>

                    <div className="stat-value">
                        38%
                    </div>

                    <div className="stat-meta">
                        Within normal range
                    </div>

                </div>


                <div className="card stat-card">

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between"
                        }}
                    >

                        <span className="stat-label">
                            Memory Usage
                        </span>

                        <Activity
                            size={17}
                            style={{
                                color: "var(--primary)"
                            }}
                        />

                    </div>

                    <div className="stat-value">
                        61%
                    </div>

                    <div className="stat-meta">
                        3.7 GB / 6 GB
                    </div>

                </div>


                <div className="card stat-card">

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between"
                        }}
                    >

                        <span className="stat-label">
                            Active Pods
                        </span>

                        <Container
                            size={17}
                            style={{
                                color: "var(--primary)"
                            }}
                        />

                    </div>

                    <div className="stat-value">
                        5
                    </div>

                    <div className="stat-meta">
                        5 running / 5 desired
                    </div>

                </div>


                <div className="card stat-card">

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between"
                        }}
                    >

                        <span className="stat-label">
                            Recovery Events
                        </span>

                        <ShieldCheck
                            size={17}
                            style={{
                                color: "var(--success)"
                            }}
                        />

                    </div>

                    <div className="stat-value">
                        3
                    </div>

                    <div className="stat-meta">
                        Automatically resolved
                    </div>

                </div>

            </div>


            {/* Services + Kubernetes */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "minmax(0, 1.5fr) minmax(280px, 1fr)",
                    gap: "20px",
                    marginTop: "20px"
                }}
            >

                {/* Services */}

                <div className="card">

                    <div className="card-header">

                        <div>

                            <h3>Application Services</h3>

                            <span
                                style={{
                                    display: "block",
                                    marginTop: "4px",
                                    fontSize: "10px",
                                    color: "var(--text-muted)"
                                }}
                            >
                                Microservice health and response time
                            </span>

                        </div>

                        <Server
                            size={17}
                            style={{
                                color: "var(--text-muted)"
                            }}
                        />

                    </div>


                    <div className="table-wrapper">

                        <table>

                            <thead>

                                <tr>
                                    <th>Service</th>
                                    <th>Status</th>
                                    <th>Uptime</th>
                                    <th>Response</th>
                                </tr>

                            </thead>


                            <tbody>

                                {services.map((service) => (

                                    <tr key={service.name}>

                                        <td>

                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "9px"
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        width: "29px",
                                                        height: "29px",
                                                        borderRadius: "7px",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        background:
                                                            "var(--primary-soft)",
                                                        color:
                                                            "var(--primary)"
                                                    }}
                                                >
                                                    <Server size={14} />
                                                </div>

                                                <div>

                                                    <strong
                                                        style={{
                                                            display: "block",
                                                            fontSize: "11px"
                                                        }}
                                                    >
                                                        {service.name}
                                                    </strong>

                                                    <span
                                                        style={{
                                                            fontSize: "9px",
                                                            color:
                                                                "var(--text-muted)"
                                                        }}
                                                    >
                                                        Port {service.port}
                                                    </span>

                                                </div>

                                            </div>

                                        </td>


                                        <td>

                                            <span className="badge badge-success">
                                                <span
                                                    style={{
                                                        width: "5px",
                                                        height: "5px",
                                                        borderRadius: "50%",
                                                        background:
                                                            "var(--success)",
                                                        marginRight: "5px"
                                                    }}
                                                />
                                                {service.status}
                                            </span>

                                        </td>


                                        <td>
                                            {service.uptime}
                                        </td>


                                        <td>
                                            {service.response}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>


                {/* Kubernetes overview */}

                <div className="card">

                    <div className="card-header">

                        <div>

                            <h3>Kubernetes</h3>

                            <span
                                style={{
                                    display: "block",
                                    marginTop: "4px",
                                    fontSize: "10px",
                                    color: "var(--text-muted)"
                                }}
                            >
                                Cluster status
                            </span>

                        </div>

                        <Container
                            size={17}
                            style={{
                                color: "var(--text-muted)"
                            }}
                        />

                    </div>


                    <div className="card-body">

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                marginBottom: "18px"
                            }}
                        >

                            <CheckCircle2
                                size={19}
                                style={{
                                    color: "var(--success)"
                                }}
                            />

                            <div>

                                <strong
                                    style={{
                                        display: "block",
                                        fontSize: "12px"
                                    }}
                                >
                                    Cluster healthy
                                </strong>

                                <span
                                    style={{
                                        display: "block",
                                        marginTop: "2px",
                                        fontSize: "9px",
                                        color:
                                            "var(--text-muted)"
                                    }}
                                >
                                    All workloads are responding
                                </span>

                            </div>

                        </div>


                        {[
                            ["Namespace", "self-healing-pms"],
                            ["Nodes", "2 / 2 Ready"],
                            ["Pods", "5 / 5 Running"],
                            ["Deployments", "5 / 5 Available"],
                            ["Services", "5 / 5 Healthy"]
                        ].map(([label, value]) => (

                            <div
                                key={label}
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    padding: "10px 0",
                                    borderTop:
                                        "1px solid var(--border)"
                                }}
                            >

                                <span
                                    style={{
                                        fontSize: "10px",
                                        color:
                                            "var(--text-secondary)"
                                    }}
                                >
                                    {label}
                                </span>

                                <strong
                                    style={{
                                        fontSize: "10px"
                                    }}
                                >
                                    {value}
                                </strong>

                            </div>

                        ))}

                    </div>

                </div>

            </div>


            {/* Lower section */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "minmax(0, 1.5fr) minmax(280px, 1fr)",
                    gap: "20px",
                    marginTop: "20px"
                }}
            >

                {/* Pods */}

                <div className="card">

                    <div className="card-header">

                        <div>

                            <h3>Pod Status</h3>

                            <span
                                style={{
                                    display: "block",
                                    marginTop: "4px",
                                    fontSize: "10px",
                                    color: "var(--text-muted)"
                                }}
                            >
                                Current Kubernetes workloads
                            </span>

                        </div>

                        <Container
                            size={17}
                            style={{
                                color: "var(--text-muted)"
                            }}
                        />

                    </div>


                    <div className="table-wrapper">

                        <table>

                            <thead>

                                <tr>
                                    <th>Pod</th>
                                    <th>Status</th>
                                    <th>Restarts</th>
                                    <th>Age</th>
                                </tr>

                            </thead>


                            <tbody>

                                {pods.map((pod) => (

                                    <tr key={pod.name}>

                                        <td>

                                            <div>

                                                <strong
                                                    style={{
                                                        display: "block",
                                                        fontSize: "10px"
                                                    }}
                                                >
                                                    {pod.name}
                                                </strong>

                                                <span
                                                    style={{
                                                        display: "block",
                                                        marginTop: "3px",
                                                        fontSize: "9px",
                                                        color:
                                                            "var(--text-muted)"
                                                    }}
                                                >
                                                    {pod.service}
                                                </span>

                                            </div>

                                        </td>


                                        <td>

                                            <span className="badge badge-success">
                                                {pod.status}
                                            </span>

                                        </td>


                                        <td>

                                            <span
                                                style={{
                                                    fontSize: "10px",
                                                    fontWeight: 600,
                                                    color:
                                                        pod.restarts > 0
                                                            ? "var(--warning)"
                                                            : "var(--text-secondary)"
                                                }}
                                            >
                                                {pod.restarts}
                                            </span>

                                        </td>


                                        <td>
                                            {pod.age}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>


                {/* Self-healing */}

                <div className="card">

                    <div className="card-header">

                        <div>

                            <h3>Self-Healing Events</h3>

                            <span
                                style={{
                                    display: "block",
                                    marginTop: "4px",
                                    fontSize: "10px",
                                    color: "var(--text-muted)"
                                }}
                            >
                                Automatic recovery activity
                            </span>

                        </div>

                        <Zap
                            size={17}
                            style={{
                                color: "var(--warning)"
                            }}
                        />

                    </div>


                    <div className="card-body">

                        {healingEvents.map((event, index) => (

                            <div
                                key={index}
                                style={{
                                    display: "flex",
                                    gap: "10px",
                                    paddingBottom:
                                        index === healingEvents.length - 1
                                            ? 0
                                            : "16px",
                                    marginBottom:
                                        index === healingEvents.length - 1
                                            ? 0
                                            : "16px",
                                    borderBottom:
                                        index === healingEvents.length - 1
                                            ? "none"
                                            : "1px solid var(--border)"
                                }}
                            >

                                <div
                                    style={{
                                        width: "29px",
                                        height: "29px",
                                        flexShrink: 0,
                                        borderRadius: "50%",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        background:
                                            event.type === "success"
                                                ? "var(--success-soft)"
                                                : "var(--primary-soft)",
                                        color:
                                            event.type === "success"
                                                ? "var(--success)"
                                                : "var(--primary)"
                                    }}
                                >

                                    {event.type === "scale" ? (
                                        <Zap size={14} />
                                    ) : (
                                        <ShieldCheck size={14} />
                                    )}

                                </div>


                                <div>

                                    <strong
                                        style={{
                                            display: "block",
                                            fontSize: "10px"
                                        }}
                                    >
                                        {event.title}
                                    </strong>

                                    <p
                                        style={{
                                            margin: "4px 0",
                                            fontSize: "9px",
                                            lineHeight: 1.5,
                                            color:
                                                "var(--text-secondary)"
                                        }}
                                    >
                                        {event.description}
                                    </p>

                                    <div
                                        style={{
                                            display: "flex",
                                            gap: "10px",
                                            alignItems: "center",
                                            fontSize: "8px",
                                            color:
                                                "var(--text-muted)"
                                        }}
                                    >

                                        <span>
                                            {event.time}
                                        </span>

                                        <span>
                                            •
                                        </span>

                                        <span>
                                            Recovery: {event.duration}
                                        </span>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </div>


            {/* Bottom notice */}

            <div
                className="card"
                style={{
                    marginTop: "20px",
                    padding: "14px 17px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    background: "var(--surface-soft)"
                }}
            >

                <AlertTriangle
                    size={15}
                    style={{
                        color: "var(--text-muted)",
                        flexShrink: 0
                    }}
                />

                <span
                    style={{
                        fontSize: "10px",
                        color: "var(--text-secondary)"
                    }}
                >
                    Health metrics shown here are currently sample
                    data. They will be connected to Kubernetes and
                    Prometheus during the monitoring phase.
                </span>

            </div>

        </div>
    );
}

export default SystemHealth;