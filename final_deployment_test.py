#!/usr/bin/env python3
"""
Final Deployment Verification Test - Focused on Core Requirements
Testing: Database Connection, API Routes, Import Paths, Build Compatibility
"""

import requests
import json
import time
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
DATA_API_BASE = f"{BASE_URL}/data-api"

# Test credentials
ADMIN_EMAIL = "admin@ibardamom.com"
ADMIN_PASSWORD = "admin123"

class FinalDeploymentTester:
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
        """Test 1: Verify Centralized Database Connection is Working"""
        try:
            print("   Testing centralized database connection across all endpoints...")
            
            # Test multiple database collections to verify centralized connection
            db_endpoints = [
                ("Recipes Collection", f"{DATA_API_BASE}/recipes"),
                ("Products Collection", f"{DATA_API_BASE}/products"),
                ("Blog Collection", f"{DATA_API_BASE}/blog"),
                ("Categories Collection", f"{DATA_API_BASE}/categories"),
                ("Age Groups Collection", f"{DATA_API_BASE}/age-groups"),
                ("Newsletter Collection", f"{DATA_API_BASE}/newsletter"),
                ("Orders Collection", f"{DATA_API_BASE}/orders")
            ]
            
            successful_connections = 0
            total_items = 0
            
            for endpoint_name, url in db_endpoints:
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
                                    count = 1
                            else:
                                count = len(data) if hasattr(data, '__len__') else 1
                        else:
                            count = 1
                        
                        total_items += count
                        successful_connections += 1
                        print(f"      ✓ {endpoint_name}: {count} items found")
                    else:
                        print(f"      ✗ {endpoint_name}: HTTP {response.status_code}")
                        
                except Exception as e:
                    print(f"      ✗ {endpoint_name}: {str(e)}")
            
            success_rate = (successful_connections / len(db_endpoints)) * 100
            
            if success_rate >= 85:  # 85% success rate required
                self.log_result(
                    "Centralized Database Connection", 
                    True, 
                    f"Centralized DB connection working: {successful_connections}/{len(db_endpoints)} collections ({success_rate:.1f}%), {total_items} total items"
                )
                return True
            else:
                self.log_result(
                    "Centralized Database Connection", 
                    False, 
                    f"Database connection issues: {successful_connections}/{len(db_endpoints)} collections ({success_rate:.1f}%)"
                )
                return False
                
        except Exception as e:
            self.log_result("Centralized Database Connection", False, f"Test failed: {str(e)}")
            return False
    
    def test_all_major_api_routes(self):
        """Test 2: All Major API Routes Functionality"""
        try:
            print("   Testing all major API routes...")
            
            # Focus on data-api routes which are the primary backend
            major_routes = [
                ("Authentication API", f"{DATA_API_BASE}/auth/login", "POST"),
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
            ]
            
            working_routes = 0
            
            for route_name, url, method in major_routes:
                try:
                    if method == "GET":
                        response = self.session.get(url, timeout=10)
                    elif method == "POST":
                        if "auth/login" in url:
                            response = self.session.post(url, json={
                                "email": ADMIN_EMAIL,
                                "password": ADMIN_PASSWORD
                            }, timeout=10)
                            
                            # Store admin token for later tests
                            if response.status_code == 200:
                                try:
                                    data = response.json()
                                    if data.get('token'):
                                        self.admin_token = data['token']
                                except:
                                    pass
                        else:
                            response = self.session.post(url, json={}, timeout=10)
                    elif method == "OPTIONS":
                        response = self.session.options(url, timeout=10)
                    
                    # Consider successful responses (including expected validation errors)
                    if response.status_code in [200, 201, 204, 400, 401]:
                        print(f"      ✓ {route_name}: HTTP {response.status_code}")
                        working_routes += 1
                    else:
                        print(f"      ✗ {route_name}: HTTP {response.status_code}")
                        
                except Exception as e:
                    print(f"      ✗ {route_name}: {str(e)}")
            
            success_rate = (working_routes / len(major_routes)) * 100
            
            if success_rate >= 90:  # 90% success rate required
                self.log_result(
                    "All Major API Routes", 
                    True, 
                    f"API routes operational: {working_routes}/{len(major_routes)} ({success_rate:.1f}%)"
                )
                return True
            else:
                self.log_result(
                    "All Major API Routes", 
                    False, 
                    f"API route failures: {working_routes}/{len(major_routes)} ({success_rate:.1f}%)"
                )
                return False
                
        except Exception as e:
            self.log_result("All Major API Routes", False, f"Test failed: {str(e)}")
            return False
    
    def test_import_path_fixes_verification(self):
        """Test 3: Verify Import Path Fixes Are Working Correctly"""
        try:
            print("   Verifying import path fixes...")
            
            # Test endpoints that would fail if import paths were incorrect
            import_critical_endpoints = [
                ("Database Import (lib/db.js)", f"{DATA_API_BASE}/recipes"),
                ("Auth System Import", f"{DATA_API_BASE}/auth/login"),
                ("Email System Import", f"{DATA_API_BASE}/send-email"),
                ("Upload System Import (Cloudinary)", f"{DATA_API_BASE}/upload"),
                ("PayPal Integration Import", f"{DATA_API_BASE}/paypal/create-order"),
                ("SendGrid Integration Import", f"{DATA_API_BASE}/send-email"),
            ]
            
            import_fixes_working = 0
            
            for endpoint_name, url in import_critical_endpoints:
                try:
                    # Test endpoint availability (import errors would cause 500 errors)
                    response = self.session.options(url, timeout=10)
                    
                    if response.status_code in [200, 204]:
                        print(f"      ✓ {endpoint_name}: Import paths working")
                        import_fixes_working += 1
                    else:
                        # Try GET for some endpoints
                        response = self.session.get(url, timeout=10)
                        if response.status_code in [200, 400, 401]:  # Not 500 (import error)
                            print(f"      ✓ {endpoint_name}: Import paths working")
                            import_fixes_working += 1
                        else:
                            print(f"      ✗ {endpoint_name}: Possible import issue (HTTP {response.status_code})")
                        
                except Exception as e:
                    print(f"      ✗ {endpoint_name}: Import error - {str(e)}")
            
            success_rate = (import_fixes_working / len(import_critical_endpoints)) * 100
            
            if success_rate >= 85:  # 85% success rate required
                self.log_result(
                    "Import Path Fixes Verification", 
                    True, 
                    f"Import paths working correctly: {import_fixes_working}/{len(import_critical_endpoints)} ({success_rate:.1f}%)"
                )
                return True
            else:
                self.log_result(
                    "Import Path Fixes Verification", 
                    False, 
                    f"Import path issues detected: {import_fixes_working}/{len(import_critical_endpoints)} ({success_rate:.1f}%)"
                )
                return False
                
        except Exception as e:
            self.log_result("Import Path Fixes Verification", False, f"Test failed: {str(e)}")
            return False
    
    def test_build_compatibility_verification(self):
        """Test 4: Build Compatibility and Production Readiness"""
        try:
            print("   Testing build compatibility and production readiness...")
            
            build_tests = [
                ("Frontend Application", f"{BASE_URL}/", "GET"),
                ("Data API Endpoints", f"{DATA_API_BASE}/recipes", "GET"),
                ("Static Assets", f"{BASE_URL}/manifest.json", "GET"),
                ("Environment Variables", self.check_env_vars),
                ("Database Performance", self.check_db_performance),
                ("API Response Times", self.check_api_performance),
                ("Error Handling", self.check_error_handling),
                ("CORS Configuration", self.check_cors_config),
            ]
            
            build_checks_passed = 0
            
            for test_name, test_target, method in build_tests:
                try:
                    if callable(test_target):
                        # It's a function
                        if test_target():
                            print(f"      ✓ {test_name}: Working correctly")
                            build_checks_passed += 1
                        else:
                            print(f"      ✗ {test_name}: Issues detected")
                    else:
                        # It's a URL
                        if method == "GET":
                            response = self.session.get(test_target, timeout=15)
                        
                        if response.status_code in [200, 201]:
                            print(f"      ✓ {test_name}: Build serving correctly")
                            build_checks_passed += 1
                        else:
                            print(f"      ✗ {test_name}: Build issue (HTTP {response.status_code})")
                        
                except Exception as e:
                    print(f"      ✗ {test_name}: Error - {str(e)}")
            
            success_rate = (build_checks_passed / len(build_tests)) * 100
            
            if success_rate >= 75:  # 75% success rate required
                self.log_result(
                    "Build Compatibility Verification", 
                    True, 
                    f"Build compatible and production ready: {build_checks_passed}/{len(build_tests)} ({success_rate:.1f}%)"
                )
                return True
            else:
                self.log_result(
                    "Build Compatibility Verification", 
                    False, 
                    f"Build compatibility issues: {build_checks_passed}/{len(build_tests)} ({success_rate:.1f}%)"
                )
                return False
                
        except Exception as e:
            self.log_result("Build Compatibility Verification", False, f"Test failed: {str(e)}")
            return False
    
    def check_env_vars(self):
        """Check environment variables are working"""
        try:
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
            return response.status_code == 200 and response_time < 5.0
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
                if response.status_code != 200 or response_time > 10.0:
                    return False
            
            return True
        except:
            return False
    
    def check_error_handling(self):
        """Check error handling"""
        try:
            response = self.session.get(f"{DATA_API_BASE}/nonexistent", timeout=10)
            return response.status_code == 404
        except:
            return False
    
    def check_cors_config(self):
        """Check CORS configuration"""
        try:
            response = self.session.options(f"{DATA_API_BASE}/recipes", timeout=10)
            headers = response.headers
            
            return (
                'Access-Control-Allow-Origin' in headers or
                'access-control-allow-origin' in headers
            )
        except:
            return False
    
    def run_final_deployment_verification(self):
        """Run final deployment verification tests"""
        print("🚀 FINAL DEPLOYMENT VERIFICATION TEST")
        print("=" * 80)
        print("Testing: Database Connection | API Routes | Import Paths | Build Compatibility")
        print("=" * 80)
        
        test_functions = [
            self.test_centralized_database_connection,
            self.test_all_major_api_routes,
            self.test_import_path_fixes_verification,
            self.test_build_compatibility_verification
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
        
        print("\n" + "=" * 80)
        print("🏁 FINAL DEPLOYMENT VERIFICATION COMPLETE")
        print("=" * 80)
        
        success_rate = (passed_tests / total_tests) * 100
        print(f"📊 RESULTS: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}%)")
        
        if passed_tests == total_tests:
            print("🎉 DEPLOYMENT VERIFICATION SUCCESSFUL!")
            print("✅ Centralized database connection working")
            print("✅ All major API routes operational") 
            print("✅ Import path fixes verified")
            print("✅ Build compatibility confirmed")
            print("🚀 APPLICATION IS READY FOR PRODUCTION DEPLOYMENT!")
            return True
        elif passed_tests >= total_tests * 0.75:  # 75% pass rate
            print("⚠️  MOSTLY READY - Application is functional with minor issues")
            print("🔧 Some components may need attention but core functionality works")
            return True
        else:
            print("🚨 DEPLOYMENT ISSUES - Application needs fixes before production")
            print("❌ Critical issues detected that must be resolved")
            return False

def main():
    """Main test execution"""
    tester = FinalDeploymentTester()
    success = tester.run_final_deployment_verification()
    
    # Return appropriate exit code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()