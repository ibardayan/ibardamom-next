#!/usr/bin/env python3
"""
URGENT: Admin Panel 500 Error Investigation
Testing Agent - Backend API Testing Suite
Focus: Identifying root cause of 500 errors after AdminPanel.jsx changes
"""

import requests
import json
import sys
from datetime import datetime

# Use correct external URL from .env
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/data-api"
AUTH_API_BASE = f"{BASE_URL}/data-api/auth"

def print_test_header(test_name):
    print(f"\n{'='*60}")
    print(f"🧪 TESTING: {test_name}")
    print(f"{'='*60}")

def print_success(message):
    print(f"✅ {message}")

def print_error(message):
    print(f"❌ {message}")

def print_info(message):
    print(f"ℹ️  {message}")

def test_root_endpoint():
    """Test GET / - reported as returning 500 error"""
    print_test_header("GET / (Root Page)")
    
    try:
        response = requests.get(BASE_URL, timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            print_success("Root endpoint working correctly")
            # Check for large page data warning
            content_length = len(response.content)
            print_info(f"Page size: {content_length} bytes ({content_length/1024:.1f} KB)")
            
            if content_length > 128 * 1024:  # 128 KB threshold
                print_error(f"⚠️  Large page data warning: {content_length/1024:.1f} KB exceeds 128 KB threshold")
            
            return True
        elif response.status_code == 500:
            print_error("❌ CONFIRMED: Root endpoint returning 500 error")
            print_error(f"Response: {response.text[:500]}...")
            return False
        else:
            print_error(f"Root endpoint failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing root endpoint: {str(e)}")
        return False

def test_data_api_recipes():
    """Test GET /data-api/recipes - reported as returning 500 error"""
    print_test_header("GET /data-api/recipes")
    
    try:
        response = requests.get(f"{API_BASE}/recipes", timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            recipes = response.json()
            print_success(f"Recipes API working correctly - found {len(recipes)} recipes")
            return True
        elif response.status_code == 500:
            print_error("❌ CONFIRMED: /data-api/recipes returning 500 error")
            print_error(f"Response: {response.text[:500]}...")
            return False
        else:
            print_error(f"Recipes API failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing recipes API: {str(e)}")
        return False

def test_admin_authentication():
    """Test admin authentication - critical for admin panel"""
    print_test_header("POST /data-api/auth/login (Admin Authentication)")
    
    admin_credentials = {
        "email": "admin@ibardamom.com",
        "password": "admin123"
    }
    
    try:
        response = requests.post(
            f"{AUTH_API_BASE}/login",
            json=admin_credentials,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if 'token' in result:
                print_success("Admin authentication working correctly")
                return True
            else:
                print_error("Admin authentication response missing token")
                return False
        elif response.status_code == 500:
            print_error("❌ CONFIRMED: Admin authentication returning 500 error")
            print_error(f"Response: {response.text[:500]}...")
            return False
        else:
            print_error(f"Admin authentication failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing admin authentication: {str(e)}")
        return False

def test_all_data_api_endpoints():
    """Test all /data-api/ endpoints for 500 errors"""
    print_test_header("ALL /data-api/ ENDPOINTS")
    
    endpoints = [
        "/data-api/recipes",
        "/data-api/products", 
        "/data-api/services",
        "/data-api/contact",
        "/data-api/newsletter",
        "/data-api/orders"
    ]
    
    results = {}
    
    for endpoint in endpoints:
        try:
            response = requests.get(f"{BASE_URL}{endpoint}", timeout=10)
            print_info(f"{endpoint}: Status {response.status_code}")
            
            if response.status_code == 200:
                print_success(f"✅ {endpoint} working")
                results[endpoint] = True
            elif response.status_code == 500:
                print_error(f"❌ {endpoint} returning 500 error")
                results[endpoint] = False
            else:
                print_error(f"⚠️  {endpoint} status {response.status_code}")
                results[endpoint] = False
                
        except Exception as e:
            print_error(f"❌ {endpoint} exception: {str(e)}")
            results[endpoint] = False
    
    working_endpoints = sum(1 for result in results.values() if result)
    total_endpoints = len(results)
    
    print_info(f"Working endpoints: {working_endpoints}/{total_endpoints}")
    
    return working_endpoints == total_endpoints

def main():
    """Run urgent 500 error investigation tests"""
    print("🚨 URGENT: Admin Panel 500 Error Investigation")
    print(f"🔗 Base URL: {BASE_URL}")
    print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    test_results = {}
    
    # Test the specific endpoints mentioned in the issue
    test_results['root_page'] = test_root_endpoint()
    test_results['recipes_api'] = test_data_api_recipes()
    test_results['admin_auth'] = test_admin_authentication()
    test_results['all_data_apis'] = test_all_data_api_endpoints()
    
    print_test_header("URGENT INVESTIGATION SUMMARY")
    
    passed_tests = sum(1 for result in test_results.values() if result)
    total_tests = len(test_results)
    error_tests = total_tests - passed_tests
    
    for test_name, result in test_results.items():
        status = "✅ WORKING" if result else "❌ 500 ERROR"
        print(f"{test_name.upper().replace('_', ' ')}: {status}")
    
    print(f"\n📊 CRITICAL FINDINGS:")
    print(f"   Working Tests: {passed_tests}/{total_tests}")
    print(f"   500 Errors Found: {error_tests}")
    
    if error_tests > 0:
        print(f"\n🚨 CONFIRMED: {error_tests} endpoints returning 500 errors!")
        print("   ⚠️  This confirms the reported issue.")
        print("   🔍 Next step: Examine AdminPanel.jsx for syntax errors or infinite loops")
        return 1
    else:
        print("\n✅ All endpoints working correctly.")
        print("   🤔 Issue might be frontend-specific or intermittent.")
        return 0

if __name__ == "__main__":
    sys.exit(main())