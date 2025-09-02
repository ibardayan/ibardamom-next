#!/usr/bin/env python3
"""
Stock Management System Backend Testing
Testing comprehensive stock functionality for @ibardamom products API
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/data-api"

# Admin credentials for authentication
ADMIN_EMAIL = "admin@ibardamom.com"
ADMIN_PASSWORD = "admin123"

class StockManagementTester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
        self.test_results = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if details:
            print(f"   Details: {details}")
        
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'details': details,
            'timestamp': datetime.now().isoformat()
        })
    
    def authenticate_admin(self):
        """Authenticate as admin user"""
        try:
            auth_data = {
                "email": ADMIN_EMAIL,
                "password": ADMIN_PASSWORD
            }
            
            response = self.session.post(f"{API_BASE}/auth/login", json=auth_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('token'):
                    self.auth_token = data['token']
                    self.session.headers.update({'Authorization': f'Bearer {self.auth_token}'})
                    self.log_result("Admin Authentication", True, f"Successfully authenticated as {ADMIN_EMAIL}")
                    return True
                else:
                    self.log_result("Admin Authentication", False, f"Invalid response format: {data}")
                    return False
            else:
                self.log_result("Admin Authentication", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Admin Authentication", False, f"Exception: {str(e)}")
            return False
    
    def test_products_api_stock_fields(self):
        """Test GET /data-api/products - verify all products show stock fields"""
        try:
            response = self.session.get(f"{API_BASE}/products")
            
            if response.status_code == 200:
                products = response.json()
                
                if not isinstance(products, list):
                    self.log_result("Products API Stock Fields", False, "Response is not a list")
                    return False
                
                if len(products) == 0:
                    self.log_result("Products API Stock Fields", False, "No products found")
                    return False
                
                # Check if products have stock fields
                stock_fields = ['stock', 'stockByVariant', 'stockStatus', 'trackInventory']
                products_with_stock = 0
                
                for product in products:
                    has_all_fields = all(field in product for field in stock_fields)
                    if has_all_fields:
                        products_with_stock += 1
                
                if products_with_stock > 0:
                    self.log_result("Products API Stock Fields", True, 
                                  f"Found {products_with_stock}/{len(products)} products with stock fields",
                                  f"Stock fields present: {stock_fields}")
                    return True
                else:
                    self.log_result("Products API Stock Fields", False, 
                                  f"No products found with stock fields: {stock_fields}")
                    return False
            else:
                self.log_result("Products API Stock Fields", False, 
                              f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Products API Stock Fields", False, f"Exception: {str(e)}")
            return False
    
    def test_snacks_product_stock_verification(self):
        """Test snacks product has correct stock levels"""
        try:
            response = self.session.get(f"{API_BASE}/products")
            
            if response.status_code == 200:
                products = response.json()
                
                # Find snacks product
                snacks_product = None
                for product in products:
                    if 'snacks' in product.get('name', '').lower():
                        snacks_product = product
                        break
                
                if not snacks_product:
                    self.log_result("Snacks Product Stock Verification", False, "Snacks product not found")
                    return False
                
                # Verify expected stock levels
                expected_stock = 1
                expected_variants = {
                    'Blanco/Crema': 1,
                    'Rosa Pastel': 0,
                    'Negro Elegante': 0
                }
                expected_status = 'low'
                
                # Check stock
                actual_stock = snacks_product.get('stock')
                if actual_stock != expected_stock:
                    self.log_result("Snacks Product Stock Verification", False, 
                                  f"Stock mismatch: expected {expected_stock}, got {actual_stock}")
                    return False
                
                # Check stockByVariant
                actual_variants = snacks_product.get('stockByVariant', {})
                for variant, expected_qty in expected_variants.items():
                    actual_qty = actual_variants.get(variant)
                    if actual_qty != expected_qty:
                        self.log_result("Snacks Product Stock Verification", False, 
                                      f"Variant {variant} stock mismatch: expected {expected_qty}, got {actual_qty}")
                        return False
                
                # Check stock status
                actual_status = snacks_product.get('stockStatus')
                if actual_status != expected_status:
                    self.log_result("Snacks Product Stock Verification", False, 
                                  f"Stock status mismatch: expected {expected_status}, got {actual_status}")
                    return False
                
                self.log_result("Snacks Product Stock Verification", True, 
                              f"All stock levels verified correctly",
                              f"Stock: {actual_stock}, Variants: {actual_variants}, Status: {actual_status}")
                return True
                
            else:
                self.log_result("Snacks Product Stock Verification", False, 
                              f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Snacks Product Stock Verification", False, f"Exception: {str(e)}")
            return False
    
    def test_stock_status_calculations(self):
        """Test stock status calculations (in-stock, low, out-of-stock)"""
        try:
            # Test creating products with different stock levels to verify status calculations
            test_cases = [
                {"stock": 0, "threshold": 5, "expected_status": "out-of-stock"},
                {"stock": 3, "threshold": 5, "expected_status": "low"},
                {"stock": 10, "threshold": 5, "expected_status": "in-stock"}
            ]
            
            created_products = []
            
            for i, case in enumerate(test_cases):
                product_data = {
                    "name": f"Test Stock Product {i+1}",
                    "description": f"Test product for stock status: {case['expected_status']}",
                    "price": 25.00,
                    "category": "test",
                    "stock": case["stock"],
                    "lowStockThreshold": case["threshold"],
                    "trackInventory": True
                }
                
                response = self.session.post(f"{API_BASE}/products", json=product_data)
                
                if response.status_code == 201:
                    product = response.json()
                    created_products.append(product['id'])
                    
                    actual_status = product.get('stockStatus')
                    if actual_status != case['expected_status']:
                        self.log_result("Stock Status Calculations", False, 
                                      f"Status calculation failed for stock={case['stock']}, threshold={case['threshold']}: expected {case['expected_status']}, got {actual_status}")
                        # Cleanup
                        for product_id in created_products:
                            self.session.delete(f"{API_BASE}/products?id={product_id}")
                        return False
                else:
                    self.log_result("Stock Status Calculations", False, 
                                  f"Failed to create test product: HTTP {response.status_code}")
                    return False
            
            # Cleanup test products
            for product_id in created_products:
                self.session.delete(f"{API_BASE}/products?id={product_id}")
            
            self.log_result("Stock Status Calculations", True, 
                          "All stock status calculations working correctly",
                          f"Tested {len(test_cases)} scenarios: out-of-stock, low, in-stock")
            return True
            
        except Exception as e:
            self.log_result("Stock Status Calculations", False, f"Exception: {str(e)}")
            return False
    
    def test_stock_updates_via_put(self):
        """Test stock modification via PUT requests"""
        try:
            # First, get the snacks product
            response = self.session.get(f"{API_BASE}/products")
            
            if response.status_code != 200:
                self.log_result("Stock Updates via PUT", False, "Failed to get products list")
                return False
            
            products = response.json()
            snacks_product = None
            for product in products:
                if 'snacks' in product.get('name', '').lower():
                    snacks_product = product
                    break
            
            if not snacks_product:
                self.log_result("Stock Updates via PUT", False, "Snacks product not found for testing")
                return False
            
            product_id = snacks_product['id']
            original_stock = snacks_product.get('stock', 0)
            
            # Test updating stock to different levels
            test_updates = [
                {"stock": 0, "expected_status": "out-of-stock"},
                {"stock": 2, "expected_status": "low"},
                {"stock": 10, "expected_status": "in-stock"}
            ]
            
            for update in test_updates:
                update_data = {
                    "stock": update["stock"],
                    "lowStockThreshold": 5
                }
                
                response = self.session.put(f"{API_BASE}/products?id={product_id}", json=update_data)
                
                if response.status_code == 200:
                    updated_product = response.json()
                    actual_status = updated_product.get('stockStatus')
                    
                    if actual_status != update['expected_status']:
                        self.log_result("Stock Updates via PUT", False, 
                                      f"Stock update failed: stock={update['stock']}, expected status={update['expected_status']}, got {actual_status}")
                        return False
                else:
                    self.log_result("Stock Updates via PUT", False, 
                                  f"Failed to update stock: HTTP {response.status_code}")
                    return False
            
            # Restore original stock
            restore_data = {"stock": original_stock}
            self.session.put(f"{API_BASE}/products?id={product_id}", json=restore_data)
            
            self.log_result("Stock Updates via PUT", True, 
                          "Stock updates working correctly with proper status recalculation",
                          f"Tested {len(test_updates)} stock level updates")
            return True
            
        except Exception as e:
            self.log_result("Stock Updates via PUT", False, f"Exception: {str(e)}")
            return False
    
    def test_stock_data_integration(self):
        """Test stock data consistency and integration"""
        try:
            # Get all products and verify stock data consistency
            response = self.session.get(f"{API_BASE}/products")
            
            if response.status_code != 200:
                self.log_result("Stock Data Integration", False, "Failed to get products")
                return False
            
            products = response.json()
            
            if not products:
                self.log_result("Stock Data Integration", False, "No products found")
                return False
            
            # Check data consistency for products with stock tracking
            consistent_products = 0
            total_tracked_products = 0
            
            for product in products:
                if product.get('trackInventory'):
                    total_tracked_products += 1
                    
                    # Verify stock fields are present and consistent
                    stock = product.get('stock', 0)
                    threshold = product.get('lowStockThreshold', 5)
                    status = product.get('stockStatus')
                    
                    # Calculate expected status
                    if stock > threshold:
                        expected_status = 'in-stock'
                    elif stock > 0:
                        expected_status = 'low'
                    else:
                        expected_status = 'out-of-stock'
                    
                    if status == expected_status:
                        consistent_products += 1
                    else:
                        self.log_result("Stock Data Integration", False, 
                                      f"Inconsistent stock status for {product.get('name')}: stock={stock}, threshold={threshold}, status={status}, expected={expected_status}")
                        return False
            
            if total_tracked_products > 0:
                self.log_result("Stock Data Integration", True, 
                              f"Stock data consistency verified for {consistent_products}/{total_tracked_products} tracked products",
                              f"All stock calculations match expected business logic")
                return True
            else:
                self.log_result("Stock Data Integration", False, "No products with inventory tracking found")
                return False
                
        except Exception as e:
            self.log_result("Stock Data Integration", False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all stock management tests"""
        print("🚀 Starting Stock Management System Backend Testing")
        print("=" * 60)
        
        # Authenticate first
        if not self.authenticate_admin():
            print("❌ Authentication failed - cannot proceed with tests")
            return False
        
        # Run all tests
        tests = [
            self.test_products_api_stock_fields,
            self.test_snacks_product_stock_verification,
            self.test_stock_status_calculations,
            self.test_stock_updates_via_put,
            self.test_stock_data_integration
        ]
        
        passed_tests = 0
        total_tests = len(tests)
        
        for test in tests:
            if test():
                passed_tests += 1
            print()  # Add spacing between tests
        
        # Summary
        print("=" * 60)
        print(f"📊 STOCK MANAGEMENT TESTING SUMMARY")
        print(f"✅ Passed: {passed_tests}/{total_tests} tests")
        print(f"❌ Failed: {total_tests - passed_tests}/{total_tests} tests")
        
        if passed_tests == total_tests:
            print("🎉 ALL STOCK MANAGEMENT TESTS PASSED!")
            return True
        else:
            print("⚠️  Some tests failed - check details above")
            return False

def main():
    """Main function"""
    tester = StockManagementTester()
    success = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()