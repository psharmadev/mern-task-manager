import api from "./axiosInstance";

export const getTasks = async (params = {}, signal) => {
    const response = await api.get("/tasks", {
        params,
        signal
    });

    return response.data;
};

export const getTaskStats = async (signal) => {
    const response = await api.get("/tasks/stats", {
        signal
    });

    return response.data;
};

export const createTask = async (taskData) => {
    const response = await api.post(
        "/tasks",
        taskData
    );

    return response.data;
};

export const updateTaskStatus = async (id, status) => {
    const response = await api.patch(
        `/tasks/${id}/status`,
        { status }
    );

    return response.data;
};

export const deleteTask = async (id) => {
    const response = await api.delete(
        `/tasks/${id}`
    );

    return response.data;
};

export const updateTask = async (id, taskData) => {
    const response = await api.put(
        `/tasks/${id}`,
        taskData
    );

    return response.data;
};