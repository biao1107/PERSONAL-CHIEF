import os

from _distutils_hack import override
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import chat
from app.api.v1 import oss
from app.common.logger import setup_logging

# 鍒濆鍖栨棩蹇楅厤缃?
setup_logging()

app = FastAPI(
    title="Personal Chief API",
    description="绉佸帹",
    version="0.1.0"
)

# 1. 閰嶇疆璺ㄥ煙璧勬簮鍏变韩 (CORS)
# 鎻掍欢寮€鍙戜腑锛岀敱浜庤姹傛潵鑷祻瑙堝櫒鎵╁睍鐜锛屽繀椤绘纭厤缃?CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 鐢熶骇鐜寤鸿鎸囧畾鎻掍欢鐨?ID 鎴栧叿浣撳煙鍚?
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2.鎸傝浇璺敱
app.include_router(chat.router, prefix="/api/v1", tags=["瀵硅瘽"])
app.include_router(oss.router, prefix="/api/v1", tags=["鐢宠涓婁紶绛惧悕url"])

# 3.鎸傝浇鍓嶇璧勬簮
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

# 鍓嶇 fallback 璺敱 - 鍙鐞嗛潪 API 璇锋眰
@app.get("/{path:path}", include_in_schema=False)
async def serve_frontend(path: str):
    # 鎺掗櫎 API 璺緞
    if path.startswith("api/"):
        from fastapi.responses import JSONResponse
        return JSONResponse({"error": "Not Found"}, status_code=404)
    # 濡傛灉璇锋眰鐨勬槸闈欐€佹枃浠讹紝鐩存帴杩斿洖
    file_path = os.path.join(static_dir, path)
    if os.path.isfile(file_path):
        return FileResponse(file_path)
    # 鍚﹀垯杩斿洖 index.html锛圫PA fallback锛?
    index_path = os.path.join(static_dir, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "浣犵殑鐙绉佸帹涓婄嚎浜唦", "status": "ok"}

if __name__ == "__main__":
    import uvicorn
    # 鍚姩鍛戒护锛歱ython -m app.main
    uvicorn.run("app.main:app", host="127.0.0.1", port=8001, reload=True)
