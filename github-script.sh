#!/bin/bash
echo "enter your commit message"
read message 

if [ -z "$message" ]; then
echo "commit messge cannot be empty"
exit 1

else 
git add . 
git commit -m "$message"
git push origin main 
fi
