#!/usr/bin/env python3
"""
Comprehensive Integration Test Suite for Slack Bot Backend
Tests all endpoints, error handling, and workflows
"""

import requests
import json
import time
import sys
from datetime import datetime

# Configuration
BASE_URL = "http://localhost:8080"
API_KEY = "zwiy0DsFOPF9eeacFv6QtZ_xEvwEAWAjmqlSl60uzgU"
HEADERS = {
    "X-API-Key": API_KEY,
    "Content-Type": "application/json"
}

class IntegrationTester:
    def __init__(self):
        self.test_results = []
        self.passed = 0
        self.failed = 0
        
    def log_test(self, test_name, success, message="", response=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if message:
            print(f"   {message}")
        if response and not success:
            print(f"   Response: {response}")
        
        self.test_results.append({
            "test": test_name,
            "success": success,
            "message": message,
            "timestamp": datetime.now().isoformat()
        })
        
        if success:
            self.passed += 1
        else:
            self.failed += 1
    
    def test_health_check(self):
        """Test basic health check"""
        try:
            response = requests.get(f"{BASE_URL}/health")
            if response.status_code == 200:
                self.log_test("Health Check", True, "Server is running")
                return True
            else:
                self.log_test("Health Check", False, f"Status code: {response.status_code}")
                return False
        except Exception as e:
            self.log_test("Health Check", False, f"Connection error: {e}")
            return False
    
    def test_slack_health(self):
        """Test Slack health monitoring"""
        try:
            response = requests.get(f"{BASE_URL}/api/health/slack", headers=HEADERS)
            if response.status_code == 200:
                data = response.json()
                if data["status"] == "success":
                    self.log_test("Slack Health Check", True, f"Status: {data['slack_health']['status']}")
                    return True
                else:
                    self.log_test("Slack Health Check", False, f"API error: {data}")
                    return False
            else:
                self.log_test("Slack Health Check", False, f"Status code: {response.status_code}")
                return False
        except Exception as e:
            self.log_test("Slack Health Check", False, f"Error: {e}")
            return False
    
    def test_send_dm(self):
        """Test sending direct message"""
        try:
            payload = {
                "user_email": "ola@omnicentra.com",
                "message": "Integration test message"
            }
            response = requests.post(f"{BASE_URL}/api/slack/send-dm", 
                                   headers=HEADERS, json=payload)
            if response.status_code == 200:
                data = response.json()
                if data["status"] == "sent":
                    self.log_test("Send DM", True, f"Message ID: {data['message_id']}")
                    return True
                else:
                    self.log_test("Send DM", False, f"Unexpected response: {data}")
                    return False
            else:
                self.log_test("Send DM", False, f"Status code: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_test("Send DM", False, f"Error: {e}")
            return False
    
    def test_send_rich_message(self):
        """Test sending rich message with blocks"""
        try:
            payload = {
                "user_email": "ola@omnicentra.com",
                "task_title": "Integration Test Task",
                "description": "Testing rich message functionality",
                "due_date": "Today",
                "priority": "High"
            }
            response = requests.post(f"{BASE_URL}/api/slack/send-task-assignment", 
                                   headers=HEADERS, json=payload)
            if response.status_code == 200:
                data = response.json()
                if data["status"] == "sent":
                    self.log_test("Send Rich Message", True, f"Message ID: {data['message_id']}")
                    return True
                else:
                    self.log_test("Send Rich Message", False, f"Unexpected response: {data}")
                    return False
            else:
                self.log_test("Send Rich Message", False, f"Status code: {response.status_code}")
                return False
        except Exception as e:
            self.log_test("Send Rich Message", False, f"Error: {e}")
            return False
    
    def test_routing_system(self):
        """Test message routing system"""
        test_cases = [
            {
                "user_email": "bdr@omnicentra.com",
                "message_type": "task_assignment",
                "expected_role": "bdr",
                "payload": {
                    "user_email": "bdr@omnicentra.com",
                    "message_type": "task_assignment",
                    "task_title": "Test BDR Task",
                    "description": "Testing routing for BDR",
                    "due_date": "Tomorrow"
                }
            },
            {
                "user_email": "bdm@omnicentra.com", 
                "message_type": "coaching_prompt",
                "expected_role": "bdm",
                "payload": {
                    "user_email": "bdm@omnicentra.com",
                    "message_type": "coaching_prompt",
                    "insight": "Test insight for BDM",
                    "recommendation": "Test recommendation",
                    "context": "Test context"
                }
            },
            {
                "user_email": "admin@omnicentra.com",
                "message_type": "daily_summary",
                "expected_role": "admin",
                "payload": {
                    "user_email": "admin@omnicentra.com",
                    "message_type": "daily_summary",
                    "completed_tasks": 5,
                    "pending_followups": ["Follow up 1", "Follow up 2"],
                    "next_steps": ["Step 1", "Step 2"]
                }
            }
        ]
        
        for i, test_case in enumerate(test_cases):
            try:
                response = requests.post(f"{BASE_URL}/api/slack/send-routed-message", 
                                       headers=HEADERS, json=test_case["payload"])
                if response.status_code == 200:
                    data = response.json()
                    if data["user_role"] == test_case["expected_role"]:
                        self.log_test(f"Routing Test {test_case['expected_role']}", True, 
                                    f"Correctly routed to {data['user_role']}")
                    else:
                        self.log_test(f"Routing Test {test_case['expected_role']}", False, 
                                    f"Expected {test_case['expected_role']}, got {data['user_role']}")
                else:
                    self.log_test(f"Routing Test {test_case['expected_role']}", False, 
                                f"Status code: {response.status_code}, Response: {response.text}")
            except Exception as e:
                self.log_test(f"Routing Test {test_case['expected_role']}", False, f"Error: {e}")
    
    def test_error_handling(self):
        """Test error handling mechanisms"""
        # Test with non-existent user
        try:
            payload = {
                "user_email": "nonexistent@example.com",
                "message": "This should trigger error handling"
            }
            response = requests.post(f"{BASE_URL}/api/slack/send-dm", 
                                   headers=HEADERS, json=payload)
            if response.status_code == 200:
                data = response.json()
                if data["status"] == "error" and "error" in data:
                    self.log_test("Error Handling - Non-existent User", True, 
                                f"Properly handled error: {data['error']}")
                else:
                    self.log_test("Error Handling - Non-existent User", False, 
                                f"Expected error, got: {data}")
            else:
                self.log_test("Error Handling - Non-existent User", False, 
                            f"Status code: {response.status_code}")
        except Exception as e:
            self.log_test("Error Handling - Non-existent User", False, f"Error: {e}")
    
    def test_daily_summary_automation(self):
        """Test daily summary automation"""
        # Test scheduler status
        try:
            response = requests.get(f"{BASE_URL}/api/scheduler/status", headers=HEADERS)
            if response.status_code == 200:
                data = response.json()
                if data["status"] == "success":
                    self.log_test("Scheduler Status", True, 
                                f"BDRs: {len(data['bdr_emails'])}, Running: {data['scheduler_running']}")
                else:
                    self.log_test("Scheduler Status", False, f"API error: {data}")
            else:
                self.log_test("Scheduler Status", False, f"Status code: {response.status_code}")
        except Exception as e:
            self.log_test("Scheduler Status", False, f"Error: {e}")
        
        # Test sending daily summaries
        try:
            response = requests.post(f"{BASE_URL}/api/scheduler/send-now", headers=HEADERS)
            if response.status_code == 200:
                data = response.json()
                if data["status"] == "success":
                    self.log_test("Send Daily Summaries", True, 
                                f"Sent to {len(data['results'])} BDRs")
                else:
                    self.log_test("Send Daily Summaries", False, f"API error: {data}")
            else:
                self.log_test("Send Daily Summaries", False, f"Status code: {response.status_code}")
        except Exception as e:
            self.log_test("Send Daily Summaries", False, f"Error: {e}")
    
    def test_interactive_buttons(self):
        """Test interactive button functionality"""
        test_cases = [
            {"action_id": "approve_task", "expected": "Task approved"},
            {"action_id": "edit_task", "expected": "Edit functionality"},
            {"action_id": "add_note", "expected": "Note functionality"}
        ]
        
        for test_case in test_cases:
            try:
                payload = {
                    "action_id": test_case["action_id"],
                    "user_email": "ola@omnicentra.com"
                }
                response = requests.post(f"{BASE_URL}/api/slack/test-button", 
                                       headers=HEADERS, json=payload)
                if response.status_code == 200:
                    data = response.json()
                    if test_case["expected"] in data.get("message", ""):
                        self.log_test(f"Button Test - {test_case['action_id']}", True, 
                                    f"Response: {data['message']}")
                    else:
                        self.log_test(f"Button Test - {test_case['action_id']}", False, 
                                    f"Unexpected response: {data}")
                else:
                    self.log_test(f"Button Test - {test_case['action_id']}", False, 
                                f"Status code: {response.status_code}")
            except Exception as e:
                self.log_test(f"Button Test - {test_case['action_id']}", False, f"Error: {e}")
    
    def test_error_monitoring(self):
        """Test error monitoring and health tracking"""
        # Generate some errors first
        try:
            payload = {
                "user_email": "nonexistent@example.com",
                "message": "Generate error for monitoring test"
            }
            requests.post(f"{BASE_URL}/api/slack/send-dm", headers=HEADERS, json=payload)
        except:
            pass
        
        # Test error summary
        try:
            response = requests.get(f"{BASE_URL}/api/errors/summary", headers=HEADERS)
            if response.status_code == 200:
                data = response.json()
                if data["status"] == "success":
                    self.log_test("Error Monitoring", True, 
                                f"Total errors: {data['error_summary']['total_errors']}")
                else:
                    self.log_test("Error Monitoring", False, f"API error: {data}")
            else:
                self.log_test("Error Monitoring", False, f"Status code: {response.status_code}")
        except Exception as e:
            self.log_test("Error Monitoring", False, f"Error: {e}")
    
    def test_performance(self):
        """Test system performance with multiple requests"""
        start_time = time.time()
        success_count = 0
        
        for i in range(5):
            try:
                payload = {
                    "user_email": "ola@omnicentra.com",
                    "message": f"Performance test message {i+1}"
                }
                response = requests.post(f"{BASE_URL}/api/slack/send-dm", 
                                       headers=HEADERS, json=payload)
                if response.status_code == 200:
                    success_count += 1
            except:
                pass
        
        end_time = time.time()
        duration = end_time - start_time
        
        if success_count >= 4:  # Allow for 1 failure
            self.log_test("Performance Test", True, 
                        f"Completed {success_count}/5 requests in {duration:.2f}s")
        else:
            self.log_test("Performance Test", False, 
                        f"Only {success_count}/5 requests succeeded in {duration:.2f}s")
    
    def run_all_tests(self):
        """Run all integration tests"""
        print("🚀 Starting Comprehensive Integration Tests")
        print("=" * 50)
        
        # Basic connectivity tests
        if not self.test_health_check():
            print("❌ Server is not running. Please start the server first.")
            return False
        
        # Core functionality tests
        self.test_slack_health()
        self.test_send_dm()
        self.test_send_rich_message()
        self.test_routing_system()
        self.test_error_handling()
        self.test_daily_summary_automation()
        self.test_interactive_buttons()
        self.test_error_monitoring()
        self.test_performance()
        
        # Print summary
        print("\n" + "=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        print(f"✅ Passed: {self.passed}")
        print(f"❌ Failed: {self.failed}")
        print(f"📈 Success Rate: {(self.passed / (self.passed + self.failed) * 100):.1f}%")
        
        if self.failed == 0:
            print("\n🎉 ALL TESTS PASSED! System is ready for production.")
        else:
            print(f"\n⚠️  {self.failed} tests failed. Please review and fix issues.")
        
        return self.failed == 0

if __name__ == "__main__":
    tester = IntegrationTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)
