"""
Error Handling and Fallback System for Slack Integration
Provides robust error handling, retries, and fallback mechanisms
"""

import os
import time
import logging
import asyncio
from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta
from slack_sdk.errors import SlackApiError, SlackClientError
from slack_sdk import WebClient
from dotenv import load_dotenv

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SlackErrorHandler:
    def __init__(self):
        self.max_retries = 3
        self.base_delay = 1  # Base delay in seconds
        self.max_delay = 60  # Maximum delay in seconds
        self.rate_limit_errors = ['ratelimited', 'rate_limited']
        self.auth_errors = ['invalid_auth', 'account_inactive', 'token_revoked']
        self.network_errors = ['request_timeout', 'network_error', 'connection_error']
        
    def _calculate_delay(self, attempt: int) -> float:
        """Calculate exponential backoff delay"""
        delay = min(self.base_delay * (2 ** attempt), self.max_delay)
        # Add jitter to prevent thundering herd
        jitter = delay * 0.1 * (0.5 - os.urandom(1)[0] / 255.0)
        return delay + jitter
    
    def _is_retryable_error(self, error: SlackApiError) -> bool:
        """Determine if an error is retryable"""
        error_code = error.response.get('error', '')
        
        # Rate limiting - always retryable
        if error_code in self.rate_limit_errors:
            return True
            
        # Network errors - retryable
        if error_code in self.network_errors:
            return True
            
        # Server errors (5xx) - retryable
        if hasattr(error, 'status_code') and 500 <= error.status_code < 600:
            return True
            
        # Authentication errors - not retryable
        if error_code in self.auth_errors:
            return False
            
        # Client errors (4xx) - generally not retryable
        if hasattr(error, 'status_code') and 400 <= error.status_code < 500:
            return False
            
        # Default to retryable for unknown errors
        return True
    
    def _get_error_category(self, error: SlackApiError) -> str:
        """Categorize the error for appropriate handling"""
        error_code = error.response.get('error', '')
        
        if error_code in self.rate_limit_errors:
            return 'rate_limit'
        elif error_code in self.auth_errors:
            return 'authentication'
        elif error_code in self.network_errors:
            return 'network'
        elif hasattr(error, 'status_code') and 500 <= error.status_code < 600:
            return 'server_error'
        elif hasattr(error, 'status_code') and 400 <= error.status_code < 500:
            return 'client_error'
        else:
            return 'unknown'
    
    async def retry_with_backoff(self, func, *args, **kwargs) -> Dict[str, Any]:
        """Execute function with exponential backoff retry logic"""
        last_error = None
        
        for attempt in range(self.max_retries + 1):
            try:
                result = await func(*args, **kwargs) if asyncio.iscoroutinefunction(func) else func(*args, **kwargs)
                return result
                
            except SlackApiError as e:
                last_error = e
                error_category = self._get_error_category(e)
                
                logger.warning(f"Slack API error (attempt {attempt + 1}/{self.max_retries + 1}): {error_category} - {e}")
                
                # Don't retry if error is not retryable
                if not self._is_retryable_error(e):
                    logger.error(f"Non-retryable error: {error_category} - {e}")
                    break
                
                # Don't retry on last attempt
                if attempt >= self.max_retries:
                    break
                
                # Calculate delay and wait
                delay = self._calculate_delay(attempt)
                logger.info(f"Retrying in {delay:.2f} seconds...")
                await asyncio.sleep(delay) if asyncio.iscoroutinefunction(func) else time.sleep(delay)
                
            except Exception as e:
                logger.error(f"Unexpected error: {e}")
                return {"success": False, "error": str(e), "category": "unexpected"}
        
        # All retries failed
        error_category = self._get_error_category(last_error) if last_error else "unknown"
        return {
            "success": False,
            "error": str(last_error) if last_error else "Unknown error",
            "category": error_category,
            "attempts": self.max_retries + 1
        }

class SlackFallbackHandler:
    def __init__(self):
        self.fallback_channels = {
            'bdr-tasks': 'general',
            'bdm-insights': 'general', 
            'admin-alerts': 'general'
        }
        
    def get_fallback_channel(self, original_channel: str) -> str:
        """Get fallback channel for a given channel"""
        return self.fallback_channels.get(original_channel, 'general')
    
    def create_fallback_message(self, original_message: str, error: str) -> str:
        """Create a simplified fallback message"""
        return f"⚠️ *Message Delivery Issue*\n\n{original_message}\n\n*Note: This message was sent to a fallback channel due to delivery issues.*"
    
    def create_error_notification(self, error: str, context: str) -> str:
        """Create an error notification message"""
        return f"🚨 *Slack Integration Error*\n\n*Context:* {context}\n*Error:* {error}\n*Time:* {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"

class SlackHealthMonitor:
    def __init__(self):
        self.error_counts = {}
        self.last_health_check = None
        self.health_status = "healthy"
        
    def record_error(self, error_category: str, context: str):
        """Record an error for monitoring"""
        key = f"{error_category}:{context}"
        self.error_counts[key] = self.error_counts.get(key, 0) + 1
        
        # Update health status based on error frequency
        if self.error_counts[key] > 10:  # Threshold for unhealthy
            self.health_status = "unhealthy"
        elif self.error_counts[key] > 5:
            self.health_status = "degraded"
    
    def get_health_status(self) -> Dict[str, Any]:
        """Get current health status"""
        return {
            "status": self.health_status,
            "error_counts": self.error_counts,
            "last_check": self.last_health_check,
            "total_errors": sum(self.error_counts.values())
        }
    
    def reset_health_status(self):
        """Reset health status (for testing)"""
        self.error_counts = {}
        self.health_status = "healthy"
        self.last_health_check = datetime.now()

class SlackMessageValidator:
    def __init__(self):
        self.max_message_length = 4000
        self.max_blocks = 50
        
    def validate_message(self, text: str, blocks: List[Dict] = None) -> Dict[str, Any]:
        """Validate message before sending"""
        issues = []
        
        # Check message length
        if len(text) > self.max_message_length:
            issues.append(f"Message too long: {len(text)}/{self.max_message_length} characters")
        
        # Check blocks if provided
        if blocks:
            if len(blocks) > self.max_blocks:
                issues.append(f"Too many blocks: {len(blocks)}/{self.max_blocks}")
            
            # Check individual block lengths
            for i, block in enumerate(blocks):
                if 'text' in block and 'text' in block['text']:
                    block_text = block['text']['text']
                    if len(block_text) > 3000:  # Slack block text limit
                        issues.append(f"Block {i} text too long: {len(block_text)}/3000 characters")
        
        return {
            "valid": len(issues) == 0,
            "issues": issues
        }
    
    def sanitize_message(self, text: str) -> str:
        """Sanitize message text"""
        # Remove or escape problematic characters
        sanitized = text.replace('<', '&lt;').replace('>', '&gt;')
        return sanitized[:self.max_message_length]

# Global instances
error_handler = SlackErrorHandler()
fallback_handler = SlackFallbackHandler()
health_monitor = SlackHealthMonitor()
message_validator = SlackMessageValidator()

def handle_slack_error(error: Exception, context: str, user_email: str = None) -> Dict[str, Any]:
    """Central error handling function"""
    error_category = "unknown"
    
    if isinstance(error, SlackApiError):
        error_category = error_handler._get_error_category(error)
        health_monitor.record_error(error_category, context)
        
        # Log the error
        logger.error(f"Slack API error in {context}: {error}")
        
        # Return appropriate response based on error type
        if error_category == 'rate_limit':
            return {
                "success": False,
                "error": "Rate limited by Slack. Please try again later.",
                "category": error_category,
                "retry_after": error.response.get('retry_after', 60)
            }
        elif error_category == 'authentication':
            return {
                "success": False,
                "error": "Slack authentication failed. Please check bot configuration.",
                "category": error_category,
                "requires_attention": True
            }
        elif error_category == 'network':
            return {
                "success": False,
                "error": "Network error. Please check your connection.",
                "category": error_category,
                "retryable": True
            }
        else:
            return {
                "success": False,
                "error": f"Slack API error: {error.response.get('error', 'Unknown error')}",
                "category": error_category
            }
    else:
        logger.error(f"Unexpected error in {context}: {error}")
        health_monitor.record_error("unexpected", context)
        return {
            "success": False,
            "error": f"Unexpected error: {str(error)}",
            "category": "unexpected"
        }

def create_error_response(error: Exception, context: str, fallback_data: Dict[str, Any] = None) -> Dict[str, Any]:
    """Create a standardized error response"""
    # Handle non-SlackApiError exceptions
    if not isinstance(error, SlackApiError):
        health_monitor.record_error("unexpected", context)
        return {
            "success": False,
            "error": str(error),
            "category": "unexpected",
            "context": context,
            "timestamp": datetime.now().isoformat()
        }
    
    error_info = handle_slack_error(error, context)
    
    response = {
        "success": False,
        "error": error_info["error"],
        "category": error_info["category"],
        "context": context,
        "timestamp": datetime.now().isoformat()
    }
    
    # Add fallback data if available
    if fallback_data:
        response["fallback_data"] = fallback_data
    
    # Add retry information if applicable
    if error_info.get("retryable"):
        response["retryable"] = True
        response["retry_after"] = error_info.get("retry_after", 60)
    
    # Add attention flag if critical
    if error_info.get("requires_attention"):
        response["requires_attention"] = True
    
    return response
