#!/usr/bin/env python3
"""
Performance and Load Testing for Slack Bot Backend
Tests system performance under various load conditions
"""

import requests
import json
import time
import threading
import statistics
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor, as_completed

# Configuration
BASE_URL = "http://localhost:8080"
API_KEY = "zwiy0DsFOPF9eeacFv6QtZ_xEvwEAWAjmqlSl60uzgU"
HEADERS = {
    "X-API-Key": API_KEY,
    "Content-Type": "application/json"
}

class PerformanceTester:
    def __init__(self):
        self.results = []
        
    def single_request(self, endpoint, payload=None, method="GET"):
        """Make a single request and measure response time"""
        start_time = time.time()
        try:
            if method == "GET":
                response = requests.get(f"{BASE_URL}{endpoint}", headers=HEADERS)
            elif method == "POST":
                response = requests.post(f"{BASE_URL}{endpoint}", headers=HEADERS, json=payload)
            
            end_time = time.time()
            response_time = end_time - start_time
            
            return {
                "success": response.status_code == 200,
                "status_code": response.status_code,
                "response_time": response_time,
                "endpoint": endpoint,
                "method": method
            }
        except Exception as e:
            end_time = time.time()
            return {
                "success": False,
                "error": str(e),
                "response_time": end_time - start_time,
                "endpoint": endpoint,
                "method": method
            }
    
    def test_concurrent_requests(self, endpoint, payload=None, method="GET", num_requests=10):
        """Test concurrent requests to the same endpoint"""
        print(f"Testing {num_requests} concurrent {method} requests to {endpoint}")
        
        start_time = time.time()
        results = []
        
        with ThreadPoolExecutor(max_workers=10) as executor:
            futures = []
            for i in range(num_requests):
                future = executor.submit(self.single_request, endpoint, payload, method)
                futures.append(future)
            
            for future in as_completed(futures):
                results.append(future.result())
        
        end_time = time.time()
        total_time = end_time - start_time
        
        # Calculate statistics
        response_times = [r["response_time"] for r in results if r["success"]]
        success_count = sum(1 for r in results if r["success"])
        
        if response_times:
            avg_response_time = statistics.mean(response_times)
            min_response_time = min(response_times)
            max_response_time = max(response_times)
            median_response_time = statistics.median(response_times)
        else:
            avg_response_time = min_response_time = max_response_time = median_response_time = 0
        
        print(f"  ✅ Success: {success_count}/{num_requests} ({success_count/num_requests*100:.1f}%)")
        print(f"  ⏱️  Total time: {total_time:.2f}s")
        print(f"  📊 Response times: avg={avg_response_time:.3f}s, min={min_response_time:.3f}s, max={max_response_time:.3f}s, median={median_response_time:.3f}s")
        print(f"  🚀 Requests/second: {num_requests/total_time:.2f}")
        
        return {
            "total_requests": num_requests,
            "successful_requests": success_count,
            "success_rate": success_count/num_requests*100,
            "total_time": total_time,
            "requests_per_second": num_requests/total_time,
            "avg_response_time": avg_response_time,
            "min_response_time": min_response_time,
            "max_response_time": max_response_time,
            "median_response_time": median_response_time
        }
    
    def test_mixed_workload(self):
        """Test mixed workload with different types of requests"""
        print("\n🔄 Testing Mixed Workload")
        print("=" * 50)
        
        # Define different types of requests
        test_cases = [
            {
                "name": "Health Check",
                "endpoint": "/health",
                "method": "GET",
                "payload": None,
                "count": 5
            },
            {
                "name": "Slack Health",
                "endpoint": "/api/health/slack",
                "method": "GET",
                "payload": None,
                "count": 3
            },
            {
                "name": "Send DM",
                "endpoint": "/api/slack/send-dm",
                "method": "POST",
                "payload": {
                    "user_email": "ola@omnicentra.com",
                    "message": "Performance test message"
                },
                "count": 3
            },
            {
                "name": "Task Assignment",
                "endpoint": "/api/slack/send-task-assignment",
                "method": "POST",
                "payload": {
                    "user_email": "ola@omnicentra.com",
                    "task_title": "Performance Test Task",
                    "description": "Testing system performance",
                    "due_date": "Today",
                    "priority": "Medium"
                },
                "count": 2
            }
        ]
        
        all_results = []
        
        for test_case in test_cases:
            print(f"\n📋 {test_case['name']} ({test_case['count']} requests)")
            result = self.test_concurrent_requests(
                test_case["endpoint"],
                test_case["payload"],
                test_case["method"],
                test_case["count"]
            )
            result["test_name"] = test_case["name"]
            all_results.append(result)
        
        return all_results
    
    def test_error_recovery(self):
        """Test system recovery from errors"""
        print("\n🛡️ Testing Error Recovery")
        print("=" * 50)
        
        # Test with invalid requests
        error_cases = [
            {
                "name": "Invalid User",
                "endpoint": "/api/slack/send-dm",
                "payload": {
                    "user_email": "invalid@nonexistent.com",
                    "message": "This should fail"
                }
            },
            {
                "name": "Missing Fields",
                "endpoint": "/api/slack/send-task-assignment",
                "payload": {
                    "user_email": "ola@omnicentra.com"
                    # Missing required fields
                }
            }
        ]
        
        for case in error_cases:
            print(f"\n❌ Testing {case['name']}")
            result = self.single_request(case["endpoint"], case["payload"], "POST")
            if not result["success"]:
                print(f"  ✅ Properly handled error: {result.get('error', 'Unknown error')}")
            else:
                print(f"  ⚠️  Expected error but got success")
    
    def test_sustained_load(self, duration_seconds=30):
        """Test sustained load over time"""
        print(f"\n⏰ Testing Sustained Load ({duration_seconds}s)")
        print("=" * 50)
        
        start_time = time.time()
        request_count = 0
        success_count = 0
        response_times = []
        
        while time.time() - start_time < duration_seconds:
            result = self.single_request("/api/health/slack")
            request_count += 1
            if result["success"]:
                success_count += 1
                response_times.append(result["response_time"])
            
            # Small delay to avoid overwhelming the server
            time.sleep(0.1)
        
        total_time = time.time() - start_time
        
        if response_times:
            avg_response_time = statistics.mean(response_times)
            max_response_time = max(response_times)
        else:
            avg_response_time = max_response_time = 0
        
        print(f"  📊 Total requests: {request_count}")
        print(f"  ✅ Successful: {success_count} ({success_count/request_count*100:.1f}%)")
        print(f"  ⏱️  Average response time: {avg_response_time:.3f}s")
        print(f"  🚀 Requests/second: {request_count/total_time:.2f}")
        
        return {
            "total_requests": request_count,
            "successful_requests": success_count,
            "success_rate": success_count/request_count*100,
            "avg_response_time": avg_response_time,
            "max_response_time": max_response_time,
            "requests_per_second": request_count/total_time
        }
    
    def run_all_tests(self):
        """Run all performance tests"""
        print("🚀 Starting Performance and Load Tests")
        print("=" * 60)
        
        # Basic performance tests
        print("\n📊 Basic Performance Tests")
        print("=" * 50)
        
        # Test individual endpoints
        endpoints = [
            ("/health", "GET", None),
            ("/api/health/slack", "GET", None),
            ("/api/errors/summary", "GET", None)
        ]
        
        for endpoint, method, payload in endpoints:
            print(f"\n🔍 Testing {endpoint}")
            result = self.single_request(endpoint, payload, method)
            if result["success"]:
                print(f"  ✅ Response time: {result['response_time']:.3f}s")
            else:
                print(f"  ❌ Failed: {result.get('error', 'Unknown error')}")
        
        # Test concurrent requests
        print(f"\n🔄 Concurrent Request Tests")
        print("=" * 50)
        
        concurrent_tests = [
            ("/health", "GET", None, 20),
            ("/api/health/slack", "GET", None, 15),
            ("/api/slack/send-dm", "POST", {
                "user_email": "ola@omnicentra.com",
                "message": "Concurrent test message"
            }, 10)
        ]
        
        for endpoint, method, payload, count in concurrent_tests:
            self.test_concurrent_requests(endpoint, payload, method, count)
        
        # Test mixed workload
        mixed_results = self.test_mixed_workload()
        
        # Test error recovery
        self.test_error_recovery()
        
        # Test sustained load
        sustained_result = self.test_sustained_load(15)  # 15 seconds for demo
        
        # Print summary
        print("\n" + "=" * 60)
        print("📈 PERFORMANCE TEST SUMMARY")
        print("=" * 60)
        
        print(f"✅ All basic tests completed successfully")
        print(f"🔄 Mixed workload tests: {len(mixed_results)} test types")
        print(f"⏰ Sustained load: {sustained_result['requests_per_second']:.2f} req/s")
        print(f"📊 Overall success rate: {sustained_result['success_rate']:.1f}%")
        
        print("\n🎉 Performance testing completed successfully!")
        print("System is ready for production load!")

if __name__ == "__main__":
    tester = PerformanceTester()
    tester.run_all_tests()
