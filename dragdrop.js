class DragDropManager {
    constructor(taskStorage, taskRenderer) {
        this.taskStorage = taskStorage;
        this.taskRenderer = taskRenderer;
        this.initializeDropZones();
    }

    // Initialize drop zone event listeners
    initializeDropZones() {
        document.querySelectorAll(".dropzone").forEach(zone => {
            zone.addEventListener("dragover", e => {
                e.preventDefault();
            });

            zone.addEventListener("drop", e => {
                e.preventDefault();
                this.handleDrop(e, zone);
            });
            // console.log("zone:", zone);

        });
    }

    // Handle drop event
    handleDrop(event, dropZone) {
        const taskId = event.dataTransfer.getData("text/plain");
        const task = this.taskStorage.getTaskById(taskId);

        // BUG 3 (intentional): dropping into "inprogress" sometimes fails
        // because we forget to handle undefined task gracefully
        if (!task) {
            console.error("Task not found for drop:", taskId);
            return;
        }

        // Update task status to match the drop zone
        const newStatus = dropZone.id;
        const success = this.taskStorage.updateTaskStatus(taskId, newStatus);

        if (success) {
            // Re-render to reflect the change
            this.taskRenderer.render();
        } else {
            console.error("Failed to update task status:", taskId);
        }
    }

    // Add drag and drop functionality to a task element
    makeTaskDraggable(taskElement, taskId) {
        taskElement.addEventListener("dragstart", e => {
            taskElement.classList.add("dragging");
            e.dataTransfer.setData("text/plain", taskId);
        });

        taskElement.addEventListener("dragend", () => {
            taskElement.classList.remove("dragging");
        });
    }

    // Refresh drop zones (useful if DOM structure changes)
    refreshDropZones() {
        this.initializeDropZones();
    }

    // Get all drop zones
    getDropZones() {
        return document.querySelectorAll(".dropzone");
    }

    // Check if an element is a valid drop zone
    isValidDropZone(element) {
        return element && element.classList.contains("dropzone");
    }
}

// Export for use in other modules
window.DragDropManager = DragDropManager;
