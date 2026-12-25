const mongoose = require("mongoose");
const Task = require("../models/Task");

const createTask = async (req, res) => {
    try {
	if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
) {
    return res.status(400).json({
        success: false,
        message: "A valid JSON request body is required"
    });
}
        const {
            title,
            description,
            assignedTo,
            status,
            priority,
            dueDate
        } = req.body;

        const task = await Task.create({
            title,
            description,
            assignedTo,
            status,
            priority,
            dueDate,
	    createdBy: req.userId
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
    		createdBy: req.userId
	}).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Tasks retrieved successfully",
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOne({
    		_id: req.params.id,
    		createdBy: req.userId
	});

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task retrieved successfully",
            data: task
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const updateTask = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({
                success: false,
                message: "A valid JSON request body is required"
            });
        }

        const {
            title,
            description,
            assignedTo,
            status,
            priority,
            dueDate
        } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required"
            });
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: req.userId
            },
            {
                title,
                description,
                assignedTo,
                status,
                priority,
                dueDate
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const updateTaskStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const status = req.body?.status;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status"
            });
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: req.userId
            },
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task status updated successfully",
            data: task
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOneAndDelete({
    	    _id: req.params.id,
    	    createdBy: req.userId
	});

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    updateTaskStatus,
    deleteTask
};