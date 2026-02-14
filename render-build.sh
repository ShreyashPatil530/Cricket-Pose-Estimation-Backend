#!/usr/bin/env bash
# Exit on error
set -o errexit

npm install
pip install -r requirements.txt
