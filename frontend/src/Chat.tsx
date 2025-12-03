import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, LogOut, Bot, User } from 'lucide-react';

type Sender = 'user' | 'bot';

interface Message {
  id: string;
  message: string;
  sender: Sender;
}

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Build headers with Authorization if token exists
  const buildAuthHeaders = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    return { Authorization: `Bearer ${token}` };
  };

  // Load chat history on mount
  useEffect(() => {
    const controller = new AbortController();

    const fetchHistory = async () => {
      const authHeaders = buildAuthHeaders();
      if (!authHeaders) {
        navigate('/');
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/history`, {
          method: 'GET',
          headers: { ...authHeaders },
          signal: controller.signal,
        });

        if (res.status === 401 || res.status === 403) {
          // Token invalid/expired
          localStorage.removeItem('token');
          navigate('/');
          return;
        }

        if (!res.ok) {
          console.error('Failed to fetch history:', res.status, await safeText(res));
          return;
        }

        const data = (await res.json()) as Array<{ message: string; sender: Sender; id?: string | number }>;
        const normalized: Message[] = data.map((m, i) => ({
          id: String(m.id ?? i),
          message: m.message,
          sender: m.sender,
        }));
        setMessages(normalized);
      } catch (err) {
        if ((err as any)?.name !== 'AbortError') {
          console.error('Failed to fetch history', err);
        }
      }
    };

    fetchHistory();
    return () => controller.abort();
  }, [navigate]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const nowId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const userMessage: Message = { id: nowId, message: trimmed, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const controller = new AbortController();

    try {
      const authHeaders = buildAuthHeaders();
      if (!authHeaders) {
        localStorage.removeItem('token');
        navigate('/');
        return;
      }

      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ message: trimmed }),
        signal: controller.signal,
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('token');
        navigate('/');
        return;
      }

      if (!res.ok) {
        console.error('Chat request failed:', res.status, await safeText(res));
        setMessages((prev) => [
          ...prev,
          { id: `${nowId}-err`, message: 'Error connecting to server.', sender: 'bot' },
        ]);
        return;
      }

      // Expecting { response: string } from API
      const data = await res.json();
      const botText: string = typeof data?.response === 'string' ? data.response : JSON.stringify(data);

      setMessages((prev) => [
        ...prev,
        { id: `${nowId}-bot`, message: botText, sender: 'bot' },
      ]);
    } catch (err) {
      if ((err as any)?.name !== 'AbortError') {
        console.error('Error sending message', err);
        setMessages((prev) => [
          ...prev,
          { id: `${nowId}-err2`, message: 'Network error. Try again.', sender: 'bot' },
        ]);
      }
    } finally {
      setLoading(false);
    }

    return () => controller.abort();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-blue-100 rounded-full">
            <Bot className="w-6 h-6 text-blue-600" />
          </div>
          <h1 className="text-xl font-semibold text-gray-800">AI Assistant</h1>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-gray-500 hover:text-red-500 transition-colors"
          aria-label="Log out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div className="flex items-end space-x-2 max-w-[70%]">
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isUser ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  {isUser ? (
                    <User className="w-5 h-5 text-white" />
                  ) : (
                    <Bot className="w-5 h-5 text-gray-600" />
                  )}
                </div>
                {/* Bubble */}
                <div
                  className={`px-4 py-2 rounded-2xl shadow-sm ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-gray-800 rounded-bl-none'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {msg.message}
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-end space-x-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <Bot className="w-5 h-5 text-gray-600" />
              </div>
              <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-none shadow-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t">
        <form onSubmit={handleSend} className="flex items-center space-x-4 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
            aria-label="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}

// Helpers
async function safeText(res: Response) {
  try {
    return await res.text();
  } catch {
    return '';
  }
}
