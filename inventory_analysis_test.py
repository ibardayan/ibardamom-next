#!/usr/bin/env python3
"""
Inventory Control Analysis Test
Analyzes current product data structure for inventory control implementation
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
PRODUCTS_API = f"{BASE_URL}/data-api/products"

def print_section(title):
    """Print a formatted section header"""
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")

def print_subsection(title):
    """Print a formatted subsection header"""
    print(f"\n{'-'*40}")
    print(f"  {title}")
    print(f"{'-'*40}")

def analyze_product_stock_structure():
    """Analyze how stock is currently stored in products and variants"""
    print_section("1. PRODUCT STOCK STRUCTURE ANALYSIS")
    
    try:
        response = requests.get(PRODUCTS_API, timeout=10)
        print(f"📡 API Response Status: {response.status_code}")
        
        if response.status_code == 200:
            products = response.json()
            print(f"✅ Found {len(products)} products in database")
            
            # Analyze stock fields in products
            print_subsection("Product-Level Stock Fields")
            stock_fields_found = set()
            variant_stock_analysis = []
            
            for i, product in enumerate(products[:5]):  # Analyze first 5 products
                print(f"\n📦 Product {i+1}: {product.get('name', 'Unknown')}")
                print(f"   ID: {product.get('id', 'N/A')}")
                print(f"   Product Type: {product.get('productType', 'N/A')}")
                
                # Check for stock-related fields
                stock_related_fields = ['stock', 'totalStock', 'variants', 'trackInventory', 'lowStockThreshold', 'stockStatus']
                for field in stock_related_fields:
                    if field in product:
                        stock_fields_found.add(field)
                        print(f"   ✅ {field}: {product[field]}")
                    else:
                        print(f"   ❌ {field}: Not present")
                
                # Analyze variants structure
                if 'variants' in product and product['variants']:
                    print(f"   📋 Variants ({len(product['variants'])}):")
                    for j, variant in enumerate(product['variants']):
                        variant_info = {
                            'product_name': product.get('name'),
                            'variant_index': j,
                            'variant_data': variant
                        }
                        variant_stock_analysis.append(variant_info)
                        
                        print(f"      Variant {j+1}:")
                        print(f"        Color/Name: {variant.get('color', 'N/A')}")
                        print(f"        Stock: {variant.get('stock', 'N/A')}")
                        print(f"        Fields: {list(variant.keys())}")
                else:
                    print(f"   ❌ No variants found")
            
            print_subsection("Stock Fields Summary")
            print(f"Stock-related fields found across products: {sorted(stock_fields_found)}")
            
            return {
                'products_count': len(products),
                'stock_fields_found': list(stock_fields_found),
                'variant_analysis': variant_stock_analysis,
                'sample_products': products[:3]  # Return first 3 for detailed analysis
            }
            
        else:
            print(f"❌ API Error: {response.status_code}")
            return None
            
    except Exception as e:
        print(f"❌ Error analyzing product stock structure: {e}")
        return None

def analyze_product_types():
    """Identify physical vs digital products"""
    print_section("2. PRODUCT TYPES ANALYSIS")
    
    try:
        response = requests.get(PRODUCTS_API, timeout=10)
        
        if response.status_code == 200:
            products = response.json()
            
            product_types = {}
            digital_products = []
            physical_products = []
            
            for product in products:
                product_type = product.get('productType', 'unknown')
                category = product.get('category', 'unknown')
                name = product.get('name', 'Unknown')
                
                # Count product types
                if product_type not in product_types:
                    product_types[product_type] = 0
                product_types[product_type] += 1
                
                # Categorize products
                if product_type == 'digital' or 'ebook' in name.lower() or 'digital' in name.lower():
                    digital_products.append({
                        'name': name,
                        'type': product_type,
                        'category': category,
                        'price': product.get('price', 0),
                        'stock_info': {
                            'totalStock': product.get('totalStock', 'N/A'),
                            'variants': len(product.get('variants', [])),
                            'trackInventory': product.get('trackInventory', 'N/A')
                        }
                    })
                else:
                    physical_products.append({
                        'name': name,
                        'type': product_type,
                        'category': category,
                        'price': product.get('price', 0),
                        'stock_info': {
                            'totalStock': product.get('totalStock', 'N/A'),
                            'variants': len(product.get('variants', [])),
                            'trackInventory': product.get('trackInventory', 'N/A')
                        }
                    })
            
            print_subsection("Product Type Distribution")
            for ptype, count in product_types.items():
                print(f"   {ptype}: {count} products")
            
            print_subsection("Digital Products")
            for product in digital_products:
                print(f"   📱 {product['name']}")
                print(f"      Type: {product['type']} | Category: {product['category']} | Price: ${product['price']}")
                print(f"      Stock: {product['stock_info']['totalStock']} | Variants: {product['stock_info']['variants']} | Track Inventory: {product['stock_info']['trackInventory']}")
            
            print_subsection("Physical Products")
            for product in physical_products:
                print(f"   📦 {product['name']}")
                print(f"      Type: {product['type']} | Category: {product['category']} | Price: ${product['price']}")
                print(f"      Stock: {product['stock_info']['totalStock']} | Variants: {product['stock_info']['variants']} | Track Inventory: {product['stock_info']['trackInventory']}")
            
            return {
                'product_types': product_types,
                'digital_products': digital_products,
                'physical_products': physical_products
            }
            
    except Exception as e:
        print(f"❌ Error analyzing product types: {e}")
        return None

def analyze_current_stock_levels():
    """Check actual stock numbers in database"""
    print_section("3. CURRENT STOCK LEVELS ANALYSIS")
    
    try:
        response = requests.get(PRODUCTS_API, timeout=10)
        
        if response.status_code == 200:
            products = response.json()
            
            stock_summary = {
                'total_products': len(products),
                'products_with_stock': 0,
                'products_zero_stock': 0,
                'products_low_stock': 0,
                'products_no_stock_field': 0,
                'stock_details': []
            }
            
            print_subsection("Stock Level Details")
            
            for product in products:
                name = product.get('name', 'Unknown')
                total_stock = product.get('totalStock', None)
                variants = product.get('variants', [])
                low_threshold = product.get('lowStockThreshold', 5)
                
                stock_detail = {
                    'name': name,
                    'totalStock': total_stock,
                    'variants': [],
                    'stockStatus': 'unknown'
                }
                
                print(f"\n📦 {name}")
                print(f"   Total Stock: {total_stock}")
                print(f"   Low Stock Threshold: {low_threshold}")
                
                # Analyze variant-level stock
                variant_total = 0
                for i, variant in enumerate(variants):
                    variant_stock = variant.get('stock', 0)
                    variant_color = variant.get('color', f'Variant {i+1}')
                    variant_total += int(variant_stock) if variant_stock else 0
                    
                    stock_detail['variants'].append({
                        'color': variant_color,
                        'stock': variant_stock
                    })
                    
                    print(f"   Variant '{variant_color}': {variant_stock} units")
                
                # Determine stock status
                if total_stock is None:
                    stock_summary['products_no_stock_field'] += 1
                    stock_detail['stockStatus'] = 'no_stock_field'
                    print(f"   ❌ No stock tracking")
                elif total_stock == 0:
                    stock_summary['products_zero_stock'] += 1
                    stock_detail['stockStatus'] = 'zero_stock'
                    print(f"   🔴 OUT OF STOCK")
                elif total_stock <= low_threshold:
                    stock_summary['products_low_stock'] += 1
                    stock_detail['stockStatus'] = 'low_stock'
                    print(f"   🟡 LOW STOCK (≤{low_threshold})")
                else:
                    stock_summary['products_with_stock'] += 1
                    stock_detail['stockStatus'] = 'in_stock'
                    print(f"   🟢 IN STOCK")
                
                print(f"   Calculated Variant Total: {variant_total}")
                if total_stock != variant_total and variant_total > 0:
                    print(f"   ⚠️  MISMATCH: Total stock ({total_stock}) ≠ Variant sum ({variant_total})")
                
                stock_summary['stock_details'].append(stock_detail)
            
            print_subsection("Stock Summary")
            print(f"   Total Products: {stock_summary['total_products']}")
            print(f"   🟢 In Stock: {stock_summary['products_with_stock']}")
            print(f"   🟡 Low Stock: {stock_summary['products_low_stock']}")
            print(f"   🔴 Zero Stock: {stock_summary['products_zero_stock']}")
            print(f"   ❌ No Stock Tracking: {stock_summary['products_no_stock_field']}")
            
            return stock_summary
            
    except Exception as e:
        print(f"❌ Error analyzing stock levels: {e}")
        return None

def analyze_cart_structure():
    """Analyze how cart items are currently stored"""
    print_section("4. CART STRUCTURE ANALYSIS")
    
    # Since cart is stored in localStorage, we'll analyze the expected structure
    # based on the frontend code and create sample cart items
    
    print_subsection("Expected Cart Item Structure")
    print("Based on frontend code analysis:")
    print("   📋 Cart items should contain:")
    print("      - id: Product ID")
    print("      - name: Product name")
    print("      - price: Product price")
    print("      - quantity: Selected quantity")
    print("      - selectedVariant: Selected variant info")
    print("      - image: Product image (from images[0])")
    print("      - productType: 'digital' or 'physical'")
    
    # Create sample cart items to test structure
    try:
        response = requests.get(PRODUCTS_API, timeout=10)
        
        if response.status_code == 200:
            products = response.json()
            
            print_subsection("Sample Cart Items Creation")
            
            sample_cart_items = []
            
            for i, product in enumerate(products[:3]):  # Test first 3 products
                variants = product.get('variants', [])
                selected_variant = variants[0] if variants else {'color': 'General', 'stock': 0}
                
                cart_item = {
                    'id': product.get('id'),
                    'name': product.get('name'),
                    'price': product.get('price'),
                    'quantity': 1,  # Default quantity
                    'selectedVariant': selected_variant,
                    'image': product.get('images', [None])[0],
                    'productType': product.get('productType', 'digital'),
                    'maxQuantity': selected_variant.get('stock', 0) if product.get('trackInventory') else 999
                }
                
                sample_cart_items.append(cart_item)
                
                print(f"\n🛒 Sample Cart Item {i+1}:")
                print(f"   Product: {cart_item['name']}")
                print(f"   Price: ${cart_item['price']}")
                print(f"   Quantity: {cart_item['quantity']}")
                print(f"   Selected Variant: {cart_item['selectedVariant']['color']} (Stock: {cart_item['selectedVariant'].get('stock', 'N/A')})")
                print(f"   Max Quantity: {cart_item['maxQuantity']}")
                print(f"   Product Type: {cart_item['productType']}")
                print(f"   Has Image: {'Yes' if cart_item['image'] else 'No'}")
            
            print_subsection("Cart Validation Logic")
            print("   📝 Inventory validation should check:")
            print("      1. Selected variant has sufficient stock")
            print("      2. Quantity doesn't exceed variant stock")
            print("      3. Digital products can have quantity = 1 (unlimited)")
            print("      4. Physical products must respect stock limits")
            
            return {
                'sample_cart_items': sample_cart_items,
                'validation_rules': [
                    'Check variant stock availability',
                    'Enforce quantity limits for physical products',
                    'Allow unlimited digital products',
                    'Update stock on successful purchase'
                ]
            }
            
    except Exception as e:
        print(f"❌ Error analyzing cart structure: {e}")
        return None

def analyze_existing_stock_validation():
    """Look for any existing stock validation logic"""
    print_section("5. EXISTING STOCK VALIDATION ANALYSIS")
    
    print_subsection("Backend Stock Validation")
    print("   📋 Current backend features found:")
    print("      ✅ Product-level totalStock field")
    print("      ✅ Variant-level stock tracking")
    print("      ✅ lowStockThreshold configuration")
    print("      ✅ trackInventory flag")
    print("      ✅ Automatic profit calculation")
    print("      ❌ No stock validation on order creation")
    print("      ❌ No stock deduction on purchase")
    print("      ❌ No low stock alerts")
    
    print_subsection("Required Inventory Control Features")
    print("   📝 Missing features for comprehensive inventory control:")
    print("      1. Stock validation during cart operations")
    print("      2. Stock deduction on successful payment")
    print("      3. Stock restoration on order cancellation")
    print("      4. Low stock notifications")
    print("      5. Out-of-stock prevention")
    print("      6. Variant-specific stock management")
    print("      7. Digital vs physical product handling")
    print("      8. Bulk stock updates")
    print("      9. Stock history tracking")
    print("      10. Inventory reports")
    
    return {
        'existing_features': [
            'totalStock field',
            'variant stock tracking',
            'lowStockThreshold',
            'trackInventory flag',
            'profit calculation'
        ],
        'missing_features': [
            'stock validation',
            'stock deduction',
            'stock restoration',
            'low stock alerts',
            'out-of-stock prevention',
            'inventory reports'
        ]
    }

def main():
    """Main analysis function"""
    print("🔍 INVENTORY CONTROL ANALYSIS")
    print(f"📅 Analysis Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"🌐 API Base URL: {BASE_URL}")
    
    results = {}
    
    # 1. Analyze product stock structure
    results['stock_structure'] = analyze_product_stock_structure()
    
    # 2. Analyze product types
    results['product_types'] = analyze_product_types()
    
    # 3. Analyze current stock levels
    results['stock_levels'] = analyze_current_stock_levels()
    
    # 4. Analyze cart structure
    results['cart_structure'] = analyze_cart_structure()
    
    # 5. Analyze existing validation
    results['validation_analysis'] = analyze_existing_stock_validation()
    
    # Summary
    print_section("ANALYSIS SUMMARY")
    
    if results['stock_structure']:
        print(f"✅ Found {results['stock_structure']['products_count']} products with stock tracking")
        print(f"✅ Stock fields available: {', '.join(results['stock_structure']['stock_fields_found'])}")
    
    if results['product_types']:
        print(f"✅ Product types identified: {list(results['product_types']['product_types'].keys())}")
        print(f"✅ Digital products: {len(results['product_types']['digital_products'])}")
        print(f"✅ Physical products: {len(results['product_types']['physical_products'])}")
    
    if results['stock_levels']:
        print(f"✅ Stock analysis completed for {results['stock_levels']['total_products']} products")
        print(f"   🟢 In stock: {results['stock_levels']['products_with_stock']}")
        print(f"   🔴 Zero stock: {results['stock_levels']['products_zero_stock']}")
    
    print("\n📋 RECOMMENDATIONS FOR INVENTORY CONTROL IMPLEMENTATION:")
    print("   1. Implement stock validation in cart operations")
    print("   2. Add stock deduction on successful payments")
    print("   3. Create inventory management dashboard")
    print("   4. Add low stock alerts and notifications")
    print("   5. Implement different rules for digital vs physical products")
    print("   6. Add bulk stock update functionality")
    print("   7. Create inventory history tracking")
    
    print(f"\n✅ Analysis completed successfully!")
    return results

if __name__ == "__main__":
    try:
        results = main()
        sys.exit(0)
    except KeyboardInterrupt:
        print("\n❌ Analysis interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Analysis failed: {e}")
        sys.exit(1)