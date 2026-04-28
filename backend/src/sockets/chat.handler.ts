import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

export const registerChatHandlers = (io: Server) => {
  // Authentication middleware for sockets
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.token;
    if (!token) {
      return next(new Error('Authentication error: No token'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      (socket as any).user = decoded;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user;

    socket.on('join-room', async (eventId: string) => {
      try {
        const event = await prisma.event.findUnique({
          where: { id: eventId },
          include: { participants: true }
        });

        if (!event) return socket.emit('error', 'Event not found');

        const isHost = event.hostId === user.userId;
        // Only JOINED participants (not PENDING) can enter chat
        const isJoinedParticipant = (event.participants as any[]).some(
          (p: any) => p.userId === user.userId && p.status === 'JOINED'
        );

        if (!isHost && !isJoinedParticipant) {
          return socket.emit('error', 'Not authorized to join this room. Your request may still be pending.');
        }

        socket.join(eventId);
        console.log(`[Socket] User ${user.userId} joined room ${eventId}`);
      } catch (error) {
        console.error('Join room socket error', error);
        socket.emit('error', 'Failed to join room');
      }
    });

    socket.on('send-message', async (data: { eventId: string, content: string }) => {
      try {
        if (!data.content?.trim()) return;

        // If somehow not in room, re-verify and auto-join
        if (!socket.rooms.has(data.eventId)) {
          const event = await prisma.event.findUnique({
            where: { id: data.eventId },
            include: { participants: true }
          });

          if (!event) return socket.emit('error', 'Event not found');

          const isHost = event.hostId === user.userId;
          const isJoinedParticipant = (event.participants as any[]).some(
            (p: any) => p.userId === user.userId && p.status === 'JOINED'
          );

          if (!isHost && !isJoinedParticipant) {
            return socket.emit('error', 'Not authorized to send messages.');
          }

          // Re-join the room
          socket.join(data.eventId);
          console.log(`[Socket] Auto-rejoined user ${user.userId} to room ${data.eventId}`);
        }

        const message = await prisma.message.create({
          data: {
            eventId: data.eventId,
            senderId: user.userId,
            content: data.content.trim()
          },
          include: {
            sender: {
              select: {
                id: true,
                profile: { select: { name: true, avatar: true } }
              }
            }
          }
        });

        // Broadcast to all in room including sender for confirmation
        io.to(data.eventId).emit('receive-message', message);
        console.log(`[Socket] Message sent in room ${data.eventId} by ${user.userId}`);
      } catch (error) {
        console.error('Send message socket error', error);
        socket.emit('error', 'Failed to send message');
      }
    });

    socket.on('typing-start', (eventId: string) => {
      socket.to(eventId).emit('user-typing', { userId: user.userId });
    });

    socket.on('typing-stop', (eventId: string) => {
      socket.to(eventId).emit('user-stop-typing', { userId: user.userId });
    });

    socket.on('leave-room', (eventId: string) => {
      socket.leave(eventId);
    });

    socket.on('disconnect', () => {
      // Clean up implicitly handled by socket.io
    });
  });
};
