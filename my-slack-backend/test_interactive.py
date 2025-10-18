#!/usr/bin/env python3
"""
Test Interactive Components for Slack Bot Backend
Tests button interactions and interactive responses
"""

import requests
import json
import urllib.parse

# Configuration
NGROK_URL = "https://menially-placid-sharonda.ngrok-free.dev"
INTERACTIVE_ENDPOINT = f"{NGROK_URL}/api/slack/interactive"

def test_button_interaction(action_id, expected_response):
    """Test a specific button interaction"""
    print(f"\n🔘 Testing {action_id} button...")
    
    # Create a test payload
    payload = {
        "type": "block_actions",
        "user": {"id": "U123456", "username": "testuser"},
        "actions": [{"action_id": action_id}],
        "channel": {"id": "C123456", "name": "test-channel"},
        "message": {"ts": "1234567890.123456"}
    }
    
    # URL encode the payload
    form_data = {
        "payload": json.dumps(payload)
    }
    
    try:
        response = requests.post(
            INTERACTIVE_ENDPOINT,
            data=form_data,
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        
        if response.status_code == 200:
            result = response.json()
            if expected_response in result.get("text", ""):
                print(f"  ✅ PASS - {result['text']}")
                return True
            else:
                print(f"  ❌ FAIL - Expected '{expected_response}', got '{result.get('text', '')}'")
                return False
        else:
            print(f"  ❌ FAIL - Status code: {response.status_code}")
            print(f"  Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"  ❌ FAIL - Error: {e}")
        return False

def run_interactive_tests():
    """Run all interactive component tests"""
    print("🚀 Starting Interactive Components Tests")
    print("=" * 50)
    
    test_cases = [
        ("approve_task", "Task approved! ✅"),
        ("edit_task", "Edit functionality coming soon! ✏️"),
        ("add_note", "Note functionality coming soon! 📝"),
        ("acknowledge_coaching", "Coaching acknowledged! 🎯"),
        ("request_details", "Details request functionality coming soon! ❓"),
        ("view_dashboard", "Dashboard link functionality coming soon! 📈")
    ]
    
    passed = 0
    failed = 0
    
    for action_id, expected_response in test_cases:
        if test_button_interaction(action_id, expected_response):
            passed += 1
        else:
            failed += 1
    
    print("\n" + "=" * 50)
    print("📊 INTERACTIVE COMPONENTS TEST SUMMARY")
    print("=" * 50)
    print(f"✅ Passed: {passed}")
    print(f"❌ Failed: {failed}")
    print(f"📈 Success Rate: {(passed / (passed + failed) * 100):.1f}%")
    
    if failed == 0:
        print("\n🎉 ALL INTERACTIVE TESTS PASSED!")
        print("Your Slack app is ready to handle button interactions!")
    else:
        print(f"\n⚠️  {failed} tests failed. Please check the configuration.")
    
    return failed == 0

if __name__ == "__main__":
    success = run_interactive_tests()
    exit(0 if success else 1)
