import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const folders = await prisma.folder.findMany({
      include: {
        children: true,
        comics: {
          select: { id: true }
        }
      },
      orderBy: { name: 'asc' }
    });
    
    const buildTree = (parentId = null) => {
      return folders
        .filter(f => f.parentId === parentId)
        .map(f => ({
          ...f,
          comicCount: f.comics.length,
          children: buildTree(f.id)
        }));
    };
    
    res.json(buildTree());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch folders' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, parentId, color, icon } = req.body;
    
    const folder = await prisma.folder.create({
      data: { name, parentId, color, icon }
    });
    
    res.status(201).json(folder);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create folder' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, parentId, color, icon } = req.body;
    
    const folder = await prisma.folder.update({
      where: { id: req.params.id },
      data: { name, parentId, color, icon }
    });
    
    res.json(folder);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update folder' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.folder.delete({
      where: { id: req.params.id }
    });
    
    res.json({ message: 'Folder deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete folder' });
  }
});

export default router;
