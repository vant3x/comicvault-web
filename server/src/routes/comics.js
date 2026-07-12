import { Router } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { join, extname, dirname } from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync, existsSync, unlinkSync, rmSync } from 'fs';
import { PrismaClient } from '@prisma/client';
import { extractComic, generateCoverImage, getPageCount } from '../services/comicExtractor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = Router();
const prisma = new PrismaClient();

const uploadsDir = join(__dirname, '..', '..', 'uploads');
const comicsDir = join(uploadsDir, 'comics');
const coversDir = join(uploadsDir, 'covers');
const pagesDir = join(uploadsDir, 'pages');

[uploadsDir, comicsDir, coversDir, pagesDir].forEach(dir => {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, comicsDir);
  },
  filename: (req, file, cb) => {
    const id = uuidv4();
    const ext = extname(file.originalname);
    cb(null, `${id}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const ext = extname(file.originalname).toLowerCase();
  if (ext === '.cbr' || ext === '.cbz') {
    cb(null, true);
  } else {
    cb(new Error('Only CBR and CBZ files are allowed'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 }
});

router.get('/', async (req, res) => {
  try {
    const { folderId, tag, tags, collection, publisher, search, sort = 'createdAt', order = 'desc' } = req.query;
    
    const where = {};
    
    if (folderId) {
      where.folderId = folderId;
    }
    
    if (collection) {
      where.collections = {
        some: { collectionId: collection }
      };
    }
    
    if (publisher) {
      where.publisher = { contains: publisher, mode: 'insensitive' };
    }
    
    if (tags) {
      const tagIds = tags.split(',');
      where.AND = tagIds.map(tagId => ({
        tags: { some: { tagId } }
      }));
    } else if (tag) {
      where.tags = {
        some: { tagId: tag }
      };
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { series: { contains: search, mode: 'insensitive' } },
        { writer: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    const comics = await prisma.comic.findMany({
      where,
      include: {
        folder: true,
        tags: { include: { tag: true } },
        readProgress: true
      },
      orderBy: { [sort]: order }
    });

    for (const comic of comics) {
      if (!comic.coverImage) {
        continue;
      }

      const coverPath = join(uploadsDir, comic.coverImage.replace(/^\/uploads\//, ''));
      if (!existsSync(coverPath)) {
        try {
          await generateCoverImage(comic.filePath, coverPath);
        } catch (error) {
          console.error(`Failed to regenerate cover for ${comic.id}:`, error);
        }
      }
    }
    
    res.json(comics);
  } catch (error) {
    console.error('Error fetching comics:', error);
    res.status(500).json({ error: 'Failed to fetch comics' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const comic = await prisma.comic.findUnique({
      where: { id: req.params.id },
      include: {
        folder: true,
        tags: { include: { tag: true } },
        readProgress: true
      }
    });
    
    if (!comic) {
      return res.status(404).json({ error: 'Comic not found' });
    }
    
    res.json(comic);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch comic' });
  }
});

router.get('/:id/pages', async (req, res) => {
  try {
    const comic = await prisma.comic.findUnique({
      where: { id: req.params.id }
    });
    
    if (!comic) {
      return res.status(404).json({ error: 'Comic not found' });
    }
    
    const comicPagesDir = join(pagesDir, comic.id);
    
    if (!existsSync(comicPagesDir)) {
      try {
        await extractComic(comic.filePath, comicPagesDir);
      } catch (error) {
        console.error('Error extracting comic:', error);
        return res.status(500).json({ error: 'Failed to extract comic pages' });
      }
    }
    
    const { readdirSync } = await import('fs');
    const files = readdirSync(comicPagesDir)
      .filter(f => f.startsWith('page_'))
      .sort();
    
    const pages = files.map((file, index) => ({
      index,
      fileName: file,
      url: `/uploads/pages/${comic.id}/${file}`
    }));
    
    res.json(pages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get pages' });
  }
});

router.get('/:id/page/:pageNum', async (req, res) => {
  try {
    const comic = await prisma.comic.findUnique({
      where: { id: req.params.id }
    });
    
    if (!comic) {
      return res.status(404).json({ error: 'Comic not found' });
    }
    
    const comicPagesDir = join(pagesDir, comic.id);
    const pageNum = parseInt(req.params.pageNum);
    
    if (!existsSync(comicPagesDir)) {
      await extractComic(comic.filePath, comicPagesDir);
    }
    
    const { readdirSync } = await import('fs');
    const files = readdirSync(comicPagesDir)
      .filter(f => f.startsWith('page_'))
      .sort();
    
    if (pageNum < 0 || pageNum >= files.length) {
      return res.status(400).json({ error: 'Invalid page number' });
    }
    
    const { createReadStream } = await import('fs');
    const stream = createReadStream(join(comicPagesDir, files[pageNum]));
    
    const ext = extname(files[pageNum]).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif'
    };
    
    res.set('Content-Type', mimeTypes[ext] || 'image/jpeg');
    stream.pipe(res);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get page' });
  }
});

router.post('/upload', upload.array('comics', 20), async (req, res) => {
  try {
    const { folderId } = req.body;
    const files = req.files;
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }
    
    const comics = [];
    
    for (const file of files) {
      const filePath = file.path;
      const pageCount = await getPageCount(filePath);
      
      const title = file.originalname
        .replace(/\.(cbr|cbz)$/i, '')
        .replace(/_/g, ' ')
        .replace(/-/g, ' - ');
      
      const coverPath = join(coversDir, `${file.filename}.jpg`);
      await generateCoverImage(filePath, coverPath);
      
      const comic = await prisma.comic.create({
        data: {
          title,
          filePath,
          fileName: file.originalname,
          fileSize: file.size,
          pageCount,
          coverImage: `/uploads/covers/${file.filename}.jpg`,
          folderId: folderId || null
        }
      });
      
      comics.push(comic);
    }
    
    res.status(201).json(comics);
  } catch (error) {
    console.error('Error uploading comics:', error);
    res.status(500).json({ error: 'Failed to upload comics' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, series, number, year, writer, penciler, coverArtist, publisher, genre, language, summary, folderId, readStatus, format } = req.body;
    
    const comic = await prisma.comic.update({
      where: { id: req.params.id },
      data: {
        title, series, number: number ? parseInt(number) : undefined,
        year: year ? parseInt(year) : undefined,
        writer, penciler, coverArtist, publisher, genre, language, summary,
        folderId, readStatus, format
      },
      include: {
        folder: true,
        tags: { include: { tag: true } }
      }
    });
    
    res.json(comic);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update comic' });
  }
});

router.post('/:id/cover', async (req, res) => {
  try {
    const comic = await prisma.comic.findUnique({
      where: { id: req.params.id }
    });
    
    if (!comic) {
      return res.status(404).json({ error: 'Comic not found' });
    }
    
    const { pageIndex = 0 } = req.body;
    const coverPath = join(coversDir, `${comic.id}_custom.jpg`);
    await generateCoverImage(comic.filePath, coverPath, pageIndex);
    
    const updated = await prisma.comic.update({
      where: { id: req.params.id },
      data: { coverImage: `/uploads/covers/${comic.id}_custom.jpg` }
    });
    
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to regenerate cover' });
  }
});

router.post('/:id/progress', async (req, res) => {
  try {
    const { currentPage, totalPages } = req.body;
    
    const progress = await prisma.readProgress.upsert({
      where: { comicId: req.params.id },
      update: { currentPage, totalPages, lastRead: new Date() },
      create: {
        comicId: req.params.id,
        currentPage,
        totalPages
      }
    });
    
    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const comic = await prisma.comic.findUnique({
      where: { id: req.params.id }
    });
    
    if (!comic) {
      return res.status(404).json({ error: 'Comic not found' });
    }
    
    await prisma.comic.delete({
      where: { id: req.params.id }
    });
    
    // Clean up physical file
    if (comic.filePath && existsSync(comic.filePath)) {
      try {
        unlinkSync(comic.filePath);
      } catch (err) {
        console.error(`Failed to delete comic file at ${comic.filePath}:`, err);
      }
    }
    
    // Clean up cover image
    if (comic.coverImage) {
      const coverPath = join(uploadsDir, comic.coverImage.replace(/^\/uploads\//, ''));
      if (existsSync(coverPath)) {
        try {
          unlinkSync(coverPath);
        } catch (err) {
          console.error(`Failed to delete cover image at ${coverPath}:`, err);
        }
      }
    }
    
    // Clean up extracted pages directory
    const comicPagesDir = join(pagesDir, comic.id);
    if (existsSync(comicPagesDir)) {
      try {
        rmSync(comicPagesDir, { recursive: true, force: true });
      } catch (err) {
        console.error(`Failed to delete pages directory at ${comicPagesDir}:`, err);
      }
    }
    
    res.json({ message: 'Comic deleted' });
  } catch (error) {
    console.error('Error deleting comic:', error);
    res.status(500).json({ error: 'Failed to delete comic' });
  }
});

export default router;
