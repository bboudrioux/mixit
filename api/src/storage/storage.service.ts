import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

@Injectable()
export class StorageService {
  private readonly uploadPath: string;

  constructor(private config: ConfigService) {
    this.uploadPath = config.get('UPLOAD_PATH', '/uploads');
    this.ensureDirectories();
  }

  private ensureDirectories() {
    const dirs = ['recipes', 'avatars'];
    for (const dir of dirs) {
      const fullPath = path.join(this.uploadPath, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    }
  }

  async saveFile(
    file: Express.Multer.File,
    folder: 'recipes' | 'avatars',
  ): Promise<string> {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      throw new BadRequestException('Format non supporté. Utilisez JPEG, PNG ou WebP.');
    }
    if (file.size > MAX_SIZE_BYTES) {
      throw new BadRequestException('Fichier trop volumineux (max 10 MB).');
    }

    const ext = path.extname(file.originalname) || '.jpg';
    const filename = `${uuidv4()}${ext}`;
    const dest = path.join(this.uploadPath, folder, filename);

    fs.writeFileSync(dest, file.buffer);

    return `/uploads/${folder}/${filename}`;
  }

  deleteFile(relativePath: string) {
    const fullPath = path.join(this.uploadPath, relativePath.replace('/uploads/', ''));
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
}
