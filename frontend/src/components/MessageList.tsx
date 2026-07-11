import React, { useEffect, useRef } from 'react';
import './MessageList.css';

interface Message {
  id?: number;
  sender: string;
  text: string;
  timestamp: string;
}

interface MessageListProps {
  messages: Message[];
  currentUser: string;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, currentUser }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Format time (e.g. 10:42 PM)
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  // Format date separators
  const getMessageDateString = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return '';
    }
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="message-list-container">
      {messages.length === 0 ? (
        <div className="empty-chat anim-fade-in">
          <div className="empty-chat-icon">💬</div>
          <h3>No messages yet</h3>
          <p>Be the first to say hi! Type a message below to start the conversation.</p>
        </div>
      ) : (
        <div className="message-feed">
          {messages.map((msg, index) => {
            const isMe = msg.sender === currentUser;
            
            // Show date separator if first message or if day changes between messages
            const showDateSeparator =
              index === 0 ||
              new Date(messages[index - 1].timestamp).toDateString() !==
                new Date(msg.timestamp).toDateString();

            return (
              <React.Fragment key={msg.id || index}>
                {showDateSeparator && (
                  <div className="date-separator anim-fade-in">
                    <span>{getMessageDateString(msg.timestamp)}</span>
                  </div>
                )}

                <div className={`message-wrapper anim-fade-in ${isMe ? 'msg-me' : 'msg-other'}`}>
                  {!isMe && (
                    <div className="avatar msg-avatar" title={msg.sender}>
                      {getInitials(msg.sender)}
                    </div>
                  )}

                  <div className="message-bubble-wrapper">
                    {!isMe && <span className="msg-sender">{msg.sender}</span>}
                    <div className="message-bubble">
                      <p className="msg-text">{msg.text}</p>
                      <span className="msg-time">{formatTime(msg.timestamp)}</span>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
};
