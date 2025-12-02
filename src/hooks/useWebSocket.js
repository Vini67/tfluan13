import { useEffect, useRef, useState, useCallback } from "react";

export default function useWebSocket(wsUrl) {
  const wsRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const reconnectTimerRef = useRef(null);
  const currentRoomRef = useRef(null);

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      if (currentRoomRef.current) {
        ws.send(JSON.stringify({ type: "join", room: currentRoomRef.current }));
      }
    };

    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        setLastMessage(data);
      } catch (err) {
        console.error("Invalid WS message:", evt.data);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = setTimeout(() => connect(), 1000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [wsUrl]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  const sendJson = (obj) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(obj));
    }
  };

  const joinRoom = (room, user) => {
    currentRoomRef.current = room;
    sendJson({ type: "join", room, user });
  };

  const leaveRoom = (room) => {
    currentRoomRef.current = null;
    sendJson({ type: "leave", room });
  };

  return {
    connected,
    lastMessage,
    sendJson,
    joinRoom,
    leaveRoom,
    currentRoom: currentRoomRef.current
  };
}
