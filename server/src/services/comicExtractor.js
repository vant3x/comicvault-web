import JSZip from 'jszip';
import { createExtractorFromFile } from 'node-unrar-js';
import { readFile, writeFile, mkdir, readdir, stat, copyFile, rm } from 'fs/promises';
import { join, extname } from 'path';
import sharp from 'sharp';

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tiff'];

function isImageFile(filename) {
  const ext = extname(filename).toLowerCase();
  return IMAGE_EXTENSIONS.includes(ext);
}

function sortPageFiles(files) {
  return [...files].sort((a, b) => {
    const nameA = a.replace(/\\/g, '/').split('/').pop() || a;
    const nameB = b.replace(/\\/g, '/').split('/').pop() || b;
    const numA = nameA.match(/\d+/)?.[0] || '0';
    const numB = nameB.match(/\d+/)?.[0] || '0';
    return parseInt(numA, 10) - parseInt(numB, 10);
  });
}

async function getImageFilesFromDirectory(dirPath) {
  const entries = await readdir(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = join(dirPath, entry.name);

    if (entry.isDirectory()) {
      files.push(...await getImageFilesFromDirectory(entryPath));
    } else if (entry.isFile() && isImageFile(entry.name)) {
      files.push(entryPath);
    }
  }

  return files;
}

export async function extractCBZ(filePath, outputDir) {
  const data = await readFile(filePath);
  const zip = await JSZip.loadAsync(data);
  
  const imageFiles = [];
  zip.forEach((relativePath, zipEntry) => {
    if (!zipEntry.dir && isImageFile(relativePath)) {
      imageFiles.push(relativePath);
    }
  });
  
  const sortedFiles = sortPageFiles(imageFiles);
  const pages = [];
  
  await mkdir(outputDir, { recursive: true });
  
  for (let i = 0; i < sortedFiles.length; i++) {
    const file = sortedFiles[i];
    const ext = extname(file).toLowerCase();
    const pageName = `page_${String(i + 1).padStart(4, '0')}${ext}`;
    const outputPath = join(outputDir, pageName);
    
    const content = await zip.file(file).async('nodebuffer');
    await writeFile(outputPath, content);
    
    pages.push({
      index: i,
      fileName: pageName,
      originalName: file,
      path: outputPath
    });
  }
  
  return pages;
}

export async function extractCBR(filePath, outputDir) {
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(outputDir, { recursive: true });

  const extractor = await createExtractorFromFile({
    filepath: filePath,
    targetPath: outputDir
  });

  const list = extractor.getFileList();
  const fileHeaders = [...list.fileHeaders];
  const extracted = extractor.extract();
  for (const _ of extracted.files) {
    // Drain the iterator so the archive is fully processed.
  }

  const extractedFiles = await getImageFilesFromDirectory(outputDir);
  const sortedFiles = sortPageFiles(extractedFiles);

  const pages = [];

  for (let i = 0; i < sortedFiles.length; i++) {
    const sourcePath = sortedFiles[i];
    const ext = extname(sourcePath).toLowerCase();
    const pageName = `page_${String(i + 1).padStart(4, '0')}${ext}`;
    const outputPath = join(outputDir, pageName);

    await copyFile(sourcePath, outputPath);

    pages.push({
      index: i,
      fileName: pageName,
      originalName: sourcePath,
      path: outputPath
    });
  }

  return pages;
}

export async function extractComic(filePath, outputDir) {
  const lowerPath = filePath.toLowerCase();
  
  if (lowerPath.endsWith('.cbz')) {
    return await extractCBZ(filePath, outputDir);
  } else if (lowerPath.endsWith('.cbr')) {
    return await extractCBR(filePath, outputDir);
  } else {
    throw new Error('Unsupported format. Only CBR and CBZ are supported.');
  }
}

export async function generateCoverImage(filePath, outputPath, pageIndex = 0) {
  const lowerPath = filePath.toLowerCase();
  let targetImagePath = null;
  
  if (lowerPath.endsWith('.cbz')) {
    const data = await readFile(filePath);
    const zip = await JSZip.loadAsync(data);
    
    const imageFiles = [];
    zip.forEach((relativePath, zipEntry) => {
      if (!zipEntry.dir && isImageFile(relativePath)) {
        imageFiles.push(relativePath);
      }
    });
    
    const sorted = sortPageFiles(imageFiles);
    const idx = Math.min(pageIndex, sorted.length - 1);
    if (sorted.length > 0) {
      const content = await zip.file(sorted[idx]).async('nodebuffer');
      targetImagePath = outputPath + '_temp';
      await writeFile(targetImagePath, content);
    }
  } else if (lowerPath.endsWith('.cbr')) {
    const tempDir = outputPath + '_temp_dir';
    await rm(tempDir, { recursive: true, force: true });
    await mkdir(tempDir, { recursive: true });

    const extractor = await createExtractorFromFile({
      filepath: filePath,
      targetPath: tempDir
    });

    const extracted = extractor.extract();
    for (const _ of extracted.files) {}

    const extractedFiles = await getImageFilesFromDirectory(tempDir);
    const sorted = sortPageFiles(extractedFiles);
    const idx = Math.min(pageIndex, sorted.length - 1);

    if (sorted.length > 0) {
      const sourcePath = sorted[idx];
      const tempCoverPath = join(tempDir, '.cover_temp.jpg');
      await copyFile(sourcePath, tempCoverPath);
      targetImagePath = tempCoverPath;
    }
  }
  
  if (targetImagePath) {
    try {
      await sharp(targetImagePath)
        .resize(400, 600, { fit: 'cover' })
        .jpeg({ quality: 85 })
        .toFile(outputPath);
    } catch (err) {
      console.error('Error generating cover:', err);
    }
    
    try {
      const { unlink } = await import('fs/promises');
      await unlink(targetImagePath).catch(() => {});
    } catch {}
    
    return outputPath;
  }
  
  return null;
}

export async function generateThumbnail(filePath, outputPath, size = 200) {
  const coverPath = await generateCoverImage(filePath, outputPath + '_cover');
  
  if (coverPath) {
    try {
      await sharp(coverPath)
        .resize(size, Math.round(size * 1.5), { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toFile(outputPath);
      
      const { unlink } = await import('fs/promises');
      await unlink(coverPath).catch(() => {});
      
      return outputPath;
    } catch (err) {
      console.error('Error generating thumbnail:', err);
    }
  }
  
  return null;
}

export async function getPageCount(filePath) {
  const lowerPath = filePath.toLowerCase();
  
  if (lowerPath.endsWith('.cbz')) {
    const data = await readFile(filePath);
    const zip = await JSZip.loadAsync(data);
    let count = 0;
    zip.forEach((relativePath, zipEntry) => {
      if (!zipEntry.dir && isImageFile(relativePath)) {
        count++;
      }
    });
    return count;
  } else if (lowerPath.endsWith('.cbr')) {
    const extractor = await createExtractorFromFile({ filepath: filePath });
    const list = extractor.getFileList();
    const fileHeaders = [...list.fileHeaders];
    return fileHeaders.filter(h => !h.flags.directory && isImageFile(h.name)).length;
  }
  
  return 0;
}
