#!/usr/bin/env bash
# ==============================================================================
# SRI LAKSHMI NARASIMHA MART - Localhost Full-Stack Runner
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

echo "======================================================================"
echo " Starting SRI LAKSHMI NARASIMHA MART"
echo " Modern Supermarket Management & Flipkart-Style Grocery E-Commerce"
echo "======================================================================"

# 1. Kill any existing processes on ports 5000 and 5173
echo "[1/3] Ensuring ports 5000 and 5173 are free..."
fuser -k 5000/tcp 2>/dev/null
fuser -k 5173/tcp 2>/dev/null
sleep 1

# 2. Launch Backend Server
echo "[2/3] Launching Node.js Express Backend on port 5000..."
cd "$BACKEND_DIR"
node server.js &
BACKEND_PID=$!

# Wait for backend to be ready
echo "Waiting for Backend API to become ready..."
for i in {1..15}; do
  if curl -s http://127.0.0.1:5000/api/health >/dev/null 2>&1; then
    echo " Backend API is ONLINE at http://localhost:5000/api"
    break
  fi
  sleep 1
done

# 3. Launch Frontend Dev Server
echo "[3/3] Launching Vite React Frontend on port 5173..."
cd "$FRONTEND_DIR"
npm run dev -- --host 0.0.0.0 --port 5173 &
FRONTEND_PID=$!

sleep 2

echo ""
echo "======================================================================"
echo " SRI LAKSHMI NARASIMHA MART IS RUNNING SUCCESSFULLY"
echo "======================================================================"
echo " Frontend Store:   http://localhost:5173"
echo " POS Billing:      http://localhost:5173/pos"
echo " Admin Dashboard:  http://localhost:5173/admin"
echo " Backend REST API: http://localhost:5000/api"
echo " Health Status:    http://localhost:5000/api/health"
echo "======================================================================"
echo " Default Demo Credentials:"
echo "   Super Admin:    username: superadmin   | password: password123"
echo "   Store Owner:    username: storeowner   | password: password123"
echo "   Billing Staff:  username: billingstaff | password: password123"
echo "   Cashier:        username: cashier      | password: password123"
echo "   Customer:       username: customer     | password: password123"
echo " (Tip: Use the 1-Click Role Switcher in the top navbar anytime!)"
echo " Press Ctrl+C to stop both servers."
echo "======================================================================"

trap "echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM

wait
