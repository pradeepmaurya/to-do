// render.js - Handles rendering tasks to the DOM

class TaskRenderer {
    constructor(taskStorage) {
        this.taskStorage = taskStorage;
        // Priority order: high = 0, medium = 1, low = 2
        this.priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
    }

    // Sort tasks by priority (High > Medium > Low)
    sortTasksByPriority(tasks) {
        return tasks.sort((a, b) => {
            const priorityA = this.priorityOrder[a.priority || 'medium'];
            const priorityB = this.priorityOrder[b.priority || 'medium'];
            return priorityA - priorityB;
        });
    }

    // Render all tasks to the DOM
    render() {
        // Clear all dropzones
        document.querySelectorAll(".dropzone").forEach(zone => {
            zone.innerHTML = "";
        });

        // Get all tasks and sort by priority
        const allTasks = this.taskStorage.getAllTasks();
        const sortedTasks = this.sortTasksByPriority(allTasks);
        console.log("sortedTasks:", sortedTasks);


        // Render each task in priority order
        sortedTasks.forEach(task => {
            this.renderTask(task);
        });
    }

    // Render a single task
    renderTask(task) {
        const div = document.createElement("div");
        div.className = "task";

        // Create task content with title and priority
        const taskContent = document.createElement("div");
        taskContent.className = "task-content";
        taskContent.innerHTML = `
      <span class="task-title">${task.title}</span>
      <span class="task-priority priority-${task.priority || 'medium'}">${(task.priority || 'medium').toUpperCase()}</span>
    `;

        div.appendChild(taskContent);
        div.draggable = true;
        div.dataset.id = task.id;
        div.dataset.status = task.status;

        // Create delete button
        const btn = document.createElement("button");
        btn.textContent = "x";
        btn.className = "delete-btn";
        btn.onclick = () => {
            this.taskStorage.deleteTask(task.id);
            this.render();
        };
        div.appendChild(btn);

        // Add drag event listeners
        div.addEventListener("dragstart", e => {
            div.classList.add("dragging");
            e.dataTransfer.setData("text/plain", task.id);
        });

        div.addEventListener("dragend", () => {
            div.classList.remove("dragging");
        });

        // Append to appropriate column
        const targetColumn = document.getElementById(task.status);
        if (targetColumn) {
            targetColumn.appendChild(div);
        }
    }

    // Clear all tasks from DOM
    clearAll() {
        document.querySelectorAll(".dropzone").forEach(zone => {
            zone.innerHTML = "";
        });
    }

    // Render tasks for a specific status
    renderTasksByStatus(status) {
        const column = document.getElementById(status);
        if (!column) return;

        // Clear the column
        column.innerHTML = "";

        // Get tasks for this status and sort by priority
        const statusTasks = this.taskStorage.getTasksByStatus(status);
        const sortedTasks = this.sortTasksByPriority(statusTasks);

        // Render tasks in priority order
        sortedTasks.forEach(task => {
            this.renderTask(task);
        });
    }
}

// Export for use in other modules
window.TaskRenderer = TaskRenderer;
