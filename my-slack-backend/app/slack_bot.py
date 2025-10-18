import os
from slack_sdk import WebClient
from slack_sdk.errors import SlackApiError
from dotenv import load_dotenv
from app.error_handling import error_handler, fallback_handler, health_monitor, message_validator, handle_slack_error, create_error_response

load_dotenv()

# Initialize Slack client
slack_client = WebClient(token=os.getenv("SLACK_BOT_TOKEN"))

def send_dm_to_user(user_email: str, message: str):
    """
    Send a direct message to a Slack user by their email with error handling
    
    Args:
        user_email: The user's email address
        message: The message text to send
    
    Returns:
        dict: Response from Slack API
    """
    # Validate message before sending
    validation = message_validator.validate_message(message)
    if not validation["valid"]:
        logger.warning(f"Message validation failed: {validation['issues']}")
        message = message_validator.sanitize_message(message)
    
    try:
        # Step 1: Find the user by email
        user_response = slack_client.users_lookupByEmail(email=user_email)
        user_id = user_response["user"]["id"]
        
        # Step 2: Open a DM channel with the user
        dm_response = slack_client.conversations_open(users=[user_id])
        channel_id = dm_response["channel"]["id"]
        
        # Step 3: Send the message
        message_response = slack_client.chat_postMessage(
            channel=channel_id,
            text=message
        )
        
        return {
            "success": True,
            "message_id": message_response["ts"],
            "channel_id": channel_id
        }
        
    except SlackApiError as e:
        error_response = handle_slack_error(e, f"send_dm_to_user for {user_email}")
        
        # Try fallback if it's a channel-related error
        if error_response["category"] in ["network", "server_error"]:
            try:
                # Try sending to general channel as fallback
                fallback_channel = fallback_handler.get_fallback_channel("general")
                fallback_message = fallback_handler.create_fallback_message(message, str(e))
                
                fallback_response = slack_client.chat_postMessage(
                    channel=fallback_channel,
                    text=fallback_message
                )
                
                return {
                    "success": True, 
                    "message_id": fallback_response["ts"], 
                    "channel_id": fallback_response["channel"],
                    "fallback_used": True,
                    "original_error": error_response["error"]
                }
            except Exception as fallback_error:
                logger.error(f"Fallback also failed: {fallback_error}")
        
        return error_response
        
    except Exception as e:
        return create_error_response(e, f"send_dm_to_user for {user_email}")

def send_rich_message(user_email: str, blocks: list, fallback_text: str = "New message from CertainAI"):
    """
    Send a rich message with Block Kit to a Slack user by their email
    
    Args:
        user_email: The user's email address
        blocks: List of Block Kit blocks
        fallback_text: Fallback text for notifications
    
    Returns:
        dict: Response from Slack API
    """
    # Validate message and blocks before sending
    validation = message_validator.validate_message(fallback_text, blocks)
    if not validation["valid"]:
        logger.warning(f"Message validation failed: {validation['issues']}")
        fallback_text = message_validator.sanitize_message(fallback_text)
    
    try:
        # Step 1: Find the user by email
        user_response = slack_client.users_lookupByEmail(email=user_email)
        user_id = user_response["user"]["id"]
        
        # Step 2: Open a DM channel with the user
        dm_response = slack_client.conversations_open(users=[user_id])
        channel_id = dm_response["channel"]["id"]
        
        # Step 3: Send the rich message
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
        error_response = handle_slack_error(e, f"send_rich_message for {user_email}")
        
        # Try fallback if it's a channel-related error
        if error_response["category"] in ["network", "server_error"]:
            try:
                # Try sending to general channel as fallback
                fallback_channel = fallback_handler.get_fallback_channel("general")
                fallback_message = fallback_handler.create_fallback_message(fallback_text, str(e))
                
                fallback_response = slack_client.chat_postMessage(
                    channel=fallback_channel,
                    text=fallback_message
                )
                
                return {
                    "success": True, 
                    "message_id": fallback_response["ts"], 
                    "channel_id": fallback_response["channel"],
                    "fallback_used": True,
                    "original_error": error_response["error"]
                }
            except Exception as fallback_error:
                logger.error(f"Fallback also failed: {fallback_error}")
        
        return error_response
        
    except Exception as e:
        return create_error_response(e, f"send_rich_message for {user_email}")

def create_task_assignment_blocks(task_title: str, description: str, due_date: str, priority: str = "Medium"):
    """
    Create Block Kit blocks for a task assignment message
    
    Args:
        task_title: Title of the task
        description: Task description
        due_date: Due date for the task
        priority: Priority level (Low, Medium, High)
    
    Returns:
        list: Block Kit blocks
    """
    priority_emoji = {
        "Low": "🟢",
        "Medium": "🟡", 
        "High": "🔴"
    }.get(priority, "🟡")
    
    return [
        {
            "type": "header",
            "text": {
                "type": "plain_text",
                "text": "📋 New Task Assignment"
            }
        },
        {
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Task:* {task_title}\n*Description:* {description}\n*Due Date:* {due_date}\n*Priority:* {priority_emoji} {priority}"
            }
        },
        {
            "type": "actions",
            "elements": [
                {
                    "type": "button",
                    "text": {
                        "type": "plain_text",
                        "text": "✅ Approve"
                    },
                    "style": "primary",
                    "action_id": "approve_task"
                },
                {
                    "type": "button",
                    "text": {
                        "type": "plain_text",
                        "text": "✏️ Edit"
                    },
                    "action_id": "edit_task"
                },
                {
                    "type": "button",
                    "text": {
                        "type": "plain_text",
                        "text": "📝 Add Note"
                    },
                    "action_id": "add_note"
                }
            ]
        }
    ]

def create_daily_summary_blocks(completed_tasks: int, pending_followups: list, next_steps: list, performance_metrics: dict = None):
    """
    Create Block Kit blocks for a daily summary message
    
    Args:
        completed_tasks: Number of completed tasks
        pending_followups: List of pending follow-ups
        next_steps: List of next steps
        performance_metrics: Dict with performance data
    
    Returns:
        list: Block Kit blocks
    """
    # Format pending follow-ups
    followups_text = "\n".join([f"• {item}" for item in pending_followups[:5]])  # Limit to 5 items
    if len(pending_followups) > 5:
        followups_text += f"\n• ... and {len(pending_followups) - 5} more"
    
    # Format next steps
    next_steps_text = "\n".join([f"• {item}" for item in next_steps[:3]])  # Limit to 3 items
    if len(next_steps) > 3:
        next_steps_text += f"\n• ... and {len(next_steps) - 3} more"
    
    blocks = [
        {
            "type": "header",
            "text": {
                "type": "plain_text",
                "text": "📊 Daily Summary - 5:00 PM"
            }
        },
        {
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Completed Tasks:* {completed_tasks} ✅"
            }
        }
    ]
    
    # Add performance metrics if provided
    if performance_metrics:
        blocks.append({
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Calls Made:* {performance_metrics.get('calls', 0)}\n*Emails Sent:* {performance_metrics.get('emails', 0)}\n*Meetings Scheduled:* {performance_metrics.get('meetings', 0)}"
            }
        })
    
    # Add pending follow-ups
    if pending_followups:
        blocks.append({
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Pending Follow-ups:*\n{followups_text}"
            }
        })
    
    # Add next steps
    if next_steps:
        blocks.append({
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Next Steps:*\n{next_steps_text}"
            }
        })
    
    # Add action buttons
    blocks.append({
        "type": "actions",
        "elements": [
            {
                "type": "button",
                "text": {
                    "type": "plain_text",
                    "text": "📝 Add Note"
                },
                "action_id": "add_note"
            },
            {
                "type": "button",
                "text": {
                    "type": "plain_text",
                    "text": "📈 View Dashboard"
                },
                "action_id": "view_dashboard"
            }
        ]
    })
    
    return blocks

def create_coaching_prompt_blocks(insight: str, recommendation: str, context: str, performance_delta: str = None):
    """
    Create Block Kit blocks for a coaching prompt message
    
    Args:
        insight: The performance insight
        recommendation: Specific recommendation
        context: Context (e.g., "last 3 calls")
        performance_delta: Performance change (optional)
    
    Returns:
        list: Block Kit blocks
    """
    blocks = [
        {
            "type": "header",
            "text": {
                "type": "plain_text",
                "text": "🎯 Coaching Insight"
            }
        },
        {
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Insight:* {insight}\n\n*Recommendation:* {recommendation}\n\n*Context:* {context}"
            }
        }
    ]
    
    # Add performance delta if provided
    if performance_delta:
        blocks.append({
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Performance Change:* {performance_delta}"
            }
        })
    
    # Add action buttons
    blocks.append({
        "type": "actions",
        "elements": [
            {
                "type": "button",
                "text": {
                    "type": "plain_text",
                    "text": "✅ Acknowledge"
                },
                "style": "primary",
                "action_id": "acknowledge_coaching"
            },
            {
                "type": "button",
                "text": {
                    "type": "plain_text",
                    "text": "❓ More Details"
                },
                "action_id": "request_details"
            },
            {
                "type": "button",
                "text": {
                    "type": "plain_text",
                    "text": "📝 Add Note"
                },
                "action_id": "add_note"
            }
        ]
    })
    
    return blocks
