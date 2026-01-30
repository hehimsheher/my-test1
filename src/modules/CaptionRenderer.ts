import type { CaptionStyle } from '../types';

export class CaptionRenderer {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('无法获取 Canvas 2D 上下文');
    }
    this.ctx = context;
  }

  render(
    image: HTMLImageElement,
    text: string,
    style: CaptionStyle
  ): void {
    const { width: imgWidth, height: imgHeight } = image;

    // 计算字幕
    this.ctx.font = `${style.font.weight} ${style.font.size}px ${style.font.family}`;
    const maxWidth = imgWidth - style.padding.left - style.padding.right;
    const lines = this.wrapText(text, maxWidth);
    const fontSize = style.font.size;
    const lineHeight = fontSize + 4; // 简化的行高

    let canvasHeight: number;

    if (lines.length === 1) {
      // 单行，全部在图片上
      canvasHeight = imgHeight;
    } else {
      // 多行：第一行在图片上，其余扩展
      const extendHeight = (lines.length - 1) * (style.font.size + 4);
      canvasHeight = imgHeight + extendHeight;
    }

    this.canvas.width = imgWidth;
    this.canvas.height = canvasHeight;

    // 清空并绘制原图
    this.ctx.clearRect(0, 0, imgWidth, canvasHeight);
    this.ctx.drawImage(image, 0, 0, imgWidth, imgHeight);

    // 绘制扩展区域背景（从原图底部截取，每行使用同一块区域）
    if (canvasHeight > imgHeight && lines.length > 1) {
      const lineHeight = style.font.size + 4;
      const remainingLines = lines.length - 1;

      // 从原图底部截取一小块区域（用于所有扩展行）
      const captureHeight = Math.min(50, imgHeight);
      const sourceY = imgHeight - captureHeight;

      // 每一行都用这一块图片拉伸填充
      for (let i = 0; i < remainingLines; i++) {
        const rowHeight = lineHeight;
        const rowY = imgHeight + (i * lineHeight);

        this.ctx.save();
        this.ctx.drawImage(
          image,
          0, sourceY, imgWidth, captureHeight,
          0, rowY, imgWidth, rowHeight
        );
        this.ctx.restore();
      }
    }

    // 绘制字幕背景（半透明）
    if (style.backgroundColor.type !== 'transparent') {
      const bgHeight = style.font.size + 6; // 背景高度
      if (lines.length === 1) {
        // 单行背景
        const bgY = imgHeight - bgHeight;
        this.drawSemiTransparentBg(0, bgY, imgWidth, bgHeight, style);
      } else {
        // 多行背景
        // 第一行背景（在图片上）
        const firstLineBgY = imgHeight - bgHeight;
        this.drawSemiTransparentBg(0, firstLineBgY, imgWidth, bgHeight, style);

        // 第二行及以后背景（在扩展区域）
        const remainingBgHeight = (lines.length - 1) * bgHeight;
        this.drawSemiTransparentBg(0, imgHeight, imgWidth, remainingBgHeight, style);
      }
    }

    // 绘制文字
    if (text.trim()) {
      this.drawText(lines, style, imgWidth, imgHeight, maxWidth, lineHeight);
    }
  }

  private drawSemiTransparentBg(x: number, y: number, width: number, height: number, style: CaptionStyle): void {
    const bg = style.backgroundColor;
    this.ctx.save();

    if (bg.type === 'solid') {
      this.ctx.fillStyle = this.hexToRgba(bg.value, 0.3);
    } else if (bg.type === 'gradient') {
      const gradient = this.ctx.createLinearGradient(x, y, x + width, y + height);
      const matches = bg.value.match(/#[a-fA-F0-9]{6}/gi);
      if (matches && matches.length >= 2) {
        gradient.addColorStop(0, this.hexToRgba(matches[0], 0.3));
        gradient.addColorStop(1, this.hexToRgba(matches[1], 0.3));
      } else {
        gradient.addColorStop(0, this.hexToRgba('#667eea', 0.3));
        gradient.addColorStop(1, this.hexToRgba('#764ba2', 0.3));
      }
      this.ctx.fillStyle = gradient;
    }

    this.ctx.fillRect(x, y, width, height);
    this.ctx.restore();
  }

  private hexToRgba(hex: string, alpha: number): string {
    hex = hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  private drawText(
    lines: string[],
    style: CaptionStyle,
    imgWidth: number,
    imgHeight: number,
    maxWidth: number,
    lineHeight: number
  ): void {
    this.ctx.font = `${style.font.weight} ${style.font.size}px ${style.font.family}`;
    this.ctx.textBaseline = 'top';

    let textX = style.padding.left;
    if (style.alignment === 'center') {
      textX = imgWidth / 2;
    } else if (style.alignment === 'right') {
      textX = imgWidth - style.padding.right;
    }

    if (style.shadow.enabled) {
      this.ctx.shadowColor = style.shadow.color;
      this.ctx.shadowBlur = style.shadow.blur;
      this.ctx.shadowOffsetX = style.shadow.offsetX;
      this.ctx.shadowOffsetY = style.shadow.offsetY;
    }

    this.ctx.fillStyle = style.color;

    if (lines.length === 1) {
      // 单行：文字底部对齐图片底部
      // textBaseline='top'，所以需要计算文字顶部位置
      const textY = imgHeight - style.font.size - 2;
      this.drawTextLine(lines[0], textX, textY, maxWidth, style.alignment);
    } else {
      // 多行：第一行在图片上，其余在扩展区域
      lines.forEach((line, index) => {
        // 第一行：imgHeight - fontSize，第二行：imgHeight + 2...
        const textY = imgHeight - style.font.size - 2 + (index * (style.font.size + 4));
        this.drawTextLine(line, textX, textY, maxWidth, style.alignment);
      });
    }

    this.ctx.shadowColor = 'transparent';
    this.ctx.shadowBlur = 0;
    this.ctx.shadowOffsetX = 0;
    this.ctx.shadowOffsetY = 0;
  }

  private drawTextLine(line: string, x: number, y: number, maxWidth: number, align: 'left' | 'center' | 'right'): void {
    if (align === 'center') {
      this.ctx.textAlign = 'center';
      this.ctx.fillText(line, x, y, maxWidth);
    } else if (align === 'right') {
      this.ctx.textAlign = 'right';
      this.ctx.fillText(line, x, y, maxWidth);
    } else {
      this.ctx.textAlign = 'left';
      this.ctx.fillText(line, x, y, maxWidth);
    }
  }

  private wrapText(text: string, maxWidth: number): string[] {
    const lines: string[] = [];
    const paragraphs = text.split('\n');

    for (const paragraph of paragraphs) {
      if (paragraph === '') {
        lines.push('');
        continue;
      }

      const words = this.splitWords(paragraph);
      let currentLine = '';

      for (const word of words) {
        const testLine = currentLine ? currentLine + word : word;
        const metrics = this.ctx.measureText(testLine);

        if (metrics.width > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }

      if (currentLine) {
        lines.push(currentLine);
      }
    }

    return lines;
  }

  private splitWords(text: string): string[] {
    const result: string[] = [];
    let currentWord = '';
    let inEnglish = false;

    for (const char of text) {
      const isEnglish = /[a-zA-Z0-9]/.test(char);
      const isSpace = char === ' ';

      if (isSpace) {
        if (currentWord) {
          result.push(currentWord);
          currentWord = '';
        }
        result.push(' ');
      } else if (isEnglish) {
        if (!inEnglish && currentWord) {
          result.push(currentWord);
          currentWord = '';
        }
        currentWord += char;
        inEnglish = true;
      } else {
        if (inEnglish && currentWord) {
          result.push(currentWord);
          currentWord = '';
        }
        currentWord += char;
        inEnglish = false;
      }
    }

    if (currentWord) {
      result.push(currentWord);
    }

    return result;
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }
}
