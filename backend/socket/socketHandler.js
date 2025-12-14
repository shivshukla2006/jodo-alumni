const { ChatMessage, VideoCallLog, Notification } = require('../models/mongoModels');
const { verifyToken } = require('../utils/jwt');

const setupSocketHandlers = (io) => {
  // Middleware for socket authentication
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = verifyToken(token);
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);

    // Join user's personal room
    socket.join(`user_${socket.userId}`);

    // Join conversation room
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conversation_${conversationId}`);
      console.log(`User ${socket.userId} joined conversation ${conversationId}`);
    });

    // Send message
    socket.on('send_message', async (data) => {
      try {
        const { conversationId, receiverId, message, messageType, fileUrl } = data;

        // Save message to MongoDB
        const chatMessage = await ChatMessage.create({
          conversationId,
          senderId: socket.userId,
          receiverId,
          senderRole: socket.userRole,
          message,
          messageType: messageType || 'text',
          fileUrl: fileUrl || null
        });

        // Emit to conversation room
        io.to(`conversation_${conversationId}`).emit('new_message', {
          ...chatMessage.toObject(),
          timestamp: chatMessage.createdAt
        });

        // Create notification for receiver
        await Notification.create({
          userId: receiverId,
          type: 'message',
          title: 'New Message',
          message: 'You have a new message',
          data: { conversationId, messageId: chatMessage._id }
        });

        // Notify receiver
        io.to(`user_${receiverId}`).emit('notification', {
          type: 'message',
          conversationId
        });

      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Mark messages as read
    socket.on('mark_read', async (data) => {
      try {
        const { conversationId } = data;

        await ChatMessage.updateMany(
          {
            conversationId,
            receiverId: socket.userId,
            isRead: false
          },
          {
            isRead: true,
            readAt: new Date()
          }
        );

        socket.emit('messages_marked_read', { conversationId });

      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    // Video call signaling
    socket.on('call_user', async (data) => {
      try {
        const { targetUserId, signalData, mentorshipId } = data;

        // Create call log
        const callLog = await VideoCallLog.create({
          callId: `${socket.userId}_${targetUserId}_${Date.now()}`,
          mentorshipId,
          initiatorId: socket.userId,
          participantId: targetUserId,
          status: 'initiated'
        });

        io.to(`user_${targetUserId}`).emit('incoming_call', {
          callId: callLog.callId,
          from: socket.userId,
          signal: signalData,
          mentorshipId
        });

        // Notify target user
        await Notification.create({
          userId: targetUserId,
          type: 'system',
          title: 'Incoming Call',
          message: 'You have an incoming video call',
          data: { callId: callLog.callId }
        });

      } catch (error) {
        console.error('Call user error:', error);
        socket.emit('error', { message: 'Failed to initiate call' });
      }
    });

    // Answer call
    socket.on('answer_call', async (data) => {
      try {
        const { callId, to, signal } = data;

        // Update call log
        await VideoCallLog.findOneAndUpdate(
          { callId },
          { status: 'ongoing' }
        );

        io.to(`user_${to}`).emit('call_accepted', {
          callId,
          signal
        });

      } catch (error) {
        console.error('Answer call error:', error);
      }
    });

    // End call
    socket.on('end_call', async (data) => {
      try {
        const { callId, targetUserId } = data;

        // Update call log
        const endTime = new Date();
        const callLog = await VideoCallLog.findOne({ callId });
        
        if (callLog) {
          const duration = Math.floor((endTime - callLog.startTime) / 1000);
          await VideoCallLog.findOneAndUpdate(
            { callId },
            { 
              status: 'completed',
              endTime,
              duration
            }
          );
        }

        // Notify other user
        io.to(`user_${targetUserId}`).emit('call_ended', { callId });

      } catch (error) {
        console.error('End call error:', error);
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const { conversationId, receiverId } = data;
      io.to(`user_${receiverId}`).emit('user_typing', {
        userId: socket.userId,
        conversationId
      });
    });

    socket.on('stop_typing', (data) => {
      const { conversationId, receiverId } = data;
      io.to(`user_${receiverId}`).emit('user_stop_typing', {
        userId: socket.userId,
        conversationId
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
    });
  });
};

module.exports = setupSocketHandlers;


