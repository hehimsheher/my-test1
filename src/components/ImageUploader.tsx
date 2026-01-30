import { useCallback, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { ImageProcessor } from '../modules/ImageProcessor';
import './ImageUploader.css';

export function ImageUploader() {
  const { state, dispatch } = useAppContext();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileSelect = useCallback(
    async (file: File) => {
      setError('');
      setIsLoading(true);

      // 验证文件
      const validation = ImageProcessor.validateFile(file);
      if (!validation.isValid) {
        setError(validation.error || '文件验证失败');
        setIsLoading(false);
        return;
      }

      try {
        // 加载图片
        const img = await ImageProcessor.loadImage(file);
        const dimensions = ImageProcessor.getOptimalDimensions(img);
        const url = ImageProcessor.createImageUrl(file);

        // 更新状态
        dispatch({
          type: 'SET_IMAGE',
          payload: { file, url, dimensions },
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : '图片加载失败');
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch]
  );

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleClearImage = () => {
    if (state.image.url) {
      ImageProcessor.revokeImageUrl(state.image.url);
    }
    dispatch({ type: 'CLEAR_IMAGE' });
    setError('');
  };

  return (
    <div className="image-uploader">
      <h3>图片上传</h3>

      {!state.image.url ? (
        <div
          className={`upload-area ${isDragging ? 'dragging' : ''} ${error ? 'error' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <input
            type="file"
            id="image-input"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileInputChange}
            className="file-input"
            disabled={isLoading}
          />
          <label htmlFor="image-input" className="upload-label">
            {isLoading ? (
              <span className="loading-text">加载中...</span>
            ) : (
              <>
                <svg className="upload-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span className="upload-text">
                  点击选择图片或拖拽图片到此处
                </span>
                <span className="upload-hint">
                  支持 JPG、PNG、WEBP 格式，最大 10MB
                </span>
              </>
            )}
          </label>
        </div>
      ) : (
        <div className="image-preview">
          <img src={state.image.url} alt="预览" className="preview-image" />
          <div className="image-info">
            <span className="image-name">{state.image.file?.name}</span>
            <span className="image-dimensions">
              {state.image.dimensions.width} × {state.image.dimensions.height}
            </span>
          </div>
          <div className="image-actions">
            <label htmlFor="image-input-replace" className="btn btn-secondary">
              更换图片
            </label>
            <input
              type="file"
              id="image-input-replace"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileInputChange}
              className="file-input"
            />
            <button onClick={handleClearImage} className="btn btn-danger">
              删除图片
            </button>
          </div>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
