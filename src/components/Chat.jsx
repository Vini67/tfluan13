import React, { useEffect, useState } from "react";
import useWebSocket from "../hooks/useWebSocket";

const WS_URL = "ws://localhost:8080/ws";

export default function Chat() {
  const { connected, lastMessage, joinRoom, leaveRoom, sendJson } = useWebSocket(WS_URL);

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const userName = "Aluno";

  useEffect(() => {
    if (!lastMessage) return;

    if (lastMessage.type === "message") {
      if (lastMessage.room === room) {
        setMessages((prev) => [...prev, lastMessage]);
      }
    }
  }, [lastMessage, room]);

  function handleEnterRoom(selected) {
    if (room) leaveRoom(room);
    setRoom(selected);
    setMessages([]);
    joinRoom(selected, userName);
  }

  function sendMsg(e) {
    e.preventDefault();
    if (!input.trim()) return;
    sendJson({
      type: "publish",
      room,
      user: userName,
      content: input.trim(),
    });
    setInput("");
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Chat WebSocket</h2>

      <p>Conectado? <strong>{connected ? "Sim" : "Não"}</strong></p>

      <button onClick={() => handleEnterRoom("sala_aula")}>
        Entrar na Sala Aula
      </button>

      <button onClick={() => handleEnterRoom("sala_trabalho")} style={{ marginLeft: 10 }}>
        Entrar na Sala Trabalho
      </button>

      <p>Sala atual: <strong>{room || "Nenhuma"}</strong></p>

      <div style={{
        marginTop: 20,
        border: "1px solid #ccc",
        padding: 10,
        height: 250,
        overflowY: "scroll"
      }}>
        {messages.map((m, i) => (
          <div key={i}>
            <strong>{m.user}: </strong>{m.content}
          </div>
        ))}
      </div>

      {room && (
        <form onSubmit={sendMsg} style={{ marginTop: 10 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite algo..."
          />
          <button type="submit">Enviar</button>
        </form>
      )}
    </div>
  );
}
