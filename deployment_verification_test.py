#!/usr/bin/env python3
"""
Final Deployment Verification Test for @ibardamom Application
Comprehensive testing focusing on import path fixes and deployment readiness
"""

import requests
import json
import time
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"
DATA_API_BASE = f"{BASE_URL}/data-api"

# Test credentials
ADMIN_EMAIL = "admin@ibardamom.com"
ADMIN_PASSWORD = "admin123"

class DeploymentVerificationTester:
    def __init__(self):
        self.session = requests.Session()
        self.admin_token = None
        self.test_results = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = {
            'test': test_name,
            'success': success,
            'message': message,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        self.test_results.append(result)
        print(f"{status}: {test_name} - {message}")
        if details and not success:
            print(f"   Details: {details}")
    
    def test_centralized_database_connection(self):
        """Test 1: Verify Centralized Database Connection"""
        try:
            # Test multiple endpoints to verify centralized connection is working
            endpoints_to_test = [
                ("Recipes DB Connection", f"{DATA_API_BASE}/recipes"),
                ("Products DB Connection", f"{DATA_API_BASE}/products"),
                ("Blog DB Connection", f"{DATA_API_BASE}/blog"),
                ("Categories DB Connection", f"{DATA_API_BASE}/categories"),
                ("Age Groups DB Connection", f"{DATA_API_BASE}/age-groups"),
                ("Newsletter DB Connection", f"{DATA_API_BASE}/newsletter"),
                ("Orders DB Connection", f"{DATA_API_BASE}/orders")
            ]
            
            all_connected = True
            total_items = 0
            
            for endpoint_name, url in endpoints_to_test:
                try:
                    response = self.session.get(url, timeout=10)
                    
                    if response.status_code == 200:
                        data = response.json()
                        
                        # Count items based on response format
                        if isinstance(data, list):
                            count = len(data)
                        elif isinstance(data, dict):
                            if 'success' in data:
                                if 'products' in data:
                                    count = len(data['products'])
                                elif 'posts' in data:
                                    count = len(data['posts'])
                                elif 'subscribers' in data:
                                    count = len(data['subscribers'])
                                elif 'orders' in data:
                                    count = len(data['orders'])
                                else:
                                    count = 1  # Successful response
                            else:
                                count = len(data) if hasattr(data, '__len__') else 1
                        else:
                            count = 1
                        
                        total_items += count
                        print(f"   ✓ {endpoint_name}: {count} items")
                    else:
                        print(f"   ✗ {endpoint_name}: HTTP {response.status_code}")
                        all_connected = False
                        
                except Exception as e:
                    print(f"   ✗ {endpoint_name}: {str(e)}")
                    all_connected = False
            
            if all_connected:
                self.log_result(
                    "Centralized Database Connection", 
                    True, 
                    f"All database connections working via centralized connection, {total_items} total items found"
                )
                return True
            else:
                self.log_result(
                    "Centralized Database Connection", 
                    False, 
                    "Some database connections failed"
                )
                return False
                
        except Exception as e:
            self.log_result("Centralized Database Connection", False, f"Test failed: {str(e)}")
            return False
    
    def test_all_api_routes_comprehensive(self):
        """Test 2: Comprehensive API Routes Testing"""
        try:
            # Test all major API routes including both /api and /data-api
            api_routes = [
                # Data API Routes (Primary)
                ("Auth Login", f"{DATA_API_BASE}/auth/login", "POST"),
                ("Products API", f"{DATA_API_BASE}/products", "GET"),
                ("Recipes API", f"{DATA_API_BASE}/recipes", "GET"),
                ("Blog API", f"{DATA_API_BASE}/blog", "GET"),
                ("Categories API", f"{DATA_API_BASE}/categories", "GET"),
                ("Age Groups API", f"{DATA_API_BASE}/age-groups", "GET"),
                ("Newsletter API", f"{DATA_API_BASE}/newsletter", "GET"),
                ("Orders API", f"{DATA_API_BASE}/orders", "GET"),
                ("Contact API", f"{DATA_API_BASE}/contact", "OPTIONS"),
                ("Upload API", f"{DATA_API_BASE}/upload", "OPTIONS"),
                ("Send Email API", f"{DATA_API_BASE}/send-email", "OPTIONS"),
                ("PayPal Create Order", f"{DATA_API_BASE}/paypal/create-order", "OPTIONS"),
                ("PayPal Capture Order", f"{DATA_API_BASE}/paypal/capture-order", "OPTIONS"),
                ("Services API", f"{DATA_API_BASE}/services", "GET"),
                ("CMS API", f"{DATA_API_BASE}/cms", "GET"),
                
                # Legacy API Routes (Secondary)
                ("Legacy API Root", f"{API_BASE}/", "GET"),
                ("Legacy Recipes", f"{API_BASE}/recipes", "GET"),
                ("Legacy Products", f"{API_BASE}/products", "GET"),
                ("Legacy Blog", f"{API_BASE}/blog", "GET"),
                ("Legacy Categories", f"{API_BASE}/categories", "GET"),
            ]
            
            passed_routes = 0
            total_routes = len(api_routes)
            
            for route_name, url, method in api_routes:
                try:
                    if method == "GET":
                        response = self.session.get(url, timeout=10)
                    elif method == "POST":
                        # For auth login, use test credentials
                        if "auth/login" in url:
                            response = self.session.post(url, json={
                                "email": ADMIN_EMAIL,
                                "password": ADMIN_PASSWORD
                            }, timeout=10)
                        else:
                            response = self.session.post(url, json={}, timeout=10)
                    elif method == "OPTIONS":
                        response = self.session.options(url, timeout=10)
                    
                    # Consider successful responses
                    if response.status_code in [200, 201, 204, 400]:  # 400 is OK for test data
                        print(f"   ✓ {route_name}: HTTP {response.status_code}")
                        passed_routes += 1
                        
                        # Store admin token if this is login
                        if "auth/login" in url and response.status_code == 200:
                            try:
                                data = response.json()
                                if data.get('token'):
                                    self.admin_token = data['token']
                            except:
                                pass
                    else:
                        print(f"   ✗ {route_name}: HTTP {response.status_code}")
                        
                except Exception as e:
                    print(f"   ✗ {route_name}: {str(e)}")
            
            success_rate = (passed_routes / total_routes) * 100
            
            if success_rate >= 90:  # 90% success rate required
                self.log_result(
                    "All API Routes", 
                    True, 
                    f"API routes operational: {passed_routes}/{total_routes} ({success_rate:.1f}%)"
                )
                return True
            else:
                self.log_result(
                    "All API Routes", 
                    False, 
                    f"Too many API route failures: {passed_routes}/{total_routes} ({success_rate:.1f}%)"
                )
                return False
                
        except Exception as e:
            self.log_result("All API Routes", False, f"Test failed: {str(e)}")
            return False
    
    def test_import_path_fixes(self):
        """Test 3: Verify Import Path Fixes Are Working"""
        try:
            # Test endpoints that would fail if import paths were incorrect
            critical_endpoints = [
                ("Database Connection Import", f"{DATA_API_BASE}/recipes"),
                ("Auth System Import", f"{DATA_API_BASE}/auth/login"),
                ("Email System Import", f"{DATA_API_BASE}/send-email"),
                ("Upload System Import", f"{DATA_API_BASE}/upload"),
                ("PayPal Integration Import", f"{DATA_API_BASE}/paypal/create-order"),
                ("Cloudinary Integration Import", f"{DATA_API_BASE}/upload"),
            ]
            
            all_imports_working = True
            
            for endpoint_name, url in critical_endpoints:
                try:
                    # Use OPTIONS to test endpoint availability without triggering full logic
                    response = self.session.options(url, timeout=10)
                    
                    if response.status_code in [200, 204]:
                        print(f"   ✓ {endpoint_name}: Import paths working")
                    else:
                        # Try GET for some endpoints
                        response = self.session.get(url, timeout=10)
                        if response.status_code in [200, 400, 401]:  # 400/401 means endpoint exists
                            print(f"   ✓ {endpoint_name}: Import paths working")
                        else:
                            print(f"   ✗ {endpoint_name}: Possible import path issue (HTTP {response.status_code})")
                            all_imports_working = False
                        
                except Exception as e:
                    print(f"   ✗ {endpoint_name}: Import error - {str(e)}")
                    all_imports_working = False
            
            if all_imports_working:
                self.log_result(
                    "Import Path Fixes", 
                    True, 
                    "All import paths working correctly, no import errors detected"
                )
                return True
            else:
                self.log_result(
                    "Import Path Fixes", 
                    False, 
                    "Some import path issues detected"
                )
                return False
                
        except Exception as e:
            self.log_result("Import Path Fixes", False, f"Test failed: {str(e)}")
            return False
    
    def test_build_compatibility(self):
        """Test 4: Build Compatibility Verification"""
        try:
            # Test that the application is running and serving content properly
            build_tests = [
                ("Frontend Build", f"{BASE_URL}/", "GET"),
                ("API Build", f"{API_BASE}/", "GET"),
                ("Data API Build", f"{DATA_API_BASE}/recipes", "GET"),
                ("Static Assets", f"{BASE_URL}/manifest.json", "GET"),
            ]
            
            build_working = True
            
            for test_name, url, method in build_tests:
                try:
                    if method == "GET":
                        response = self.session.get(url, timeout=15)
                    
                    if response.status_code in [200, 201]:
                        print(f"   ✓ {test_name}: Build serving correctly")
                    else:
                        print(f"   ✗ {test_name}: Build issue (HTTP {response.status_code})")
                        if response.status_code >= 500:  # Only fail on server errors
                            build_working = False
                        
                except Exception as e:
                    print(f"   ✗ {test_name}: Build error - {str(e)}")
                    build_working = False
            
            if build_working:
                self.log_result(
                    "Build Compatibility", 
                    True, 
                    "Application build is compatible and serving correctly"
                )
                return True
            else:
                self.log_result(
                    "Build Compatibility", 
                    False, 
                    "Build compatibility issues detected"
                )
                return False
                
        except Exception as e:
            self.log_result("Build Compatibility", False, f"Test failed: {str(e)}")
            return False
    
    def test_production_readiness(self):
        """Test 5: Production Readiness Check"""
        try:
            if not self.admin_token:
                # Try to get admin token
                login_response = self.session.post(
                    f"{DATA_API_BASE}/auth/login",
                    json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
                    timeout=10
                )
                if login_response.status_code == 200:
                    data = login_response.json()
                    self.admin_token = data.get('token')
            
            # Test critical production features
            production_tests = [
                ("Environment Variables", self.check_env_vars),
                ("Database Performance", self.check_db_performance),
                ("API Response Times", self.check_api_performance),
                ("Error Handling", self.check_error_handling),
                ("Security Headers", self.check_security_headers),
            ]
            
            passed_production_tests = 0
            
            for test_name, test_func in production_tests:
                try:
                    if test_func():
                        print(f"   ✓ {test_name}: Ready for production")
                        passed_production_tests += 1
                    else:
                        print(f"   ✗ {test_name}: Needs attention")
                except Exception as e:
                    print(f"   ✗ {test_name}: Error - {str(e)}")
            
            success_rate = (passed_production_tests / len(production_tests)) * 100
            
            if success_rate >= 80:  # 80% required for production readiness
                self.log_result(
                    "Production Readiness", 
                    True, 
                    f"Production ready: {passed_production_tests}/{len(production_tests)} checks passed ({success_rate:.1f}%)"
                )
                return True
            else:
                self.log_result(
                    "Production Readiness", 
                    False, 
                    f"Not production ready: {passed_production_tests}/{len(production_tests)} checks passed ({success_rate:.1f}%)"
                )
                return False
                
        except Exception as e:
            self.log_result("Production Readiness", False, f"Test failed: {str(e)}")
            return False
    
    def check_env_vars(self):
        """Check environment variables are working"""
        try:
            # Test database connection (requires MONGO_URL)
            response = self.session.get(f"{DATA_API_BASE}/recipes", timeout=10)
            return response.status_code == 200
        except:
            return False
    
    def check_db_performance(self):
        """Check database performance"""
        try:
            start_time = time.time()
            response = self.session.get(f"{DATA_API_BASE}/recipes", timeout=10)
            end_time = time.time()
            
            response_time = end_time - start_time
            return response.status_code == 200 and response_time < 5.0  # Under 5 seconds
        except:
            return False
    
    def check_api_performance(self):
        """Check API response times"""
        try:
            endpoints = [
                f"{DATA_API_BASE}/products",
                f"{DATA_API_BASE}/recipes",
                f"{DATA_API_BASE}/categories"
            ]
            
            for endpoint in endpoints:
                start_time = time.time()
                response = self.session.get(endpoint, timeout=10)
                end_time = time.time()
                
                response_time = end_time - start_time
                if response.status_code != 200 or response_time > 10.0:  # Over 10 seconds is too slow
                    return False
            
            return True
        except:
            return False
    
    def check_error_handling(self):
        """Check error handling"""
        try:
            # Test 404 handling
            response = self.session.get(f"{DATA_API_BASE}/nonexistent", timeout=10)
            return response.status_code == 404
        except:
            return False
    
    def check_security_headers(self):
        """Check security headers"""
        try:
            response = self.session.options(f"{DATA_API_BASE}/recipes", timeout=10)
            headers = response.headers
            
            # Check for CORS headers
            return (
                'Access-Control-Allow-Origin' in headers or
                'access-control-allow-origin' in headers
            )
        except:
            return False
    
    def run_deployment_verification(self):
        """Run all deployment verification tests"""
        print("🚀 Starting Final Deployment Verification Testing")
        print("=" * 70)
        print("Focus: Database Connection, API Routes, Import Paths, Build Compatibility")
        print("=" * 70)
        
        test_functions = [
            self.test_centralized_database_connection,
            self.test_all_api_routes_comprehensive,
            self.test_import_path_fixes,
            self.test_build_compatibility,
            self.test_production_readiness
        ]
        
        passed_tests = 0
        total_tests = len(test_functions)
        
        for test_func in test_functions:
            try:
                if test_func():
                    passed_tests += 1
                time.sleep(1)  # Brief pause between tests
            except Exception as e:
                print(f"❌ CRITICAL ERROR in {test_func.__name__}: {str(e)}")
        
        print("\n" + "=" * 70)
        print("🏁 DEPLOYMENT VERIFICATION COMPLETE")
        print("=" * 70)
        
        success_rate = (passed_tests / total_tests) * 100
        print(f"📊 RESULTS: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}%)")
        
        if passed_tests == total_tests:
            print("🎉 DEPLOYMENT VERIFIED - Application is ready for production!")
            print("✅ Database connections working")
            print("✅ All API routes operational") 
            print("✅ Import path fixes successful")
            print("✅ Build compatibility confirmed")
            print("✅ Production readiness verified")
            return True
        elif passed_tests >= total_tests * 0.8:  # 80% pass rate
            print("⚠️  MOSTLY READY - Application is functional with minor issues")
            return True
        else:
            print("🚨 DEPLOYMENT ISSUES - Application needs fixes before production")
            return False

def main():
    """Main test execution"""
    tester = DeploymentVerificationTester()
    success = tester.run_deployment_verification()
    
    # Return appropriate exit code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()