import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { communityPostSchema, handleRouteError, parsePositiveIntId } from '../utils/validation';

const router = Router();

// GET all community posts
router.get('/posts', async (_req: Request, res: Response) => {
  try {
    const posts = await prisma.communityPost.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25,
    });
    res.json(posts);
  } catch (error) {
    handleRouteError(res, 'Failed to fetch community posts', error);
  }
});

// CREATE community post
router.post('/posts', async (req: Request, res: Response) => {
  try {
    const payload = communityPostSchema.parse(req.body);

    const post = await prisma.communityPost.create({
      data: {
        authorName: payload.authorName,
        authorAvatar: payload.authorAvatar,
        content: payload.content,
        imageUrl: payload.imageUrl ?? null,
        likesCount: 0,
      },
    });

    res.status(201).json(post);
  } catch (error) {
    handleRouteError(res, 'Failed to create post', error);
  }
});

// LIKE a post
router.post('/posts/:id/like', async (req: Request, res: Response) => {
  const id = parsePositiveIntId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid post ID' });
    return;
  }

  try {
    const updated = await prisma.communityPost.update({
      where: { id },
      data: { likesCount: { increment: 1 } },
    });
    res.json(updated);
  } catch (error) {
    handleRouteError(res, 'Failed to like post', error);
  }
});

export default router;
