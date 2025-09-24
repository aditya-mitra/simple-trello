import { TrelloApiClient } from './services/trello-api-client.js';
import { StorageService } from './services/storage-service.js';
import { TodoListComponent } from './components/todo-list.js';
import { BoardSelectorComponent } from './components/board-selector.js';
import { ErrorHandlerComponent } from './components/error-handler.js';
import { BoardSelection } from './models/board-selection.js';
import { TodoItem } from './models/todo-item.js';

/**
 * Application state interface
 */
interface AppState {
  board: BoardSelection | null;
  tasks: TodoItem[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadedCount: number;
}

/**
 * Main application class
 */
class SimpleTrelloApp {
  private apiClient: TrelloApiClient | null = null;
  private storageService: StorageService;
  private todoListComponent: TodoListComponent;
  private boardSelectorComponent: BoardSelectorComponent;
  private errorHandlerComponent: ErrorHandlerComponent;

  private state: AppState = {
    board: null,
    tasks: [],
    loading: false,
    error: null,
    hasMore: false,
    loadedCount: 0
  };

  private elements = {
    authSection: document.getElementById('auth-section')!,
    mainSection: document.getElementById('main-section')!,
    errorSection: document.getElementById('error-section')!,
    apiKeyInput: document.getElementById('api-key') as HTMLInputElement,
    tokenInput: document.getElementById('token') as HTMLInputElement,
    connectBtn: document.getElementById('connect-btn')!,
    refreshBtn: document.getElementById('refresh-btn')!,
    disconnectBtn: document.getElementById('disconnect-btn')!,
    todoListSection: document.getElementById('todo-list-section')!,
    currentBoardName: document.getElementById('current-board-name')!,
    taskCount: document.getElementById('task-count')!
  };

  constructor() {
    this.storageService = new StorageService();
    this.todoListComponent = new TodoListComponent();
    this.boardSelectorComponent = new BoardSelectorComponent();
    this.errorHandlerComponent = new ErrorHandlerComponent();

    this.initializeApp();
    this.setupEventListeners();
  }

  /**
   * Initialize the application
   */
  private async initializeApp(): Promise<void> {
    try {
      // Check if user is already authenticated
      if (this.storageService.hasApiCredentials()) {
        await this.authenticateWithStoredCredentials();
      } else {
        this.showAuthSection();
      }
    } catch (error) {
      this.handleError(error as Error);
    }
  }

  /**
   * Set up event listeners
   */
  private setupEventListeners(): void {
    // Authentication
    this.elements.connectBtn.addEventListener('click', () => this.handleConnect());
    this.elements.apiKeyInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleConnect();
    });
    this.elements.tokenInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleConnect();
    });

    // Main app controls
    this.elements.refreshBtn.addEventListener('click', () => this.refreshTasks());
    this.elements.disconnectBtn.addEventListener('click', () => this.handleDisconnect());

    // Component event listeners
    this.setupComponentEventListeners();
  }

  /**
   * Set up component event listeners
   */
  private setupComponentEventListeners(): void {
    // Board selector events
    this.boardSelectorComponent.onBoardSelected = (board: BoardSelection) => {
      this.handleBoardSelection(board);
    };

    // Todo list events
    this.todoListComponent.onTaskToggle = (taskId: string, completed: boolean) => {
      this.handleTaskToggle(taskId, completed);
    };

    this.todoListComponent.onLoadMore = () => {
      this.loadMoreTasks();
    };

    // Error handler events
    this.errorHandlerComponent.onRetry = () => {
      this.retryLastOperation();
    };

    this.errorHandlerComponent.onDismiss = () => {
      this.state.error = null;
    };
  }

  /**
   * Authenticate using stored credentials
   */
  private async authenticateWithStoredCredentials(): Promise<void> {
    const credentials = this.storageService.getApiCredentials();
    if (!credentials.apiKey || !credentials.token) {
      this.showAuthSection();
      return;
    }

    await this.createApiClient(credentials.apiKey, credentials.token);
    await this.showMainSection();
  }

  /**
   * Handle connect button click
   */
  private async handleConnect(): Promise<void> {
    const apiKey = this.elements.apiKeyInput.value.trim();
    const token = this.elements.tokenInput.value.trim();

    if (!apiKey || !token) {
      this.showError(new Error('Please enter both API key and token'));
      return;
    }

    try {
      this.setLoading(true);
      await this.createApiClient(apiKey, token);
      this.storageService.setApiCredentials(apiKey, token);
      await this.showMainSection();
    } catch (error) {
      this.handleError(error as Error);
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Create API client and validate credentials
   */
  private async createApiClient(apiKey: string, token: string): Promise<void> {
    this.apiClient = new TrelloApiClient({
      baseUrl: 'https://api.trello.com',
      apiKey,
      token
    });

    // Test the connection by fetching boards
    await this.apiClient.getUserBoards();
  }

  /**
   * Show main application section
   */
  private async showMainSection(): Promise<void> {
    this.hideAllSections();
    this.elements.mainSection.classList.remove('hidden');

    // Load boards into selector
    await this.loadBoards();

    // Check if there's a previously selected board
    const selectedBoard = this.storageService.getSelectedBoard();
    if (selectedBoard) {
      this.boardSelectorComponent.setSelectedBoard(selectedBoard);
      await this.handleBoardSelection(selectedBoard, false);
    }
  }

  /**
   * Load boards into the board selector
   */
  private async loadBoards(): Promise<void> {
    try {
      if (!this.apiClient) return;

      this.setLoading(true);
      const boards = await this.apiClient.getUserBoards();
      this.boardSelectorComponent.setBoards(boards);
    } catch (error) {
      this.handleError(error as Error);
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Handle board selection
   */
  private async handleBoardSelection(board: BoardSelection, saveSelection = true): Promise<void> {
    try {
      this.state.board = board;

      if (saveSelection) {
        this.storageService.setSelectedBoard(board);
      }

      this.elements.currentBoardName.textContent = `${board.boardName} Tasks`;
      this.elements.todoListSection.classList.remove('hidden');

      await this.loadTasks();
    } catch (error) {
      this.handleError(error as Error);
    }
  }

  /**
   * Load tasks for the selected board
   */
  private async loadTasks(loadMore = false): Promise<void> {
    try {
      if (!this.apiClient || !this.state.board) return;

      this.setLoading(true);

      const limit = 50;
      const tasks = await this.apiClient.getBoardCards(this.state.board.boardId, limit);

      if (loadMore) {
        this.state.tasks.push(...tasks);
      } else {
        this.state.tasks = tasks;
        this.state.loadedCount = 0;
      }

      this.state.loadedCount = this.state.tasks.length;
      this.state.hasMore = tasks.length === limit;

      // Cache tasks
      this.storageService.setCachedTasks(this.state.tasks);

      // Validate tasks before updating UI
      const validTasks = this.state.tasks.filter(task =>
        task &&
        task.id &&
        task.name &&
        task.status !== undefined
      );

      if (validTasks.length !== this.state.tasks.length) {
        console.warn(`Filtered out ${this.state.tasks.length - validTasks.length} invalid tasks`);
      }

      // Update UI
      this.todoListComponent.setTasks(validTasks);
      this.todoListComponent.setHasMore(this.state.hasMore);
      this.updateTaskCount();

    } catch (error) {
      this.handleError(error as Error);

      // Try to load cached data on error
      if (!loadMore) {
        this.loadCachedTasks();
      }
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Load more tasks
   */
  private async loadMoreTasks(): Promise<void> {
    await this.loadTasks(true);
  }

  /**
   * Load cached tasks from storage
   */
  private loadCachedTasks(): void {
    const cachedTasks = this.storageService.getCachedTasks();
    if (cachedTasks.length > 0) {
      this.state.tasks = cachedTasks;
      this.todoListComponent.setTasks(this.state.tasks);
      this.updateTaskCount();

      // Show a notice about cached data
      console.log('Loaded cached tasks due to network error');
    }
  }

  /**
   * Handle task completion toggle
   */
  private async handleTaskToggle(taskId: string, completed: boolean): Promise<void> {
    try {
      if (!this.apiClient || !this.state.board) return;

      // Find the task
      const task = this.state.tasks.find(t => t.id === taskId);
      if (!task) return;

      // Get board lists to find appropriate list for completion state
      const lists = await this.apiClient.getBoardLists(this.state.board.boardId);

      let targetListId: string;
      if (completed) {
        // Find a "done" list
        const doneList = lists.find(list => list.isCompleted);
        targetListId = doneList?.listId || lists[lists.length - 1].listId;
      } else {
        // Find a "to do" list
        const todoList = lists.find(list => !list.isCompleted);
        targetListId = todoList?.listId || lists[0].listId;
      }

      // Update the task via API
      const updatedTask = await this.apiClient.updateCardList(taskId, targetListId);
      updatedTask.boardId = this.state.board.boardId;

      // Update local state
      const taskIndex = this.state.tasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1) {
        this.state.tasks[taskIndex] = updatedTask;

        // Update cache
        this.storageService.setCachedTasks(this.state.tasks);

        // Update UI
        this.todoListComponent.setTasks(this.state.tasks);
      }

    } catch (error) {
      this.handleError(error as Error);

      // Revert the UI change on error
      this.todoListComponent.setTasks(this.state.tasks);
    }
  }

  /**
   * Refresh tasks
   */
  private async refreshTasks(): Promise<void> {
    if (this.state.board) {
      await this.loadTasks();
    }
  }

  /**
   * Handle disconnect
   */
  private handleDisconnect(): void {
    this.storageService.clearAll();
    this.apiClient = null;
    this.state = {
      board: null,
      tasks: [],
      loading: false,
      error: null,
      hasMore: false,
      loadedCount: 0
    };
    this.showAuthSection();
  }

  /**
   * Show authentication section
   */
  private showAuthSection(): void {
    this.hideAllSections();
    this.elements.authSection.classList.remove('hidden');
    this.elements.apiKeyInput.value = '';
    this.elements.tokenInput.value = '';
    this.elements.apiKeyInput.focus();
  }

  /**
   * Hide all main sections
   */
  private hideAllSections(): void {
    this.elements.authSection.classList.add('hidden');
    this.elements.mainSection.classList.add('hidden');
    this.elements.errorSection.classList.add('hidden');
  }

  /**
   * Set loading state
   */
  private setLoading(loading: boolean): void {
    this.state.loading = loading;
    (this.elements.connectBtn as HTMLButtonElement).disabled = loading;
    (this.elements.refreshBtn as HTMLButtonElement).disabled = loading;

    if (loading) {
      this.elements.connectBtn.textContent = 'Connecting...';
    } else {
      this.elements.connectBtn.textContent = 'Connect to Trello';
    }
  }

  /**
   * Update task count display
   */
  private updateTaskCount(): void {
    const count = this.state.tasks.length;
    const completedCount = this.state.tasks.filter(t => t.completed).length;
    this.elements.taskCount.textContent =
      `${count} tasks (${completedCount} completed)`;
  }

  /**
   * Handle error
   */
  private handleError(error: Error): void {
    this.showError(error);
  }

  /**
   * Show error
   */
  private showError(error: Error): void {
    this.state.error = error.message;
    this.errorHandlerComponent.showError(error);
  }

  /**
   * Clear error
   */
  private clearError(): void {
    this.state.error = null;
    this.errorHandlerComponent.hideError();
  }

  /**
   * Retry last operation (placeholder)
   */
  private retryLastOperation(): void {
    this.clearError();

    if (!this.apiClient) {
      this.handleConnect();
    } else if (!this.state.board) {
      this.loadBoards();
    } else {
      this.refreshTasks();
    }
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new SimpleTrelloApp();
});