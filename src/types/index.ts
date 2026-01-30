// 图片相关类型
export interface ImageState {
  file: File | null;
  url: string;
  dimensions: {
    width: number;
    height: number;
  };
}

// 字幕样式类型
export interface CaptionStyle {
  font: {
    family: string;
    size: number;
    weight: number;
  };
  color: string;
  backgroundColor: {
    type: 'solid' | 'gradient' | 'transparent';
    value: string; // CSS color or gradient
  };
  alignment: 'left' | 'center' | 'right';
  shadow: {
    enabled: boolean;
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  padding: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  spacing: {
    lineHeight: number;
    letterSpacing: number;
  };
}

// 字幕状态类型
export interface CaptionState {
  text: string;
  style: CaptionStyle;
}

// 预览状态类型
export interface PreviewState {
  isRendering: boolean;
  scale: number;
}

// 导出配置类型
export interface ExportConfig {
  format: 'png' | 'jpeg';
  quality: number; // 0.5 - 1.0 for JPEG
  scale: number; // 0.5, 0.75, 1 (original), 1.5, 2
}

// 导出历史记录类型
export interface ExportHistory {
  id: string;
  filename: string;
  timestamp: number;
  dataUrl: string;
  config: ExportConfig;
}

// 全局应用状态类型
export interface AppState {
  image: ImageState;
  caption: CaptionState;
  preview: PreviewState;
  export: {
    config: ExportConfig;
    history: ExportHistory[];
    isExporting: boolean;
  };
}

// Action 类型
export type AppAction =
  | { type: 'SET_IMAGE'; payload: { file: File; url: string; dimensions: ImageState['dimensions'] } }
  | { type: 'CLEAR_IMAGE' }
  | { type: 'SET_CAPTION_TEXT'; payload: string }
  | { type: 'SET_CAPTION_STYLE'; payload: Partial<CaptionStyle> }
  | { type: 'SET_PREVIEW_RENDERING'; payload: boolean }
  | { type: 'SET_PREVIEW_SCALE'; payload: number }
  | { type: 'SET_EXPORT_FORMAT'; payload: 'png' | 'jpeg' }
  | { type: 'SET_EXPORT_QUALITY'; payload: number }
  | { type: 'SET_EXPORT_SCALE'; payload: number }
  | { type: 'ADD_EXPORT_HISTORY'; payload: ExportHistory }
  | { type: 'CLEAR_EXPORT_HISTORY' }
  | { type: 'SET_EXPORTING'; payload: boolean };

// 验证结果类型
export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// 尺寸类型
export interface Dimensions {
  width: number;
  height: number;
}

// 矩形区域类型
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// 样式预设类型
export type StylePreset = 'minimal' | 'bold' | 'elegant' | 'gradient';
