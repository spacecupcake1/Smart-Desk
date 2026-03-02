import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const WsContext = createContext(null);

const WS_URL = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`;

export function WsProvider({ children }) {
  const ws = useRef(null);
  const [lastMessage, setLastMessage] = useState(null);
  const reconnectRef = useRef(null);

  const connect = useCallback(() => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) return;

    const socket = new WebSocket(WS_URL);
    ws.current = socket;

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setLastMessage(data);
      } catch { /* ignore malformed messages */ }
    };

    socket.onclose = () => {
      // Auto-reconnect after 3 s
      reconnectRef.current = setTimeout(connect, 3000);
    };

    socket.onerror = () => socket.close();
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectRef.current);
      ws.current?.close();
    };
  }, [connect]);

  return (
    <WsContext.Provider value={{ lastMessage }}>
      {children}
    </WsContext.Provider>
  );
}

export function useWs() {
  return useContext(WsContext);
}
