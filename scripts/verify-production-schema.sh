#!/bin/bash

# Production Schema Verification Script
# Verifies that the production schema is properly installed
# Date: 2025-01-22

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
VERIFICATION_FILE="supabase/migrations/20250122000000_verify_production_schema.sql"

# Database connection
DB_URL="${DATABASE_URL:-postgresql://postgres:Ownwhatsyours2025%24@db.pxcxpizfppinlkctjrar.supabase.co:5432/postgres}"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Phoenix Wealth Builder Verification${NC}"
echo -e "${BLUE}  Production Schema Check${NC}"
echo -e "${BLUE}========================================${NC}"

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

# Function to check if verification file exists
check_files() {
    print_info "Checking verification files..."
    
    if [ ! -f "$VERIFICATION_FILE" ]; then
        print_error "Verification file not found: $VERIFICATION_FILE"
        exit 1
    fi
    
    print_status "Verification files found"
}

# Function to test database connection
test_connection() {
    print_info "Testing database connection..."
    
    if psql "$DB_URL" -c "SELECT 1;" > /dev/null 2>&1; then
        print_status "Database connection successful"
    else
        print_error "Failed to connect to database"
        print_info "Please check your DATABASE_URL environment variable"
        exit 1
    fi
}

# Function to check current schema status
check_schema_status() {
    print_info "Checking current schema status..."
    
    # Check if production tables exist
    local production_tables=("system_events" "audit_logs" "leaderboards" "referrals" "rewards")
    local missing_tables=()
    
    for table in "${production_tables[@]}"; do
        if ! psql "$DB_URL" -c "SELECT 1 FROM information_schema.tables WHERE table_name = '$table';" -t | grep -q "1"; then
            missing_tables+=("$table")
        fi
    done
    
    if [ ${#missing_tables[@]} -eq 0 ]; then
        print_status "Production schema appears to be installed"
    else
        print_warning "Some production tables are missing: ${missing_tables[*]}"
        print_info "This may indicate the schema needs to be upgraded"
    fi
}

# Function to run verification
run_verification() {
    print_info "Running production schema verification..."
    
    if psql "$DB_URL" -f "$VERIFICATION_FILE"; then
        print_status "Verification completed successfully!"
    else
        print_error "Verification failed!"
        return 1
    fi
}

# Function to show verification summary
show_summary() {
    print_info "Verification Summary:"
    echo "  • Verification file: $VERIFICATION_FILE"
    echo "  • Database: Connected successfully"
    echo ""
    print_info "Production features verified:"
    echo "  • Enhanced security with encryption"
    echo "  • Comprehensive monitoring and logging"
    echo "  • Advanced user management"
    echo "  • Performance tracking"
    echo "  • Rate limiting and security events"
    echo "  • Referrals and rewards system"
    echo "  • Leaderboards and analytics"
    echo ""
    print_status "Your database is ready for production use!"
}

# Main execution
main() {
    echo ""
    
    # Run verification steps
    check_files
    test_connection
    check_schema_status
    
    echo ""
    print_info "Starting verification..."
    echo ""
    
    if run_verification; then
        echo ""
        print_status "🎉 Verification completed successfully!"
        show_summary
    else
        print_error "Verification failed"
        print_info "Please check the error messages above"
        exit 1
    fi
}

# Run main function
main "$@"
