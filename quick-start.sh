#!/bin/bash

# SIM Companies MCP - Quick Start Script
# This script helps you verify the installation and get started

echo "════════════════════════════════════════════════════════════"
echo "  🎮 SIM Companies MCP Server - Quick Start"
echo "════════════════════════════════════════════════════════════"
echo ""

# Check Node.js
echo "1️⃣  Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "   ✅ Node.js is installed: $NODE_VERSION"
else
    echo "   ❌ Node.js is not installed!"
    echo "   Install from: https://nodejs.org/"
    exit 1
fi

# Check dependencies
echo ""
echo "2️⃣  Checking dependencies..."
if [ -d "node_modules" ]; then
    echo "   ✅ Dependencies are installed"
else
    echo "   ⚠️  Dependencies not found. Installing..."
    npm install
fi

# Test MCP server
echo ""
echo "3️⃣  Testing MCP server..."
node test-mcp.js
TEST_RESULT=$?

if [ $TEST_RESULT -eq 0 ]; then
    echo ""
    echo "   ✅ MCP server test passed!"
else
    echo ""
    echo "   ❌ MCP server test failed!"
    echo "   Check logs for errors."
    exit 1
fi

# Check Cursor config
echo ""
echo "4️⃣  Checking Cursor configuration..."
CURSOR_CONFIG="$HOME/Library/Application Support/Cursor/User/mcp.json"

if [ -f "$CURSOR_CONFIG" ]; then
    if grep -q "simcompanies" "$CURSOR_CONFIG"; then
        echo "   ✅ SIM Companies MCP is configured in Cursor"
    else
        echo "   ⚠️  SIM Companies MCP not found in Cursor config"
        echo "   Config file exists but missing simcompanies entry"
        echo ""
        echo "   Add this to $CURSOR_CONFIG:"
        echo '   "simcompanies": {'
        echo '     "command": "node",'
        echo '     "args": ["'$(pwd)'/src/index.js"]'
        echo '   }'
    fi
else
    echo "   ⚠️  Cursor MCP config not found"
    echo "   Expected at: $CURSOR_CONFIG"
    echo "   You may need to restart Cursor first"
fi

# Show next steps
echo ""
echo "════════════════════════════════════════════════════════════"
echo "  ✅ Setup Complete!"
echo "════════════════════════════════════════════════════════════"
echo ""
echo "📝 Next Steps:"
echo ""
echo "1. Restart Cursor completely (Cmd+Q, then reopen)"
echo ""
echo "2. Open a new Cursor chat and type:"
echo '   "Can you see the simcompanies MCP tools?"'
echo ""
echo "3. Start automation:"
echo '   "Start managing my SIM Companies account"'
echo '   "Username: your_email@example.com"'
echo '   "Password: your_password"'
echo ""
echo "4. Monitor status:"
echo '   "What is my company status?"'
echo '   "Take a screenshot of the game"'
echo ""
echo "════════════════════════════════════════════════════════════"
echo ""
echo "📚 Documentation:"
echo "   • README.md          - Project overview"
echo "   • SETUP_GUIDE.md     - Detailed setup instructions"
echo "   • PROJECT_SUMMARY.md - Complete feature list"
echo "   • INTEGRATION_GUIDE.md - Python bot integration"
echo ""
echo "🐛 Troubleshooting:"
echo "   • Logs: tail -f logs/activity.log"
echo "   • Errors: tail -f logs/error.log"
echo "   • Test: node test-mcp.js"
echo ""
echo "════════════════════════════════════════════════════════════"
echo "  🚀 Happy Automating!"
echo "════════════════════════════════════════════════════════════"
