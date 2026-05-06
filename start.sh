#!/bin/bash
# 启动脚本

echo "🎓 高考志愿填报专家智能体 - 启动中..."

# 激活虚拟环境（如果有）
# source venv/bin/activate

# 安装依赖（如果需要）
# pip install -r requirements.txt

# 初始化数据库（如果需要）
python -c "from db import init_db; init_db(); print('✅ 数据库初始化完成')" 2>/dev/null || echo "⚠️ 数据库初始化跳过"

# 启动后端
echo "🚀 启动后端服务..."
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
