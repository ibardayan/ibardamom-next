#!/usr/bin/env python3
"""
Comprehensive Inventory Control System Testing
Tests the inventory validation logic in orders API and stock management
"""

import requests
import json
import sys
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://blogfix-quill.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/data-api"

def print_section(title):
    """Print a formatted section header"""
    print(f"\n{'='*70}")
    print(f"  {title}")
    print(f"{'='*70}")

def print_subsection(title):
    """Print a formatted subsection header"""
    print(f"\n{'-'*50}")
    print(f"  {title}")
    print(f"{'-'*50}")

def test_product_stock_information():
    """Test 1: Check current stock levels for all products and variants"""
    print_section("1. PRODUCT STOCK INFORMATION")
    
    try:
        response = requests.get(f"{API_BASE}/products", timeout=10)
        print(f"📡 Products API Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ Products API failed: {response.status_code}")
            return False, None
        
        products = response.json()
        print(f"✅ Found {len(products)} products")
        
        print_subsection("Product Stock Analysis")
        
        stock_summary = {
            'total_products': len(products),
            'digital_products': [],
            'physical_products': [],
            'zero_stock_products': [],
            'low_stock_products': [],
            'in_stock_products': []
        }
        
        for product in products:
            name = product.get('name', 'Unknown')
            product_type = product.get('productType', 'unknown')
            total_stock = product.get('totalStock', 0)
            variants = product.get('variants', [])
            low_threshold = product.get('lowStockThreshold', 5)
            track_inventory = product.get('trackInventory', False)
            
            product_info = {
                'id': product.get('id'),
                'name': name,
                'type': product_type,
                'totalStock': total_stock,
                'lowThreshold': low_threshold,
                'trackInventory': track_inventory,
                'variants': []
            }
            
            print(f"\n📦 {name}")
            print(f"   Type: {product_type}")
            print(f"   Total Stock: {total_stock}")
            print(f"   Low Stock Threshold: {low_threshold}")
            print(f"   Track Inventory: {track_inventory}")
            
            # Analyze variants
            variant_total = 0
            for variant in variants:
                variant_stock = variant.get('stock', 0)
                variant_color = variant.get('color', 'General')
                variant_total += int(variant_stock) if variant_stock else 0
                
                product_info['variants'].append({
                    'color': variant_color,
                    'stock': variant_stock
                })
                
                stock_status = "🔴 OUT OF STOCK" if variant_stock == 0 else "🟡 LOW" if variant_stock <= low_threshold else "🟢 IN STOCK"
                print(f"   └─ {variant_color}: {variant_stock} units {stock_status}")
            
            # Categorize products
            if 'digital' in product_type.lower() or 'ebook' in name.lower():
                stock_summary['digital_products'].append(product_info)
                print(f"   📱 DIGITAL PRODUCT - Unlimited/High Stock")
            else:
                stock_summary['physical_products'].append(product_info)
                print(f"   📦 PHYSICAL PRODUCT")
            
            # Stock status categorization
            if total_stock == 0:
                stock_summary['zero_stock_products'].append(product_info)
                print(f"   🔴 ZERO STOCK")
            elif total_stock <= low_threshold:
                stock_summary['low_stock_products'].append(product_info)
                print(f"   🟡 LOW STOCK (≤{low_threshold})")
            else:
                stock_summary['in_stock_products'].append(product_info)
                print(f"   🟢 IN STOCK")
        
        print_subsection("Stock Summary")
        print(f"   Total Products: {stock_summary['total_products']}")
        print(f"   📱 Digital Products: {len(stock_summary['digital_products'])}")
        print(f"   📦 Physical Products: {len(stock_summary['physical_products'])}")
        print(f"   🟢 In Stock: {len(stock_summary['in_stock_products'])}")
        print(f"   🟡 Low Stock: {len(stock_summary['low_stock_products'])}")
        print(f"   🔴 Zero Stock: {len(stock_summary['zero_stock_products'])}")
        
        return True, stock_summary
        
    except Exception as e:
        print(f"❌ Error testing product stock information: {e}")
        return False, None

def test_inventory_control_api(stock_summary):
    """Test 2: Test the orders API with inventory validation"""
    print_section("2. INVENTORY CONTROL API TESTING")
    
    if not stock_summary:
        print("❌ No stock summary available for testing")
        return False
    
    # Test scenarios
    test_results = {
        'scenario_a': None,  # Exceed stock
        'scenario_b': None,  # Digital products
        'scenario_c': None,  # Out of stock
        'scenario_d': None   # Valid order
    }
    
    # Find products for testing scenarios
    physical_product = None
    digital_product = None
    zero_stock_product = None
    
    for product in stock_summary['physical_products']:
        if product['totalStock'] > 0 and not physical_product:
            physical_product = product
        elif product['totalStock'] == 0 and not zero_stock_product:
            zero_stock_product = product
    
    for product in stock_summary['digital_products']:
        if not digital_product:
            digital_product = product
    
    print_subsection("Test Scenario A: Exceed Stock Limits")
    
    if physical_product:
        # Try to order more than available stock
        max_variant_stock = max([v['stock'] for v in physical_product['variants']] or [0])
        test_quantity = max_variant_stock + 5  # Exceed by 5
        
        order_data = {
            "customerInfo": {
                "name": "Test Customer",
                "email": "test@example.com",
                "phone": "123-456-7890"
            },
            "items": [{
                "id": physical_product['id'],
                "name": physical_product['name'],
                "price": 25,
                "quantity": test_quantity,
                "selectedVariant": physical_product['variants'][0]['color'] if physical_product['variants'] else "General"
            }],
            "total": 25 * test_quantity,
            "paymentMethod": "test"
        }
        
        print(f"   Testing: Order {test_quantity} units of '{physical_product['name']}'")
        print(f"   Available Stock: {max_variant_stock} units")
        print(f"   Expected: Should reject or adjust quantity")
        
        try:
            response = requests.post(f"{API_BASE}/orders", json=order_data, timeout=10)
            print(f"   Response Status: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print(f"   ⚠️ Order created successfully - No inventory validation detected")
                print(f"   Order ID: {result.get('orderNumber', 'N/A')}")
                test_results['scenario_a'] = 'no_validation'
            elif response.status_code == 400:
                error_data = response.json()
                print(f"   ✅ Order rejected with validation error")
                print(f"   Error: {error_data.get('error', 'Unknown error')}")
                test_results['scenario_a'] = 'validation_working'
            else:
                print(f"   ❌ Unexpected response: {response.status_code}")
                test_results['scenario_a'] = 'error'
                
        except Exception as e:
            print(f"   ❌ Error testing scenario A: {e}")
            test_results['scenario_a'] = 'error'
    else:
        print("   ❌ No physical product available for testing")
        test_results['scenario_a'] = 'no_product'
    
    print_subsection("Test Scenario B: Digital Products")
    
    if digital_product:
        # Try to order multiple digital products (should auto-adjust to 1)
        order_data = {
            "customerInfo": {
                "name": "Test Customer",
                "email": "test@example.com"
            },
            "items": [{
                "id": digital_product['id'],
                "name": digital_product['name'],
                "price": 25,
                "quantity": 2,  # Try to order 2 digital items
                "selectedVariant": digital_product['variants'][0]['color'] if digital_product['variants'] else "Digital"
            }],
            "total": 50,
            "paymentMethod": "test"
        }
        
        print(f"   Testing: Order 2 units of digital product '{digital_product['name']}'")
        print(f"   Expected: Should adjust to quantity 1 or reject duplicates")
        
        try:
            response = requests.post(f"{API_BASE}/orders", json=order_data, timeout=10)
            print(f"   Response Status: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                actual_quantity = result.get('items', [{}])[0].get('quantity', 0) if result.get('items') else 0
                
                if actual_quantity == 1:
                    print(f"   ✅ Digital product quantity auto-adjusted to 1")
                    test_results['scenario_b'] = 'auto_adjust_working'
                else:
                    print(f"   ⚠️ Digital product allowed quantity {actual_quantity} - No auto-adjustment")
                    test_results['scenario_b'] = 'no_adjustment'
                    
                print(f"   Order ID: {result.get('orderNumber', 'N/A')}")
            else:
                error_data = response.json()
                print(f"   ❌ Order failed: {error_data.get('error', 'Unknown error')}")
                test_results['scenario_b'] = 'error'
                
        except Exception as e:
            print(f"   ❌ Error testing scenario B: {e}")
            test_results['scenario_b'] = 'error'
    else:
        print("   ❌ No digital product available for testing")
        test_results['scenario_b'] = 'no_product'
    
    print_subsection("Test Scenario C: Out of Stock Products")
    
    if zero_stock_product:
        order_data = {
            "customerInfo": {
                "name": "Test Customer",
                "email": "test@example.com"
            },
            "items": [{
                "id": zero_stock_product['id'],
                "name": zero_stock_product['name'],
                "price": 25,
                "quantity": 1,
                "selectedVariant": zero_stock_product['variants'][0]['color'] if zero_stock_product['variants'] else "General"
            }],
            "total": 25,
            "paymentMethod": "test"
        }
        
        print(f"   Testing: Order out-of-stock product '{zero_stock_product['name']}'")
        print(f"   Available Stock: 0 units")
        print(f"   Expected: Should reject order")
        
        try:
            response = requests.post(f"{API_BASE}/orders", json=order_data, timeout=10)
            print(f"   Response Status: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print(f"   ⚠️ Out-of-stock order created - No stock validation")
                print(f"   Order ID: {result.get('orderNumber', 'N/A')}")
                test_results['scenario_c'] = 'no_validation'
            elif response.status_code == 400:
                error_data = response.json()
                print(f"   ✅ Out-of-stock order properly rejected")
                print(f"   Error: {error_data.get('error', 'Unknown error')}")
                test_results['scenario_c'] = 'validation_working'
            else:
                print(f"   ❌ Unexpected response: {response.status_code}")
                test_results['scenario_c'] = 'error'
                
        except Exception as e:
            print(f"   ❌ Error testing scenario C: {e}")
            test_results['scenario_c'] = 'error'
    else:
        print("   ❌ No out-of-stock product available for testing")
        test_results['scenario_c'] = 'no_product'
    
    print_subsection("Test Scenario D: Valid Order")
    
    if physical_product:
        # Create a valid order within stock limits
        available_variant = None
        for variant in physical_product['variants']:
            if variant['stock'] > 0:
                available_variant = variant
                break
        
        if available_variant:
            valid_quantity = min(1, available_variant['stock'])  # Order 1 or max available
            
            order_data = {
                "customerInfo": {
                    "name": "Test Customer",
                    "email": "test@example.com"
                },
                "items": [{
                    "id": physical_product['id'],
                    "name": physical_product['name'],
                    "price": 25,
                    "quantity": valid_quantity,
                    "selectedVariant": available_variant['color']
                }],
                "total": 25 * valid_quantity,
                "paymentMethod": "test"
            }
            
            print(f"   Testing: Valid order for {valid_quantity} unit(s) of '{physical_product['name']}'")
            print(f"   Variant: {available_variant['color']} (Stock: {available_variant['stock']})")
            print(f"   Expected: Should create order successfully")
            
            try:
                response = requests.post(f"{API_BASE}/orders", json=order_data, timeout=10)
                print(f"   Response Status: {response.status_code}")
                
                if response.status_code == 200 or response.status_code == 201:
                    result = response.json()
                    print(f"   ✅ Valid order created successfully")
                    print(f"   Order ID: {result.get('orderNumber', 'N/A')}")
                    test_results['scenario_d'] = 'success'
                    
                    # Check if stock was deducted (would need to re-fetch product)
                    print(f"   📝 Note: Check if stock was deducted after order creation")
                else:
                    error_data = response.json()
                    print(f"   ❌ Valid order failed: {error_data.get('error', 'Unknown error')}")
                    test_results['scenario_d'] = 'failed'
                    
            except Exception as e:
                print(f"   ❌ Error testing scenario D: {e}")
                test_results['scenario_d'] = 'error'
        else:
            print("   ❌ No available variant with stock for testing")
            test_results['scenario_d'] = 'no_stock'
    else:
        print("   ❌ No physical product available for testing")
        test_results['scenario_d'] = 'no_product'
    
    return True, test_results

def test_stock_validation_logic():
    """Test 3: Test backend inventory validation logic"""
    print_section("3. STOCK VALIDATION LOGIC TESTING")
    
    print_subsection("Backend Validation Features Check")
    
    validation_features = {
        'stock_validation_on_order': False,
        'digital_product_handling': False,
        'variant_stock_checking': False,
        'out_of_stock_prevention': False,
        'stock_deduction': False
    }
    
    # Test if orders API has inventory validation by examining response structure
    try:
        # Test with obviously invalid data to see error handling
        invalid_order = {
            "customerInfo": {"name": "Test", "email": "test@test.com"},
            "items": [{"id": "invalid-id", "quantity": 999999}],
            "total": 1
        }
        
        response = requests.post(f"{API_BASE}/orders", json=invalid_order, timeout=10)
        print(f"   Invalid Order Test Status: {response.status_code}")
        
        if response.status_code == 400:
            error_data = response.json()
            error_message = error_data.get('error', '').lower()
            
            if 'stock' in error_message or 'inventory' in error_message:
                validation_features['stock_validation_on_order'] = True
                print(f"   ✅ Stock validation detected in error message")
            else:
                print(f"   ⚠️ No stock validation in error message: {error_message}")
        else:
            print(f"   ⚠️ Invalid order not rejected - possible validation gap")
            
    except Exception as e:
        print(f"   ❌ Error testing validation logic: {e}")
    
    print_subsection("Validation Logic Assessment")
    
    for feature, implemented in validation_features.items():
        status = "✅ IMPLEMENTED" if implemented else "❌ NOT IMPLEMENTED"
        feature_name = feature.replace('_', ' ').title()
        print(f"   {feature_name}: {status}")
    
    return validation_features

def test_mixed_cart_scenarios():
    """Test 4: Test mixed cart scenarios (physical + digital)"""
    print_section("4. MIXED CART SCENARIOS TESTING")
    
    try:
        # Get products for mixed cart
        response = requests.get(f"{API_BASE}/products", timeout=10)
        if response.status_code != 200:
            print("❌ Cannot fetch products for mixed cart testing")
            return False
        
        products = response.json()
        
        physical_product = None
        digital_product = None
        
        for product in products:
            product_type = product.get('productType', 'unknown')
            name = product.get('name', '')
            
            if ('physical' in product_type.lower() or 'snack' in name.lower()) and not physical_product:
                if product.get('totalStock', 0) > 0:
                    physical_product = product
            elif ('digital' in product_type.lower() or 'ebook' in name.lower()) and not digital_product:
                digital_product = product
        
        if not physical_product or not digital_product:
            print("❌ Cannot find both physical and digital products for mixed cart testing")
            return False
        
        print_subsection("Mixed Cart Order Test")
        
        # Create mixed cart order
        mixed_order = {
            "customerInfo": {
                "name": "Mixed Cart Customer",
                "email": "mixed@example.com"
            },
            "items": [
                {
                    "id": physical_product['id'],
                    "name": physical_product['name'],
                    "price": physical_product.get('price', 25),
                    "quantity": 1,
                    "selectedVariant": physical_product.get('variants', [{}])[0].get('color', 'General')
                },
                {
                    "id": digital_product['id'],
                    "name": digital_product['name'],
                    "price": digital_product.get('price', 25),
                    "quantity": 1,
                    "selectedVariant": digital_product.get('variants', [{}])[0].get('color', 'Digital')
                }
            ],
            "total": (physical_product.get('price', 25) + digital_product.get('price', 25)),
            "paymentMethod": "test"
        }
        
        print(f"   Testing mixed cart:")
        print(f"   - Physical: {physical_product['name']}")
        print(f"   - Digital: {digital_product['name']}")
        
        response = requests.post(f"{API_BASE}/orders", json=mixed_order, timeout=10)
        print(f"   Response Status: {response.status_code}")
        
        if response.status_code in [200, 201]:
            result = response.json()
            print(f"   ✅ Mixed cart order created successfully")
            print(f"   Order ID: {result.get('orderNumber', 'N/A')}")
            
            # Analyze how items were processed
            items = result.get('items', [])
            print(f"   Items in order: {len(items)}")
            
            for item in items:
                item_name = item.get('name', 'Unknown')
                item_quantity = item.get('quantity', 0)
                print(f"   - {item_name}: Quantity {item_quantity}")
            
            return True
        else:
            error_data = response.json()
            print(f"   ❌ Mixed cart order failed: {error_data.get('error', 'Unknown error')}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing mixed cart scenarios: {e}")
        return False

def generate_test_report(stock_summary, test_results, validation_features):
    """Generate comprehensive test report"""
    print_section("COMPREHENSIVE TEST REPORT")
    
    print_subsection("Stock Information Summary")
    if stock_summary:
        print(f"   📊 Total Products: {stock_summary['total_products']}")
        print(f"   📱 Digital Products: {len(stock_summary['digital_products'])}")
        print(f"   📦 Physical Products: {len(stock_summary['physical_products'])}")
        print(f"   🟢 In Stock: {len(stock_summary['in_stock_products'])}")
        print(f"   🟡 Low Stock: {len(stock_summary['low_stock_products'])}")
        print(f"   🔴 Zero Stock: {len(stock_summary['zero_stock_products'])}")
        
        print(f"\n   📋 Product Details:")
        for product in stock_summary['digital_products']:
            print(f"   📱 {product['name']}: {product['totalStock']} units (Digital)")
        
        for product in stock_summary['physical_products']:
            status = "🔴 OUT" if product['totalStock'] == 0 else "🟡 LOW" if product['totalStock'] <= product['lowThreshold'] else "🟢 IN"
            print(f"   📦 {product['name']}: {product['totalStock']} units {status}")
    
    print_subsection("Inventory Control API Results")
    if test_results:
        scenarios = {
            'scenario_a': 'Exceed Stock Limits',
            'scenario_b': 'Digital Products (Quantity 2)',
            'scenario_c': 'Out of Stock Products',
            'scenario_d': 'Valid Order Creation'
        }
        
        for scenario_key, scenario_name in scenarios.items():
            result = test_results.get(scenario_key, 'not_tested')
            
            if result == 'validation_working':
                status = "✅ VALIDATION WORKING"
            elif result == 'auto_adjust_working':
                status = "✅ AUTO-ADJUSTMENT WORKING"
            elif result == 'success':
                status = "✅ SUCCESS"
            elif result == 'no_validation':
                status = "⚠️ NO VALIDATION DETECTED"
            elif result == 'no_adjustment':
                status = "⚠️ NO AUTO-ADJUSTMENT"
            elif result == 'failed':
                status = "❌ FAILED"
            elif result == 'no_product':
                status = "⚠️ NO SUITABLE PRODUCT"
            else:
                status = "❌ ERROR"
            
            print(f"   {scenario_name}: {status}")
    
    print_subsection("Validation Features Assessment")
    if validation_features:
        implemented_count = sum(1 for v in validation_features.values() if v)
        total_features = len(validation_features)
        
        print(f"   📊 Implementation Status: {implemented_count}/{total_features} features")
        
        for feature, implemented in validation_features.items():
            status = "✅ IMPLEMENTED" if implemented else "❌ MISSING"
            feature_name = feature.replace('_', ' ').title()
            print(f"   {feature_name}: {status}")
    
    print_subsection("Critical Findings")
    
    critical_issues = []
    
    if test_results:
        if test_results.get('scenario_a') == 'no_validation':
            critical_issues.append("Orders can exceed available stock")
        
        if test_results.get('scenario_b') == 'no_adjustment':
            critical_issues.append("Digital products allow multiple quantities")
        
        if test_results.get('scenario_c') == 'no_validation':
            critical_issues.append("Out-of-stock products can be ordered")
    
    if critical_issues:
        print(f"   🚨 CRITICAL ISSUES FOUND:")
        for issue in critical_issues:
            print(f"   - {issue}")
    else:
        print(f"   ✅ No critical inventory control issues detected")
    
    print_subsection("Recommendations")
    
    recommendations = []
    
    if not validation_features.get('stock_validation_on_order'):
        recommendations.append("Implement stock validation in orders API")
    
    if not validation_features.get('digital_product_handling'):
        recommendations.append("Add digital product quantity restrictions")
    
    if not validation_features.get('stock_deduction'):
        recommendations.append("Implement stock deduction on successful orders")
    
    if recommendations:
        print(f"   📝 IMPLEMENTATION RECOMMENDATIONS:")
        for rec in recommendations:
            print(f"   - {rec}")
    else:
        print(f"   ✅ Inventory control system appears to be comprehensive")

def main():
    """Main test execution"""
    print("🔍 COMPREHENSIVE INVENTORY CONTROL SYSTEM TESTING")
    print(f"📅 Test Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"🌐 API Base URL: {API_BASE}")
    
    # Test 1: Product Stock Information
    success, stock_summary = test_product_stock_information()
    if not success:
        print("\n❌ CRITICAL: Cannot proceed without product stock information")
        return False
    
    # Test 2: Inventory Control API
    success, test_results = test_inventory_control_api(stock_summary)
    if not success:
        print("\n⚠️ WARNING: Inventory control API testing had issues")
        test_results = {}
    
    # Test 3: Stock Validation Logic
    validation_features = test_stock_validation_logic()
    
    # Test 4: Mixed Cart Scenarios
    mixed_cart_success = test_mixed_cart_scenarios()
    
    # Generate comprehensive report
    generate_test_report(stock_summary, test_results, validation_features)
    
    print(f"\n✅ Comprehensive inventory control testing completed!")
    return True

if __name__ == "__main__":
    try:
        success = main()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n❌ Testing interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ CRITICAL ERROR: {e}")
        sys.exit(1)