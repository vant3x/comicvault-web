import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const collections = await prisma.collection.findMany({
      include: {
        comics: {
          include: {
            comic: {
              include: {
                tags: { include: { tag: true } },
                readProgress: true
              }
            }
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json(collections.map(c => ({
      ...c,
      comicCount: c.comics.length
    })));
  } catch (error) {
    console.error('Error fetching collections:', error);
    res.status(500).json({ error: 'Failed to fetch collections' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const collection = await prisma.collection.findUnique({
      where: { id: req.params.id },
      include: {
        comics: {
          include: {
            comic: {
              include: {
                folder: true,
                tags: { include: { tag: true } },
                readProgress: true
              }
            }
          }
        }
      }
    });

    if (!collection) {
      return res.status(404).json({ error: 'Collection not found' });
    }

    res.json({
      ...collection,
      comics: collection.comics.map(cc => cc.comic)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch collection' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, description, color, icon } = req.body;

    const collection = await prisma.collection.create({
      data: { name, description, color, icon }
    });

    res.status(201).json(collection);
  } catch (error) {
    console.error('Error creating collection:', error);
    res.status(500).json({ error: 'Failed to create collection' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, description, color, icon } = req.body;

    const collection = await prisma.collection.update({
      where: { id: req.params.id },
      data: { name, description, color, icon }
    });

    res.json(collection);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update collection' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.collection.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Collection deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete collection' });
  }
});

router.post('/:collectionId/comics', async (req, res) => {
  try {
    const { comicId } = req.body;

    const comicCollection = await prisma.comicCollection.create({
      data: {
        comicId,
        collectionId: req.params.collectionId
      }
    });

    res.json(comicCollection);
  } catch (error) {
    console.error('Error adding comic to collection:', error);
    res.status(500).json({ error: 'Failed to add comic to collection' });
  }
});

router.delete('/:collectionId/comics/:comicId', async (req, res) => {
  try {
    await prisma.comicCollection.delete({
      where: {
        comicId_collectionId: {
          comicId: req.params.comicId,
          collectionId: req.params.collectionId
        }
      }
    });

    res.json({ message: 'Comic removed from collection' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove comic from collection' });
  }
});

export default router;
