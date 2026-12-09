import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { familyMemberSchema, handleRouteError, parsePositiveIntId } from '../utils/validation';

const router = Router();

// GET team members for a pet
router.get('/:petId', async (req: Request, res: Response) => {
  const petId = parsePositiveIntId(req.params.petId);
  if (!petId) {
    res.status(400).json({ error: 'Invalid petId parameter' });
    return;
  }

  try {
    const members = await prisma.familyMember.findMany({
      where: { petId },
      orderBy: { createdAt: 'asc' },
    });
    res.json(members);
  } catch (error) {
    handleRouteError(res, 'Failed to fetch family team', error);
  }
});

// ADD a new team member
router.post('/', async (req: Request, res: Response) => {
  try {
    const payload = familyMemberSchema.parse(req.body);

    const member = await prisma.familyMember.create({
      data: {
        petId: payload.petId,
        name: payload.name,
        role: payload.role,
        avatarEmoji: payload.avatarEmoji,
      },
    });

    res.status(201).json(member);
  } catch (error) {
    handleRouteError(res, 'Failed to add family member', error);
  }
});

// REMOVE a team member
router.delete('/:id', async (req: Request, res: Response) => {
  const id = parsePositiveIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid family member ID' });
    return;
  }

  try {
    await prisma.familyMember.delete({
      where: { id },
    });
    res.json({ success: true, message: 'Member removed' });
  } catch (error) {
    handleRouteError(res, 'Failed to remove member', error);
  }
});

export default router;
