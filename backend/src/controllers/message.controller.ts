import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getEventMessages = async (req: AuthRequest, res: Response) => {
  try {
    const eventId = String(req.params.id);
    const userId = req.user!.userId;

    // Check if user is a participant or host
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { participants: true }
    });

    if (!event) return res.status(404).json({ message: 'Event not found' });
    
    const eventData = event as any;
    const isParticipant = eventData.participants.some((p: any) => p.userId === userId && p.status === 'JOINED');
    const isHost = event.hostId === userId;

    if (!isParticipant && !isHost) {
      return res.status(403).json({ message: 'Not authorized to view these messages' });
    }

    const messages = await prisma.message.findMany({
      where: { eventId },
      include: {
        sender: {
          select: {
            id: true,
            profile: {
              select: { name: true, avatar: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    res.status(200).json({ messages });
  } catch (error) {
    console.error('Fetch messages error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
