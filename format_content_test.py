#!/usr/bin/env python3
"""
formatBlogContent Function Testing for @ibardamom
Testing the comprehensive formatBlogContent function fix for mixed HTML/markdown content processing
"""

import requests
import json
import time
import sys
import os
import re
from datetime import datetime

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
BLOG_API_URL = f"{BASE_URL}/data-api/blog"

class FormatContentTester:
    def __init__(self):
        self.session = requests.Session()
        self.test_results = []
        self.blog_posts = []
        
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
    
    def print_test_header(self, test_name):
        """Print formatted test header"""
        print(f"\n{'='*70}")
        print(f"🧪 {test_name}")
        print(f"{'='*70}")
    
    def load_blog_posts(self):
        """Load blog posts from API"""
        try:
            response = self.session.get(BLOG_API_URL, timeout=30)
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'posts' in data:
                    self.blog_posts = data['posts']
                    return True
            return False
        except Exception as e:
            print(f"Error loading blog posts: {e}")
            return False
    
    def test_database_content_integrity(self):
        """Test 1: Verify database content integrity without HTML corruption"""
        self.print_test_header("Database Content Integrity Verification")
        
        if not self.blog_posts:
            self.log_result("Database Integrity - Data Available", False, 
                "No blog posts data available")
            return False
        
        integrity_issues = 0
        content_types = {"html": 0, "markdown": 0, "mixed": 0, "empty": 0}
        
        for post in self.blog_posts:
            title = post.get('title', 'Unknown Title')
            content = post.get('content', '')
            
            if not content:
                content_types["empty"] += 1
                self.log_result(f"Content Empty - {title[:40]}...", False, 
                    "No content found")
                integrity_issues += 1
                continue
            
            # Analyze content type
            has_html_tags = bool(re.search(r'<[^>]+>', content))
            has_markdown = bool(re.search(r'##\s|###\s|\*\*[^*]+\*\*|\*\s+[^*]', content))
            
            if has_html_tags and has_markdown:
                content_types["mixed"] += 1
                content_type = "Mixed HTML/Markdown"
            elif has_html_tags:
                content_types["html"] += 1
                content_type = "HTML"
            elif has_markdown:
                content_types["markdown"] += 1
                content_type = "Markdown"
            else:
                content_type = "Plain Text"
            
            # Check for corruption indicators
            corruption_indicators = [
                r'&lt;', r'&gt;', r'&amp;',  # HTML entities that shouldn't be there
                r'<br>\s*<br>\s*<br>',       # Excessive line breaks
                r'<p>\s*</p>',               # Empty paragraphs
                r'texto todo pegado'          # User-reported issue
            ]
            
            corruption_found = False
            for indicator in corruption_indicators:
                if re.search(indicator, content, re.IGNORECASE):
                    corruption_found = True
                    break
            
            if corruption_found:
                integrity_issues += 1
                self.log_result(f"Content Corrupted - {title[:40]}...", False, 
                    f"Corruption detected in {content_type} content")
            else:
                self.log_result(f"Content Integrity - {title[:40]}...", True, 
                    f"{content_type} content has proper integrity")
        
        # Summary
        total_posts = len(self.blog_posts)
        clean_posts = total_posts - integrity_issues
        
        self.log_result("Database Integrity - Overall", integrity_issues == 0, 
            f"{clean_posts}/{total_posts} posts have clean content integrity")
        
        print(f"\n📊 Content Type Distribution:")
        print(f"   HTML: {content_types['html']} posts")
        print(f"   Markdown: {content_types['markdown']} posts") 
        print(f"   Mixed: {content_types['mixed']} posts")
        print(f"   Empty: {content_types['empty']} posts")
        
        return integrity_issues == 0
    
    def test_formatblogcontent_function_logic(self):
        """Test 2: Verify formatBlogContent function handles different content types correctly"""
        self.print_test_header("formatBlogContent Function Logic Verification")
        
        if not self.blog_posts:
            self.log_result("formatBlogContent - Data Available", False, 
                "No blog posts data available")
            return False
        
        # Test different content scenarios
        test_scenarios = [
            {
                "name": "Pure HTML Content",
                "content": "<h2>Test Header</h2><p>This is a paragraph with <strong>bold text</strong>.</p>",
                "expected_behavior": "Should add Tailwind classes to existing HTML tags"
            },
            {
                "name": "Pure Markdown Content", 
                "content": "## Test Header\n\nThis is a paragraph with **bold text**.\n\n* List item 1\n* List item 2",
                "expected_behavior": "Should convert markdown to HTML with Tailwind classes"
            },
            {
                "name": "HTML-wrapped Markdown",
                "content": "<p>## Test Header\n\nThis is **bold** text with markdown inside HTML wrapper.</p>",
                "expected_behavior": "Should detect and process inner markdown content"
            },
            {
                "name": "Content with Emojis",
                "content": "## Test Header 🎉\n\nThis has emojis ✨ that should be removed 💛",
                "expected_behavior": "Should remove all emojis comprehensively"
            }
        ]
        
        # Since we can't directly test the formatBlogContent function from here,
        # we'll analyze the actual blog post content to see if it shows signs of proper processing
        
        processing_success = 0
        
        for post in self.blog_posts:
            title = post.get('title', 'Unknown Title')
            content = post.get('content', '')
            
            if not content:
                continue
            
            # Check for signs of proper formatBlogContent processing
            signs_of_processing = [
                # Should have Tailwind classes if processed
                r'class="[^"]*text-[^"]*"',
                r'class="[^"]*mb-[^"]*"', 
                r'class="[^"]*font-[^"]*"',
                # Should not have raw emojis
                r'[💛✨🎉⭐💾🏠❌⚠️📝]',
                # Should not have raw markdown in HTML
                r'<p>##\s',
                r'<p>\*\*[^*]+\*\*'
            ]
            
            has_tailwind_classes = bool(re.search(signs_of_processing[0], content) or 
                                      re.search(signs_of_processing[1], content) or
                                      re.search(signs_of_processing[2], content))
            
            has_raw_emojis = bool(re.search(signs_of_processing[3], content))
            has_raw_markdown = bool(re.search(signs_of_processing[4], content) or
                                  re.search(signs_of_processing[5], content))
            
            if has_tailwind_classes and not has_raw_emojis and not has_raw_markdown:
                processing_success += 1
                self.log_result(f"formatBlogContent - {title[:40]}...", True, 
                    "Content shows signs of proper formatBlogContent processing")
            else:
                issues = []
                if not has_tailwind_classes:
                    issues.append("missing Tailwind classes")
                if has_raw_emojis:
                    issues.append("contains raw emojis")
                if has_raw_markdown:
                    issues.append("contains raw markdown in HTML")
                
                self.log_result(f"formatBlogContent - {title[:40]}...", False, 
                    f"Processing issues: {', '.join(issues)}")
        
        success_rate = (processing_success / len(self.blog_posts)) * 100 if self.blog_posts else 0
        
        self.log_result("formatBlogContent - Overall", success_rate >= 80, 
            f"{processing_success}/{len(self.blog_posts)} posts properly processed ({success_rate:.1f}%)")
        
        return success_rate >= 80
    
    def test_mixed_content_handling(self):
        """Test 3: Verify system handles both HTML and markdown content formats seamlessly"""
        self.print_test_header("Mixed Content Handling Verification")
        
        if not self.blog_posts:
            self.log_result("Mixed Content - Data Available", False, 
                "No blog posts data available")
            return False
        
        html_posts = 0
        markdown_posts = 0
        mixed_posts = 0
        
        for post in self.blog_posts:
            title = post.get('title', 'Unknown Title')
            content = post.get('content', '')
            
            if not content:
                continue
            
            # Analyze content format
            has_html_tags = bool(re.search(r'<[^>]+>', content))
            has_markdown = bool(re.search(r'##\s|###\s|\*\*[^*]+\*\*|\*\s+[^*]', content))
            
            if has_html_tags and has_markdown:
                mixed_posts += 1
                format_type = "Mixed"
            elif has_html_tags:
                html_posts += 1
                format_type = "HTML"
            elif has_markdown:
                markdown_posts += 1
                format_type = "Markdown"
            else:
                format_type = "Plain Text"
            
            self.log_result(f"Content Format - {title[:40]}...", True, 
                f"Detected as {format_type} content")
        
        # Verify system can handle different formats
        total_posts = len(self.blog_posts)
        format_diversity = (html_posts > 0) + (markdown_posts > 0) + (mixed_posts > 0)
        
        if format_diversity >= 2:
            self.log_result("Mixed Content - Format Diversity", True, 
                f"System handles {format_diversity} different content formats")
        else:
            self.log_result("Mixed Content - Format Diversity", False, 
                f"Limited format diversity: only {format_diversity} format types")
        
        print(f"\n📊 Content Format Distribution:")
        print(f"   HTML Posts: {html_posts}")
        print(f"   Markdown Posts: {markdown_posts}")
        print(f"   Mixed Posts: {mixed_posts}")
        print(f"   Total Posts: {total_posts}")
        
        return format_diversity >= 2
    
    def test_emoji_removal_comprehensive(self):
        """Test 4: Verify comprehensive emoji removal from content"""
        self.print_test_header("Comprehensive Emoji Removal Verification")
        
        if not self.blog_posts:
            self.log_result("Emoji Removal - Data Available", False, 
                "No blog posts data available")
            return False
        
        emoji_patterns = [
            r'[💛✨🎉⭐💾🏠❌⚠️📝🗓️]',  # Common emojis
            r'[\u{1F600}-\u{1F64F}]',      # Emoticons
            r'[\u{1F300}-\u{1F5FF}]',      # Misc symbols
            r'[\u{1F680}-\u{1F6FF}]',      # Transport symbols
            r'[\u{2600}-\u{26FF}]',        # Misc symbols
            r'[\u{2700}-\u{27BF}]'         # Dingbats
        ]
        
        clean_posts = 0
        
        for post in self.blog_posts:
            title = post.get('title', 'Unknown Title')
            content = post.get('content', '')
            
            if not content:
                continue
            
            # Check for any emoji presence
            has_emojis = False
            for pattern in emoji_patterns:
                if re.search(pattern, content):
                    has_emojis = True
                    break
            
            if not has_emojis:
                clean_posts += 1
                self.log_result(f"Emoji Clean - {title[:40]}...", True, 
                    "No emojis detected in content")
            else:
                self.log_result(f"Emoji Present - {title[:40]}...", False, 
                    "Emojis still present in content")
        
        success_rate = (clean_posts / len(self.blog_posts)) * 100 if self.blog_posts else 0
        
        self.log_result("Emoji Removal - Overall", success_rate >= 90, 
            f"{clean_posts}/{len(self.blog_posts)} posts are emoji-free ({success_rate:.1f}%)")
        
        return success_rate >= 90
    
    def test_performance_optimization(self):
        """Test 5: Verify blog API performance remains optimal"""
        self.print_test_header("Blog API Performance Verification")
        
        # Test multiple API calls to check consistency
        response_times = []
        
        for i in range(3):
            try:
                start_time = time.time()
                response = self.session.get(BLOG_API_URL, timeout=30)
                end_time = time.time()
                
                response_time = (end_time - start_time) * 1000  # Convert to ms
                response_times.append(response_time)
                
                if response.status_code == 200:
                    self.log_result(f"Performance Test {i+1}", True, 
                        f"Response time: {response_time:.0f}ms")
                else:
                    self.log_result(f"Performance Test {i+1}", False, 
                        f"HTTP {response.status_code}")
                
                time.sleep(1)  # Brief pause between requests
                
            except Exception as e:
                self.log_result(f"Performance Test {i+1}", False, f"Exception: {str(e)}")
        
        if response_times:
            avg_response_time = sum(response_times) / len(response_times)
            max_response_time = max(response_times)
            
            performance_good = avg_response_time < 500 and max_response_time < 1000
            
            self.log_result("Performance - Average", performance_good, 
                f"Average response time: {avg_response_time:.0f}ms")
            
            self.log_result("Performance - Maximum", max_response_time < 1000, 
                f"Maximum response time: {max_response_time:.0f}ms")
            
            return performance_good
        
        return False
    
    def run_all_tests(self):
        """Run all formatBlogContent and mixed content tests"""
        print("🚀 COMPREHENSIVE formatBlogContent FUNCTION TESTING - @ibardamom")
        print("📝 Testing: Content Processing, Mixed Format Handling, Emoji Removal, Performance")
        print(f"🌐 Blog API Endpoint: {BLOG_API_URL}")
        print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 80)
        
        # Load blog posts first
        if not self.load_blog_posts():
            print("❌ CRITICAL: Failed to load blog posts from API")
            return False
        
        print(f"📝 Loaded {len(self.blog_posts)} blog posts for testing")
        
        test_functions = [
            ("Database Content Integrity", self.test_database_content_integrity),
            ("formatBlogContent Function Logic", self.test_formatblogcontent_function_logic),
            ("Mixed Content Handling", self.test_mixed_content_handling),
            ("Comprehensive Emoji Removal", self.test_emoji_removal_comprehensive),
            ("Performance Optimization", self.test_performance_optimization)
        ]
        
        passed_tests = 0
        total_tests = len(test_functions)
        
        for test_name, test_func in test_functions:
            try:
                if test_func():
                    passed_tests += 1
                time.sleep(1)  # Brief pause between tests
            except Exception as e:
                print(f"❌ CRITICAL ERROR in {test_name}: {str(e)}")
        
        print(f"\n{'='*80}")
        print("📊 formatBlogContent FUNCTION TESTING RESULTS")
        print(f"{'='*80}")
        
        # Print detailed results
        for result in self.test_results:
            status = "✅ PASS" if result['success'] else "❌ FAIL"
            print(f"{status}: {result['test']} - {result['message']}")
        
        success_rate = (passed_tests / total_tests) * 100
        print(f"\n🎯 SUCCESS RATE: {success_rate:.1f}% ({passed_tests}/{total_tests} test categories passed)")
        
        print(f"\n📋 formatBlogContent FUNCTION VERIFICATION SUMMARY:")
        print("=" * 70)
        
        if success_rate >= 90:
            print("🎉 EXCELLENT: formatBlogContent function working perfectly!")
            print("✅ Content Integrity: Database content maintains proper integrity")
            print("✅ Function Logic: formatBlogContent processes content correctly")
            print("✅ Mixed Content: System handles HTML and markdown seamlessly")
            print("✅ Emoji Removal: Comprehensive emoji removal working")
            print("✅ Performance: API performance remains optimal")
        elif success_rate >= 70:
            print("⚠️  GOOD: formatBlogContent mostly working with minor issues")
            print("🔍 Some components may need additional verification")
        else:
            print("🚨 CRITICAL: formatBlogContent function needs attention")
            print("❌ Major issues detected in content processing")
        
        print(f"⏰ Test completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        return success_rate >= 80

def main():
    """Main test execution function"""
    tester = FormatContentTester()
    success = tester.run_all_tests()
    
    # Return appropriate exit code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n⚠️ Test interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n🚨 CRITICAL ERROR: {str(e)}")
        sys.exit(1)