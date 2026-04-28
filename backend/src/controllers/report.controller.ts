import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const createReport = async (req: AuthRequest, res: Response) => {
  try {
    const reporterId = req.user!.userId;
    const { reportedId, eventId, reason } = req.body;

    if (!reason || (!reportedId && !eventId)) {
      return res.status(400).json({ message: 'Must provide reason and either reported user or event id' });
    }

    const report = await prisma.report.create({
      data: {
        reporterId,
        reportedId: reportedId || null,
        eventId: eventId || null,
        reason,
        status: 'PENDING'
      }
    });

    res.status(201).json({ message: 'Report submitted for review successfully', report });
  } catch (error) {
    console.error('Create report error', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
