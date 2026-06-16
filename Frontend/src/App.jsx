import { useState, useEffect } from 'react'
import io from 'socket.io-client'
import './App.css'

function App() {
  const[socket,setSocket] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')

  const handleSendMessage = () => {
    if (input.trim() === '') return

    const newMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages((prev) => [...prev, newMessage])
    // guard in case socket isn't ready
    socket?.emit('ai-message', input)
    setInput('')
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  useEffect(() => {
    const socketInstance = io('http://localhost:3000')
    setSocket(socketInstance)

    socketInstance.on('connect', () => {
      console.log('Connected to backend')
    })

    socketInstance.on('connect_error', (err) => {
      console.error('Socket connection error:', err)
    })

    socketInstance.on('ai-message-response', (data) => {
      const botMessage = {
        id: Date.now() + 1,
        text: data.response,
        timestamp: new Date().toLocaleTimeString(),
        sender: "assistant"
      }
      setMessages(prev => [...prev, botMessage])
    })

    return () => socketInstance.disconnect()
  }, [])


  return (
    <div className="chat-container">
      <div className="chat-header">
        <h1>Chat</h1>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-state">
            <p>No messages yet. Start a conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className={`message message-${message.sender}`}>
              <div className="message-content">{message.text}</div>
              <div className="message-timestamp">{message.timestamp}</div>
            </div>
          ))
        )}
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          className="chat-input"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button
          className="send-button"
          onClick={handleSendMessage}
          disabled={input.trim() === ''}
        >
          Send
        </button>
      </div>
    </div>
  )
}

export default App
