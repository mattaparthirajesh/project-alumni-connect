import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaComments, FaEnvelope, FaPaperPlane, FaSearch, FaUser } from 'react-icons/fa';
import { messageAPI, userAPI } from '../utils/api';
import { useToast } from '../utils/ToastContext';
import './Messages.css';

const Messages = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);
  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));

  // Fetch conversations and user identity on component mount
  useEffect(() => {
    const initializeMessages = async () => {
      try {
        // 1. Ensure we have the latest user identity
        const userRes = await userAPI.getMe();
        const user = userRes.data;
        setCurrentUser(user);
        localStorage.setItem('user', JSON.stringify(user));

        // 2. Fetch conversations
        fetchConversations();
      } catch (error) {
        console.error("Failed to initialize messages:", error);
        showToast("Failed to load messages", "error");
      }
    };
    initializeMessages();
  }, []);

  // Handle incoming navigation with selected user
  useEffect(() => {
    const initChat = async () => {
      if (location.state?.selectedUserId) {
        const partnerId = Number(location.state.selectedUserId);

        if (isNaN(partnerId)) {
          console.error("Invalid Partner ID selected");
          return;
        }

        // Wait until conversations are loaded or use direct API logic
        // If conversations are still loading, this might run prematurely,
        // but checking conversations.length isn't always reliable if user has 0 chats.
        // Instead, we just proceed.

        // Check if we already have a conversation with this user in our list
        const existingConvo = conversations.find(c => Number(c.partner.id) === partnerId);

        if (existingConvo) {
          // Only load if not already selected
          if (!selectedConversation || Number(selectedConversation.id) !== partnerId) {
            loadConversation(existingConvo.partner);
          }
        } else {
          // New conversation - fetch user details
          // Prevent repeated fetching if already selected
          if (!selectedConversation || Number(selectedConversation.id) !== partnerId) {
            try {
              const res = await userAPI.getUserById(partnerId);
              setSelectedConversation(res.data);
              setMessages([]); // Start empty for new chat
            } catch (err) {
              console.error("Failed to fetch user for new chat", err);
              showToast("Could not user details", "error");
            }
          }
        }
        // Clear state ONLY if we processed it, but do NOT replace history to avoid infinite loops if improperly handled.
        // Better approach: just checking if selected works.
        // To avoid loop, we verify if we are already seeing this user.

        // We will clear the state in a cleanup or just let it separate
        // Actually, clearing state via navigation can cause the loop if dependency array includes location.
        // A safer way is to reference `location.state` once.
      }
    };

    initChat();
  }, [location.state?.selectedUserId, conversations]); // minimizing dependencies to avoid loops

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await messageAPI.getConversations();
      setConversations(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching conversations:', err);
      // Don't show toast for initial load to avoid spamming if offline
    } finally {
      setLoading(false);
    }
  };

  const loadConversation = async (partner) => {
    try {
      setSelectedConversation(partner);
      const response = await messageAPI.getConversationWith(partner.id);
      setMessages(response.data);

      // Refresh conversations to update unread count
      fetchConversations();
    } catch (err) {
      console.error('Error loading conversation:', err);
      showToast('Failed to load messages', 'error');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const response = await messageAPI.sendMessage(selectedConversation.id, newMessage.trim());

      // Add message to current conversation
      setMessages([...messages, response.data]);
      setNewMessage('');

      // Refresh conversations list
      fetchConversations();
    } catch (err) {
      console.error('Error sending message:', err);
      showToast('Failed to send message', 'error');
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.partner.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="messages-page">
        <div className="loading-container">
          <FaComments className="loading-icon" />
          <p>Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="messages-page">
      <div className="messages-container">
        {/* Conversations Sidebar */}
        <div className="conversations-sidebar">
          <div className="sidebar-header">
            <h2><FaComments /> Messages</h2>
            <div className="search-box">
              <FaSearch />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="conversations-list">
            {error && <div className="error-message">{error}</div>}

            {filteredConversations.length === 0 ? (
              <div className="empty-state">
                <FaEnvelope className="empty-icon" />
                <p>No conversations yet</p>
                <small>Connect with users to start messaging</small>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.partner.id}
                  className={`conversation-item ${selectedConversation?.id === conv.partner.id ? 'active' : ''}`}
                  onClick={() => loadConversation(conv.partner)}
                >
                  <div className="conversation-avatar">
                    {conv.partner.profile_picture ? (
                      <img src={conv.partner.profile_picture} alt={conv.partner.full_name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {conv.partner.full_name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="conversation-info">
                    <div className="conversation-header">
                      <h4>{conv.partner.full_name}</h4>
                      <span className="conversation-time">
                        {formatTime(conv.latest_message.created_at)}
                      </span>
                    </div>
                    <div className="conversation-preview">
                      <p className={conv.unread_count > 0 ? 'unread' : ''}>
                        {conv.latest_message.content.substring(0, 50)}
                        {conv.latest_message.content.length > 50 ? '...' : ''}
                      </p>
                      {conv.unread_count > 0 && (
                        <span className="unread-badge">{conv.unread_count}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Messages Panel */}
        <div className="messages-panel">
          {selectedConversation ? (
            <>
              <div className="messages-header">
                <div className="header-user-info">
                  <div className="header-avatar">
                    {selectedConversation.profile_picture ? (
                      <img src={selectedConversation.profile_picture} alt={selectedConversation.full_name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {selectedConversation.full_name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <h3>{selectedConversation.full_name}</h3>
                    <p className="user-role">{selectedConversation.role === 'student' ? 'Student' : 'Alumni'}</p>
                  </div>
                </div>
              </div>

              <div className="messages-content">
                {messages.length === 0 ? (
                  <div className="empty-messages">
                    <FaComments className="empty-icon" />
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isSent = Number(msg.sender_id) === Number(currentUser.id);
                    return (
                      <div
                        key={msg.id}
                        className={`message ${isSent ? 'sent' : 'received'}`}
                      >
                        {!isSent && (
                          <div className="message-avatar-small">
                            {msg.sender?.profile_picture ? (
                              <img src={msg.sender.profile_picture} alt={msg.sender.full_name} />
                            ) : (
                              <div className="avatar-placeholder-small">
                                {msg.sender?.full_name?.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                        )}
                        <div className="message-bubble">
                          <p>{msg.content}</p>
                          <span className="message-time">
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="message-input-form" onSubmit={sendMessage}>
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" disabled={!newMessage.trim()}>
                  <FaPaperPlane />
                </button>
              </form>
            </>
          ) : (
            <div className="no-conversation-selected">
              <FaComments className="placeholder-icon" />
              <h3>Select a conversation</h3>
              <p>Choose a conversation from the sidebar to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;