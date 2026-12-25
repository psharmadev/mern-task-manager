import { useState } from "react";

const initialForm = {
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    dueDate: ""
};

function TaskForm({
    editingTask,
    onCreate,
    onUpdate,
    onCancel
}) {
    const [formData, setFormData] = useState(
        () => editingTask
            ? {
                title: editingTask.title,
                description: editingTask.description ?? "",
                assignedTo: editingTask.assignedTo ?? "",
                priority: editingTask.priority,
                dueDate: editingTask.dueDate
                    ? editingTask.dueDate.split("T")[0]
                    : ""
            }
            : initialForm
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError("");

        try {
            if (editingTask) {
                await onUpdate(formData);
            } else {
                await onCreate(formData);
                setFormData(initialForm);
            }

        } catch (err) {
            console.error(
                "Save error:",
                err.response?.status,
                err.message
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to save task"
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="card mb-4">
            <div className="card-body">
                <h4>
                    {editingTask ? "Edit Task" : "Create Task"}
                </h4>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">
                            Title
                        </label>

                        <input
                            className="form-control"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            maxLength={150}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Description
                        </label>

                        <textarea
                            className="form-control"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Assigned To
                        </label>

                        <input
                            className="form-control"
                            name="assignedTo"
                            value={formData.assignedTo}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Priority
                        </label>

                        <select
                            className="form-select"
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                        >
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Due Date
                        </label>

                        <input
                            type="date"
                            className="form-control"
                            name="dueDate"
                            value={formData.dueDate}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="d-flex gap-2">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editingTask
                                    ? "Update Task"
                                    : "Create Task"}
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default TaskForm;