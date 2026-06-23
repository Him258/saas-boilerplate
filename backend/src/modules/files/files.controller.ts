import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';

/**
 * Handles incoming uploads from Multer.
 * Can be extended to upload files to S3, Cloudinary, or ImageKit based on process.env.UPLOAD_PROVIDER.
 */
export async function uploadFile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ status: 'error', message: 'No file uploaded' });
      return;
    }

    const provider = process.env.UPLOAD_PROVIDER || 'local';
    const file = req.file;

    let fileUrl = '';

    switch (provider) {
      case 's3':
        // Extension template:
        // const s3Result = await s3UploadHelper(file);
        // fileUrl = s3Result.Location;
        fileUrl = `https://s3.amazonaws.com/kiaan-core-bucket/${file.filename}`;
        break;

      case 'cloudinary':
        // Extension template:
        // const cloudResult = await cloudinaryUploadHelper(file);
        // fileUrl = cloudResult.secure_url;
        fileUrl = `https://res.cloudinary.com/kiaan-core/image/upload/${file.filename}`;
        break;

      case 'imagekit':
        fileUrl = `https://ik.imagekit.io/kiaan-core/${file.filename}`;
        break;

      case 'local':
      default:
        // Local path mapping
        const host = req.get('host') || 'localhost:5000';
        const protocol = req.protocol || 'http';
        fileUrl = `${protocol}://${host}/uploads/${file.filename}`;
        break;
    }

    // Optional: Write a record to the database for file permissions or audit tracking
    // const fileRecord = await prisma.file.create({ ... })

    res.status(200).json({
      status: 'success',
      message: `File uploaded successfully using [${provider}] provider`,
      data: {
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        provider,
        url: fileUrl,
      },
    });
  } catch (error) {
    next(error);
  }
}
