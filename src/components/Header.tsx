import './Header.css';

export function Header() {
  return (
    <header className="app-header">
      <div className="header-content">
        <h1 className="app-title">
          <span className="title-icon">🖼️</span>
          图片字幕生成器
        </h1>
        <p className="app-description">
          为您的图片添加精美的字幕，轻松创建分享卡片
        </p>
      </div>
    </header>
  );
}
