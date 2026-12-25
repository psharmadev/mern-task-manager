import { useState, useEffect } from "react";

import TaskList from "../components/TaskList";
import TaskForm from "../components/TaskForm";
import DashboardStats from "../components/DashboardStats";
import TaskFilters from "../components/TaskFilters";

import {
    getTasks,
    getTaskStats,
    createTask,
    updateTaskStatus,
    deleteTask,
    updateTask
} from "../services/taskService";

const PAGE_SIZE = 2;

function Dashboard() {

    // Task state

    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [statsError, setStatsError] = useState("");

    // Form state

    const [editingTask, setEditingTask] = useState(null);
    const [showForm, setShowForm] = useState(false);

    // Filter state

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    // Pagination state

    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false
    });

    // Refresh trigger

    const [refreshVersion, setRefreshVersion] = useState(0);

    const refreshData = () => {
        prepareTaskLoad();
        setStatsError("");

        setRefreshVersion(previous => previous + 1);
    };

    const prepareTaskLoad = () => {
        setLoading(true);
        setError("");
    };

    // Fetch paginated tasks

    useEffect(() => {
        const controller = new AbortController();

        const fetchTasks = async () => {
            try {
                const params = {
                    page,
                    limit: PAGE_SIZE,
                    search: search.trim(),
                    status: statusFilter === "All"
                        ? ""
                        : statusFilter,

                    priority: priorityFilter === "All"
                        ? ""
                        : priorityFilter
                };

                const response = await getTasks(
                    params,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                // Handle deletion of the last task on a page

                const lastPage = Math.max(
                    1,
                    response.pagination.totalPages
                );

                if (page > lastPage) {
                    setPage(lastPage);
                    return;
                }

                setTasks(response.data);
                setPagination(response.pagination);
                setLoading(false);

            } catch (err) {
                if (controller.signal.aborted) return;

                console.error(err.message);
                setError("Failed to load tasks");
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(fetchTasks, 300);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };

    }, [
        page,
        search,
        statusFilter,
        priorityFilter,
        refreshVersion
    ]);

    // Fetch independent dashboard statistics

    useEffect(() => {
        const controller = new AbortController();

        const fetchStats = async () => {
            try {
                const response = await getTaskStats(
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setStats(response.data);

            } catch (err) {
                if (controller.signal.aborted) return;

                console.error(err.message);
                setStatsError("Failed to load statistics");
            }
        };

        fetchStats();

        return () => controller.abort();

    }, [refreshVersion]);

    // Create task

    const handleCreateTask = async (formData) => {
        await createTask({
            ...formData,
            dueDate: formData.dueDate || null
        });

        setShowForm(false);
        setPage(1);
        refreshData();
    };

    // Update task status

    const handleStatusChange = async (id, status) => {
        try {
            await updateTaskStatus(id, status);
            refreshData();

        } catch (err) {
            console.error(err.message);
            alert("Failed to update task status");
        }
    };

    // Delete task

    const handleDeleteTask = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            await deleteTask(id);
            refreshData();

        } catch (err) {
            console.error(err.message);
            alert("Failed to delete task");
        }
    };

    // Edit task

    const handleEditTask = (task) => {
        setEditingTask(task);
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleUpdateTask = async (formData) => {
        await updateTask(editingTask._id, {
            ...formData,
            dueDate: formData.dueDate || null
        });

        setEditingTask(null);
        setShowForm(false);
        refreshData();
    };

    const handleCancelEdit = () => {
        setEditingTask(null);
        setShowForm(false);
    };

    const handleAddTask = () => {
        setEditingTask(null);
        setShowForm(true);
    };

    // Filter handlers

    const handleSearchChange = (value) => {
        if (value === search) return;

        prepareTaskLoad();
        setSearch(value);
        setPage(1);
    };

    const handleStatusFilterChange = (value) => {
        if (value === statusFilter) return;

        prepareTaskLoad();
        setStatusFilter(value);
        setPage(1);
    };

    const handlePriorityFilterChange = (value) => {
        if (value === priorityFilter) return;

        prepareTaskLoad();
        setPriorityFilter(value);
        setPage(1);
    };

    const resetFilters = () => {
        if (
            search === "" &&
            statusFilter === "All" &&
            priorityFilter === "All" &&
            page === 1
        ) {
            return;
        }

        prepareTaskLoad();

        setSearch("");
        setStatusFilter("All");
        setPriorityFilter("All");
        setPage(1);
    };

    const handlePreviousPage = () => {
        if (!pagination.hasPreviousPage) return;

        prepareTaskLoad();
        setPage(previous => previous - 1);
    };

    const handleNextPage = () => {
        if (!pagination.hasNextPage || page >= 10000) return;

        prepareTaskLoad();
        setPage(previous => previous + 1);
    };

    return (
        <main className="container mt-4">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <h2 className="mb-1">Dashboard</h2>

                    <p className="text-muted mb-0">
                        Manage your team tasks
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={handleAddTask}
                    disabled={showForm}
                >
                    + New Task
                </button>

            </div>

            {statsError ? (
                <div className="alert alert-danger">
                    {statsError}
                </div>
            ) : stats ? (
                <DashboardStats stats={stats} />
            ) : (
                <p>Loading statistics...</p>
            )}

            {showForm && (
                <TaskForm
                    key={editingTask?._id || "create"}
                    editingTask={editingTask}
                    onCreate={handleCreateTask}
                    onUpdate={handleUpdateTask}
                    onCancel={handleCancelEdit}
                />
            )}

            <h4 className="mt-4 mb-3">Task List</h4>

            <TaskFilters
                search={search}
                status={statusFilter}
                priority={priorityFilter}
                onSearchChange={handleSearchChange}
                onStatusChange={handleStatusFilterChange}
                onPriorityChange={handlePriorityFilterChange}
                onReset={resetFilters}
            />

            {loading ? (
                <p>Loading tasks...</p>

            ) : error ? (
                <div className="alert alert-danger">
                    {error}
                </div>

            ) : (
                <>
                    <p className="text-muted">
                        Showing {tasks.length} of{" "}
                        {pagination.total} matching tasks
                    </p>

                    <TaskList
                        tasks={tasks}
                        onStatusChange={handleStatusChange}
                        onDelete={handleDeleteTask}
                        onEdit={handleEditTask}
                    />
                </>
            )}

            {!loading && !error && pagination.totalPages > 0 && (

                <div className="d-flex justify-content-between align-items-center mt-4 mb-4">

                    <button
                        className="btn btn-outline-primary"
                        disabled={!pagination.hasPreviousPage}
                        onClick={handlePreviousPage}
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} of {pagination.totalPages}
                    </span>

                    <button
                        className="btn btn-outline-primary"
                        disabled={!pagination.hasNextPage || page >= 10000}
                        onClick={handleNextPage}
                    >
                        Next
                    </button>

                </div>
            )}

        </main>
    );
}

export default Dashboard;