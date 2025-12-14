import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      const token = localStorage.getItem('token');
      
      const newSocket = io(SOCKET_URL, {
        auth: { token }
      });

      newSocket.on('connect', () => {
        console.log('Socket connected');
        setConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnected(false);
      });

      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [isAuthenticated, user]);

  const sendMessage = (conversationId, receiverId, message, messageType = 'text', fileUrl = null) => {
    if (socket && connected) {
      socket.emit('send_message', {
        conversationId,
        receiverId,
        message,
        messageType,
        fileUrl
      });
    }
  };

  const joinConversation = (conversationId) => {
    if (socket && connected) {
      socket.emit('join_conversation', conversationId);
    }
  };

  const markMessagesAsRead = (conversationId) => {
    if (socket && connected) {
      socket.emit('mark_read', { conversationId });
    }
  };

  const startTyping = (conversationId, receiverId) => {
    if (socket && connected) {
      socket.emit('typing', { conversationId, receiverId });
    }
  };

  const stopTyping = (conversationId, receiverId) => {
    if (socket && connected) {
      socket.emit('stop_typing', { conversationId, receiverId });
    }
  };

  const callUser = (targetUserId, signalData, mentorshipId) => {
    if (socket && connected) {
      socket.emit('call_user', { targetUserId, signalData, mentorshipId });
    }
  };

  const answerCall = (callId, to, signal) => {
    if (socket && connected) {
      socket.emit('answer_call', { callId, to, signal });
    }
  };

  const endCall = (callId, targetUserId) => {
    if (socket && connected) {
      socket.emit('end_call', { callId, targetUserId });
    }
  };

  const value = {
    socket,
    connected,
    sendMessage,
    joinConversation,
    markMessagesAsRead,
    startTyping,
    stopTyping,
    callUser,
    answerCall,
    endCall
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;


