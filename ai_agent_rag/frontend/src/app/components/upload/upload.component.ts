import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileService } from '../../services/file.service';

interface FileUpload {
    file: File;
    name: string;
    size: string;
    status: 'pending' | 'uploading' | 'success' | 'error';
    progress: number;
    message?: string;
}

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.css']
})
export class UploadComponent {
  files: FileUpload[] = [];
  isDragging: boolean = false;

  constructor(private fileService: FileService) {}

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFileSelection(files);
    }
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.handleFileSelection(files);
    }
  }

  private handleFileSelection(fileList: FileList) {
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const newFile: FileUpload = {
        file: file,
        name: file.name,
        size: this.formatBytes(file.size),
        status: 'pending',
        progress: 0
      };
      this.files.push(newFile);
    }
  }

  uploadAll() {
    this.files.filter(f => f.status === 'pending').forEach(f => this.uploadFile(f));
  }

  uploadFile(fileItem: FileUpload) {
    fileItem.status = 'uploading';
    fileItem.progress = 30; // Mock progress
    
    this.fileService.upload(fileItem.file).subscribe({
      next: (res) => {
        fileItem.status = 'success';
        fileItem.progress = 100;
        fileItem.message = res.message || 'Indexed successfully';
      },
      error: (err) => {
        fileItem.status = 'error';
        fileItem.progress = 0;
        fileItem.message = 'Upload failed';
        console.error(err);
      }
    });
  }

  removeFile(index: number) {
    this.files.splice(index, 1);
  }

  private formatBytes(bytes: number, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
}
