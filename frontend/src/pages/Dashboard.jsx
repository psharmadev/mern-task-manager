import { useState, useEffect } from "react";
import TaskList from "../components/TaskList";
import TaskForm from "../components/TaskForm";
import DashboardStats from "../components/DashboardStats";
import TaskFilters from "../components/TaskFilters";
import {
    getTasks,
    createTask,
    updateTaskStatus,
    deleteTask,
    updateTask
} from "../services/taskService";

function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingTask, setEditingTask] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await getTasks();

                setTasks(response.data);

            } catch (err) {
                console.error(
                    "Failed to load tasks:",
                    err.response?.status,
                    err.message
                );
                setError("Failed to load tasks");
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, []);

    const handleCreateTask = async (formData) => {
        const response = await createTask({
            ...formData,
            dueDate: formData.dueDate || null
        });

        setTasks((previousTasks) => [
            response.data,
            ...previousTasks
        ]);

        setShowForm(false);
    };

    const handleStatusChange = async (id, status) => {
        try {
            const response = await updateTaskStatus(id, status);

            setTasks(previousTasks =>
                previousTasks.map(task =>
                    task._id === id
                        ? response.data
                        : task
                )
            );

        } catch (error) {
            console.error(
                "Failed to update task status:",
                error.response?.status,
                error.message
            );
            alert("Failed to update task status");
        }
    };

    const handleDeleteTask = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            await deleteTask(id);

            setTasks(previousTasks =>
                previousTasks.filter(
                    task => task._id !== id
                )
            );

        } catch (error) {
            console.error(
                "Failed to delete task:",
                error.response?.status,
                error.message
            );
            alert("Failed to delete task");
        }
    };

    const handleEditTask = (task) => {
        setEditingTask(task);
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleCancelEdit = () => {
        setEditingTask(null);
        setShowForm(false);
    };

    const handleUpdateTask = async (formData) => {
        const response = await updateTask(
            editingTask._id,
            {
                ...formData,
                dueDate: formData.dueDate || null
            }
        );

        setTasks(previousTasks =>
            previousTasks.map(task =>
                task._id === editingTask._id
                    ? response.data
                    : task
            )
        );

        setEditingTask(null);
        setShowForm(false);

    };

    const filteredTasks = tasks.filter(task => {
        const searchText = search.trim().toLowerCase();

        const matchesSearch = [
            task.title,
            task.description,
            task.assignedTo
        ].some(value =>
            (value ?? "").toLowerCase().includes(searchText)
        );

        const matchesStatus =
            statusFilter === "All" ||
            task.status === statusFilter;

        const matchesPriority =
            priorityFilter === "All" ||
            task.priority === priorityFilter;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority
        );
    });

    const resetFilters = () => {
        setSearch("");
        setStatusFilter("All");
        setPriorityFilter("All");
    };

    const handleAddTask = () => {
        setEditingTask(null);
        setShowForm(true);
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
                    disabled={loading || Boolean(error) || showForm}
                >
                    + New Task
                </button>

            </div>

            {!loading && !error && (
                <DashboardStats tasks={tasks} />
            )}
            {!loading && !error && showForm && (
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
                onSearchChange={setSearch}
                onStatusChange={setStatusFilter}
                onPriorityChange={setPriorityFilter}
                onReset={resetFilters}
            />

            <p className="text-muted">
                Showing {filteredTasks.length} of {tasks.length} tasks
            </p>

            {loading ? (
                <p>Loading tasks...</p>
            ) : error ? (
                <div className="alert alert-danger">
                    {error}
                </div>
            ) : (
                <TaskList
                    tasks={filteredTasks}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteTask}
                    onEdit={handleEditTask}
                />
            )}
        </main>
    );
}

export default Dashboard;