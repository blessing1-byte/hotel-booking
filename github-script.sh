#!/bin/bash
echo "enter your commit message"
read message 
git add .
git commit -m "$message"
git push origin main 
