# ChefAI

ChefAI 是一个结合图片识别、对话推荐与菜谱检索的智能美食助手项目。  
用户可以上传食材图片，或者直接输入“今天吃什么”“这些菜可以做什么”等问题，系统会结合当前食材、口味偏好和上下文，给出菜谱建议与参考图片。

## Preview

把项目截图放到 `docs/images/` 目录后，GitHub 首页会直接展示。

推荐文件名：

- `docs/images/home.png`
- `docs/images/chat.png`
- `docs/images/upload.png`

示例：

![Home](docs/images/home.png)
![Chat](docs/images/chat.png)
![Chat](docs/images/chat2.png)
![Upload](docs/images/upload.png)

如果你暂时还没有截图，可以先保留这个结构，后面把图片替换进去即可。

## Features

- 图片上传识别食材
- 基于食材和偏好的菜谱推荐
- 多轮对话上下文记忆
- 流式输出 AI 回复
- 菜品参考图展示
- 历史会话恢复
- 新会话快速重置
- 外链失败图片自动隐藏，保证界面整洁

## Tech Stack

### Frontend

- Vite
- TypeScript
- DOMPurify
- Marked
- 原生 DOM 渲染

### Backend

- FastAPI
- LangChain
- LangGraph
- Tavily Search
- SQLite
- Alibaba Cloud OSS

## Project Structure

```text
.
├─ app/                  # FastAPI 后端、Agent、接口、数据模型
├─ cl_frontend/          # Vite 前端项目
├─ docs/images/          # README 演示截图目录
├─ notebooks/            # 实验 / 学习用 Notebook
├─ .env
├─ pyproject.toml
└─ README.md
```

## Run Locally

### 1. Start Backend

先准备 Python 虚拟环境并配置 `.env`。

常见环境变量：

- `DASHSCOPE_BASE_URL`
- `DASHSCOPE_API_KEY`
- `OSS_BUCKET`
- `OSS_ENDPOINT`

启动命令：

```bash
.venv\Scripts\python -m app.main
```

默认后端地址：

```text
http://127.0.0.1:8001
```

### 2. Start Frontend

```bash
cd cl_frontend
npm install
npm run dev
```

生产构建：

```bash
npm run build
```

## Resume-style Summary

你可以直接把这段改成简历项目描述：

> 基于 FastAPI、LangChain、LangGraph 与 Vite/TypeScript 实现智能美食助手，支持食材图片上传识别、多轮对话推荐、流式响应输出、历史会话恢复与菜谱图文展示，完成前后端联调与交互体验优化。

或者更工程化一点：

> 独立完成 AI 菜谱助手系统，设计并实现前后端分离架构，支持图片输入、多轮对话、实时流式渲染、历史会话恢复及异常图片自动隐藏，提升项目可用性与展示效果。

## Future Improvements

- 增加在线演示地址
- 增加 GIF 演示
- 优化 Prompt 与推荐结果结构化输出
- 增加测试与 CI
- 增加部署文档

## License

如果你准备开源，建议补充一个 License，例如 MIT。
