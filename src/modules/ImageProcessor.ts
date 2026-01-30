import type { ValidationResult, Dimensions } from '../types';

export class ImageProcessor {
  // 支持的图片格式
  private static readonly SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  /**
   * 验证文件是否有效
   */
  static validateFile(file: File): ValidationResult {
    // 检查文件类型
    if (!this.SUPPORTED_FORMATS.includes(file.type)) {
      return {
        isValid: false,
        error: `不支持的文件格式。请使用 JPG、PNG 或 WEBP 格式。`,
      };
    }

    // 检查文件大小
    if (file.size > this.MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: `文件大小超过限制（最大 10MB）。当前文件大小：${(file.size / 1024 / 1024).toFixed(2)}MB`,
      };
    }

    return { isValid: true };
  }

  /**
   * 加载图片文件
   */
  static loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('图片加载失败，请检查文件是否损坏。'));
      };

      img.src = url;
    });
  }

  /**
   * 获取图片最佳尺寸
   * 返回原始尺寸，导出时可以按比例缩放
   */
  static getOptimalDimensions(img: HTMLImageElement): Dimensions {
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
  }

  /**
   * 创建图片 URL
   */
  static createImageUrl(file: File): string {
    return URL.createObjectURL(file);
  }

  /**
   * 释放图片 URL
   */
  static revokeImageUrl(url: string): void {
    URL.revokeObjectURL(url);
  }

  /**
   * 从 URL 加载图片
   */
  static loadImageFromUrl(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => {
        resolve(img);
      };

      img.onerror = () => {
        reject(new Error('图片加载失败。'));
      };

      img.src = url;
    });
  }
}
