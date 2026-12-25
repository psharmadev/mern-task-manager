function TaskFilters({
    search,
    status,
    priority,
    onSearchChange,
    onStatusChange,
    onPriorityChange,
    onReset
}) {
    return (
        <div className="card shadow-sm mb-3">
            <div className="card-body">

                <div className="row g-3">

                    <div className="col-md-5">
                        <input
                            type="search"
                            className="form-control"
                            placeholder="Search tasks..."
                            value={search}
                            onChange={event =>
                                onSearchChange(event.target.value)
                            }
                        />
                    </div>

                    <div className="col-md-3">
                        <select
                            className="form-select"
                            value={status}
                            onChange={event =>
                                onStatusChange(event.target.value)
                            }
                        >
                            <option value="All">All Statuses</option>
                            <option>Pending</option>
                            <option>In Progress</option>
                            <option>Completed</option>
                        </select>
                    </div>

                    <div className="col-md-2">
                        <select
                            className="form-select"
                            value={priority}
                            onChange={event =>
                                onPriorityChange(event.target.value)
                            }
                        >
                            <option value="All">All Priorities</option>
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>

                    <div className="col-md-2">
                        <button
                            className="btn btn-outline-secondary w-100"
                            onClick={onReset}
                        >
                            Reset
                        </button>
                    </div>

                </div>

            </div>
        </div>
    );
}

export default TaskFilters;