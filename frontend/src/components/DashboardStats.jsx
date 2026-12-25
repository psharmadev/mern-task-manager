function DashboardStats({ tasks }) {
    const total = tasks.length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const inProgress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const completionRate = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    const stats = [
        {
            label: "Total Tasks",
            value: total,
            color: "primary"
        },
        {
            label: "Pending",
            value: pending,
            color: "warning"
        },
        {
            label: "In Progress",
            value: inProgress,
            color: "info"
        },
        {
            label: "Completed",
            value: completed,
            color: "success"
        }
    ];

    return (
        <div className="mb-4">

            <div className="row g-3 mb-4">
                {stats.map(stat => (
                    <div
                        className="col-6 col-md-3"
                        key={stat.label}
                    >
                        <div className="card shadow-sm h-100">
                            <div className="card-body">
                                <h6 className="text-muted">
                                    {stat.label}
                                </h6>

                                <h2 className={`text-${stat.color}`}>
                                    {stat.value}
                                </h2>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card shadow-sm">
                <div className="card-body">

                    <div className="d-flex justify-content-between mb-2">
                        <strong>Overall Completion</strong>
                        <strong>{completionRate}%</strong>
                    </div>

                    <div className="progress">
                        <div
                            className="progress-bar bg-success"
                            role="progressbar"
                            style={{
                                width: `${completionRate}%`
                            }}
                            aria-label="Task completion"
                            aria-valuenow={completionRate}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        />
                    </div>

                </div>
            </div>

        </div>
    );
}

export default DashboardStats;