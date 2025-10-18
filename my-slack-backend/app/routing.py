"""
Slack message routing and formatting module
Handles role-based message routing and channel management
"""

from app.slack_bot import slack_client, send_rich_message, send_dm_to_user
from slack_sdk.errors import SlackApiError

def get_channel_id_by_name(channel_name: str):
    """
    Get channel ID by channel name
    
    Args:
        channel_name: Name of the channel (e.g., "bdr-tasks", "bdm-insights")
    
    Returns:
        str: Channel ID or None if not found
    """
    try:
        # Get list of channels
        response = slack_client.conversations_list(types="public_channel,private_channel")
        channels = response["channels"]
        
        # Find channel by name
        for channel in channels:
            if channel["name"] == channel_name:
                return channel["id"]
        
        return None
    except SlackApiError as e:
        print(f"Error getting channel ID: {e}")
        return None

def send_message_to_channel(channel_name: str, blocks: list, fallback_text: str = "Message from CertainAI"):
    """
    Send a rich message to a specific channel
    
    Args:
        channel_name: Name of the channel (e.g., "bdr-tasks")
        blocks: Block Kit blocks
        fallback_text: Fallback text for notifications
    
    Returns:
        dict: Response from Slack API
    """
    try:
        # Get channel ID
        channel_id = get_channel_id_by_name(channel_name)
        if not channel_id:
            return {
                "success": False,
                "error": f"Channel #{channel_name} not found"
            }
        
        # Send the message
        message_response = slack_client.chat_postMessage(
            channel=channel_id,
            blocks=blocks,
            text=fallback_text
        )
        
        return {
            "success": True,
            "message_id": message_response["ts"],
            "channel_id": channel_id
        }
        
    except SlackApiError as e:
        return {
            "success": False,
            "error": str(e)
        }

def get_user_role(user_email: str):
    """
    Determine user role based on email or other criteria
    
    Args:
        user_email: User's email address
    
    Returns:
        str: User role ("bdr", "bdm", "admin", "unknown")
    """
    # Simple role detection based on email patterns
    # In a real implementation, this would query a database or user service
    email_lower = user_email.lower()
    
    if "bdr" in email_lower or "sales" in email_lower:
        return "bdr"
    elif "bdm" in email_lower or "manager" in email_lower or "lead" in email_lower:
        return "bdm"
    elif "admin" in email_lower or "ops" in email_lower:
        return "admin"
    else:
        return "unknown"

def get_routing_config(message_type: str, user_role: str):
    """
    Get routing configuration for message type and user role
    
    Args:
        message_type: Type of message ("task_assignment", "daily_summary", "coaching_prompt")
        user_role: User role ("bdr", "bdm", "admin", "unknown")
    
    Returns:
        dict: Routing configuration
    """
    routing_config = {
        "task_assignment": {
            "bdr": {
                "channel": "bdr-tasks",
                "dm_user": True,
                "format": "bdr_task"
            },
            "bdm": {
                "channel": "bdm-insights", 
                "dm_user": True,
                "format": "bdm_task"
            },
            "admin": {
                "channel": "admin-alerts",
                "dm_user": False,
                "format": "admin_task"
            },
            "unknown": {
                "channel": "general",
                "dm_user": True,
                "format": "default_task"
            }
        },
        "daily_summary": {
            "bdr": {
                "channel": "bdr-tasks",
                "dm_user": True,
                "format": "bdr_summary"
            },
            "bdm": {
                "channel": "bdm-insights",
                "dm_user": False,
                "format": "bdm_summary"
            },
            "admin": {
                "channel": "admin-alerts",
                "dm_user": False,
                "format": "admin_summary"
            },
            "unknown": {
                "channel": "general",
                "dm_user": True,
                "format": "default_summary"
            }
        },
        "coaching_prompt": {
            "bdr": {
                "channel": "bdr-tasks",
                "dm_user": True,
                "format": "bdr_coaching"
            },
            "bdm": {
                "channel": "bdm-insights",
                "dm_user": True,
                "format": "bdm_coaching"
            },
            "admin": {
                "channel": "admin-alerts",
                "dm_user": False,
                "format": "admin_coaching"
            },
            "unknown": {
                "channel": "general",
                "dm_user": True,
                "format": "default_coaching"
            }
        }
    }
    
    return routing_config.get(message_type, {}).get(user_role, {
        "channel": "general",
        "dm_user": True,
        "format": "default"
    })

def route_message(user_email: str, message_type: str, blocks: list, fallback_text: str = "Message from CertainAI"):
    """
    Route a message based on user role and message type
    
    Args:
        user_email: User's email address
        message_type: Type of message ("task_assignment", "daily_summary", "coaching_prompt")
        blocks: Block Kit blocks
        fallback_text: Fallback text for notifications
    
    Returns:
        dict: Results of message routing
    """
    # Get user role
    user_role = get_user_role(user_email)
    
    # Get routing configuration
    routing_config = get_routing_config(message_type, user_role)
    
    results = {
        "user_role": user_role,
        "routing_config": routing_config,
        "messages_sent": []
    }
    
    # Send to channel if configured
    if routing_config.get("channel"):
        channel_result = send_message_to_channel(
            routing_config["channel"], 
            blocks, 
            fallback_text
        )
        results["messages_sent"].append({
            "type": "channel",
            "channel": routing_config["channel"],
            "result": channel_result
        })
    
    # Send DM to user if configured
    if routing_config.get("dm_user", False):
        dm_result = send_rich_message(user_email, blocks, fallback_text)
        results["messages_sent"].append({
            "type": "dm",
            "user": user_email,
            "result": dm_result
        })
    
    return results
