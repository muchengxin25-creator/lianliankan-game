@echo off
echo 正在修改PowerShell执行策略...
echo.
echo 请在弹出的窗口中点击"是"以允许修改执行策略
echo.
powershell -Command "Start-Process powershell -ArgumentList 'Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force' -Verb RunAs"
echo.
echo 执行策略已修改，现在可以运行 npm install 了
pause
