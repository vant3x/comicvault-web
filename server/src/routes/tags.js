import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        comics: {
          select: { comicId: true }
        }
      },
      orderBy: { name: 'asc' }
    });
    
    res.json(tags.map(t => ({
      ...t,
      comicCount: t.comics.length
    })));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tags' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, color } = req.body;
    
    const tag = await prisma.tag.create({
      data: { name, color }
    });
    
    res.status(201).json(tag);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create tag' });
  }
});

router.post('/:comicId', async (req, res) => {
  try {
    const { tagId } = req.body;
    
    const comicTag = await prisma.comicTag.create({
      data: {
        comicId: req.params.comicId,
        tagId
      }
    });
    
    res.json(comicTag);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add tag' });
  }
});

router.delete('/:comicId/:tagId', async (req, res) => {
  try {
    await prisma.comicTag.delete({
      where: {
        comicId_tagId: {
          comicId: req.params.comicId,
          tagId: req.params.tagId
        }
      }
    });
    
    res.json({ message: 'Tag removed' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove tag' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.tag.delete({
      where: { id: req.params.id }
    });
    
    res.json({ message: 'Tag deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete tag' });
  }
});

export default router;
