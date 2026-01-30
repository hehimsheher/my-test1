import type { CaptionStyle, StylePreset } from '../types';

export const STYLE_PRESETS: Record<StylePreset, CaptionStyle> = {
  minimal: {
    font: {
      family: 'Inter, system-ui, sans-serif',
      size: 28,
      weight: 400,
    },
    color: '#ffffff',
    backgroundColor: {
      type: 'solid',
      value: '#1a1a1a',
    },
    alignment: 'center',
    shadow: {
      enabled: false,
      color: '#000000',
      blur: 0,
      offsetX: 0,
      offsetY: 0,
    },
    padding: {
      top: 20,
      bottom: 20,
      left: 24,
      right: 24,
    },
    spacing: {
      lineHeight: 1.5,
      letterSpacing: 0,
    },
  },
  bold: {
    font: {
      family: 'Inter, system-ui, sans-serif',
      size: 36,
      weight: 700,
    },
    color: '#ffffff',
    backgroundColor: {
      type: 'solid',
      value: '#2563eb',
    },
    alignment: 'center',
    shadow: {
      enabled: true,
      color: '#000000',
      blur: 8,
      offsetX: 0,
      offsetY: 4,
    },
    padding: {
      top: 28,
      bottom: 28,
      left: 32,
      right: 32,
    },
    spacing: {
      lineHeight: 1.3,
      letterSpacing: 0,
    },
  },
  elegant: {
    font: {
      family: 'Georgia, serif',
      size: 30,
      weight: 400,
    },
    color: '#1a1a1a',
    backgroundColor: {
      type: 'solid',
      value: '#f5f5f5',
    },
    alignment: 'center',
    shadow: {
      enabled: false,
      color: '#000000',
      blur: 0,
      offsetX: 0,
      offsetY: 0,
    },
    padding: {
      top: 24,
      bottom: 24,
      left: 32,
      right: 32,
    },
    spacing: {
      lineHeight: 1.6,
      letterSpacing: 0.5,
    },
  },
  gradient: {
    font: {
      family: 'Inter, system-ui, sans-serif',
      size: 32,
      weight: 600,
    },
    color: '#ffffff',
    backgroundColor: {
      type: 'gradient',
      value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    alignment: 'center',
    shadow: {
      enabled: true,
      color: 'rgba(0, 0, 0, 0.3)',
      blur: 12,
      offsetX: 0,
      offsetY: 4,
    },
    padding: {
      top: 24,
      bottom: 24,
      left: 32,
      right: 32,
    },
    spacing: {
      lineHeight: 1.4,
      letterSpacing: 0,
    },
  },
};

export const FONT_FAMILIES = [
  { value: 'Inter, system-ui, sans-serif', label: 'Inter (无衬线)' },
  { value: 'Georgia, serif', label: 'Georgia (衬线)' },
  { value: '"Courier New", monospace', label: 'Courier New (等宽)' },
];

export const FONT_WEIGHTS = [
  { value: 300, label: '细体' },
  { value: 400, label: '常规' },
  { value: 500, label: '中等' },
  { value: 600, label: '半粗' },
  { value: 700, label: '粗体' },
];

export const ALIGNMENTS = [
  { value: 'left', label: '左对齐' },
  { value: 'center', label: '居中' },
  { value: 'right', label: '右对齐' },
];
