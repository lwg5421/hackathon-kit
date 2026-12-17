@echo off
rem Starts the local server and opens the browser. Close this window to stop it.
cd /d "%~dp0"
python -X utf8 server\server.py
pause
