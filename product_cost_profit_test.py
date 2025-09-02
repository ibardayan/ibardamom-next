#!/usr/bin/env python3
"""
Product Cost/Profit System and Dashboard Metrics Backend Testing
Testing the new product cost/profit tracking system and dashboard analytics functionality
"""

import requests
import json
import sys
import os
from datetime import datetime
import math

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://blogfix-quill.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/data-api"

# Test credentials
ADMIN_EMAIL = "admin@ibardamom.com"
ADMIN_PASSWORD = "admin123"

# Expected snacks product details from review request
EXPECTED_SNACKS_PRODUCT = {
    "id": "a2315874-a486-485b-a38c-50e02a57cde6",
    "price": 25.00,
    "cost": 10.55,
    "expected_profit": 14.45,
    "expected_margin": 137.0  # ((25 - 10.55) / 10.55) * 100 = 137%
}

class ProductCostProfitTester:
    def __init__(self):
        self.token = None
        self.test_results = []
        self.created_products = []
        self.created_orders = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        print(f"   {message}")
        if details:
            print(f"   Details: {details}")
        print()
        
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'details': details
        })
    
    def test_admin_authentication(self):
        """Test admin login for product/order management"""
        print("🔐 Testing Admin Authentication...")
        
        try:
            response = requests.post(f"{API_BASE}/auth/login", 
                json={
                    "email": ADMIN_EMAIL,
                    "password": ADMIN_PASSWORD
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('token'):
                    self.token = data['token']
                    user_info = data.get('user', {})
                    self.log_result(
                        "Admin Authentication", 
                        True,
                        f"Successfully authenticated as {user_info.get('email', 'admin')} with role {user_info.get('role', 'admin')}",
                        f"Token received: {self.token[:20]}..."
                    )
                    return True
                else:
                    self.log_result("Admin Authentication", False, f"Login failed: {data.get('message', 'Unknown error')}")
                    return False
            else:
                self.log_result("Admin Authentication", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Admin Authentication", False, f"Connection error: {str(e)}")
            return False
    
    def test_products_api_with_cost_fields(self):
        """Test GET /data-api/products - verify new cost, profit, profitMargin fields are returned"""
        print("💰 Testing Products API with Cost Fields...")
        
        try:
            response = requests.get(f"{API_BASE}/products", timeout=10)
            
            if response.status_code == 200:
                products = response.json()
                
                if isinstance(products, list) and len(products) > 0:
                    # Check if products have the new cost/profit fields
                    sample_product = products[0]
                    required_fields = ['cost', 'profit', 'profitMargin']
                    missing_fields = [field for field in required_fields if field not in sample_product]
                    
                    if not missing_fields:
                        # Verify profit calculations are correct
                        cost_profit_products = [p for p in products if 'cost' in p and 'profit' in p and p.get('cost', 0) > 0]
                        calculation_errors = []
                        
                        for product in cost_profit_products:
                            price = float(product.get('price', 0))
                            cost = float(product.get('cost', 0))
                            profit = float(product.get('profit', 0))
                            margin = float(product.get('profitMargin', 0))
                            
                            expected_profit = price - cost
                            expected_margin = ((price - cost) / cost) * 100 if cost > 0 else 0
                            
                            if abs(profit - expected_profit) > 0.01:
                                calculation_errors.append(f"Product {product.get('name', 'Unknown')}: profit {profit} != expected {expected_profit}")
                            
                            if abs(margin - expected_margin) > 0.1:
                                calculation_errors.append(f"Product {product.get('name', 'Unknown')}: margin {margin}% != expected {expected_margin:.1f}%")
                        
                        if not calculation_errors:
                            self.log_result(
                                "Products API with Cost Fields", 
                                True,
                                f"Successfully retrieved {len(products)} products with cost/profit fields",
                                f"Products with cost data: {len(cost_profit_products)}, All calculations correct"
                            )
                            return True
                        else:
                            self.log_result("Products API with Cost Fields", False, f"Profit calculation errors found: {calculation_errors[:3]}")
                            return False
                    else:
                        self.log_result("Products API with Cost Fields", False, f"Missing required fields: {missing_fields}")
                        return False
                else:
                    self.log_result("Products API with Cost Fields", False, "No products found or invalid response format")
                    return False
            else:
                self.log_result("Products API with Cost Fields", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Products API with Cost Fields", False, f"Connection error: {str(e)}")
            return False
    
    def test_single_product_with_profit_fields(self):
        """Test GET /data-api/products?id={product_id} - test single product with profit fields"""
        print("🔍 Testing Single Product with Profit Fields...")
        
        try:
            # First get all products to find one with cost data
            response = requests.get(f"{API_BASE}/products", timeout=10)
            
            if response.status_code == 200:
                products = response.json()
                cost_products = [p for p in products if p.get('cost', 0) > 0]
                
                if cost_products:
                    test_product = cost_products[0]
                    product_id = test_product['id']
                    
                    # Test single product retrieval
                    single_response = requests.get(f"{API_BASE}/products?id={product_id}", timeout=10)
                    
                    if single_response.status_code == 200:
                        product = single_response.json()
                        
                        # Verify all profit fields are present and correct
                        required_fields = ['id', 'name', 'price', 'cost', 'profit', 'profitMargin']
                        missing_fields = [field for field in required_fields if field not in product]
                        
                        if not missing_fields:
                            # Verify calculations
                            price = float(product['price'])
                            cost = float(product['cost'])
                            profit = float(product['profit'])
                            margin = float(product['profitMargin'])
                            
                            expected_profit = price - cost
                            expected_margin = ((price - cost) / cost) * 100 if cost > 0 else 0
                            
                            profit_correct = abs(profit - expected_profit) < 0.01
                            margin_correct = abs(margin - expected_margin) < 0.1
                            
                            if profit_correct and margin_correct:
                                self.log_result(
                                    "Single Product with Profit Fields", 
                                    True,
                                    f"Successfully retrieved product '{product['name']}' with correct profit calculations",
                                    f"Price: ${price}, Cost: ${cost}, Profit: ${profit}, Margin: {margin:.1f}%"
                                )
                                return True
                            else:
                                self.log_result("Single Product with Profit Fields", False, f"Incorrect calculations - Profit: {profit} vs {expected_profit}, Margin: {margin} vs {expected_margin}")
                                return False
                        else:
                            self.log_result("Single Product with Profit Fields", False, f"Missing fields: {missing_fields}")
                            return False
                    else:
                        self.log_result("Single Product with Profit Fields", False, f"Single product request failed: HTTP {single_response.status_code}")
                        return False
                else:
                    self.log_result("Single Product with Profit Fields", False, "No products with cost data found for testing")
                    return False
            else:
                self.log_result("Single Product with Profit Fields", False, f"Failed to get products list: HTTP {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Single Product with Profit Fields", False, f"Connection error: {str(e)}")
            return False
    
    def test_snacks_product_verification(self):
        """Verify the newly created snacks product with specific ID and profit calculations"""
        print("🍿 Testing Snacks Product Verification...")
        
        expected = EXPECTED_SNACKS_PRODUCT
        
        try:
            # Try to get the specific snacks product
            response = requests.get(f"{API_BASE}/products?id={expected['id']}", timeout=10)
            
            if response.status_code == 200:
                product = response.json()
                
                # Verify product exists and has correct data
                if product.get('id') == expected['id']:
                    price = float(product.get('price', 0))
                    cost = float(product.get('cost', 0))
                    profit = float(product.get('profit', 0))
                    margin = float(product.get('profitMargin', 0))
                    images = product.get('images', [])
                    
                    # Verify expected values
                    price_correct = abs(price - expected['price']) < 0.01
                    cost_correct = abs(cost - expected['cost']) < 0.01
                    profit_correct = abs(profit - expected['expected_profit']) < 0.01
                    margin_correct = abs(margin - expected['expected_margin']) < 1.0  # Allow 1% tolerance
                    has_images = len(images) >= 4
                    
                    all_correct = price_correct and cost_correct and profit_correct and margin_correct
                    
                    if all_correct:
                        self.log_result(
                            "Snacks Product Verification", 
                            True,
                            f"Snacks product verified with correct profit calculations and {len(images)} images",
                            f"Price: ${price}, Cost: ${cost}, Profit: ${profit}, Margin: {margin:.1f}%, Images: {len(images)}"
                        )
                        return True
                    else:
                        errors = []
                        if not price_correct: errors.append(f"Price: {price} != {expected['price']}")
                        if not cost_correct: errors.append(f"Cost: {cost} != {expected['cost']}")
                        if not profit_correct: errors.append(f"Profit: {profit} != {expected['expected_profit']}")
                        if not margin_correct: errors.append(f"Margin: {margin} != {expected['expected_margin']}")
                        
                        self.log_result("Snacks Product Verification", False, f"Incorrect values: {', '.join(errors)}")
                        return False
                else:
                    self.log_result("Snacks Product Verification", False, f"Product ID mismatch or not found: {product.get('id', 'None')} != {expected['id']}")
                    return False
            elif response.status_code == 404:
                self.log_result("Snacks Product Verification", False, f"Snacks product with ID {expected['id']} not found in database")
                return False
            else:
                self.log_result("Snacks Product Verification", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Snacks Product Verification", False, f"Connection error: {str(e)}")
            return False
    
    def test_product_creation_with_cost_calculation(self):
        """Test POST /data-api/products - test creating products with cost field and automatic profit calculation"""
        print("➕ Testing Product Creation with Cost Calculation...")
        
        test_product = {
            "name": "Test Product with Cost Tracking",
            "description": "A test product to verify cost/profit calculations",
            "price": 50.00,
            "cost": 20.00,
            "currency": "USD",
            "category": "test",
            "productType": "digital",
            "featured": False,
            "active": True
        }
        
        try:
            headers = {"Content-Type": "application/json"}
            if self.token:
                headers["Authorization"] = f"Bearer {self.token}"
            
            response = requests.post(f"{API_BASE}/products", 
                json=test_product,
                headers=headers,
                timeout=15
            )
            
            if response.status_code == 201:
                product = response.json()
                product_id = product.get('id')
                
                if product_id:
                    self.created_products.append(product_id)
                
                # Verify automatic profit calculation
                price = float(product.get('price', 0))
                cost = float(product.get('cost', 0))
                profit = float(product.get('profit', 0))
                margin = float(product.get('profitMargin', 0))
                
                expected_profit = test_product['price'] - test_product['cost']  # 30.00
                expected_margin = ((test_product['price'] - test_product['cost']) / test_product['cost']) * 100  # 150%
                
                profit_correct = abs(profit - expected_profit) < 0.01
                margin_correct = abs(margin - expected_margin) < 0.1
                
                if profit_correct and margin_correct:
                    self.log_result(
                        "Product Creation with Cost Calculation", 
                        True,
                        f"Successfully created product with automatic profit calculation",
                        f"Price: ${price}, Cost: ${cost}, Profit: ${profit}, Margin: {margin:.1f}%"
                    )
                    return True
                else:
                    self.log_result("Product Creation with Cost Calculation", False, f"Incorrect calculations - Profit: {profit} vs {expected_profit}, Margin: {margin} vs {expected_margin}")
                    return False
            else:
                self.log_result("Product Creation with Cost Calculation", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Product Creation with Cost Calculation", False, f"Connection error: {str(e)}")
            return False
    
    def test_product_update_with_cost_recalculation(self):
        """Test PUT /data-api/products?id={product_id} - test updating products with cost changes and profit recalculation"""
        print("📝 Testing Product Update with Cost Recalculation...")
        
        if not self.created_products:
            self.log_result("Product Update with Cost Recalculation", False, "No products available to update")
            return False
        
        product_id = self.created_products[0]
        
        # Update with new cost and price
        update_data = {
            "price": 75.00,
            "cost": 25.00,
            "description": "Updated test product with new cost/profit calculations"
        }
        
        try:
            headers = {"Content-Type": "application/json"}
            if self.token:
                headers["Authorization"] = f"Bearer {self.token}"
            
            response = requests.put(f"{API_BASE}/products?id={product_id}", 
                json=update_data,
                headers=headers,
                timeout=15
            )
            
            if response.status_code == 200:
                product = response.json()
                
                # Verify recalculated profit fields
                price = float(product.get('price', 0))
                cost = float(product.get('cost', 0))
                profit = float(product.get('profit', 0))
                margin = float(product.get('profitMargin', 0))
                
                expected_profit = update_data['price'] - update_data['cost']  # 50.00
                expected_margin = ((update_data['price'] - update_data['cost']) / update_data['cost']) * 100  # 200%
                
                profit_correct = abs(profit - expected_profit) < 0.01
                margin_correct = abs(margin - expected_margin) < 0.1
                
                if profit_correct and margin_correct:
                    self.log_result(
                        "Product Update with Cost Recalculation", 
                        True,
                        f"Successfully updated product with recalculated profit fields",
                        f"New Price: ${price}, Cost: ${cost}, Profit: ${profit}, Margin: {margin:.1f}%"
                    )
                    return True
                else:
                    self.log_result("Product Update with Cost Recalculation", False, f"Incorrect recalculations - Profit: {profit} vs {expected_profit}, Margin: {margin} vs {expected_margin}")
                    return False
            else:
                self.log_result("Product Update with Cost Recalculation", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Product Update with Cost Recalculation", False, f"Connection error: {str(e)}")
            return False
    
    def test_orders_api_with_cost_tracking(self):
        """Test GET /data-api/orders - verify orders return cost and profit fields"""
        print("📦 Testing Orders API with Cost Tracking...")
        
        try:
            response = requests.get(f"{API_BASE}/orders", timeout=10)
            
            if response.status_code == 200:
                orders = response.json()
                
                if isinstance(orders, list):
                    if len(orders) > 0:
                        # Check if orders have the new cost/profit fields
                        sample_order = orders[0]
                        required_fields = ['totalCost', 'totalProfit', 'profitMargin']
                        missing_fields = [field for field in required_fields if field not in sample_order]
                        
                        if not missing_fields:
                            # Verify profit calculations for orders with cost data
                            cost_orders = [o for o in orders if o.get('totalCost', 0) > 0]
                            calculation_errors = []
                            
                            for order in cost_orders:
                                total = float(order.get('total', 0))
                                total_cost = float(order.get('totalCost', 0))
                                total_profit = float(order.get('totalProfit', 0))
                                margin = float(order.get('profitMargin', 0))
                                
                                expected_profit = total - total_cost
                                expected_margin = ((total - total_cost) / total_cost) * 100 if total_cost > 0 else 0
                                
                                if abs(total_profit - expected_profit) > 0.01:
                                    calculation_errors.append(f"Order {order.get('orderNumber', 'Unknown')}: profit {total_profit} != expected {expected_profit}")
                                
                                if abs(margin - expected_margin) > 0.1:
                                    calculation_errors.append(f"Order {order.get('orderNumber', 'Unknown')}: margin {margin}% != expected {expected_margin:.1f}%")
                            
                            if not calculation_errors:
                                self.log_result(
                                    "Orders API with Cost Tracking", 
                                    True,
                                    f"Successfully retrieved {len(orders)} orders with cost/profit fields",
                                    f"Orders with cost data: {len(cost_orders)}, All calculations correct"
                                )
                                return True
                            else:
                                self.log_result("Orders API with Cost Tracking", False, f"Profit calculation errors: {calculation_errors[:3]}")
                                return False
                        else:
                            self.log_result("Orders API with Cost Tracking", False, f"Missing required fields: {missing_fields}")
                            return False
                    else:
                        self.log_result("Orders API with Cost Tracking", True, "No orders found - API structure correct but no data to verify calculations")
                        return True
                else:
                    self.log_result("Orders API with Cost Tracking", False, "Invalid response format - expected array")
                    return False
            else:
                self.log_result("Orders API with Cost Tracking", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Orders API with Cost Tracking", False, f"Connection error: {str(e)}")
            return False
    
    def test_order_creation_with_profit_calculation(self):
        """Test POST /data-api/orders - test creating orders with totalCost and totalProfit fields"""
        print("🛒 Testing Order Creation with Profit Calculation...")
        
        test_order = {
            "customerInfo": {
                "name": "Test Customer",
                "email": "test@example.com",
                "phone": "+507 1234-5678",
                "address": "Test Address 123",
                "city": "Panama City",
                "country": "Panamá"
            },
            "items": [
                {
                    "productId": "test-product-1",
                    "name": "Test Product 1",
                    "price": 25.00,
                    "cost": 10.00,
                    "quantity": 2
                },
                {
                    "productId": "test-product-2", 
                    "name": "Test Product 2",
                    "price": 50.00,
                    "cost": 20.00,
                    "quantity": 1
                }
            ],
            "subtotal": 100.00,
            "shipping": 5.00,
            "tax": 0.00,
            "total": 105.00,
            "totalCost": 40.00,  # (10*2) + (20*1) = 40
            "currency": "USD",
            "paymentMethod": "test",
            "notes": "Test order for cost/profit verification"
        }
        
        try:
            headers = {"Content-Type": "application/json"}
            if self.token:
                headers["Authorization"] = f"Bearer {self.token}"
            
            response = requests.post(f"{API_BASE}/orders", 
                json=test_order,
                headers=headers,
                timeout=15
            )
            
            if response.status_code == 201:
                order = response.json()
                order_id = order.get('id')
                
                if order_id:
                    self.created_orders.append(order_id)
                
                # Verify automatic profit calculation
                total = float(order.get('total', 0))
                total_cost = float(order.get('totalCost', 0))
                total_profit = float(order.get('totalProfit', 0))
                margin = float(order.get('profitMargin', 0))
                
                expected_profit = test_order['total'] - test_order['totalCost']  # 65.00
                expected_margin = ((test_order['total'] - test_order['totalCost']) / test_order['totalCost']) * 100  # 162.5%
                
                profit_correct = abs(total_profit - expected_profit) < 0.01
                margin_correct = abs(margin - expected_margin) < 0.1
                
                if profit_correct and margin_correct:
                    self.log_result(
                        "Order Creation with Profit Calculation", 
                        True,
                        f"Successfully created order with automatic profit calculation",
                        f"Total: ${total}, Cost: ${total_cost}, Profit: ${total_profit}, Margin: {margin:.1f}%"
                    )
                    return True
                else:
                    self.log_result("Order Creation with Profit Calculation", False, f"Incorrect calculations - Profit: {total_profit} vs {expected_profit}, Margin: {margin} vs {expected_margin}")
                    return False
            else:
                self.log_result("Order Creation with Profit Calculation", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_result("Order Creation with Profit Calculation", False, f"Connection error: {str(e)}")
            return False
    
    def test_dashboard_data_integration(self):
        """Test data flows for dashboard metrics - verify APIs return proper data for dashboard calculations"""
        print("📊 Testing Dashboard Data Integration...")
        
        try:
            # Test products API for dashboard
            products_response = requests.get(f"{API_BASE}/products", timeout=10)
            orders_response = requests.get(f"{API_BASE}/orders", timeout=10)
            
            products_success = products_response.status_code == 200
            orders_success = orders_response.status_code == 200
            
            if products_success and orders_success:
                products = products_response.json()
                orders = orders_response.json()
                
                # Calculate dashboard metrics
                total_products = len(products) if isinstance(products, list) else 0
                total_orders = len(orders) if isinstance(orders, list) else 0
                
                # Calculate profit metrics
                products_with_profit = [p for p in products if isinstance(p, dict) and 'profit' in p and 'profitMargin' in p]
                orders_with_profit = [o for o in orders if isinstance(o, dict) and 'totalProfit' in o and 'profitMargin' in o]
                
                total_product_profit = sum(float(p.get('profit', 0)) for p in products_with_profit)
                total_order_profit = sum(float(o.get('totalProfit', 0)) for o in orders_with_profit)
                
                avg_product_margin = sum(float(p.get('profitMargin', 0)) for p in products_with_profit) / len(products_with_profit) if products_with_profit else 0
                avg_order_margin = sum(float(o.get('profitMargin', 0)) for o in orders_with_profit) / len(orders_with_profit) if orders_with_profit else 0
                
                # Verify data structure for dashboard
                dashboard_data = {
                    "products": {
                        "total": total_products,
                        "with_cost_data": len(products_with_profit),
                        "total_profit_potential": total_product_profit,
                        "avg_margin": avg_product_margin
                    },
                    "orders": {
                        "total": total_orders,
                        "with_profit_data": len(orders_with_profit),
                        "total_profit_realized": total_order_profit,
                        "avg_margin": avg_order_margin
                    }
                }
                
                # Verify dashboard can calculate key metrics
                has_product_data = total_products > 0
                has_profit_data = len(products_with_profit) > 0 or len(orders_with_profit) > 0
                can_calculate_metrics = has_product_data and has_profit_data
                
                if can_calculate_metrics:
                    self.log_result(
                        "Dashboard Data Integration", 
                        True,
                        f"Dashboard APIs provide complete data for profit analytics",
                        f"Products: {total_products} ({len(products_with_profit)} with profit), Orders: {total_orders} ({len(orders_with_profit)} with profit)"
                    )
                    return True
                else:
                    self.log_result("Dashboard Data Integration", False, f"Insufficient data for dashboard metrics - Products: {has_product_data}, Profit data: {has_profit_data}")
                    return False
            else:
                errors = []
                if not products_success: errors.append(f"Products API: {products_response.status_code}")
                if not orders_success: errors.append(f"Orders API: {orders_response.status_code}")
                
                self.log_result("Dashboard Data Integration", False, f"API errors: {', '.join(errors)}")
                return False
                
        except Exception as e:
            self.log_result("Dashboard Data Integration", False, f"Connection error: {str(e)}")
            return False
    
    def cleanup_test_data(self):
        """Clean up test products and orders"""
        print("🧹 Cleaning up test data...")
        
        cleanup_results = {"products": 0, "orders": 0}
        
        # Clean up test products
        for product_id in self.created_products:
            try:
                headers = {}
                if self.token:
                    headers["Authorization"] = f"Bearer {self.token}"
                
                response = requests.delete(f"{API_BASE}/products?id={product_id}", 
                    headers=headers,
                    timeout=10
                )
                
                if response.status_code == 200:
                    cleanup_results["products"] += 1
                    
            except Exception as e:
                print(f"   Error deleting product {product_id}: {str(e)}")
        
        # Clean up test orders
        for order_id in self.created_orders:
            try:
                headers = {}
                if self.token:
                    headers["Authorization"] = f"Bearer {self.token}"
                
                response = requests.delete(f"{API_BASE}/orders?id={order_id}", 
                    headers=headers,
                    timeout=10
                )
                
                if response.status_code == 200:
                    cleanup_results["orders"] += 1
                    
            except Exception as e:
                print(f"   Error deleting order {order_id}: {str(e)}")
        
        self.log_result(
            "Test Data Cleanup", 
            True,
            f"Cleaned up {cleanup_results['products']} products and {cleanup_results['orders']} orders",
            f"Test environment restored"
        )
        
        return True
    
    def run_all_tests(self):
        """Run all product cost/profit system tests"""
        print("🚀 Starting Product Cost/Profit System and Dashboard Metrics Tests")
        print("=" * 80)
        
        # Test sequence
        tests = [
            self.test_admin_authentication,
            self.test_products_api_with_cost_fields,
            self.test_single_product_with_profit_fields,
            self.test_snacks_product_verification,
            self.test_product_creation_with_cost_calculation,
            self.test_product_update_with_cost_recalculation,
            self.test_orders_api_with_cost_tracking,
            self.test_order_creation_with_profit_calculation,
            self.test_dashboard_data_integration,
            self.cleanup_test_data
        ]
        
        for test in tests:
            test()
        
        # Summary
        print("=" * 80)
        print("📊 PRODUCT COST/PROFIT SYSTEM TEST SUMMARY")
        print("=" * 80)
        
        passed = len([r for r in self.test_results if r['success']])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        print()
        
        if passed == total:
            print("🎉 ALL TESTS PASSED! Product Cost/Profit System is working correctly!")
            print("✅ Products API returns cost, profit, and profitMargin fields")
            print("✅ Profit calculations are mathematically accurate")
            print("✅ Orders API tracks totalCost and totalProfit correctly")
            print("✅ Dashboard data integration is ready for analytics")
            print("✅ All CRUD operations maintain profit calculation integrity")
        else:
            print("❌ Some tests failed. Check the details above.")
            failed_tests = [r for r in self.test_results if not r['success']]
            for test in failed_tests:
                print(f"   - {test['test']}: {test['message']}")
        
        print()
        return passed == total

if __name__ == "__main__":
    tester = ProductCostProfitTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)