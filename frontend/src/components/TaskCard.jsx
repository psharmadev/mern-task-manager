function TaskCard({
    task,
    onStatusChange,
    onDelete,
    onEdit
}) {
    const priorityColors = {
        Low: "success",
        Medium: "warning",
        High: "danger"
    };

    const statusColors = {
        Pending: "secondary",
        "In Progress": "primary",
        Completed: "success"
    };

    return (
        <div className="card shadow-sm h-100">
            <div className="card-body">

                <div className="d-flex justify-content-between">
                    <h5>{task.title}</h5>

                    <span
                        className={`badge bg-${priorityColors[task.priority]} align-self-start`}
                    >
                        {task.priority}
                    </span>
                </div>

                <p className="text-muted">
                    {task.description}
                </p>

                <p>Assigned To: {task.assignedTo}</p>

                <p>
                    Status:{" "}
                    <span
                        className={`badge bg-${statusColors[task.status]}`}
                    >
                        {task.status}
                    </span>
                </p>

                <p className="text-muted">
                    Due Date: {
                        task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString(
                                "en-IN",
                                {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                    timeZone: "UTC"
                                }
                            )
                            : "Not specified"
                    }
                </p>

                <div className="d-flex gap-2 flex-wrap">
                    <select
                        className="form-select w-auto"
                        aria-label="Task status"
                        value={task.status}
                        onChange={event =>
                            onStatusChange(
                                task._id,
                                event.target.value
                            )
                        }
                    >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                    </select>

                    <button
                        className="btn btn-outline-primary"
                        onClick={() => onEdit(task)}
                    >
                        Edit
                    </button>

                    <button
                        className="btn btn-outline-danger"
                        onClick={() => onDelete(task._id)}
                    >
                        Delete
                    </button>
                </div>

            </div>
        </div>
    );
}

export default TaskCard;