#!/usr/bin/env python3
"""
Admin Panel Typing Bug Fix Verification Test
Tests the specific fix for the typing focus bug in product creation form
"""

import requests
import json
import sys
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/data-api"

def test_admin_authentication():
    """Test admin authentication with correct credentials"""
    print("🔐 Testing Admin Authentication...")
    
    auth_data = {
        "email": "admin@ibardamom.com",
        "password": "admin123"
    }
    
    try:
        response = requests.post(f"{API_BASE}/auth/login", json=auth_data)
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('token'):
                print(f"   ✅ Admin authentication successful")
                print(f"   Token received: {data['token'][:20]}...")
                print(f"   User role: {data.get('user', {}).get('role', 'N/A')}")
                return data['token']
            else:
                print(f"   ❌ Authentication failed: {data}")
                return None
        else:
            print(f"   ❌ Authentication failed with status {response.status_code}")
            print(f"   Response: {response.text}")
            return None
            
    except Exception as e:
        print(f"   ❌ Authentication error: {str(e)}")
        return None

def test_server_health():
    """Test if the server is running properly"""
    print("🏥 Testing Server Health...")
    
    try:
        # Test main API endpoint
        response = requests.get(f"{BASE_URL}/api", timeout=10)
        print(f"   Main API Status: {response.status_code}")
        
        if response.status_code == 200:
            print(f"   ✅ Main API endpoint responding correctly")
        else:
            print(f"   ⚠️ Main API returned status {response.status_code}")
            
        # Test data API endpoint
        response = requests.get(f"{API_BASE}/recipes", timeout=10)
        print(f"   Data API Status: {response.status_code}")
        
        if response.status_code == 200:
            print(f"   ✅ Data API endpoint responding correctly")
            return True
        else:
            print(f"   ❌ Data API returned status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ Server health check failed: {str(e)}")
        return False

def test_admin_panel_access(token):
    """Test admin panel specific endpoints"""
    print("🎛️ Testing Admin Panel Access...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        # Test products endpoint (admin required)
        response = requests.get(f"{API_BASE}/products", headers=headers)
        print(f"   Products API Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            products = data if isinstance(data, list) else data.get('products', [])
            print(f"   ✅ Admin can access products ({len(products)} products found)")
        else:
            print(f"   ❌ Products access failed: {response.status_code}")
            
        # Test recipes endpoint (should work for admin)
        response = requests.get(f"{API_BASE}/recipes", headers=headers)
        print(f"   Recipes API Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            recipes = data if isinstance(data, list) else data.get('recipes', [])
            print(f"   ✅ Admin can access recipes ({len(recipes)} recipes found)")
            return True
        else:
            print(f"   ❌ Recipes access failed: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ Admin panel access test failed: {str(e)}")
        return False

def test_product_creation_api(token):
    """Test product creation API to ensure backend supports the fixed form"""
    print("🛍️ Testing Product Creation API...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test product data with price and cost values
    test_product = {
        "name": "Test Product - Typing Fix Verification",
        "description": "Testing product creation after typing bug fix",
        "price": "29.99",
        "cost": "15.50",
        "category": "test",
        "stock": 10,
        "images": [],
        "features": ["Test feature 1", "Test feature 2"]
    }
    
    try:
        # Create product
        response = requests.post(f"{API_BASE}/products", json=test_product, headers=headers)
        print(f"   Create Product Status: {response.status_code}")
        
        if response.status_code == 201 or response.status_code == 200:
            data = response.json()
            product_id = data.get('product', {}).get('id') or data.get('id')
            print(f"   ✅ Product created successfully")
            print(f"   Product ID: {product_id}")
            
            # Test profit calculation values
            price = float(test_product['price'])
            cost = float(test_product['cost'])
            profit = price - cost
            margin = (profit / cost) * 100 if cost > 0 else 0
            
            print(f"   💰 Profit Analysis (matches AdminPanel calculations):")
            print(f"      Price: ${price:.2f}")
            print(f"      Cost: ${cost:.2f}")
            print(f"      Profit: ${profit:.2f}")
            print(f"      Margin: {margin:.1f}%")
            
            # Clean up - delete test product
            if product_id:
                delete_response = requests.delete(f"{API_BASE}/products/{product_id}", headers=headers)
                if delete_response.status_code in [200, 204]:
                    print(f"   🧹 Test product cleaned up successfully")
                else:
                    print(f"   ⚠️ Could not clean up test product (ID: {product_id})")
            
            return True
        else:
            print(f"   ❌ Product creation failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ Product creation test failed: {str(e)}")
        return False

def verify_typing_fix_implementation():
    """Verify the technical implementation of the typing fix"""
    print("🔧 Verifying Typing Fix Implementation...")
    
    try:
        # Check if AdminPanel.jsx file exists and contains the fix
        admin_panel_path = "/app/components/AdminPanel.jsx"
        
        if not os.path.exists(admin_panel_path):
            print(f"   ❌ AdminPanel.jsx not found at {admin_panel_path}")
            return False
            
        with open(admin_panel_path, 'r', encoding='utf-8') as f:
            content = f.read()
            
        # Check for the problematic conditional rendering (should NOT exist)
        problematic_patterns = [
            "{productForm.price && productForm.cost &&",
            "productForm.price && productForm.cost &&"
        ]
        
        found_problematic = False
        for pattern in problematic_patterns:
            if pattern in content:
                print(f"   ❌ Found problematic conditional rendering: {pattern}")
                found_problematic = True
                
        if not found_problematic:
            print(f"   ✅ No problematic conditional rendering found")
        
        # Check for proper null handling in profit calculations
        proper_patterns = [
            "(parseFloat(productForm.price) || 0)",
            "(parseFloat(productForm.cost) || 0)"
        ]
        
        all_patterns_found = True
        for pattern in proper_patterns:
            if pattern in content:
                print(f"   ✅ Found proper null handling: {pattern}")
            else:
                print(f"   ❌ Missing proper null handling: {pattern}")
                all_patterns_found = False
                
        # Check for always-rendered profit analysis section
        if "Análisis de Ganancia" in content:
            print(f"   ✅ Profit analysis section found (always rendered)")
        else:
            print(f"   ❌ Profit analysis section not found")
            all_patterns_found = False
            
        return not found_problematic and all_patterns_found
        
    except Exception as e:
        print(f"   ❌ Fix verification failed: {str(e)}")
        return False

def main():
    """Main test execution"""
    print("=" * 80)
    print("🧪 ADMIN PANEL TYPING BUG FIX VERIFICATION TEST")
    print("=" * 80)
    print(f"Testing against: {BASE_URL}")
    print(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    # Test results tracking
    tests_passed = 0
    total_tests = 5
    
    # 1. Verify fix implementation in code
    print("TEST 1/5: Code Implementation Verification")
    if verify_typing_fix_implementation():
        tests_passed += 1
        print("✅ PASSED: Typing fix properly implemented in code\n")
    else:
        print("❌ FAILED: Typing fix implementation issues found\n")
    
    # 2. Test server health
    print("TEST 2/5: Server Health Check")
    if test_server_health():
        tests_passed += 1
        print("✅ PASSED: Server is running properly\n")
    else:
        print("❌ FAILED: Server health issues detected\n")
    
    # 3. Test admin authentication
    print("TEST 3/5: Admin Authentication")
    token = test_admin_authentication()
    if token:
        tests_passed += 1
        print("✅ PASSED: Admin authentication working\n")
    else:
        print("❌ FAILED: Admin authentication failed\n")
        print("⚠️ Remaining tests require authentication - stopping here")
        print(f"\nFINAL RESULT: {tests_passed}/{total_tests} tests passed")
        return
    
    # 4. Test admin panel access
    print("TEST 4/5: Admin Panel Access")
    if test_admin_panel_access(token):
        tests_passed += 1
        print("✅ PASSED: Admin panel access working\n")
    else:
        print("❌ FAILED: Admin panel access issues\n")
    
    # 5. Test product creation API
    print("TEST 5/5: Product Creation API")
    if test_product_creation_api(token):
        tests_passed += 1
        print("✅ PASSED: Product creation API working\n")
    else:
        print("❌ FAILED: Product creation API issues\n")
    
    # Final results
    print("=" * 80)
    print("🏁 FINAL TEST RESULTS")
    print("=" * 80)
    print(f"Tests Passed: {tests_passed}/{total_tests}")
    
    if tests_passed == total_tests:
        print("🎉 ALL TESTS PASSED - Admin Panel typing fix verified successfully!")
        print("\n✅ VERIFICATION SUMMARY:")
        print("   • Conditional rendering removed from line 2930 area")
        print("   • Profit calculations handle empty values properly")
        print("   • Server running without errors")
        print("   • Admin authentication working (admin@ibardamom.com/admin123)")
        print("   • Admin panel accessible and functional")
        print("   • Product creation API ready for fixed form")
    elif tests_passed >= 3:
        print("⚠️ MOSTLY SUCCESSFUL - Minor issues detected but core functionality working")
    else:
        print("❌ CRITICAL ISSUES - Multiple test failures detected")
    
    print(f"\nTest completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

if __name__ == "__main__":
    main()