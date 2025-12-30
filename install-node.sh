#!/usr/bin/env bash
set -e

echo "Helper script to install Node (macOS). Choose one method:"
echo "1) Homebrew (recommended)"
echo "2) nvm (per-user)"
read -rp "Enter 1 or 2: " choice

if [[ "$choice" == "1" ]]; then
  if ! command -v brew >/dev/null 2>&1; then
    echo "Homebrew not found. Installing Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  fi
  echo "Installing Node via Homebrew..."
  brew install node
  echo "Node installed. Run 'node -v' and 'npm -v' to confirm."
elif [[ "$choice" == "2" ]]; then
  echo "Installing nvm..."
  curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.5/install.sh | bash
  echo "Please restart your terminal or source your shell profile, then run: nvm install --lts"
else
  echo "Invalid choice. Exiting."
  exit 1
fi

echo "After Node is installed run: npm install && npm run dev"
