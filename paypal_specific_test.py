#!/usr/bin/env python3
"""
PayPal Create Order API Testing Script - Specific Test for Review Request
Tests the exact PayPal create-order endpoint with the specific cart data from the review request
"""

import requests
import json
import os
import sys
from datetime import datetime

# Get base URL from environment
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/data-api"

def print_test_header(test_name):
    print(f"\n{'='*60}")
    print(f"🧪 {test_name}")
    print(f"{'='*60}")

def print_success(message):
    print(f"✅ {message}")

def print_error(message):
    print(f"❌ {message}")

def print_info(message):
    print(f"ℹ️  {message}")

def test_exact_review_request_cart():
    """Test the exact cart data from the review request"""
    print_test_header("EXACT REVIEW REQUEST TEST: PayPal Create Order")
    
    # EXACT cart data from the review request
    cart_data = {
        "items": [
            {
                "id": "ebook-alimentacion-complementaria",
                "name": "Ebook Completo de Alimentación Complementaria", 
                "price": 25,
                "quantity": 1
            }
        ],
        "shipping": 0
    }
    
    try:
        print_info("Testing with EXACT cart data from review request:")
        print_info(json.dumps(cart_data, indent=2))
        
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        
        print_info(f"Making POST request to: {API_BASE}/paypal/create-order")
        
        response = requests.post(
            f"{API_BASE}/paypal/create-order",
            json=cart_data,
            headers=headers,
            timeout=30
        )
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Headers: {dict(response.headers)}")
        
        try:
            response_data = response.json()
            print_info("Response Body:")
            print_info(json.dumps(response_data, indent=2))
        except:
            print_info(f"Response Text (non-JSON): {response.text}")
        
        if response.status_code == 200:
            response_data = response.json()
            if response_data.get('id') and response_data.get('status') == 'success':
                print_success(f"✅ SUCCESS! PayPal order created with exact review request data!")
                print_success(f"Order ID: {response_data['id']}")
                return True, response_data['id']
            else:
                print_error("PayPal order creation returned 200 but missing required fields")
                return False, None
        elif response.status_code == 400:
            response_data = response.json()
            error_message = response_data.get('message', 'Unknown error')
            print_error(f"❌ BAD REQUEST (400): {error_message}")
            
            if "Producto no encontrado" in error_message:
                print_error("🔍 ISSUE IDENTIFIED: Product ID 'ebook-alimentacion-complementaria' not found in database")
                print_error("This is the exact error the user is experiencing!")
                return False, "PRODUCT_NOT_FOUND"
            else:
                print_error("Different 400 error than expected")
                return False, "OTHER_400_ERROR"
        else:
            print_error(f"❌ PayPal order creation failed with status {response.status_code}")
            return False, None
            
    except Exception as e:
        print_error(f"❌ PayPal create order test failed: {str(e)}")
        return False, None

def check_available_products():
    """Check what products are actually available in the database"""
    print_test_header("DATABASE PRODUCT VERIFICATION")
    
    try:
        response = requests.get(f"{API_BASE}/products", timeout=10)
        
        if response.status_code == 200:
            products = response.json()
            print_info(f"Found {len(products)} products in database:")
            
            for i, product in enumerate(products, 1):
                print_info(f"{i}. ID: {product.get('id', 'N/A')}")
                print_info(f"   Name: {product.get('name', 'N/A')}")
                print_info(f"   Price: ${product.get('price', 'N/A')}")
                print_info(f"   Type: {product.get('productType', 'N/A')}")
                print_info("")
            
            # Check if the expected ebook exists with different ID
            ebook_matches = []
            for product in products:
                if "ebook" in product.get('name', '').lower() and "alimentacion" in product.get('name', '').lower():
                    ebook_matches.append(product)
            
            if ebook_matches:
                print_success(f"Found {len(ebook_matches)} matching ebook(s):")
                for ebook in ebook_matches:
                    print_success(f"  - ID: {ebook['id']}, Name: {ebook['name']}")
                return ebook_matches[0]  # Return first match
            else:
                print_error("No ebook products found matching 'Ebook Completo de Alimentación Complementaria'")
                return None
        else:
            print_error(f"Products API failed: {response.status_code}")
            print_error(f"Response: {response.text}")
            return None
            
    except Exception as e:
        print_error(f"Products API test failed: {str(e)}")
        return None

def test_with_correct_product_id(correct_product):
    """Test PayPal with the correct product ID from database"""
    print_test_header("TEST WITH CORRECT PRODUCT ID")
    
    if not correct_product:
        print_error("No correct product available for testing")
        return False, None
    
    # Use the correct product ID from database
    cart_data = {
        "items": [
            {
                "id": correct_product['id'],
                "name": correct_product['name'],
                "price": correct_product['price'],
                "quantity": 1
            }
        ],
        "shipping": 0
    }
    
    try:
        print_info("Testing with CORRECT product ID from database:")
        print_info(json.dumps(cart_data, indent=2))
        
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        
        response = requests.post(
            f"{API_BASE}/paypal/create-order",
            json=cart_data,
            headers=headers,
            timeout=30
        )
        
        print_info(f"Response Status: {response.status_code}")
        
        try:
            response_data = response.json()
            print_info("Response Body:")
            print_info(json.dumps(response_data, indent=2))
        except:
            print_info(f"Response Text (non-JSON): {response.text}")
        
        if response.status_code == 200:
            response_data = response.json()
            if response_data.get('id') and response_data.get('status') == 'success':
                print_success(f"✅ SUCCESS! PayPal order created with correct product ID!")
                print_success(f"Order ID: {response_data['id']}")
                return True, response_data['id']
            else:
                print_error("PayPal order creation returned 200 but missing required fields")
                return False, None
        else:
            print_error(f"❌ PayPal order creation failed with status {response.status_code}")
            return False, None
            
    except Exception as e:
        print_error(f"❌ PayPal create order test failed: {str(e)}")
        return False, None

def main():
    """Run the specific PayPal test for the review request"""
    print("🚀 PayPal Create Order API Testing - Review Request Specific")
    print(f"📍 Base URL: {BASE_URL}")
    print(f"📍 API Base: {API_BASE}")
    print(f"🕐 Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("\n🎯 OBJECTIVE: Test the exact error scenario from the review request")
    
    # Test 1: Exact review request cart data
    print_info("Step 1: Testing with exact cart data from review request...")
    success1, result1 = test_exact_review_request_cart()
    
    # Test 2: Check available products
    print_info("Step 2: Checking what products are actually in the database...")
    correct_product = check_available_products()
    
    # Test 3: Test with correct product ID if available
    success2, result2 = False, None
    if correct_product:
        print_info("Step 3: Testing with correct product ID from database...")
        success2, result2 = test_with_correct_product_id(correct_product)
    
    # Summary and diagnosis
    print_test_header("DIAGNOSIS AND RECOMMENDATIONS")
    
    if result1 == "PRODUCT_NOT_FOUND":
        print_error("🔍 ROOT CAUSE IDENTIFIED:")
        print_error("  The user is experiencing a 'Product not found' error")
        print_error("  The cart is using product ID 'ebook-alimentacion-complementaria'")
        print_error("  But this ID doesn't exist in the database")
        print("")
        
        if correct_product:
            print_success("✅ SOLUTION FOUND:")
            print_success(f"  The correct product ID is: {correct_product['id']}")
            print_success(f"  Product name: {correct_product['name']}")
            print_success(f"  Price: ${correct_product['price']}")
            print("")
            
            if success2:
                print_success("✅ VERIFICATION: PayPal integration works with correct product ID")
                print_success(f"  Test order created successfully: {result2}")
            else:
                print_error("❌ Even with correct product ID, PayPal still fails")
        else:
            print_error("❌ NO SOLUTION: No matching ebook product found in database")
    
    elif success1:
        print_success("✅ PayPal integration is working correctly with the exact review request data")
    
    else:
        print_error("❌ Different error than expected - needs further investigation")
    
    print_test_header("FINAL RECOMMENDATIONS")
    
    if result1 == "PRODUCT_NOT_FOUND" and correct_product:
        print("🔧 TO FIX THE USER'S ISSUE:")
        print("1. Update the frontend to use the correct product ID:")
        print(f"   Change 'ebook-alimentacion-complementaria' to '{correct_product['id']}'")
        print("2. OR update the database to use the expected product ID")
        print("3. Ensure product IDs are consistent between frontend and database")
        print("")
        print("🎯 THE PAYPAL INTEGRATION IS WORKING - IT'S A PRODUCT ID MISMATCH ISSUE")
    
    elif not correct_product:
        print("🔧 TO FIX THE USER'S ISSUE:")
        print("1. Add the ebook product to the database with ID 'ebook-alimentacion-complementaria'")
        print("2. OR update the frontend to use an existing product ID")
        print("3. Verify the product seeding/creation process")
    
    else:
        print("🔧 FURTHER INVESTIGATION NEEDED:")
        print("1. Check PayPal credentials and environment configuration")
        print("2. Review PayPal SDK integration")
        print("3. Check server logs for detailed error messages")

if __name__ == "__main__":
    main()