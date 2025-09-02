#!/usr/bin/env python3
"""
PayPal API Routes Testing - Fix for HTTP 502 Error
Testing the new /data-api/paypal/ routes to confirm 502 error is resolved
"""

import requests
import json
import os
from datetime import datetime

# Use external URL for testing as specified in .env
EXTERNAL_BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{EXTERNAL_BASE_URL}/data-api"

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

def test_paypal_create_order_with_sample_data():
    """Test POST /data-api/paypal/create-order with the exact sample data from the request"""
    print_test_header("POST /data-api/paypal/create-order - Sample Cart Data")
    
    # Use the exact sample data provided in the review request
    sample_cart = {
        "items": [
            {
                "id": "ebook-alimentacion-complementaria",
                "quantity": 1
            }
        ],
        "shipping": 0
    }
    
    print_info(f"Testing with sample cart: {json.dumps(sample_cart, indent=2)}")
    print_info(f"API URL: {API_BASE}/paypal/create-order")
    
    try:
        response = requests.post(
            f"{API_BASE}/paypal/create-order",
            json=sample_cart,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        print_info(f"Status Code: {response.status_code}")
        print_info(f"Response Headers: {dict(response.headers)}")
        
        if response.status_code == 502:
            print_error("❌ CRITICAL: Still getting HTTP 502 error!")
            print_error("The route move to /data-api/ did not fix the issue")
            print_error(f"Response: {response.text}")
            return False
        elif response.status_code == 200:
            try:
                result = response.json()
                if 'id' in result and 'status' in result:
                    print_success(f"✅ PayPal order created successfully!")
                    print_success(f"Order ID: {result['id']}")
                    print_success(f"Status: {result['status']}")
                    print_success("🎉 HTTP 502 error has been RESOLVED!")
                    return True
                else:
                    print_error("PayPal response missing required fields")
                    print_info(f"Response: {json.dumps(result, indent=2)}")
                    return False
            except json.JSONDecodeError:
                print_error("Invalid JSON response")
                print_info(f"Response text: {response.text}")
                return False
        elif response.status_code == 400:
            try:
                error_data = response.json()
                print_error(f"Bad request: {error_data.get('message', 'Unknown error')}")
                print_info("This might be due to the sample product ID not existing in database")
                return False
            except:
                print_error(f"Bad request: {response.text}")
                return False
        else:
            print_error(f"Unexpected status code: {response.status_code}")
            print_info(f"Response: {response.text}")
            return False
            
    except requests.exceptions.Timeout:
        print_error("Request timed out after 30 seconds")
        return False
    except requests.exceptions.ConnectionError:
        print_error("Connection error - unable to reach the API")
        return False
    except Exception as e:
        print_error(f"Exception testing PayPal create order: {str(e)}")
        return False

def test_paypal_create_order_with_real_product():
    """Test PayPal create order with a real product from the database"""
    print_test_header("POST /data-api/paypal/create-order - Real Product Data")
    
    # First, get available products
    try:
        print_info("Fetching available products...")
        products_response = requests.get(f"{API_BASE}/products", timeout=15)
        
        if products_response.status_code != 200:
            print_error(f"Cannot fetch products: {products_response.status_code}")
            return False
            
        products = products_response.json()
        if not products or len(products) == 0:
            print_error("No products available for testing")
            return False
            
        # Use the first available product
        test_product = products[0]
        print_success(f"Using product: {test_product['name']} (ID: {test_product['id']})")
        
        cart_data = {
            "items": [
                {
                    "id": test_product['id'],
                    "quantity": 1
                }
            ],
            "shipping": 0
        }
        
        print_info(f"Testing with real product cart: {json.dumps(cart_data, indent=2)}")
        
        response = requests.post(
            f"{API_BASE}/paypal/create-order",
            json=cart_data,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 502:
            print_error("❌ CRITICAL: Still getting HTTP 502 error with real product!")
            return False
        elif response.status_code == 200:
            result = response.json()
            if 'id' in result:
                print_success(f"✅ PayPal order created with real product!")
                print_success(f"Order ID: {result['id']}")
                return True
            else:
                print_error("Invalid PayPal response format")
                return False
        else:
            print_error(f"PayPal create order failed: {response.status_code}")
            print_info(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing with real product: {str(e)}")
        return False

def test_paypal_capture_order():
    """Test POST /data-api/paypal/capture-order with mock order ID"""
    print_test_header("POST /data-api/paypal/capture-order - Mock Order")
    
    mock_order_data = {
        "orderID": "MOCK_ORDER_ID_FOR_TESTING_502_FIX"
    }
    
    print_info(f"Testing capture with mock order: {json.dumps(mock_order_data, indent=2)}")
    print_info(f"API URL: {API_BASE}/paypal/capture-order")
    
    try:
        response = requests.post(
            f"{API_BASE}/paypal/capture-order",
            json=mock_order_data,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 502:
            print_error("❌ CRITICAL: PayPal capture still returning HTTP 502!")
            return False
        elif response.status_code == 500:
            # Expected for mock order ID - PayPal will reject it
            response_text = response.text.lower()
            if 'paypal' in response_text or 'order' in response_text:
                print_success("✅ PayPal capture API accessible (expected PayPal error for mock order)")
                print_success("🎉 HTTP 502 error has been RESOLVED for capture endpoint!")
                return True
            else:
                print_error("Unexpected 500 error (not PayPal related)")
                return False
        elif response.status_code == 400:
            print_success("✅ PayPal capture API accessible (proper validation)")
            return True
        else:
            print_info(f"Unexpected response: {response.status_code}")
            print_info(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing PayPal capture: {str(e)}")
        return False

def test_api_accessibility():
    """Test basic API accessibility to confirm routing is working"""
    print_test_header("API Accessibility Test")
    
    # Test if the /data-api/ path is accessible at all
    try:
        print_info(f"Testing basic connectivity to: {API_BASE}")
        
        # Try to access products endpoint first (known working)
        response = requests.get(f"{API_BASE}/products", timeout=15)
        print_info(f"Products API Status: {response.status_code}")
        
        if response.status_code == 502:
            print_error("❌ CRITICAL: Even /data-api/products returns 502!")
            print_error("The ingress routing issue may not be fully resolved")
            return False
        elif response.status_code == 200:
            print_success("✅ /data-api/ path is accessible")
            print_success("Ingress routing is working for /data-api/ endpoints")
            return True
        else:
            print_info(f"Unexpected status for products: {response.status_code}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing API accessibility: {str(e)}")
        return False

def main():
    """Run PayPal-focused tests to verify 502 error fix"""
    print("🚀 PayPal API Routes Testing - HTTP 502 Error Fix Verification")
    print(f"🔗 External URL: {EXTERNAL_BASE_URL}")
    print(f"🔗 API Base: {API_BASE}")
    print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("\n🎯 OBJECTIVE: Verify that moving PayPal routes to /data-api/ fixed the HTTP 502 error")
    
    test_results = {}
    
    # Test in order of importance
    test_results['api_accessibility'] = test_api_accessibility()
    test_results['paypal_create_sample'] = test_paypal_create_order_with_sample_data()
    test_results['paypal_create_real'] = test_paypal_create_order_with_real_product()
    test_results['paypal_capture'] = test_paypal_capture_order()
    
    print_test_header("PAYPAL TEST SUMMARY")
    
    passed_tests = sum(1 for result in test_results.values() if result)
    total_tests = len(test_results)
    success_rate = (passed_tests / total_tests) * 100
    
    for test_name, result in test_results.items():
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name.upper().replace('_', ' ')}: {status}")
    
    print(f"\n📊 PAYPAL TEST RESULTS:")
    print(f"   Tests Passed: {passed_tests}/{total_tests}")
    print(f"   Success Rate: {success_rate:.1f}%")
    
    # Specific analysis for the 502 error fix
    if test_results.get('api_accessibility', False):
        print("\n🎉 GOOD NEWS: /data-api/ routing is working!")
    else:
        print("\n⚠️  WARNING: /data-api/ routing still has issues")
    
    if test_results.get('paypal_create_sample', False) or test_results.get('paypal_create_real', False):
        print("🎉 EXCELLENT: PayPal create-order endpoint is working!")
        print("✅ HTTP 502 error has been RESOLVED for PayPal!")
    else:
        print("❌ CRITICAL: PayPal create-order still has issues")
    
    if test_results.get('paypal_capture', False):
        print("🎉 EXCELLENT: PayPal capture-order endpoint is accessible!")
    else:
        print("❌ CRITICAL: PayPal capture-order still has issues")
    
    if success_rate >= 75:
        print("\n🎉 PayPal API testing completed successfully!")
        print("✅ The route move to /data-api/ appears to have fixed the HTTP 502 error!")
        return 0
    else:
        print("\n⚠️  PayPal API tests failed. The 502 error may not be fully resolved.")
        return 1

if __name__ == "__main__":
    import sys
    sys.exit(main())