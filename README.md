# QT Human Scene（示例项目）

> 一个基于 Vite + React + Three.js + qt-human 的前端示例项目，用于渲染和交互式展示人物场景/模型。

简短说明：此项目使用 Three.js 及自定义着色器与渲染流程，包含粒子、景深、光照、体积光等效果，并使用 qt-human JSSDK 库快速集成了 LLM、TTS、ASR等服务。人物渲染方面只使用了 qt-human 提供的模型并未使用其内部渲染，[点击查看qt-human说明文档](https://www.npmjs.com/package/qt-human)

![演示GIF](https://ai.quantekeji.com/platform-api/uploads/gif/gif-1759204195285-erciyuan.gif)

## 主要特性

- 基于 Vite 与 React 的现代前端结构
- 使用 Three.js 进行 3D 渲染与场景控制（位于 `src/three`）
- 自定义 GLSL 着色器与多个渲染通道（bloom、dof、godray、tone mapping 等）
- 静态模型和贴图资源收纳在 `src/three/static` 和 `public`
- 使用 qt-human JSSDK 库快速集成数字人、LLM、TTS、ASR、人脸识别等服务

## 技术栈

- 框架：React
- 构建工具：Vite
- 数字人JSSDK: qt-human
- 3D：Three.js
- 着色器：GLSL
- 样式：SCSS/CSS

## 目录结构

- `src/` — 源代码
  - `main.jsx`、`App.jsx` — 应用入口与根组件
  - `components/` — UI 组件（如 `button`, `recorder`, `toolbar`）
  - `api/` — 与后端/模块相关的封装
  - `three/` — Three.js 相关代码与着色器
    - `shaders/` — GLSL 着色器
    - `static/` — glTF 模型与贴图
- `public/` — 静态资源（favicon、manifest、PWA 资源等）
- `package.json` / `vite.config.js` — 项目配置与依赖

（项目结构可能包含更多文件，以上为主要关注点）

## 准备工作

- Node.js >= 20
- 建议使用 yarn 或 pnpm 管理依赖

## 本地运行（开发模式）

1. 安装依赖

   yarn install

2. 启动开发服务器

   yarn dev

3. 在浏览器打开 Vite 提示的地址（默认通常为 `http://localhost:5173`）

## 打包与预览

- 构建生产包：

  yarn build

- 预览构建结果（局部静态服务器）：

  yarn preview

## 开发注意事项

- 3D 资源路径：模型与贴图位于 `src/three/static`，确保相对路径正确以便加载。
- 着色器：位于 `src/three/shaders`，编辑时需注意 GLSL 语法与性能。
- 如果需要录制或长按等交互行为，可查看 `src/hooks/useLongPress.ts`。

## 许可

本项目采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) 协议，  
仅供个人学习与研究使用，禁止商用，使用时请注明原始出处。

## 致谢

参考并受 Three.js、Vite 与相关开源示例启发。
