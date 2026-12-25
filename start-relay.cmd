@echo off
rem Starts the GridLight relay: the editor opens in Chrome, the projector in Edge.
node "%~dp0relay.js" %*
if errorlevel 1 pause
