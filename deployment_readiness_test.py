#!/usr/bin/env python3
"""
COMPREHENSIVE DEPLOYMENT READINESS TEST
=====================================
Tests containerization and production build compatibility for the @ibardamom Next.js application.

Focus Areas:
1. Build Artifacts Verification
2. Standalone Mode Compatibility  
3. API Route Functionality
4. Database Connection
5. Environment Variable Handling
6. Resource Management
7. Docker Compatibility

This test identifies issues that could cause deployment failures in containerized Kubernetes environments.
"""

import requests
import json
import os
import subprocess
import time
import sys
from datetime import datetime

class DeploymentReadinessTest:
    def __init__(self):
        self.base_url = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://blogfix-quill.preview.emergentagent.com')
        self.api_url = f"{self.base_url}/api"
        self.data_api_url = f"{self.base_url}/data-api"
        self.test_results = []
        self.critical_failures = []
        self.warnings = []
        
        print("🚀 COMPREHENSIVE DEPLOYMENT READINESS TEST")
        print("=" * 60)
        print(f"Testing Environment: {self.base_url}")
        print(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 60)

    def log_result(self, test_name, success, details, critical=False):
        """Log test result with proper formatting"""
        status = "✅ PASS" if success else "❌ FAIL"
        if not success and critical:
            self.critical_failures.append(f"{test_name}: {details}")
        elif not success:
            self.warnings.append(f"{test_name}: {details}")
            
        self.test_results.append({
            'test': test_name,
            'success': success,
            'details': details,
            'critical': critical
        })
        print(f"{status} {test_name}")
        if details:
            print(f"    📋 {details}")

    def test_build_artifacts(self):
        """Test 1: Build Artifacts Verification"""
        print("\n🔧 TEST 1: BUILD ARTIFACTS VERIFICATION")
        print("-" * 40)
        
        try:
            # Check if .next directory exists (build artifacts)
            next_dir = "/app/.next"
            if os.path.exists(next_dir):
                # Check for standalone build
                standalone_dir = os.path.join(next_dir, "standalone")
                print(f"DEBUG: Checking standalone directory at: {standalone_dir}")
                print(f"DEBUG: Directory exists: {os.path.exists(standalone_dir)}")
                if os.path.exists(standalone_dir):
                    self.log_result("Standalone Build Directory", True, 
                                  f"Found standalone build at {standalone_dir}")
                    
                    # Check for server.js (standalone entry point)
                    server_js = os.path.join(standalone_dir, "server.js")
                    if os.path.exists(server_js):
                        self.log_result("Standalone Server Entry", True, 
                                      "server.js found in standalone build")
                    else:
                        self.log_result("Standalone Server Entry", False, 
                                      "server.js missing from standalone build", critical=True)
                else:
                    self.log_result("Standalone Build Directory", False, 
                                  "Standalone build directory not found", critical=True)
                
                # Check for static assets
                static_dir = os.path.join(next_dir, "static")
                if os.path.exists(static_dir):
                    self.log_result("Static Assets", True, "Static assets directory found")
                else:
                    self.log_result("Static Assets", False, "Static assets directory missing")
                    
            else:
                self.log_result("Build Artifacts", False, 
                              ".next directory not found - build may not have completed", critical=True)
                
        except Exception as e:
            self.log_result("Build Artifacts Check", False, f"Error checking build artifacts: {str(e)}", critical=True)

    def test_standalone_mode(self):
        """Test 2: Standalone Mode Verification"""
        print("\n🏗️ TEST 2: STANDALONE MODE VERIFICATION")
        print("-" * 40)
        
        try:
            # Check next.config.js for standalone output
            config_path = "/app/next.config.js"
            if os.path.exists(config_path):
                with open(config_path, 'r') as f:
                    config_content = f.read()
                    if "output: 'standalone'" in config_content:
                        self.log_result("Standalone Configuration", True, 
                                      "next.config.js configured for standalone output")
                    else:
                        self.log_result("Standalone Configuration", False, 
                                      "Standalone output not configured in next.config.js", critical=True)
            else:
                self.log_result("Next.js Configuration", False, 
                              "next.config.js not found", critical=True)
                
            # Check package.json for proper scripts
            package_path = "/app/package.json"
            if os.path.exists(package_path):
                with open(package_path, 'r') as f:
                    package_data = json.load(f)
                    scripts = package_data.get('scripts', {})
                    
                    if 'build' in scripts:
                        build_script = scripts['build']
                        if 'next build' in build_script:
                            self.log_result("Build Script", True, f"Build script: {build_script}")
                        else:
                            self.log_result("Build Script", False, "Invalid build script configuration")
                    else:
                        self.log_result("Build Script", False, "Build script missing from package.json")
                        
                    if 'start' in scripts:
                        start_script = scripts['start']
                        if 'next start' in start_script:
                            self.log_result("Start Script", True, f"Start script: {start_script}")
                        else:
                            self.log_result("Start Script", False, "Invalid start script configuration")
                    else:
                        self.log_result("Start Script", False, "Start script missing from package.json")
                        
        except Exception as e:
            self.log_result("Standalone Mode Check", False, f"Error checking standalone mode: {str(e)}", critical=True)

    def test_api_routes(self):
        """Test 3: API Route Functionality"""
        print("\n🌐 TEST 3: API ROUTE FUNCTIONALITY")
        print("-" * 40)
        
        # Test critical API endpoints
        api_endpoints = [
            ("/data-api/products", "Products API"),
            ("/data-api/recipes", "Recipes API"),
            ("/data-api/blog", "Blog API"),
            ("/data-api/categories", "Categories API"),
            ("/data-api/age-groups", "Age Groups API"),
            ("/data-api/newsletter", "Newsletter API"),
            ("/data-api/orders", "Orders API"),
            ("/data-api/contact", "Contact API"),
        ]
        
        successful_apis = 0
        total_apis = len(api_endpoints)
        
        for endpoint, name in api_endpoints:
            try:
                url = f"{self.base_url}{endpoint}"
                response = requests.get(url, timeout=10)
                
                if response.status_code == 200:
                    try:
                        data = response.json()
                        if isinstance(data, dict) and 'success' in data:
                            self.log_result(f"{name} Endpoint", True, 
                                          f"Status: {response.status_code}, Response format valid")
                            successful_apis += 1
                        else:
                            self.log_result(f"{name} Endpoint", True, 
                                          f"Status: {response.status_code}, Data returned")
                            successful_apis += 1
                    except json.JSONDecodeError:
                        self.log_result(f"{name} Endpoint", False, 
                                      f"Status: {response.status_code}, Invalid JSON response")
                else:
                    self.log_result(f"{name} Endpoint", False, 
                                  f"Status: {response.status_code}, Expected 200")
                    
            except requests.exceptions.RequestException as e:
                self.log_result(f"{name} Endpoint", False, 
                              f"Connection error: {str(e)}", critical=True)
        
        # Overall API health
        api_success_rate = (successful_apis / total_apis) * 100
        if api_success_rate >= 90:
            self.log_result("Overall API Health", True, 
                          f"{api_success_rate:.1f}% APIs operational ({successful_apis}/{total_apis})")
        elif api_success_rate >= 70:
            self.log_result("Overall API Health", False, 
                          f"{api_success_rate:.1f}% APIs operational ({successful_apis}/{total_apis}) - Below 90% threshold")
        else:
            self.log_result("Overall API Health", False, 
                          f"{api_success_rate:.1f}% APIs operational ({successful_apis}/{total_apis}) - Critical failure", critical=True)

    def test_database_connection(self):
        """Test 4: Database Connection"""
        print("\n🗄️ TEST 4: DATABASE CONNECTION")
        print("-" * 40)
        
        try:
            # Test database connectivity through API
            url = f"{self.base_url}/data-api/products"
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                try:
                    data = response.json()
                    if isinstance(data, dict) and data.get('success'):
                        products = data.get('products', [])
                        self.log_result("Database Connectivity", True, 
                                      f"Connected successfully, {len(products)} products found")
                        
                        # Test multiple collections
                        collections_test = [
                            ("/data-api/recipes", "recipes"),
                            ("/data-api/categories", "categories"),
                            ("/data-api/orders", "orders")
                        ]
                        
                        total_items = len(products)
                        for endpoint, collection in collections_test:
                            try:
                                coll_response = requests.get(f"{self.base_url}{endpoint}", timeout=5)
                                if coll_response.status_code == 200:
                                    coll_data = coll_response.json()
                                    if isinstance(coll_data, dict) and coll_data.get('success'):
                                        items = coll_data.get(collection, [])
                                        total_items += len(items)
                                        self.log_result(f"Database Collection: {collection}", True, 
                                                      f"{len(items)} items found")
                                    else:
                                        self.log_result(f"Database Collection: {collection}", False, 
                                                      "Invalid response format")
                                else:
                                    self.log_result(f"Database Collection: {collection}", False, 
                                                  f"HTTP {coll_response.status_code}")
                            except:
                                self.log_result(f"Database Collection: {collection}", False, 
                                              "Connection failed")
                        
                        self.log_result("Database Performance", True, 
                                      f"Total items across collections: {total_items}")
                    else:
                        self.log_result("Database Connectivity", False, 
                                      "API response indicates database connection issues", critical=True)
                except json.JSONDecodeError:
                    self.log_result("Database Connectivity", False, 
                                  "Invalid JSON response from database API", critical=True)
            else:
                self.log_result("Database Connectivity", False, 
                              f"Database API returned HTTP {response.status_code}", critical=True)
                
        except requests.exceptions.RequestException as e:
            self.log_result("Database Connectivity", False, 
                          f"Database connection test failed: {str(e)}", critical=True)

    def test_environment_variables(self):
        """Test 5: Environment Variable Handling"""
        print("\n🔧 TEST 5: ENVIRONMENT VARIABLE HANDLING")
        print("-" * 40)
        
        # Check critical environment variables
        critical_env_vars = [
            'MONGO_URL',
            'NEXT_PUBLIC_BASE_URL',
            'JWT_SECRET',
            'PAYPAL_CLIENT_SECRET',
            'CLOUDINARY_API_SECRET',
            'SENDGRID_API_KEY'
        ]
        
        public_env_vars = [
            'NEXT_PUBLIC_PAYPAL_CLIENT_ID',
            'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME'
        ]
        
        # Check if .env file exists
        env_file = "/app/.env"
        if os.path.exists(env_file):
            self.log_result("Environment File", True, ".env file found")
            
            # Read and validate environment variables
            with open(env_file, 'r') as f:
                env_content = f.read()
                
            missing_vars = []
            for var in critical_env_vars:
                if f"{var}=" in env_content:
                    # Check if variable has a value
                    for line in env_content.split('\n'):
                        if line.startswith(f"{var}=") and len(line.split('=', 1)) > 1:
                            value = line.split('=', 1)[1].strip()
                            if value and not value.startswith('#'):
                                self.log_result(f"Environment Variable: {var}", True, "Configured")
                                break
                    else:
                        missing_vars.append(var)
                        self.log_result(f"Environment Variable: {var}", False, "Empty or missing value")
                else:
                    missing_vars.append(var)
                    self.log_result(f"Environment Variable: {var}", False, "Not found in .env file")
            
            # Check public environment variables
            for var in public_env_vars:
                if f"{var}=" in env_content:
                    self.log_result(f"Public Environment Variable: {var}", True, "Configured")
                else:
                    self.log_result(f"Public Environment Variable: {var}", False, "Not found")
            
            if not missing_vars:
                self.log_result("Environment Configuration", True, "All critical environment variables configured")
            else:
                self.log_result("Environment Configuration", False, 
                              f"Missing critical variables: {', '.join(missing_vars)}", critical=True)
        else:
            self.log_result("Environment File", False, ".env file not found", critical=True)

    def test_resource_management(self):
        """Test 6: Resource Management"""
        print("\n💾 TEST 6: RESOURCE MANAGEMENT")
        print("-" * 40)
        
        try:
            # Check package.json for memory optimization
            package_path = "/app/package.json"
            if os.path.exists(package_path):
                with open(package_path, 'r') as f:
                    package_data = json.load(f)
                    
                scripts = package_data.get('scripts', {})
                
                # Check for memory optimization in build script
                build_script = scripts.get('build', '')
                if 'max-old-space-size' in build_script:
                    self.log_result("Build Memory Optimization", True, 
                                  f"Memory limit configured: {build_script}")
                else:
                    self.log_result("Build Memory Optimization", False, 
                                  "No memory optimization in build script")
                
                # Check for development memory optimization
                dev_script = scripts.get('dev', '')
                if 'max-old-space-size' in dev_script:
                    self.log_result("Dev Memory Optimization", True, 
                                  f"Dev memory limit: {dev_script}")
                else:
                    self.log_result("Dev Memory Optimization", False, 
                                  "No memory optimization in dev script")
            
            # Check next.config.js for resource optimizations
            config_path = "/app/next.config.js"
            if os.path.exists(config_path):
                with open(config_path, 'r') as f:
                    config_content = f.read()
                    
                optimizations = []
                if 'onDemandEntries' in config_content:
                    optimizations.append("On-demand entries")
                if 'splitChunks' in config_content:
                    optimizations.append("Code splitting")
                if 'removeConsole' in config_content:
                    optimizations.append("Console removal")
                if 'unoptimized: true' in config_content:
                    optimizations.append("Image optimization disabled")
                
                if optimizations:
                    self.log_result("Resource Optimizations", True, 
                                  f"Configured: {', '.join(optimizations)}")
                else:
                    self.log_result("Resource Optimizations", False, 
                                  "No resource optimizations found")
            
            # Check for node_modules size (indicator of dependency management)
            node_modules_path = "/app/node_modules"
            if os.path.exists(node_modules_path):
                try:
                    # Get approximate size
                    result = subprocess.run(['du', '-sh', node_modules_path], 
                                          capture_output=True, text=True, timeout=10)
                    if result.returncode == 0:
                        size = result.stdout.strip().split()[0]
                        self.log_result("Dependencies Size", True, 
                                      f"node_modules size: {size}")
                    else:
                        self.log_result("Dependencies Size", False, 
                                      "Could not determine node_modules size")
                except subprocess.TimeoutExpired:
                    self.log_result("Dependencies Size", False, 
                                  "Timeout checking node_modules size")
            else:
                self.log_result("Dependencies", False, 
                              "node_modules directory not found", critical=True)
                
        except Exception as e:
            self.log_result("Resource Management Check", False, 
                          f"Error checking resource management: {str(e)}")

    def test_docker_compatibility(self):
        """Test 7: Docker Compatibility"""
        print("\n🐳 TEST 7: DOCKER COMPATIBILITY")
        print("-" * 40)
        
        try:
            # Check for Dockerfile
            dockerfile_path = "/app/Dockerfile"
            if os.path.exists(dockerfile_path):
                with open(dockerfile_path, 'r') as f:
                    dockerfile_content = f.read()
                    
                self.log_result("Dockerfile Exists", True, "Dockerfile found")
                
                # Check for multi-stage build
                if 'FROM' in dockerfile_content and dockerfile_content.count('FROM') > 1:
                    self.log_result("Multi-stage Build", True, "Multi-stage Dockerfile detected")
                else:
                    self.log_result("Multi-stage Build", False, "Single-stage Dockerfile")
                
                # Check for Node.js base image
                if 'node:' in dockerfile_content.lower():
                    self.log_result("Node.js Base Image", True, "Node.js base image used")
                else:
                    self.log_result("Node.js Base Image", False, "Non-Node.js base image")
                
                # Check for standalone build usage
                if 'standalone' in dockerfile_content:
                    self.log_result("Standalone Build Usage", True, "Dockerfile uses standalone build")
                else:
                    self.log_result("Standalone Build Usage", False, "Dockerfile may not use standalone build")
                
                # Check for proper port exposure
                if 'EXPOSE' in dockerfile_content:
                    self.log_result("Port Configuration", True, "Port exposure configured")
                else:
                    self.log_result("Port Configuration", False, "No port exposure in Dockerfile")
                    
            else:
                self.log_result("Dockerfile", False, "Dockerfile not found")
            
            # Check for .dockerignore
            dockerignore_path = "/app/.dockerignore"
            if os.path.exists(dockerignore_path):
                self.log_result("Docker Ignore File", True, ".dockerignore found")
            else:
                self.log_result("Docker Ignore File", False, ".dockerignore not found")
            
            # Check for container-friendly configurations
            config_path = "/app/next.config.js"
            if os.path.exists(config_path):
                with open(config_path, 'r') as f:
                    config_content = f.read()
                    
                container_configs = []
                if 'hostname 0.0.0.0' in config_content or '0.0.0.0' in config_content:
                    container_configs.append("Bind to all interfaces")
                if 'serverComponentsExternalPackages' in config_content:
                    container_configs.append("External packages configuration")
                if 'esmExternals' in config_content:
                    container_configs.append("ESM externals handling")
                
                if container_configs:
                    self.log_result("Container Configurations", True, 
                                  f"Found: {', '.join(container_configs)}")
                else:
                    self.log_result("Container Configurations", False, 
                                  "No container-specific configurations found")
                    
        except Exception as e:
            self.log_result("Docker Compatibility Check", False, 
                          f"Error checking Docker compatibility: {str(e)}")

    def test_production_readiness(self):
        """Additional production readiness checks"""
        print("\n🎯 ADDITIONAL PRODUCTION READINESS CHECKS")
        print("-" * 40)
        
        try:
            # Test frontend accessibility
            response = requests.get(self.base_url, timeout=10)
            if response.status_code == 200:
                self.log_result("Frontend Accessibility", True, 
                              f"Frontend accessible (HTTP {response.status_code})")
                
                # Check for basic HTML structure
                if '<html' in response.text and '</html>' in response.text:
                    self.log_result("HTML Structure", True, "Valid HTML structure")
                else:
                    self.log_result("HTML Structure", False, "Invalid HTML structure")
            else:
                self.log_result("Frontend Accessibility", False, 
                              f"Frontend returned HTTP {response.status_code}", critical=True)
        
        except requests.exceptions.RequestException as e:
            self.log_result("Frontend Accessibility", False, 
                          f"Frontend not accessible: {str(e)}", critical=True)
        
        # Check for security headers (from next.config.js)
        try:
            response = requests.head(self.base_url, timeout=5)
            security_headers = [
                'X-Frame-Options',
                'X-Content-Type-Options',
                'Referrer-Policy'
            ]
            
            found_headers = []
            for header in security_headers:
                if header.lower() in [h.lower() for h in response.headers.keys()]:
                    found_headers.append(header)
            
            if found_headers:
                self.log_result("Security Headers", True, 
                              f"Found: {', '.join(found_headers)}")
            else:
                self.log_result("Security Headers", False, 
                              "No security headers detected")
                
        except:
            self.log_result("Security Headers", False, "Could not check security headers")

    def run_all_tests(self):
        """Run all deployment readiness tests"""
        print("Starting comprehensive deployment readiness testing...\n")
        
        # Run all test categories
        self.test_build_artifacts()
        self.test_standalone_mode()
        self.test_api_routes()
        self.test_database_connection()
        self.test_environment_variables()
        self.test_resource_management()
        self.test_docker_compatibility()
        self.test_production_readiness()
        
        # Generate summary
        self.generate_summary()

    def generate_summary(self):
        """Generate comprehensive test summary"""
        print("\n" + "=" * 60)
        print("🎯 DEPLOYMENT READINESS TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['success'])
        failed_tests = total_tests - passed_tests
        success_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0
        
        print(f"📊 OVERALL RESULTS:")
        print(f"   Total Tests: {total_tests}")
        print(f"   Passed: {passed_tests}")
        print(f"   Failed: {failed_tests}")
        print(f"   Success Rate: {success_rate:.1f}%")
        
        # Deployment readiness assessment
        if success_rate >= 95 and not self.critical_failures:
            deployment_status = "🟢 READY FOR PRODUCTION DEPLOYMENT"
            recommendation = "All critical systems operational. Deployment can proceed."
        elif success_rate >= 85 and len(self.critical_failures) <= 1:
            deployment_status = "🟡 DEPLOYMENT WITH CAUTION"
            recommendation = "Minor issues detected. Review warnings before deployment."
        else:
            deployment_status = "🔴 NOT READY FOR DEPLOYMENT"
            recommendation = "Critical issues must be resolved before deployment."
        
        print(f"\n🚀 DEPLOYMENT STATUS: {deployment_status}")
        print(f"📋 RECOMMENDATION: {recommendation}")
        
        # Critical failures
        if self.critical_failures:
            print(f"\n🚨 CRITICAL FAILURES ({len(self.critical_failures)}):")
            for i, failure in enumerate(self.critical_failures, 1):
                print(f"   {i}. {failure}")
        
        # Warnings
        if self.warnings:
            print(f"\n⚠️ WARNINGS ({len(self.warnings)}):")
            for i, warning in enumerate(self.warnings, 1):
                print(f"   {i}. {warning}")
        
        # Detailed results by category
        print(f"\n📋 DETAILED RESULTS BY CATEGORY:")
        categories = {
            'Build Artifacts': ['Build Artifacts', 'Standalone'],
            'API Functionality': ['API', 'Endpoint', 'Database'],
            'Configuration': ['Environment', 'Configuration'],
            'Resource Management': ['Memory', 'Resource', 'Dependencies'],
            'Docker Compatibility': ['Docker', 'Container'],
            'Production Readiness': ['Frontend', 'Security', 'HTML']
        }
        
        for category, keywords in categories.items():
            category_tests = [r for r in self.test_results 
                            if any(keyword in r['test'] for keyword in keywords)]
            if category_tests:
                category_passed = sum(1 for t in category_tests if t['success'])
                category_total = len(category_tests)
                category_rate = (category_passed / category_total) * 100
                status_icon = "✅" if category_rate == 100 else "⚠️" if category_rate >= 80 else "❌"
                print(f"   {status_icon} {category}: {category_passed}/{category_total} ({category_rate:.0f}%)")
        
        print("\n" + "=" * 60)
        print("🏁 DEPLOYMENT READINESS TEST COMPLETED")
        print("=" * 60)
        
        return success_rate >= 85 and len(self.critical_failures) <= 1

def main():
    """Main test execution"""
    tester = DeploymentReadinessTest()
    
    try:
        success = tester.run_all_tests()
        return 0 if success else 1
    except KeyboardInterrupt:
        print("\n\n⚠️ Test interrupted by user")
        return 1
    except Exception as e:
        print(f"\n\n❌ Test execution failed: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())