#!/bin/bash

# Clear app cache and force stop
DEVICE="R58NC53EG5M"
PACKAGE="com.live.luplive"

echo "Force stopping app..."
adb -s $DEVICE shell am force-stop $PACKAGE

echo "Clearing app cache..."
adb -s $DEVICE shell pm clear $PACKAGE

echo "Reinstalling APK..."
adb -s $DEVICE install -r LupLiveas/app/build/outputs/apk/debug/app-debug.apk

echo "Done! App cache cleared and APK reinstalled."
