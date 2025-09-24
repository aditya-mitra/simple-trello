import { TodoItem } from '../models/todo-item.js';

/**
 * TodoListComponent for displaying and managing task list
 */
export class TodoListComponent {
  public onTaskToggle: (taskId: string, completed: boolean) => void = () => {};
  public onLoadMore: () => void = () => {};

  private tasks: TodoItem[] = [];
  private hasMore = false;

  private elements = {
    todoGroups: document.getElementById('todo-groups')!,
    loadingState: document.getElementById('loading-state')!,
    emptyState: document.getElementById('empty-state')!,
    loadMoreSection: document.getElementById('load-more-section')!,
    loadMoreBtn: document.getElementById('load-more-btn')!
  };

  constructor() {
    this.setupEventListeners();
  }

  /**
   * Set up event listeners
   */
  private setupEventListeners(): void {
    this.elements.loadMoreBtn.addEventListener('click', () => {
      this.onLoadMore();
    });
  }

  /**
   * Set tasks to display
   */
  public setTasks(tasks: TodoItem[]): void {
    this.tasks = tasks;
    this.render();
  }

  /**
   * Set whether there are more tasks to load
   */
  public setHasMore(hasMore: boolean): void {
    this.hasMore = hasMore;
    this.updateLoadMoreButton();
  }

  /**
   * Show loading state
   */
  public showLoading(): void {
    this.hideAllStates();
    this.elements.loadingState.classList.remove('hidden');
  }

  /**
   * Hide loading state
   */
  public hideLoading(): void {
    this.elements.loadingState.classList.add('hidden');
  }

  /**
   * Render the task list
   */
  private render(): void {
    this.hideAllStates();

    if (this.tasks.length === 0) {
      this.elements.emptyState.classList.remove('hidden');
      return;
    }

    // Group tasks by status
    const groupedTasks = this.groupTasksByStatus(this.tasks);

    // Render groups
    this.elements.todoGroups.innerHTML = '';
    for (const [status, tasks] of Object.entries(groupedTasks)) {
      const groupElement = this.createTaskGroup(status, tasks);
      this.elements.todoGroups.appendChild(groupElement);
    }

    this.elements.todoGroups.classList.remove('hidden');
    this.updateLoadMoreButton();
  }

  /**
   * Group tasks by their status
   */
  private groupTasksByStatus(tasks: TodoItem[]): { [status: string]: TodoItem[] } {
    const grouped: { [status: string]: TodoItem[] } = {};

    for (const task of tasks) {
      // Ensure task and task.status exist
      if (!task || !task.status) {
        console.warn('Invalid task found:', task);
        continue;
      }

      if (!grouped[task.status]) {
        grouped[task.status] = [];
      }
      grouped[task.status].push(task);
    }

    // Sort groups by completion status (incomplete first)
    const sortedGrouped: { [status: string]: TodoItem[] } = {};

    // First add incomplete groups
    for (const [status, groupTasks] of Object.entries(grouped)) {
      if (groupTasks.length > 0 && !groupTasks[0]?.completed) {
        sortedGrouped[status] = groupTasks;
      }
    }

    // Then add completed groups
    for (const [status, groupTasks] of Object.entries(grouped)) {
      if (groupTasks.length > 0 && groupTasks[0]?.completed) {
        sortedGrouped[status] = groupTasks;
      }
    }

    return sortedGrouped;
  }

  /**
   * Create a task group element
   */
  private createTaskGroup(status: string, tasks: TodoItem[]): HTMLElement {
    const groupElement = document.createElement('div');
    groupElement.className = 'task-group';

    const headerElement = document.createElement('h3');
    headerElement.className = 'task-group-header';
    headerElement.textContent = `${status} (${tasks.length})`;

    const tasksElement = document.createElement('div');
    tasksElement.className = 'task-list';

    for (const task of tasks) {
      const taskElement = this.createTaskElement(task);
      tasksElement.appendChild(taskElement);
    }

    groupElement.appendChild(headerElement);
    groupElement.appendChild(tasksElement);

    return groupElement;
  }

  /**
   * Create a single task element
   */
  private createTaskElement(task: TodoItem): HTMLElement {
    // Validate task properties
    if (!task || !task.id || !task.name) {
      console.warn('Invalid task provided to createTaskElement:', task);
      const errorElement = document.createElement('div');
      errorElement.className = 'task-item error';
      errorElement.textContent = 'Invalid task data';
      return errorElement;
    }

    const taskElement = document.createElement('div');
    taskElement.className = `task-item ${task.completed ? 'completed' : 'incomplete'}`;
    taskElement.dataset.taskId = task.id;

    const checkboxElement = document.createElement('input');
    checkboxElement.type = 'checkbox';
    checkboxElement.className = 'task-checkbox';
    checkboxElement.checked = task.completed || false;
    checkboxElement.addEventListener('change', () => {
      this.handleTaskToggle(task.id, checkboxElement.checked);
    });

    const nameElement = document.createElement('span');
    nameElement.className = 'task-name';
    nameElement.textContent = task.name || 'Untitled Task';

    const statusElement = document.createElement('span');
    statusElement.className = 'task-status';
    statusElement.textContent = task.status || 'No Status';

    const updatedElement = document.createElement('span');
    updatedElement.className = 'task-updated';
    const updateDate = task.lastUpdated ? this.formatDate(task.lastUpdated) : 'Unknown';
    updatedElement.textContent = `Updated: ${updateDate}`;

    taskElement.appendChild(checkboxElement);
    taskElement.appendChild(nameElement);
    taskElement.appendChild(statusElement);
    taskElement.appendChild(updatedElement);

    return taskElement;
  }

  /**
   * Handle task toggle
   */
  private handleTaskToggle(taskId: string, completed: boolean): void {
    // Optimistic update
    const task = this.tasks.find(t => t.id === taskId);
    if (task) {
      task.completed = completed;
      task.lastUpdated = new Date();

      // Update UI immediately
      const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
      if (taskElement) {
        taskElement.className = `task-item ${completed ? 'completed' : 'incomplete'}`;
      }
    }

    // Notify parent
    this.onTaskToggle(taskId, completed);
  }

  /**
   * Update load more button visibility and state
   */
  private updateLoadMoreButton(): void {
    if (this.hasMore && this.tasks.length > 0) {
      this.elements.loadMoreSection.classList.remove('hidden');
    } else {
      this.elements.loadMoreSection.classList.add('hidden');
    }
  }

  /**
   * Hide all state elements
   */
  private hideAllStates(): void {
    this.elements.loadingState.classList.add('hidden');
    this.elements.emptyState.classList.add('hidden');
    this.elements.todoGroups.classList.add('hidden');
  }

  /**
   * Format date for display
   */
  private formatDate(date: Date): string {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) { // 24 hours
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days}d ago`;
    }
  }

  /**
   * Clear the task list
   */
  public clear(): void {
    this.tasks = [];
    this.hasMore = false;
    this.hideAllStates();
    this.elements.todoGroups.innerHTML = '';
  }
}