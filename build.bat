@echo off
chcp 65001 >nul
echo 正在构建连连看游戏Windows版本...
echo.
npm run build:win
echo.
echo 构建完成！请查看dist目录。
pause
