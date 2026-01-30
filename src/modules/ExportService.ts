import type { ExportConfig, ExportHistory } from '../types';

export class ExportService {
  /**
   * 导出为 PNG 格式
   */
  static exportAsPNG(canvas: HTMLCanvasElement, filename: string): void {
    const dataUrl = canvas.toDataURL('image/png');
    this.downloadFile(dataUrl, filename);
  }

  /**
   * 导出为 JPEG 格式
   */
  static exportAsJPEG(canvas: HTMLCanvasElement, filename: string, quality: number): void {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    this.downloadFile(dataUrl, filename);
  }

  /**
   * 根据配置导出
   */
  static export(canvas: HTMLCanvasElement, config: ExportConfig): string {
    const filename = this.generateFilename(config.format);
    const scaledCanvas = this.applyScale(canvas, config.scale);

    let dataUrl: string;

    if (config.format === 'png') {
      dataUrl = scaledCanvas.toDataURL('image/png');
    } else {
      dataUrl = scaledCanvas.toDataURL('image/jpeg', config.quality);
    }

    this.downloadFile(dataUrl, filename);

    // 清理临时 canvas
    if (scaledCanvas !== canvas) {
      scaledCanvas.remove();
    }

    return dataUrl;
  }

  /**
   * 生成文件名
   */
  static generateFilename(format: 'png' | 'jpeg'): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const timestamp = `${year}${month}${day}-${hours}${minutes}${seconds}`;
    return `image-card-${timestamp}.${format === 'jpeg' ? 'jpg' : 'png'}`;
  }

  /**
   * 下载文件
   */
  private static downloadFile(dataUrl: string, filename: string): void {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * 应用缩放比例
   */
  private static applyScale(canvas: HTMLCanvasElement, scale: number): HTMLCanvasElement {
    if (scale === 1) {
      return canvas;
    }

    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = canvas.width * scale;
    scaledCanvas.height = canvas.height * scale;

    const ctx = scaledCanvas.getContext('2d');
    if (!ctx) {
      return canvas;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);

    return scaledCanvas;
  }

  /**
   * 创建导出历史记录
   */
  static createHistoryItem(dataUrl: string, config: ExportConfig): ExportHistory {
    return {
      id: Date.now().toString(),
      filename: this.generateFilename(config.format),
      timestamp: Date.now(),
      dataUrl,
      config,
    };
  }

  /**
   * 重新下载历史记录
   */
  static redownloadHistory(item: ExportHistory): void {
    this.downloadFile(item.dataUrl, item.filename);
  }

  /**
   * 保存历史记录到 localStorage
   */
  static saveHistory(history: ExportHistory[]): void {
    try {
      // 只保存最近10条，每条限制大小
      const toSave = history.slice(0, 10).map(item => ({
        ...item,
        dataUrl: item.dataUrl.slice(0, 100000), // 限制 DataURL 大小
      }));
      localStorage.setItem('exportHistory', JSON.stringify(toSave));
    } catch (err) {
      console.warn('Failed to save export history:', err);
    }
  }

  /**
   * 从 localStorage 加载历史记录
   */
  static loadHistory(): ExportHistory[] {
    try {
      const saved = localStorage.getItem('exportHistory');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (err) {
      console.warn('Failed to load export history:', err);
    }
    return [];
  }
}
