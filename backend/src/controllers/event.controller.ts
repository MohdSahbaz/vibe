import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getEvents = async (req: AuthRequest, res: Response) => {
  try {
    const { vibe } = req.query;
    const now = new Date();

    let whereClause: any = {
      startsAt: { gt: new Date(now.getTime() - 24 * 60 * 60 * 1000) }
    };

    if (vibe) {
      whereClause.vibe = String(vibe).toUpperCase();
    }

    const events = await prisma.event.findMany({
      where: whereClause,
      include: {
        host: { include: { profile: true } },
        participants: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const grouped = await prisma.event.groupBy({
      by: ['vibe'],
      where: { startsAt: { gt: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
      _count: true
    });

    const counts: any = {};
    let total = 0;
    grouped.forEach(g => {
      const formatted = g.vibe.charAt(0).toUpperCase() + g.vibe.slice(1).toLowerCase();
      counts[formatted] = g._count;
      total += g._count;
    });
    counts['All'] = total;

    res.status(200).json({ events, counts });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getEventById = async (req: AuthRequest, res: Response) => {
  try {
    const eventId = String(req.params.id);
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        host: {
          select: { id: true, profile: { select: { name: true, avatar: true, bio: true, trustScore: true } } }
        },
        participants: {
          include: {
            user: {
              select: { id: true, profile: { select: { name: true, avatar: true } } }
            }
          }
        } as any
      }
    });

    if (!event) return res.status(404).json({ message: 'Event not found' });

    res.status(200).json({ event });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createEvent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { title, vibe, hours = 24, maxSpots, description, locationName, lat, lng } = req.body;

    if (!title || !vibe || !maxSpots) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const now = new Date();

    const profile = await prisma.profile.findUnique({ where: { userId } });
    let finalCityId = profile?.cityId;
    if (!finalCityId) {
      const dummyCity = await prisma.city.findFirst() || await prisma.city.create({
        data: { name: 'New York', country: 'USA', lat: 40.71, lng: -74.00 }
      });
      finalCityId = dummyCity.id;
    }

    const event = await prisma.event.create({
      data: {
        title,
        vibe: vibe.toUpperCase(),
        description: description || '',
        spotsTotal: Number(maxSpots),
        spotsLeft: Number(maxSpots),
        category: 'OTHER',
        startsAt: now,
        durationMin: Number(hours) * 60,
        cityId: finalCityId,
        hostId: userId,
        lat: lat || 0,
        lng: lng || 0,
        address: locationName || '',
      },
      include: {
        host: { include: { profile: true } },
        participants: true
      }
    });

    res.status(201).json({ message: 'Event created', event });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// User requests to join — creates PENDING participant, notifies host
export const joinEvent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const eventId = String(req.params.id);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { participants: true }
    });

    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.hostId === userId) return res.status(400).json({ message: 'Cannot join your own event' });

    const existing = (event.participants as any[]).find((p: any) => p.userId === userId);
    if (existing) {
      if (existing.status === 'PENDING') return res.status(400).json({ message: 'Join request already sent' });
      if (existing.status === 'JOINED') return res.status(400).json({ message: 'Already joined this event' });
    }

    if (event.spotsLeft <= 0) return res.status(400).json({ message: 'Event is full' });

    // Count only JOINED participants for capacity
    const joinedCount = (event.participants as any[]).filter((p: any) => p.status === 'JOINED').length;
    if (joinedCount >= event.spotsTotal) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Create PENDING join request
    const participant = await prisma.participant.create({
      data: {
        userId,
        eventId: event.id,
        status: 'PENDING' as any
      }
    });

    // Get requester's name for notification
    const requesterProfile = await prisma.profile.findUnique({ where: { userId } });

    // Notify the host
    await prisma.notification.create({
      data: {
        userId: event.hostId,
        type: 'JOIN_REQUEST' as any,
        message: `${requesterProfile?.name || 'Someone'} wants to join your vibe "${event.title}"!`
      }
    });

    res.status(200).json({ message: 'Join request sent! Waiting for host approval.', participant });
  } catch (error) {
    console.error('Join event error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Host approves a pending join request
export const approveJoin = async (req: AuthRequest, res: Response) => {
  try {
    const hostId = req.user!.userId;
    const eventId = String(req.params.id);
    const targetUserId = String(req.params.userId);

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.hostId !== hostId) return res.status(403).json({ message: 'Only the host can approve requests' });

    const participant = await prisma.participant.findUnique({
      where: { eventId_userId: { eventId, userId: targetUserId } }
    });
    if (!participant) return res.status(404).json({ message: 'Join request not found' });
    if ((participant as any).status !== 'PENDING') return res.status(400).json({ message: 'Request is not pending' });

    if (event.spotsLeft <= 0) return res.status(400).json({ message: 'Event is now full' });

    // Approve: set JOINED + decrement spots
    const updated = await prisma.participant.update({
      where: { eventId_userId: { eventId, userId: targetUserId } },
      data: { status: 'JOINED' as any }
    });

    await prisma.event.update({
      where: { id: eventId },
      data: { spotsLeft: { decrement: 1 } }
    });

    // Notify the user
    await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: 'JOIN_APPROVED' as any,
        message: `Your request to join "${event.title}" was approved! 🎉`
      }
    });

    res.status(200).json({ message: 'Participant approved', participant: updated });
  } catch (error) {
    console.error('Approve join error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Host rejects a pending join request
export const rejectJoin = async (req: AuthRequest, res: Response) => {
  try {
    const hostId = req.user!.userId;
    const eventId = String(req.params.id);
    const targetUserId = String(req.params.userId);

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.hostId !== hostId) return res.status(403).json({ message: 'Only the host can reject requests' });

    const participant = await prisma.participant.findUnique({
      where: { eventId_userId: { eventId, userId: targetUserId } }
    });
    if (!participant) return res.status(404).json({ message: 'Join request not found' });

    await prisma.participant.delete({
      where: { eventId_userId: { eventId, userId: targetUserId } }
    });

    // Notify the user
    await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: 'JOIN_REJECTED' as any,
        message: `Your request to join "${event.title}" was not approved.`
      }
    });

    res.status(200).json({ message: 'Participant rejected and removed' });
  } catch (error) {
    console.error('Reject join error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
