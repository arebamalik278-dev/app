import io from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://mc-testing-wheat.vercel.app';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.eventHandlers = new Map();
  }

  /**
   * Connect to Socket.io server
   * Note: WebSocket may not work in serverless environments like Vercel
   */
  connect() {
    return new Promise((resolve) => {
      try {
        this.socket = io(SOCKET_URL, {
          transports: ['websocket', 'polling'],
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: 3,
          reconnectionDelay: 1000,
          timeout: 5000,
        });

        this.socket.on('connect', () => {
          console.log('Socket connected');
          this.isConnected = true;
          resolve(this.socket);
        });

        this.socket.on('disconnect', () => {
          console.log('Socket disconnected');
          this.isConnected = false;
        });

        this.socket.on('connect_error', (error) => {
          console.warn('Socket connection error (may be expected in serverless):', error.message);
          this.isConnected = false;
          // Don't reject - allow app to work without real-time features
          resolve(null);
        });

        this.socket.on('error', (error) => {
          console.warn('Socket error:', error.message);
        });

        // Set a timeout to resolve if connection takes too long
        setTimeout(() => {
          if (!this.isConnected && this.socket) {
            console.warn('Socket connection timeout - continuing without real-time features');
            this.socket.disconnect();
            this.socket = null;
            resolve(null);
          }
        }, 5000);
      } catch (error) {
        console.warn('Failed to initialize socket (may be expected):', error.message);
        resolve(null);
      }
    });
  }

  /**
   * Disconnect from Socket.io server
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  /**
   * Register event listener
   */
  on(event, callback) {
    if (!this.socket) {
      console.warn('Socket not connected, call connect first');
      return;
    }

    // Store the callback for potential cleanup
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event).push(callback);

    this.socket.on(event, callback);
  }

  /**
   * Remove event listener
   */
  off(event, callback) {
    if (!this.socket) {
      console.warn('Socket not connected');
      return;
    }

    this.socket.off(event, callback);

    // Remove from handlers map
    if (this.eventHandlers.has(event)) {
      const handlers = this.eventHandlers.get(event);
      const index = handlers.indexOf(callback);
      if (index > -1) {
        handlers.splice(index, 1);
        if (handlers.length === 0) {
          this.eventHandlers.delete(event);
        }
      }
    }
  }

  /**
   * Emit event to server
   */
  emit(event, data) {
    if (!this.socket) {
      console.warn('Socket not connected, call connect first');
      return Promise.reject(new Error('Socket not connected'));
    }

    return new Promise((resolve) => {
      this.socket.emit(event, data, (response) => {
        resolve(response);
      });
    });
  }

  /**
   * Get socket connection status
   */
  getConnectionStatus() {
    return this.isConnected;
  }
}

// Create a singleton instance
const socketService = new SocketService();

export default socketService;
