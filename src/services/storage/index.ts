import fs from 'fs';
import path from 'path';
import { Express } from 'express';

class StorageService {
  private folder: string;

  constructor() {
    this.folder = path.resolve(__dirname, '../../../uploads/images');

    if (!fs.existsSync(this.folder)) {
      fs.mkdirSync(this.folder, { recursive: true });
    }
  }

  writeFile(file: Express.Multer.File, filename: string): string {
    const filePath = path.resolve(this.folder, filename);
    fs.writeFileSync(filePath, file.buffer);

    const serverUrl = `${process.env.HOST}:${process.env.PORT}`;
    return `${serverUrl}/uploads/images/${filename}`;
  }

  deleteFile(filename: string): void {
    const filePath = path.resolve(this.folder, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}

export default StorageService;
