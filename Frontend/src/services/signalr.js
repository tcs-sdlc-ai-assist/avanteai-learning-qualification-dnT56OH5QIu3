import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

/**
 * Create a SignalR hub connection for real-time notifications.
 * @returns {import('@microsoft/signalr').HubConnection}
 */
export const createSignalRConnection = () => {
  const connection = new HubConnectionBuilder()
    .withUrl('/api/notifications/signalr', {
      accessTokenFactory: () => localStorage.getItem('token') || '',
    })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Information)
    .build();

  return connection;
};

/**
 * Start a SignalR connection.
 * @param {import('@microsoft/signalr').HubConnection} connection
 * @returns {Promise<void>}
 */
export const startConnection = async (connection) => {
  try {
    await connection.start();
  } catch (error) {
    console.error('SignalR connection failed:', error);
    throw error;
  }
};

/**
 * Stop a SignalR connection.
 * @param {import('@microsoft/signalr').HubConnection} connection
 * @returns {Promise<void>}
 */
export const stopConnection = async (connection) => {
  try {
    await connection.stop();
  } catch (error) {
    console.error('SignalR disconnect failed:', error);
    throw error;
  }
};
