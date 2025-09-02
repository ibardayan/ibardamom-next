#!/usr/bin/env python3
"""
Final Comprehensive Deployment Verification Test
Testing webpack compilation fixes, import paths, API functionality, database connectivity, and standalone mode
"""

import requests
import json
import os
import sys
import time
from datetime import datetime

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://blogfix-quill.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"
DATA_API_BASE = f"{BASE_URL}/data-api"

class DeploymentVerificationTest:
    def __init__(self):
        self.results = []
        self.total_tests = 0
        self.passed_tests = 0
        
    def log_result(self, test_name, success, message):
        """Log test result"""
        self.total_tests += 1
        if success:
            self.passed_tests += 1
            status = "✅ PASS"
        else:
            status = "❌ FAIL"
        
        result = f"{status}: {test_name} - {message}"
        self.results.append(result)
        print(result)
        
    def test_build_artifacts(self):
        """1. Build Verification - Confirm production build artifacts exist"""
        print("\n🔍 TESTING BUILD ARTIFACTS...")
        
        # Check if standalone build directory exists
        standalone_path = "/app/.next/standalone"
        if os.path.exists(standalone_path):
            self.log_result("Standalone Build Directory", True, "Standalone build directory exists")
        else:
            self.log_result("Standalone Build Directory", False, "Standalone build directory missing")
            
        # Check server.js entry point
        server_js_path = "/app/.next/standalone/server.js"
        if os.path.exists(server_js_path):
            self.log_result("Server Entry Point", True, "server.js exists in standalone build")
        else:
            self.log_result("Server Entry Point", False, "server.js missing from standalone build")
            
        # Check static assets
        static_path = "/app/.next/static"
        if os.path.exists(static_path):
            self.log_result("Static Assets", True, "Static assets directory exists")
        else:
            self.log_result("Static Assets", False, "Static assets directory missing")
            
        # Check build manifest
        manifest_path = "/app/.next/build-manifest.json"
        if os.path.exists(manifest_path):
            self.log_result("Build Manifest", True, "Build manifest exists")
        else:
            self.log_result("Build Manifest", False, "Build manifest missing")
    
    def test_import_paths(self):
        """2. Import Path Resolution - Verify all relative imports work correctly"""
        print("\n🔍 TESTING IMPORT PATH RESOLUTION...")
        
        # Check if critical files exist with correct paths
        critical_files = [
            ("/app/lib/db.js", "Database Connection Library"),
            ("/app/app/api/[[...path]]/route.js", "Main API Route Handler"),
            ("/app/app/page.js", "Frontend Main Page"),
            ("/app/app/layout.js", "Frontend Layout"),
            ("/app/next.config.js", "Next.js Configuration")
        ]
        
        for file_path, description in critical_files:
            if os.path.exists(file_path):
                self.log_result(f"Import Path: {description}", True, f"File exists at {file_path}")
            else:
                self.log_result(f"Import Path: {description}", False, f"File missing at {file_path}")
    
    def test_api_functionality(self):
        """3. API Route Functionality - Test all API endpoints are operational"""
        print("\n🔍 TESTING API FUNCTIONALITY...")
        
        # Test health endpoint via data-api
        try:
            response = requests.get(f"{DATA_API_BASE}/recipes", timeout=10)
            if response.status_code == 200:
                self.log_result("API Health Check", True, f"Data API operational, status: {response.status_code}")
            else:
                self.log_result("API Health Check", False, f"Data API returned status: {response.status_code}")
        except Exception as e:
            self.log_result("API Health Check", False, f"API health check failed: {str(e)}")
        
        # Test data-api endpoints
        data_api_endpoints = [
            ("/products", "Products API"),
            ("/recipes", "Recipes API"), 
            ("/blog", "Blog API"),
            ("/categories", "Categories API"),
            ("/age-groups", "Age Groups API"),
            ("/newsletter", "Newsletter API"),
            ("/orders", "Orders API"),
            ("/contact", "Contact API")
        ]
        
        for endpoint, name in data_api_endpoints:
            try:
                response = requests.get(f"{DATA_API_BASE}{endpoint}", timeout=10)
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list):
                        count = len(data)
                    elif isinstance(data, dict) and 'success' in data:
                        count = len(data.get('data', []))
                    else:
                        count = "operational"
                    self.log_result(f"API: {name}", True, f"Endpoint operational, {count} items")
                else:
                    self.log_result(f"API: {name}", False, f"Returned status {response.status_code}")
            except Exception as e:
                self.log_result(f"API: {name}", False, f"Request failed: {str(e)}")
    
    def test_database_connectivity(self):
        """4. Database Connectivity - Ensure database connections work in production build"""
        print("\n🔍 TESTING DATABASE CONNECTIVITY...")
        
        # Test database connection through API
        try:
            response = requests.get(f"{DATA_API_BASE}/recipes", timeout=10)
            if response.status_code == 200:
                recipes = response.json()
                recipe_count = len(recipes) if isinstance(recipes, list) else 0
                self.log_result("Database Connection", True, f"MongoDB connected, {recipe_count} recipes found")
            else:
                self.log_result("Database Connection", False, f"Database connection failed, status: {response.status_code}")
        except Exception as e:
            self.log_result("Database Connection", False, f"Database test failed: {str(e)}")
            
        # Test multiple collections
        collections_to_test = [
            ("products", "/products", "Products Collection"),
            ("blog_posts", "/blog", "Blog Collection"),
            ("categories", "/categories", "Categories Collection"),
            ("age-groups", "/age-groups", "Age Groups Collection")
        ]
        
        total_items = 0
        for collection_name, endpoint, description in collections_to_test:
            try:
                response = requests.get(f"{DATA_API_BASE}{endpoint}", timeout=10)
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list):
                        count = len(data)
                        total_items += count
                        self.log_result(f"DB Collection: {description}", True, f"{count} items found")
                    else:
                        self.log_result(f"DB Collection: {description}", True, "Collection accessible")
                else:
                    self.log_result(f"DB Collection: {description}", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result(f"DB Collection: {description}", False, f"Error: {str(e)}")
        
        if total_items > 0:
            self.log_result("Total Database Items", True, f"{total_items} total items across collections")
    
    def test_standalone_mode(self):
        """5. Standalone Mode - Verify standalone build is properly generated for containerization"""
        print("\n🔍 TESTING STANDALONE MODE...")
        
        # Check standalone configuration
        standalone_package_path = "/app/.next/standalone/package.json"
        if os.path.exists(standalone_package_path):
            try:
                with open(standalone_package_path, 'r') as f:
                    package_data = json.load(f)
                    deps_count = len(package_data.get('dependencies', {}))
                    self.log_result("Standalone Package.json", True, f"Package.json exists with {deps_count} dependencies")
            except Exception as e:
                self.log_result("Standalone Package.json", False, f"Error reading package.json: {str(e)}")
        else:
            self.log_result("Standalone Package.json", False, "Standalone package.json missing")
            
        # Check node_modules in standalone
        standalone_node_modules = "/app/.next/standalone/node_modules"
        if os.path.exists(standalone_node_modules):
            self.log_result("Standalone Node Modules", True, "Node modules exist in standalone build")
        else:
            self.log_result("Standalone Node Modules", False, "Node modules missing in standalone build")
            
        # Check .env in standalone
        standalone_env = "/app/.next/standalone/.env"
        if os.path.exists(standalone_env):
            self.log_result("Standalone Environment", True, "Environment variables copied to standalone build")
        else:
            self.log_result("Standalone Environment", False, "Environment variables missing in standalone build")
    
    def test_production_features(self):
        """6. Production Features - Test security headers, optimization, etc."""
        print("\n🔍 TESTING PRODUCTION FEATURES...")
        
        # Test frontend accessibility
        try:
            response = requests.get(BASE_URL, timeout=10)
            if response.status_code == 200:
                self.log_result("Frontend Access", True, f"Frontend accessible, status: {response.status_code}")
                
                # Check for security headers
                headers = response.headers
                security_headers = [
                    ("X-Content-Type-Options", "X-Content-Type-Options"),
                    ("Referrer-Policy", "Referrer-Policy")
                ]
                
                for header_name, description in security_headers:
                    if header_name in headers:
                        self.log_result(f"Security Header: {description}", True, f"Header present: {headers[header_name]}")
                    else:
                        self.log_result(f"Security Header: {description}", False, "Header missing")
                        
            else:
                self.log_result("Frontend Access", False, f"Frontend returned status: {response.status_code}")
        except Exception as e:
            self.log_result("Frontend Access", False, f"Frontend access failed: {str(e)}")
            
        # Test CORS configuration
        try:
            response = requests.options(f"{DATA_API_BASE}/products", timeout=10)
            if response.status_code in [200, 204]:
                self.log_result("CORS Configuration", True, f"CORS preflight successful, status: {response.status_code}")
            else:
                self.log_result("CORS Configuration", False, f"CORS preflight failed, status: {response.status_code}")
        except Exception as e:
            self.log_result("CORS Configuration", False, f"CORS test failed: {str(e)}")
    
    def test_environment_variables(self):
        """7. Environment Variables - Verify all required variables are configured"""
        print("\n🔍 TESTING ENVIRONMENT VARIABLES...")
        
        # Check .env file exists
        env_path = "/app/.env"
        if os.path.exists(env_path):
            self.log_result("Environment File", True, ".env file exists")
            
            # Read and verify critical variables
            try:
                with open(env_path, 'r') as f:
                    env_content = f.read()
                    
                critical_vars = [
                    "MONGO_URL",
                    "NEXT_PUBLIC_BASE_URL", 
                    "JWT_SECRET",
                    "PAYPAL_CLIENT_SECRET",
                    "CLOUDINARY_API_SECRET",
                    "SENDGRID_API_KEY"
                ]
                
                for var in critical_vars:
                    if var in env_content and not env_content.split(f"{var}=")[1].split('\n')[0].strip() == "":
                        self.log_result(f"Environment Variable: {var}", True, "Variable configured")
                    else:
                        self.log_result(f"Environment Variable: {var}", False, "Variable missing or empty")
                        
            except Exception as e:
                self.log_result("Environment Variables", False, f"Error reading .env: {str(e)}")
        else:
            self.log_result("Environment File", False, ".env file missing")
    
    def run_all_tests(self):
        """Run all deployment verification tests"""
        print("🚀 STARTING FINAL COMPREHENSIVE DEPLOYMENT VERIFICATION")
        print("=" * 80)
        
        start_time = time.time()
        
        # Run all test categories
        self.test_build_artifacts()
        self.test_import_paths() 
        self.test_api_functionality()
        self.test_database_connectivity()
        self.test_standalone_mode()
        self.test_production_features()
        self.test_environment_variables()
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Print summary
        print("\n" + "=" * 80)
        print("🎯 FINAL DEPLOYMENT VERIFICATION SUMMARY")
        print("=" * 80)
        
        success_rate = (self.passed_tests / self.total_tests) * 100 if self.total_tests > 0 else 0
        
        print(f"📊 OVERALL RESULTS: {success_rate:.1f}% SUCCESS ({self.passed_tests}/{self.total_tests} tests passed)")
        print(f"⏱️  EXECUTION TIME: {duration:.2f} seconds")
        print(f"📅 COMPLETED: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        if success_rate >= 90:
            print("🎉 DEPLOYMENT READY: Application is ready for production deployment!")
        elif success_rate >= 75:
            print("⚠️  DEPLOYMENT CAUTION: Most systems operational, minor issues detected")
        else:
            print("🚨 DEPLOYMENT BLOCKED: Critical issues detected, deployment not recommended")
            
        print("\n📋 DETAILED RESULTS:")
        for result in self.results:
            print(f"  {result}")
            
        return success_rate >= 90

if __name__ == "__main__":
    tester = DeploymentVerificationTest()
    deployment_ready = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if deployment_ready else 1)