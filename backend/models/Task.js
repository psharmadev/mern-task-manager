const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },
        description: {
            type: String,
            default: ""
        },
        assignedTo: {
            type: String,
            default: ""
        },
        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed"],
            default: "Pending"
        },
        priority: {
            type: String,
            enum: ["Low", "Medium", "High"],
            default: "Medium"
        },
        dueDate: {
            type: Date,
            default: null
        },
	createdBy: {
    	     type: mongoose.Schema.Types.ObjectId,
    	     ref: "User",
    	     required: true,
    	     index: true
	}
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Task", taskSchema);