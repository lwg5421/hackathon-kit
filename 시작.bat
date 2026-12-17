@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 지원금 검토비서를 켜는 중이에요. 브라우저가 열리면 시작하세요.
python -X utf8 server\server.py
pause
