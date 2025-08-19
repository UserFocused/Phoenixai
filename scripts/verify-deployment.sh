#!/bin/bash

echo "🔍 Verifying Phoenix Wealth Builder deployment..."

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Function to test API endpoint
test_api_endpoint() {
    local url=$1
    local name=$2
    
    echo "Testing $name..."
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$response" = "200" ]; then
        echo -e "${GREEN}✅ $name is working${NC}"
    else
        echo -e "${RED}❌ $name returned status $response${NC}"
    fi
}

# Test Supabase connection
echo "Testing Supabase connection..."
if curl -s "https://your-project.supabase.co/rest/v1/" > /dev/null; then
    echo -e "${GREEN}✅ Supabase is accessible${NC}"
else
    echo -e "${RED}❌ Cannot access Supabase${NC}"
fi

# Test Edge Functions (if deployed)
if [ -n "$SUPABASE_URL" ]; then
    test_api_endpoint "$SUPABASE_URL/functions/v1/ai" "AI Edge Function"
    test_api_endpoint "$SUPABASE_URL/functions/v1/server" "Server Edge Function"
fi

echo "✅ Verification complete!"
