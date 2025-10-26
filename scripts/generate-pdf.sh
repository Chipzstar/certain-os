#!/bin/bash

# Script to convert Zoom Integration Technical Architecture to PDF
# Requires pandoc and a LaTeX engine (like texlive)

echo "Converting Zoom Integration Technical Architecture to PDF..."

# Check if pandoc is installed
if ! command -v pandoc &> /dev/null; then
    echo "Error: pandoc is not installed. Please install pandoc first."
    echo "On macOS: brew install pandoc"
    echo "On Ubuntu: sudo apt-get install pandoc"
    exit 1
fi

# Check if LaTeX is installed
if ! command -v pdflatex &> /dev/null; then
    echo "Error: LaTeX is not installed. Please install texlive first."
    echo "On macOS: brew install --cask mactex"
    echo "On Ubuntu: sudo apt-get install texlive-full"
    exit 1
fi

# Convert markdown to PDF
pandoc ZOOM_INTEGRATION_TECHNICAL_ARCHITECTURE.md \
    -o ZOOM_INTEGRATION_TECHNICAL_ARCHITECTURE.pdf \
    --pdf-engine=pdflatex \
    --variable geometry:margin=1in \
    --variable fontsize=11pt \
    --variable documentclass=article \
    --toc \
    --toc-depth=3 \
    --syntax-highlighting=pygments \
    --metadata title="CertainOS Zoom Integration - Technical Architecture" \
    --metadata author="CertainOS Development Team" \
    --metadata date="$(date +'%B %d, %Y')"

if [ $? -eq 0 ]; then
    echo "✅ PDF generated successfully: ZOOM_INTEGRATION_TECHNICAL_ARCHITECTURE.pdf"
    echo "📄 File size: $(du -h ZOOM_INTEGRATION_TECHNICAL_ARCHITECTURE.pdf | cut -f1)"
else
    echo "❌ Error generating PDF. Please check the error messages above."
    exit 1
fi
