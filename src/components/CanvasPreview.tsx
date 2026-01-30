import { useEffect, useRef, useMemo, useCallback, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CaptionRenderer } from '../modules/CaptionRenderer';
import { ImageProcessor } from '../modules/ImageProcessor';
import './CanvasPreview.css';

// 防抖函数
function debounce<T extends (...args: any[]) => void>(func: T, wait: number): T {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return ((...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
}

export function CanvasPreview() {
  const { state, dispatch } = useAppContext();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);

  // 加载图片元素
  useEffect(() => {
    if (!state.image.url) {
      setImageElement(null);
      return;
    }

    let cancelled = false;

    ImageProcessor.loadImageFromUrl(state.image.url)
      .then(img => {
        if (!cancelled) {
          setImageElement(img);
        }
      })
      .catch(err => {
        console.error('Failed to load image for preview:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [state.image.url]);

  // 渲染函数
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageElement;

    if (!canvas || !img) {
      return;
    }

    dispatch({ type: 'SET_PREVIEW_RENDERING', payload: true });

    requestAnimationFrame(() => {
      try {
        const renderer = new CaptionRenderer(canvas);
        renderer.render(img, state.caption.text, state.caption.style);
      } catch (err) {
        console.error('Render error:', err);
      } finally {
        dispatch({ type: 'SET_PREVIEW_RENDERING', payload: false });
      }
    });
  }, [imageElement, state.caption.text, state.caption.style, dispatch]);

  // 防抖渲染（16ms ~ 60fps）
  const debouncedRender = useMemo(
    () => debounce(render, 16),
    [render]
  );

  // 当状态变化时触发渲染
  useEffect(() => {
    if (imageElement) {
      debouncedRender();
    }
  }, [imageElement, state.caption.text, state.caption.style, debouncedRender]);

  // 计算预览尺寸
  const previewStyle = useMemo(() => {
    if (!state.image.dimensions.width) {
      return {};
    }

    const maxWidth = 600;
    const maxHeight = 500;
    const imgWidth = state.image.dimensions.width;
    const imgHeight = state.image.dimensions.height;

    // 计算包含字幕的总高度
    const scale = Math.min(maxWidth / imgWidth, maxHeight / imgHeight, 1);

    return {
      width: `${imgWidth * scale * state.preview.scale}px`,
      height: 'auto',
    };
  }, [state.image.dimensions, state.preview.scale]);

  // 缩放控制
  const handleZoomIn = () => {
    dispatch({
      type: 'SET_PREVIEW_SCALE',
      payload: Math.min(state.preview.scale + 0.25, 3),
    });
  };

  const handleZoomOut = () => {
    dispatch({
      type: 'SET_PREVIEW_SCALE',
      payload: Math.max(state.preview.scale - 0.25, 0.5),
    });
  };

  const handleZoomReset = () => {
    dispatch({ type: 'SET_PREVIEW_SCALE', payload: 1 });
  };

  if (!state.image.url) {
    return (
      <div className="canvas-preview empty">
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ddd" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <p>上传图片开始创作</p>
        </div>
      </div>
    );
  }

  return (
    <div className="canvas-preview">
      <div className="preview-header">
        <h3>预览</h3>
        <div className="zoom-controls">
          <button onClick={handleZoomOut} className="zoom-btn" disabled={state.preview.scale <= 0.5}>
            −
          </button>
          <span className="zoom-level">{Math.round(state.preview.scale * 100)}%</span>
          <button onClick={handleZoomIn} className="zoom-btn" disabled={state.preview.scale >= 3}>
            +
          </button>
          <button onClick={handleZoomReset} className="zoom-btn reset">
            重置
          </button>
        </div>
      </div>

      <div className="preview-container">
        {state.preview.isRendering && (
          <div className="rendering-indicator">渲染中...</div>
        )}
        <canvas
          ref={canvasRef}
          style={previewStyle}
          className="preview-canvas"
        />
      </div>

      <div className="preview-info">
        <span>{state.image.dimensions.width} × {state.image.dimensions.height}</span>
        {state.caption.text && (
          <span> · {state.caption.text.length} 字符</span>
        )}
      </div>
    </div>
  );
}
