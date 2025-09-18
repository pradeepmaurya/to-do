# Kanban Board - Modular JavaScript Architecture

A simple Kanban board application built with modular JavaScript architecture, featuring task management with priority levels and drag-and-drop functionality.

## 🧩 Why Modular Architecture (render/storage/dragdrop)

The codebase is structured into three distinct modules to achieve **separation of concerns** and improve maintainability:

### **storage.js** - Data Management Layer
- **Single Responsibility**: Handles all data operations (CRUD)
- **Persistence**: Manages localStorage integration
- **Data Integrity**: Centralizes task state management
- **Benefits**: Easy to swap storage backends, test data operations independently

### **render.js** - Presentation Layer  
- **DOM Manipulation**: Handles all visual rendering
- **Priority Sorting**: Implements task ordering logic
- **UI Updates**: Manages task display and styling
- **Benefits**: Clean separation of data and presentation, easier styling changes

### **dragdrop.js** - Interaction Layer
- **Event Handling**: Manages drag-and-drop behavior
- **User Interactions**: Handles drop zone logic
- **State Coordination**: Bridges user actions with data updates
- **Benefits**: Isolated interaction logic, easier to modify UX patterns

This modular approach makes the codebase more **testable**, **scalable**, and **maintainable** by ensuring each module has a clear, focused responsibility.

## ⚡ DOM Optimization Strategy

Currently, the application uses **full re-renders** for simplicity, but here's how we could optimize for **incremental updates**:

### **Current Approach (Full Re-render)**
```javascript
render() {
  // Clear all dropzones
  document.querySelectorAll(".dropzone").forEach(zone => {
    zone.innerHTML = "";
  });
  // Re-render all tasks
  sortedTasks.forEach(task => this.renderTask(task));
}
```

### **Optimized Approach (Incremental Updates)**
```javascript
// Track DOM state
const domTasks = new Map(); // taskId -> DOM element

renderIncremental() {
  const currentTasks = this.taskStorage.getAllTasks();
  const currentIds = new Set(currentTasks.map(t => t.id));
  const domIds = new Set(domTasks.keys());
  
  // Remove deleted tasks
  domIds.forEach(id => {
    if (!currentIds.has(id)) {
      domTasks.get(id).remove();
      domTasks.delete(id);
    }
  });
  
  // Add/update tasks
  currentTasks.forEach(task => {
    if (domTasks.has(task.id)) {
      // Update existing task (priority, title changes)
      this.updateTaskElement(task, domTasks.get(task.id));
    } else {
      // Create new task element
      const element = this.createTaskElement(task);
      domTasks.set(task.id, element);
      this.insertTaskInPriorityOrder(element, task.status);
    }
  });
}
```

### **Benefits of Incremental Updates**
- **Performance**: Only updates changed elements
- **Smooth UX**: Preserves scroll position, animations
- **Efficiency**: Reduces DOM manipulation overhead
- **Scalability**: Better performance with large task lists

## 💡 Next Feature: Task Filtering & Search

### **Feature Description**
Add a filtering system that allows users to:
- Filter tasks by priority level (High/Medium/Low)
- Search tasks by title content
- Filter by status (To Do/In Progress/Done)
- Combine multiple filters simultaneously

### **Implementation Approach**

#### **1. Add Filter UI Components**
```html
<div class="filters">
  <input id="searchInput" placeholder="Search tasks...">
  <select id="priorityFilter">
    <option value="">All Priorities</option>
    <option value="high">High Priority</option>
    <option value="medium">Medium Priority</option>
    <option value="low">Low Priority</option>
  </select>
  <select id="statusFilter">
    <option value="">All Statuses</option>
    <option value="todo">To Do</option>
    <option value="inprogress">In Progress</option>
    <option value="done">Done</option>
  </select>
</div>
```

#### **2. Create Filter Module (filter.js)**
```javascript
class TaskFilter {
  constructor(taskStorage, taskRenderer) {
    this.taskStorage = taskStorage;
    this.taskRenderer = taskRenderer;
    this.activeFilters = {
      search: '',
      priority: '',
      status: ''
    };
  }
  
  applyFilters() {
    let filteredTasks = this.taskStorage.getAllTasks();
    
    // Apply search filter
    if (this.activeFilters.search) {
      filteredTasks = filteredTasks.filter(task => 
        task.title.toLowerCase().includes(this.activeFilters.search.toLowerCase())
      );
    }
    
    // Apply priority filter
    if (this.activeFilters.priority) {
      filteredTasks = filteredTasks.filter(task => 
        task.priority === this.activeFilters.priority
      );
    }
    
    // Apply status filter
    if (this.activeFilters.status) {
      filteredTasks = filteredTasks.filter(task => 
        task.status === this.activeFilters.status
      );
    }
    
    this.taskRenderer.renderFilteredTasks(filteredTasks);
  }
}
```

#### **3. Update Render Module**
```javascript
// Add to TaskRenderer class
renderFilteredTasks(filteredTasks) {
  this.clearAll();
  const sortedTasks = this.sortTasksByPriority(filteredTasks);
  sortedTasks.forEach(task => this.renderTask(task));
}
```

#### **4. Integration Benefits**
- **Modular Design**: Filter logic isolated in separate module
- **Performance**: Only renders matching tasks
- **User Experience**: Real-time filtering as user types
- **Extensibility**: Easy to add new filter criteria

This feature would enhance the application's usability while maintaining the clean modular architecture established in the current codebase.
