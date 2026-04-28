import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { age, gender, bio, vibe, hideLocation, avatar } = req.body;

    const profile = await prisma.profile.update({
      where: { userId },
      data: {
        ...(age !== undefined && { age: Number(age) }),
        ...(gender && { gender }),
        ...(bio && { bio }),
        ...(avatar && { avatar }),
        ...(hideLocation !== undefined && { hideLocation })
      },
    });

    res.status(200).json({ message: 'Profile updated successfully', profile });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateInterests = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { interests } = req.body; // Array of strings (names)

    if (!Array.isArray(interests)) {
      return res.status(400).json({ message: 'Interests must be an array' });
    }

    const profile = await prisma.profile.findUnique({ where: { userId } });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    // Connect or create interests
    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: {
        interests: {
          set: [], // clears existing if you want a complete sync, or we just connect
          connectOrCreate: interests.map((name: string) => ({
            where: { name: name.toLowerCase() },
            create: { name: name.toLowerCase() }
          }))
        }
      },
      include: { interests: true }
    });

    res.status(200).json({ message: 'Interests updated', interests: updatedProfile.interests });
  } catch (error) {
    console.error('Update interests error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateLanguages = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { languages } = req.body; // Array of strings

    if (!Array.isArray(languages)) {
      return res.status(400).json({ message: 'Languages must be an array' });
    }

    const profile = await prisma.profile.findUnique({ where: { userId } });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: {
        languages: {
          set: [],
          connectOrCreate: languages.map((lang: string) => ({
            where: { name: lang },
            create: { name: lang, code: lang.substring(0,2).toLowerCase() }
          }))
        }
      },
      include: { languages: true }
    });

    res.status(200).json({ message: 'Languages updated', languages: updatedProfile.languages });
  } catch (error) {
    console.error('Update languages error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const completeOnboarding = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { cityInfo, vibe } = req.body; 

    // Handle City creation/connection and Vibe update (optional schema adjustments needed based on Vibe field or City)
    // If Vibe is stored directly on User or Profile but it's not in Profile schema? 
    // Wait, the prisma schema doesn't have "vibe" on Profile currently, it only has it on Event!
    // Let's just save the city, set isVerified to true or mark onboarding complete.

    // Let's connect city
    let cityId = null;
    if (cityInfo && cityInfo.name && cityInfo.lat && cityInfo.lng) {
      const city = await prisma.city.create({
        data: {
          name: cityInfo.name,
          country: cityInfo.country || 'Unknown',
          lat: cityInfo.lat,
          lng: cityInfo.lng
        }
      });
      cityId = city.id;
    }

    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: {
        isVerified: true, // For MVP, completing onboarding sets them as basic verified
        ...(cityId && { cityId })
      }
    });

    res.status(200).json({ message: 'Onboarding complete', profile: updatedProfile });
  } catch (error) {
    console.error('Complete onboarding error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getProfileById = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    
    // fetch by userId
    const profile = await prisma.profile.findFirst({
      where: { userId: id },
      include: {
        user: { select: { createdAt: true } },
        interests: true,
        languages: true
      }
    });

    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    
    res.status(200).json({ profile });
  } catch (error) {
    console.error('Fetch profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
