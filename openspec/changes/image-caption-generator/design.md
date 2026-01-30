## Context

图片字幕生成器是一个全新的纯前端 Web 应用，用于创建带字幕的图片卡片。该应用面向内容创作者、社交媒体用户和教育工作者，使他们能够快速创建美观的图文内容。

**当前状态**：
- 项目从零开始，无现有代码基础
- 无需后端服务，完全在浏览器端运行
- 需要支持现代浏览器（Chrome、Firefox、Safari、Edge）

**约束条件**：
- 必须在浏览器端完成所有图片处理（无服务器端处理）
- 文件大小限制 10MB（浏览器性能考虑）
- 支持常见图片格式：JPG、PNG、WEBP
- 需要实时预览和响应式交互

**利益相关者**：
- 最终用户：需要简单易用的界面
- 开发团队：需要清晰的代码架构和可维护性

## Goals / Non-Goals

**Goals:**
- 创建一个直观、易用的图片字幕生成器界面
- 实现高性能的实时预览功能（60fps）
- 支持灵活的字幕样式自定义
- 生成高质量的导出图片（保持原图分辨率）
- 确保跨浏览器兼容性
- 提供良好的用户体验（加载状态、错误提示、操作反馈）

**Non-Goals:**
- 不支持视频文件处理
- 不提供云存储或分享功能（仅本地导出）
- 不支持多语言（初期仅中文）
- 不需要用户账户系统
- 不支持协作编辑
- 不提供图片滤镜或高级编辑功能（如裁剪、旋转）

## Decisions

### 1. 技术栈选择

**选择 React + TypeScript + Vite**

**理由**：
- React 提供组件化架构，便于状态管理和 UI 构建
- TypeScript 提供类型安全，减少运行时错误
- Vite 提供快速的开发体验和优化的生产构建
- 生态丰富，易于集成所需库

**替代方案**：
- Vue 3：同样优秀，但团队更熟悉 React 生态
- Svelte：性能更好，但生态相对较小
- 纯原生 JS：无构建依赖，但开发效率低且难以维护

### 2. 图片渲染方案

**选择 HTML5 Canvas API**

**理由**：
- 浏览器原生支持，无需外部依赖
- 性能优秀，支持实时预览
- 完全控制像素级渲染
- 支持导出为多种格式（PNG/JPEG）
- 学习曲线平缓，文档完善

**替代方案**：
- html-to-image：API 更简单，但性能较差且依赖 DOM 快照
- fabric.js：功能强大但过于重量级（200KB+）
- SVG + foreignObject：灵活性高但兼容性问题

**为什么不选择 html-to-image**：
- html-to-image 在处理复杂样式时可能不稳定
- Canvas 提供更可预测的渲染结果
- 最终导出质量更易控制

### 3. 状态管理方案

**选择 React Context + useReducer**

**理由**：
- 应用规模适中，不需要 Redux/MobX 等重型方案
- Context API 原生支持，无需额外依赖
- useReducer 提供可预测的状态更新
- 易于测试和调试

**状态结构**：
```typescript
interface AppState {
  image: {
    file: File | null;
    url: string;
    dimensions: { width: number; height: number };
  };
  caption: {
    text: string;
    style: CaptionStyle;
  };
  preview: {
    isRendering: boolean;
    scale: number;
  };
}
```

**替代方案**：
- Redux Toolkit：功能强大但过度设计
- Zustand：更轻量，但 Context 已足够
- Jotai/Recoil：原子化状态适合复杂场景，当前不需要

### 4. 实时预览优化策略

**选择防抖 + requestAnimationFrame**

**理由**：
- 防抖减少不必要的重渲染（用户快速输入时）
- requestAnimationFrame 确保 60fps 流畅预览
- 避免阻塞 UI 线程

**实现方案**：
```typescript
const debouncedRender = useMemo(
  () => debounce((config) => {
    requestAnimationFrame(() => {
      renderCanvas(config);
    });
  }, 16), // ~60fps
  []
);
```

**替代方案**：
- 节流（throttle）：可能丢失用户最终输入
- Web Worker：增加复杂度，Canvas 必须在主线程

### 5. 导出功能实现

**选择 Canvas.toDataURL() + 动态创建 <a> 标签**

**理由**：
- 浏览器原生支持，无需服务器
- 支持多种格式和自定义质量
- 实现简单，兼容性好

**质量设置**：
```typescript
canvas.toDataURL('image/jpeg', quality); // quality: 0.5-1.0
canvas.toDataURL('image/png'); // 无损
```

**替代方案**：
- Canvas.toBlob()：异步 API，更适合大文件，但实现稍复杂
- File System Access API：兼容性有限（仅 Chrome）

### 6. 样式自定义架构

**选择预设主题 + 自定义选项**

**理由**：
- 预设主题降低用户学习成本
- 自定义选项满足高级用户需求
- 主题可序列化为 JSON，方便保存和分享

**样式对象结构**：
```typescript
interface CaptionStyle {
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
```

### 7. 文本换行算法

**选择基于 Canvas 的测量 + 断行算法**

**理由**：
- Canvas.measureText() 提供精确的文本宽度
- 可以在合适位置断行（避免单词中间）
- 支持中英文混合文本

**算法逻辑**：
1. 按字符遍历文本
2. 使用 measureText() 计算累积宽度
3. 超过最大宽度时在合适位置断行
4. 中文：任意字符断行
5. 英文：在空格或连字符处断行

**替代方案**：
- CSS 自动换行：无法在 Canvas 中精确控制
- 固定字符数断行：不考虑字体和字符宽度差异

## Architecture

### 组件结构

```
App
├── Header (应用标题和说明)
├── Main
│   ├── LeftPanel (控制面板)
│   │   ├── ImageUploader (图片上传)
│   │   ├── CaptionEditor (文本输入)
│   │   ├── StyleEditor (样式控制)
│   │   │   ├── FontSelector
│   │   │   ├── ColorPicker
│   │   │   ├── AlignmentSelector
│   │   │   └── BackgroundEditor
│   │   └── ExportControls (导出设置)
│   └── RightPanel (预览区域)
│       ├── CanvasPreview (Canvas 预览)
│       └── ZoomControls (缩放控制)
└── Footer (版权信息)
```

### 核心模块

**1. ImageProcessor（图片处理模块）**
```typescript
class ImageProcessor {
  static validateFile(file: File): ValidationResult;
  static loadImage(file: File): Promise<HTMLImageElement>;
  static getOptimalDimensions(img: HTMLImageElement): Dimensions;
}
```

**2. CaptionRenderer（字幕渲染模块）**
```typescript
class CaptionRenderer {
  render(
    ctx: CanvasRenderingContext2D,
    text: string,
    style: CaptionStyle,
    bounds: Rect
  ): void;

  private measureText(
    text: string,
    font: string
  ): TextMetrics;

  private wrapText(
    text: string,
    maxWidth: number
  ): string[];
}
```

**3. ExportService（导出服务模块）**
```typescript
class ExportService {
  static exportAsPNG(
    canvas: HTMLCanvasElement,
    filename: string
  ): void;

  static exportAsJPEG(
    canvas: HTMLCanvasElement,
    filename: string,
    quality: number
  ): void;

  static generateFilename(): string;
}
```

**4. StylePresets（样式预设）**
```typescript
const STYLE_PRESETS: Record<string, CaptionStyle> = {
  minimal: { /* 简约风格 */ },
  bold: { /* 粗体风格 */ },
  elegant: { /* 优雅风格 */ },
  gradient: { /* 渐变风格 */ },
};
```

### 数据流

```
用户操作 → 组件事件 → State 更新 → Context 通知
                                              ↓
                              Canvas 组件重新渲染
                                              ↓
                              CaptionRenderer.render()
                                              ↓
                              更新预览显示
```

## Risks / Trade-offs

### 风险 1：大图片可能导致性能问题

**描述**：用户上传高分辨率图片（如 4K/8K）时，Canvas 渲染可能变慢。

**缓解措施**：
- 限制上传文件大小为 10MB
- 在预览时使用缩略图（降低分辨率）
- 导出时才使用原始分辨率
- 显示加载状态和进度提示

### 风险 2：跨浏览器兼容性问题

**描述**：不同浏览器的 Canvas 实现可能略有差异。

**缓解措施**：
- 使用标准 Canvas API，避免实验性功能
- 在主流浏览器中进行充分测试
- 提供 Polyfill（如需要）
- 在文档中明确支持的浏览器版本

### 风险 3：内存占用过高

**描述**：多个大图片对象可能占用大量内存，导致浏览器崩溃。

**缓解措施**：
- 及时释放不再使用的 Image 对象
- 限制同时缓存的图片数量
- 使用 Blob URL 而非 Base64（内存效率更高）
- 提供清除图片的明确操作

### 风险 4：文本渲染在不同操作系统的差异

**描述**：不同操作系统的字体渲染引擎不同，可能导致外观差异。

**缓解措施**：
- 使用 Web Safe 字体或 Google Fonts
- 提供字体回退机制
- 在导出时嵌入字体信息（转为路径或使用 base64）
- 文档说明可能的差异

### 权衡 1：实时预览 vs 性能

**选择**：使用防抖（debounce）而非即时渲染

**理由**：
- 即时渲染在用户快速输入时会导致卡顿
- 16ms 延迟（~60fps）用户几乎无感知
- 减少不必要的计算，提升整体性能

### 权衡 2：功能丰富度 vs 界面简洁

**选择**：提供预设主题 + 高级选项折叠面板

**理由**：
- 预设主题满足大多数用户需求
- 高级选项满足定制需求，但不干扰普通用户
- 保持主界面简洁易用

### 权衡 3：导出质量 vs 文件大小

**选择**：默认高质量（JPEG 90%），提供可调节选项

**理由**：
- 社交媒体分享需要高质量
- 高质量文件稍大，但现代网络可接受
- 给用户选择权，根据需求平衡

## Migration Plan

由于是全新应用，无需迁移。但需要考虑以下部署步骤：

**开发阶段**：
1. 搭建项目脚手架（Vite + React + TypeScript）
2. 实现核心组件和状态管理
3. 集成 Canvas 渲染逻辑
4. 实现导出功能
5. 添加样式和响应式布局
6. 编写单元测试和 E2E 测试
7. 性能优化和浏览器测试

**部署阶段**：
1. 构建生产版本（`npm run build`）
2. 部署到静态托管服务（Vercel/Netlify/GitHub Pages）
3. 配置 CDN（如需要）
4. 设置自定义域名
5. 配置 HTTPS（托管服务通常免费提供）

**回滚策略**：
- 使用 Git 标签管理版本
- 保留前一版本在托管平台上
- 如遇问题可快速回滚到上一版本

## Open Questions

1. **是否需要支持拖拽上传？**
   - 建议：支持，提升用户体验
   - 实现复杂度：低

2. **是否需要支持批量处理？**
   - 建议：暂不支持，属于高级功能
   - 可作为后续迭代考虑

3. **是否需要本地存储历史记录？**
   - 建议：使用 localStorage 保存最近 10 条
   - 实现简单，提升用户体验

4. **导出时是否需要添加水印？**
   - 建议：不添加，保持纯净
   - 可作为可选功能让用户选择

5. **是否需要提供预设模板（如 Instagram、Twitter 卡片尺寸）？**
   - 建议：提供常用尺寸预设
   - 提升用户便利性

6. **移动端适配策略？**
   - 建议：响应式设计，移动端可用但优先桌面体验
   - 移动端可作为后续优化重点
