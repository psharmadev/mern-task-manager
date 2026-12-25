import TaskCard from "./TaskCard";

function TaskList({
    tasks,
    onStatusChange,
    onDelete,
    onEdit
}) {
    if (tasks.length === 0) {
        return <p>No tasks found.</p>;
    }

    return (
    <div className="row g-3">

        {tasks.map(task => (
            <div
                className="col-12 col-md-6 col-xl-4"
                key={task._id}
            >
                <TaskCard
                    task={task}
                    onStatusChange={onStatusChange}
                    onDelete={onDelete}
                    onEdit={onEdit}
                />
            </div>
        ))}

    </div>
);
}

export default TaskList;