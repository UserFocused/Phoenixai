#!/bin/bash

# Phoenix Wealth Builder - Deployment Script
# This script helps deploy your app to Netlify + Supabase

set -e

echo "🚀 Phoenix Wealth Builder - Deployment Script"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_dependencies() {
    print_status "Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed"
        exit 1
    fi
    
    print_success "Dependencies check passed"
}

# Build the application
build_app() {
    print_status "Building application..."
    
    # Install dependencies
    npm ci
    
    # Run type check
    npm run type-check
    
    # Build the app
    npm run build
    
    print_success "Application built successfully"
}

# Deploy to Supabase
deploy_supabase() {
    print_status "Deploying to Supabase..."
    
    if ! command -v supabase &> /dev/null; then
        print_warning "Supabase CLI not found. Installing..."
        npm install -g supabase
    fi
    
    # Check if user is logged in
    if ! supabase status &> /dev/null; then
        print_warning "Please login to Supabase first:"
        echo "supabase login"
        echo "Then run this script again."
        exit 1
    fi
    
    # Deploy database schema
    print_status "Deploying database schema..."
    supabase db push
    
    # Deploy Edge Functions
    print_status "Deploying Edge Functions..."
    supabase functions deploy ai
    supabase functions deploy stripe-webhook
    supabase functions deploy teller-webhook
    supabase functions deploy referrals/claim
    supabase functions deploy leaderboard/daily
    supabase functions deploy monitoring
    
    print_success "Supabase deployment completed"
}

# Deploy to Netlify
deploy_netlify() {
    print_status "Deploying to Netlify..."
    
    if ! command -v netlify &> /dev/null; then
        print_warning "Netlify CLI not found. Installing..."
        npm install -g netlify-cli
    fi
    
    # Check if user is logged in
    if ! netlify status &> /dev/null; then
        print_warning "Please login to Netlify first:"
        echo "netlify login"
        echo "Then run this script again."
        exit 1
    fi
    
    # Deploy to Netlify
    netlify deploy --prod --dir=dist
    
    print_success "Netlify deployment completed"
}

# Main deployment function
main() {
    echo ""
    print_status "Starting deployment process..."
    
    # Check dependencies
    check_dependencies
    
    # Build the app
    build_app
    
    # Ask user which services to deploy
    echo ""
    echo "Which services would you like to deploy?"
    echo "1. Supabase (Backend)"
    echo "2. Netlify (Frontend)"
    echo "3. Both"
    echo "4. Exit"
    echo ""
    read -p "Enter your choice (1-4): " choice
    
    case $choice in
        1)
            deploy_supabase
            ;;
        2)
            deploy_netlify
            ;;
        3)
            deploy_supabase
            deploy_netlify
            ;;
        4)
            print_status "Exiting..."
            exit 0
            ;;
        *)
            print_error "Invalid choice. Please run the script again."
            exit 1
            ;;
    esac
    
    echo ""
    print_success "Deployment completed successfully!"
    echo ""
    print_status "Next steps:"
    echo "1. Configure environment variables in Netlify dashboard"
    echo "2. Set up CORS settings in Supabase dashboard"
    echo "3. Configure external service webhooks (Stripe, etc.)"
    echo "4. Test your deployed application"
    echo ""
    print_status "For detailed instructions, see NETLIFY_SUPABASE_SETUP.md"
}

# Run main function
main "$@"
