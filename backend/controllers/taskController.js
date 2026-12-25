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
        const {
            search = "",
            status = "",
            priority = "",
            page = "1",
            limit = "10"
        } = req.query;

        // 1. Validate pagination parameters

        if (
            typeof page !== "string" ||
            typeof limit !== "string" ||
            !/^\d+$/.test(page) ||
            !/^\d+$/.test(limit)
        ) {
            return res.status(400).json({
                success: false,
                message: "Page and limit must be positive integers"
            });
        }

        const pageNumber = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isSafeInteger(pageNumber) ||
            !Number.isSafeInteger(pageLimit) ||
            pageNumber < 1 ||
            pageNumber > 10000 ||
            pageLimit < 1 ||
            pageLimit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        // 2. Validate filter parameters

        const validStatuses = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        const validPriorities = [
            "Low",
            "Medium",
            "High"
        ];

        if (status !== "" && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status"
            });
        }

        if (priority !== "" && !validPriorities.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task priority"
            });
        }

        if (typeof search !== "string" || search.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid search parameter"
            });
        }

        // 3. Build filter with task ownership

        const filter = {
            createdBy: req.userId
        };

        if (status) {
            filter.status = status;
        }

        if (priority) {
            filter.priority = priority;
        }

        // 4. Apply search

        if (search.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const searchRegex = new RegExp(safeSearch, "i");

            filter.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { assignedTo: searchRegex }
            ];
        }

        // 5. Calculate pagination offset

        const skip = (pageNumber - 1) * pageLimit;

        // 6. Execute database queries

        const [tasks, total] = await Promise.all([
            Task.find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(pageLimit),

            Task.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(total / pageLimit);

        // 7. Return response

        return res.status(200).json({
            success: true,
            message: "Tasks retrieved successfully",
            count: tasks.length,
            pagination: {
                total,
                page: pageNumber,
                limit: pageLimit,
                totalPages,
                hasNextPage: pageNumber < totalPages,
                hasPreviousPage: pageNumber > 1 && totalPages > 0
            },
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

const getTaskStats = async (req, res) => {
    try {
        const stats = await Task.aggregate([
            {
                $match: {
                    createdBy: new mongoose.Types.ObjectId(
                        req.userId
                    )
                }
            },
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ]);

        const result = {
            total: 0,
            pending: 0,
            inProgress: 0,
            completed: 0,
            completionPercentage: 0
        };

        stats.forEach((item) => {
            result.total += item.count;

            switch (item._id) {
                case "Pending":
                    result.pending = item.count;
                    break;

                case "In Progress":
                    result.inProgress = item.count;
                    break;

                case "Completed":
                    result.completed = item.count;
                    break;
            }
        });

        if (result.total > 0) {
            result.completionPercentage = Math.round(
                (result.completed / result.total) * 100
            );
        }

        return res.status(200).json({
            success: true,
            message: "Task statistics retrieved successfully",
            data: result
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
    deleteTask,
    getTaskStats
};