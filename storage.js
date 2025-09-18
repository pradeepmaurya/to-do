class TaskStorage {
    constructor() {
        this.tasks = this.loadTasks();
    }

    // Load tasks from localStorage
    loadTasks() {
        try {
            const stored = localStorage.getItem("tasks");
            // console.log("stored:", stored);
            return stored ? JSON.parse(stored) : [];

        } catch (error) {
            console.error("Error loading tasks:", error);
            return [];
        }
    }

    // Save tasks to localStorage
    saveTasks() {
        try {
            localStorage.setItem("tasks", JSON.stringify(this.tasks));
            // console.log("this.tasks:", this.tasks);

        } catch (error) {
            console.error("Error saving tasks:", error);
        }
    }

    // Create a new task
    createTask(title, priority = "medium") {
        // BUG 1: IDs collide if two tasks added quickly
        const task = {
            id: Date.now().toString(),
            title: title,
            priority: priority,
            status: "todo"
        };
        console.log("new task:", task);

        this.tasks.push(task);
        this.saveTasks();
        console.log("all over tasks:", this.tasks);

        return task;
    }

    // Delete a task by ID
    deleteTask(taskId) {
        // BUG 2: sometimes deletes wrong task due to ID collision
        console.log("deleting task:", taskId);
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();
    }

    // Update task status
    updateTaskStatus(taskId, newStatus) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = newStatus;
            this.saveTasks();
            return true;
        }
        return false;
    }

    // Get all tasks
    getAllTasks() {
        return this.tasks;
    }

    // Get task by ID
    getTaskById(taskId) {
        return this.tasks.find(t => t.id === taskId);
    }

    // Get tasks by status
    getTasksByStatus(status) {
        return this.tasks.filter(t => t.status === status);
    }
}

// Export for use in other modules
window.TaskStorage = TaskStorage;
