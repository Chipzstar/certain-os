import os
import json
from datetime import datetime
from fastapi import FastAPI, Header, HTTPException, Request, Form
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from dotenv import load_dotenv
from app.slack_bot import send_dm_to_user, send_rich_message, create_task_assignment_blocks, create_daily_summary_blocks, create_coaching_prompt_blocks
from app.routing import route_message, get_user_role, get_routing_config
from app.scheduler import daily_summary_scheduler
from app.error_handling import health_monitor, error_handler, fallback_handler
from app.database import get_db_connection, return_db_connection

load_dotenv()

app = FastAPI(title="Slack Bot Backend")

# API Key for security
API_KEY = os.getenv("PYTHON_BACKEND_API_KEY")

def verify_api_key(x_api_key: str = Header()):
    """Check if the API key is correct"""
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")

# Request body format
class SendMessageRequest(BaseModel):
    user_email: str
    message: str

class SendTaskAssignmentRequest(BaseModel):
    user_email: str
    task_title: str
    description: str
    due_date: str
    priority: str = "Medium"

class SendDailySummaryRequest(BaseModel):
    user_email: str
    completed_tasks: int
    pending_followups: list
    next_steps: list
    performance_metrics: dict = None

class SendCoachingPromptRequest(BaseModel):
    user_email: str
    insight: str
    recommendation: str
    context: str
    performance_delta: str = None

class SendRoutedMessageRequest(BaseModel):
    user_email: str
    message_type: str
    task_title: str = None
    description: str = None
    due_date: str = None
    priority: str = "Medium"
    completed_tasks: int = None
    pending_followups: list = None
    next_steps: list = None
    performance_metrics: dict = None
    insight: str = None
    recommendation: str = None
    context: str = None
    performance_delta: str = None

@app.get("/health")
def health_check():
    """Simple endpoint to check if server is running"""
    return {"status": "healthy", "service": "slack-bot-backend"}

class TestButtonRequest(BaseModel):
    action_id: str
    user_email: str

@app.post("/api/slack/test-button")
def test_button_action(
    request: TestButtonRequest,
    x_api_key: str = Header()
):
    """
    Test endpoint to simulate button clicks
    
    Example request:
    POST /api/slack/test-button
    Headers: X-API-Key: your-api-key
    Body: {
        "action_id": "approve_task",
        "user_email": "ola@omnicentra.com"
    }
    """
    # Verify API key
    verify_api_key(x_api_key)
    
    # Simulate button action
    if request.action_id == "approve_task":
        return {
            "status": "success",
            "message": "Task approved! ✅",
            "action": "approve_task",
            "user": request.user_email
        }
    elif request.action_id == "edit_task":
        return {
            "status": "success", 
            "message": "Edit functionality coming soon! ✏️",
            "action": "edit_task",
            "user": request.user_email
        }
    elif request.action_id == "add_note":
        return {
            "status": "success",
            "message": "Note functionality coming soon! 📝", 
            "action": "add_note",
            "user": request.user_email
        }
    elif request.action_id == "acknowledge_coaching":
        return {
            "status": "success",
            "message": "Coaching acknowledged! 🎯",
            "action": "acknowledge_coaching", 
            "user": request.user_email
        }
    else:
        return {
            "status": "error",
            "message": "Unknown action",
            "action": request.action_id,
            "user": request.user_email
        }

@app.post("/api/slack/send-dm")
def send_slack_dm(
    request: SendMessageRequest,
    x_api_key: str = Header()
):
    """
    Send a DM to a Slack user
    
    Example request:
    POST /api/slack/send-dm
    Headers: X-API-Key: your-api-key
    Body: {
        "user_email": "john@example.com",
        "message": "Hello from CertainAI!"
    }
    """
    # Verify API key
    verify_api_key(x_api_key)
    
    # Send the message
    result = send_dm_to_user(request.user_email, request.message)
    
    if result["success"]:
        # Optionally log to database here
        return {
            "status": "sent",
            "message_id": result["message_id"]
        }
    else:
        # Return error details without raising HTTPException for better error handling
        return {
            "status": "error", 
            "error": result["error"],
            "category": result.get("category", "unknown"),
            "fallback_used": result.get("fallback_used", False)
        }

@app.post("/api/slack/send-task-assignment")
def send_task_assignment(
    request: SendTaskAssignmentRequest,
    x_api_key: str = Header()
):
    """
    Send a rich task assignment message to a Slack user
    
    Example request:
    POST /api/slack/send-task-assignment
    Headers: X-API-Key: your-api-key
    Body: {
        "user_email": "john@example.com",
        "task_title": "Follow up with Acme Corp",
        "description": "Schedule demo call for next week",
        "due_date": "Tomorrow at 2:00 PM",
        "priority": "High"
    }
    """
    # Verify API key
    verify_api_key(x_api_key)
    
    # Create the rich message blocks
    blocks = create_task_assignment_blocks(
        task_title=request.task_title,
        description=request.description,
        due_date=request.due_date,
        priority=request.priority
    )
    
    # Send the rich message
    result = send_rich_message(
        user_email=request.user_email,
        blocks=blocks,
        fallback_text=f"New task: {request.task_title}"
    )
    
    if result["success"]:
        return {
            "status": "sent",
            "message_id": result["message_id"],
            "message_type": "task_assignment"
        }
    else:
        raise HTTPException(status_code=500, detail=result["error"])

@app.post("/api/slack/send-daily-summary")
def send_daily_summary(
    request: SendDailySummaryRequest,
    x_api_key: str = Header()
):
    """
    Send a daily summary message to a Slack user
    
    Example request:
    POST /api/slack/send-daily-summary
    Headers: X-API-Key: your-api-key
    Body: {
        "user_email": "john@example.com",
        "completed_tasks": 5,
        "pending_followups": ["Follow up with Acme Corp", "Send proposal to TechCorp"],
        "next_steps": ["Prepare demo for tomorrow", "Update CRM records"],
        "performance_metrics": {"calls": 8, "emails": 12, "meetings": 2}
    }
    """
    # Verify API key
    verify_api_key(x_api_key)
    
    # Create the rich message blocks
    blocks = create_daily_summary_blocks(
        completed_tasks=request.completed_tasks,
        pending_followups=request.pending_followups,
        next_steps=request.next_steps,
        performance_metrics=request.performance_metrics
    )
    
    # Send the rich message
    result = send_rich_message(
        user_email=request.user_email,
        blocks=blocks,
        fallback_text="Daily summary from CertainAI"
    )
    
    if result["success"]:
        return {
            "status": "sent",
            "message_id": result["message_id"],
            "message_type": "daily_summary"
        }
    else:
        raise HTTPException(status_code=500, detail=result["error"])

@app.post("/api/slack/send-coaching-prompt")
def send_coaching_prompt(
    request: SendCoachingPromptRequest,
    x_api_key: str = Header()
):
    """
    Send a coaching prompt message to a Slack user
    
    Example request:
    POST /api/slack/send-coaching-prompt
    Headers: X-API-Key: your-api-key
    Body: {
        "user_email": "john@example.com",
        "insight": "You're not confirming next steps in your calls",
        "recommendation": "Always end calls by summarizing next steps and getting confirmation",
        "context": "Last 3 calls with prospects",
        "performance_delta": "Call-to-meeting conversion down 15%"
    }
    """
    # Verify API key
    verify_api_key(x_api_key)
    
    # Create the rich message blocks
    blocks = create_coaching_prompt_blocks(
        insight=request.insight,
        recommendation=request.recommendation,
        context=request.context,
        performance_delta=request.performance_delta
    )
    
    # Send the rich message
    result = send_rich_message(
        user_email=request.user_email,
        blocks=blocks,
        fallback_text="Coaching insight from CertainAI"
    )
    
    if result["success"]:
        return {
            "status": "sent",
            "message_id": result["message_id"],
            "message_type": "coaching_prompt"
        }
    else:
        raise HTTPException(status_code=500, detail=result["error"])

@app.post("/api/slack/interactive")
async def handle_interactive_components(request: Request):
    """
    Handle Slack interactive components (button clicks, etc.)
    
    This endpoint receives button clicks and other interactive events from Slack
    """
    try:
        # Parse the form data from Slack
        form_data = await request.form()
        
        # Check if payload exists
        if "payload" not in form_data:
            return JSONResponse(content={"text": "No payload received"}, status_code=400)
        
        payload = json.loads(form_data["payload"])
        
        # Get the action details
        if "actions" not in payload or not payload["actions"]:
            return JSONResponse(content={"text": "No actions in payload"}, status_code=400)
        
        action = payload["actions"][0]
        action_id = action["action_id"]
        user = payload.get("user", {})
        channel = payload.get("channel", {})
        message_ts = payload.get("message", {}).get("ts", "")
        
        # Handle different button actions
        if action_id == "approve_task":
            return await handle_approve_task(payload, user, channel, message_ts)
        elif action_id == "edit_task":
            return await handle_edit_task(payload, user, channel, message_ts)
        elif action_id == "add_note":
            return await handle_add_note(payload, user, channel, message_ts)
        elif action_id == "acknowledge_coaching":
            return await handle_acknowledge_coaching(payload, user, channel, message_ts)
        elif action_id == "request_details":
            return await handle_request_details(payload, user, channel, message_ts)
        elif action_id == "view_dashboard":
            return await handle_view_dashboard(payload, user, channel, message_ts)
        else:
            return JSONResponse(content={"text": f"Unknown action: {action_id}"}, status_code=200)
            
    except json.JSONDecodeError as e:
        print(f"JSON decode error: {e}")
        return JSONResponse(content={"text": "Invalid JSON payload"}, status_code=400)
    except Exception as e:
        print(f"Error handling interactive component: {e}")
        return JSONResponse(content={"text": f"Error processing request: {str(e)}"}, status_code=500)

async def handle_approve_task(payload, user, channel, message_ts):
    """Handle task approval"""
    # Update the message to show it's approved
    updated_blocks = [
        {
            "type": "header",
            "text": {
                "type": "plain_text",
                "text": "✅ Task Approved"
            }
        },
        {
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Task approved by* <@{user.get('id', 'Unknown User')}>"
            }
        }
    ]
    
    # Update the message
    from app.slack_bot import slack_client
    try:
        slack_client.chat_update(
            channel=channel.get("id", ""),
            ts=message_ts,
            blocks=updated_blocks,
            text="Task approved"
        )
    except Exception as e:
        print(f"Error updating message: {e}")
    
    return JSONResponse(content={"text": "Task approved! ✅"}, status_code=200)

async def handle_edit_task(payload, user, channel, message_ts):
    """Handle task edit request"""
    # For now, just acknowledge the edit request
    # In a full implementation, this would open a modal or redirect to edit page
    return JSONResponse(content={"text": "Edit functionality coming soon! ✏️"}, status_code=200)

async def handle_add_note(payload, user, channel, message_ts):
    """Handle add note request"""
    # For now, just acknowledge the note request
    # In a full implementation, this would open a modal for note input
    return JSONResponse(content={"text": "Note functionality coming soon! 📝"}, status_code=200)

async def handle_acknowledge_coaching(payload, user, channel, message_ts):
    """Handle coaching acknowledgment"""
    # Update the message to show it's acknowledged
    updated_blocks = [
        {
            "type": "header",
            "text": {
                "type": "plain_text",
                "text": "✅ Coaching Acknowledged"
            }
        },
        {
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Coaching insight acknowledged by* <@{user.get('id', 'Unknown User')}>\n\nGreat job on taking the feedback! 🎯"
            }
        }
    ]
    
    # Update the message
    from app.slack_bot import slack_client
    try:
        slack_client.chat_update(
            channel=channel.get("id", ""),
            ts=message_ts,
            blocks=updated_blocks,
            text="Coaching acknowledged"
        )
    except Exception as e:
        print(f"Error updating message: {e}")
    
    return JSONResponse(content={"text": "Coaching acknowledged! 🎯"}, status_code=200)

async def handle_request_details(payload, user, channel, message_ts):
    """Handle request for more details"""
    return JSONResponse(content={"text": "Details request functionality coming soon! ❓"}, status_code=200)

async def handle_view_dashboard(payload, user, channel, message_ts):
    """Handle view dashboard request"""
    return JSONResponse(content={"text": "Dashboard link functionality coming soon! 📈"}, status_code=200)

@app.post("/api/slack/send-routed-message")
def send_routed_message(
    request: SendRoutedMessageRequest,
    x_api_key: str = Header()
):
    """
    Send a message with automatic routing based on user role and message type
    
    Example request:
    POST /api/slack/send-routed-message
    Headers: X-API-Key: your-api-key
    Body: {
        "user_email": "bdr@company.com",
        "message_type": "task_assignment",
        "task_title": "Follow up with Acme Corp",
        "description": "Schedule demo call",
        "due_date": "Tomorrow at 2:00 PM",
        "priority": "High"
    }
    """
    # Verify API key
    verify_api_key(x_api_key)
    
    # Create blocks based on message type
    blocks = []
    fallback_text = "Message from CertainAI"
    
    if request.message_type == "task_assignment":
        if not all([request.task_title, request.description, request.due_date]):
            raise HTTPException(status_code=400, detail="Missing required fields for task assignment")
        
        blocks = create_task_assignment_blocks(
            task_title=request.task_title,
            description=request.description,
            due_date=request.due_date,
            priority=request.priority
        )
        fallback_text = f"New task: {request.task_title}"
        
    elif request.message_type == "daily_summary":
        if not all([request.completed_tasks is not None, request.pending_followups, request.next_steps]):
            raise HTTPException(status_code=400, detail="Missing required fields for daily summary")
        
        blocks = create_daily_summary_blocks(
            completed_tasks=request.completed_tasks,
            pending_followups=request.pending_followups,
            next_steps=request.next_steps,
            performance_metrics=request.performance_metrics
        )
        fallback_text = "Daily summary from CertainAI"
        
    elif request.message_type == "coaching_prompt":
        if not all([request.insight, request.recommendation, request.context]):
            raise HTTPException(status_code=400, detail="Missing required fields for coaching prompt")
        
        blocks = create_coaching_prompt_blocks(
            insight=request.insight,
            recommendation=request.recommendation,
            context=request.context,
            performance_delta=request.performance_delta
        )
        fallback_text = "Coaching insight from CertainAI"
        
    else:
        raise HTTPException(status_code=400, detail="Invalid message type")
    
    # Route the message
    routing_result = route_message(
        user_email=request.user_email,
        message_type=request.message_type,
        blocks=blocks,
        fallback_text=fallback_text
    )
    
    return {
        "status": "routed",
        "user_role": routing_result["user_role"],
        "routing_config": routing_result["routing_config"],
        "messages_sent": routing_result["messages_sent"]
    }

# Daily Summary Automation Endpoints

@app.post("/api/scheduler/start-daily-summaries")
def start_daily_summaries(x_api_key: str = Header()):
    """
    Start the daily summary automation scheduler
    """
    verify_api_key(x_api_key)
    
    try:
        daily_summary_scheduler.start_scheduler()
        daily_summary_scheduler.schedule_daily_summaries()
        
        return {
            "status": "success",
            "message": "Daily summary automation started",
            "schedule": "Weekdays at 5:00 PM",
            "bdr_count": len(daily_summary_scheduler.bdr_emails)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start scheduler: {str(e)}")

@app.post("/api/scheduler/stop-daily-summaries")
def stop_daily_summaries(x_api_key: str = Header()):
    """
    Stop the daily summary automation scheduler
    """
    verify_api_key(x_api_key)
    
    try:
        daily_summary_scheduler.stop_scheduler()
        return {
            "status": "success",
            "message": "Daily summary automation stopped"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to stop scheduler: {str(e)}")

@app.post("/api/scheduler/send-test-summary")
def send_test_summary(
    minutes_from_now: int = 1,
    x_api_key: str = Header()
):
    """
    Send a test daily summary in X minutes
    """
    verify_api_key(x_api_key)
    
    try:
        daily_summary_scheduler.schedule_test_summary(minutes_from_now)
        return {
            "status": "success",
            "message": f"Test daily summary scheduled for {minutes_from_now} minute(s) from now",
            "bdr_count": len(daily_summary_scheduler.bdr_emails)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to schedule test: {str(e)}")

@app.post("/api/scheduler/send-now")
def send_daily_summaries_now(x_api_key: str = Header()):
    """
    Send daily summaries immediately (for testing)
    """
    verify_api_key(x_api_key)
    
    try:
        results = daily_summary_scheduler.send_daily_summaries()
        return {
            "status": "success",
            "message": "Daily summaries sent immediately",
            "results": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to send summaries: {str(e)}")

@app.get("/api/scheduler/status")
def get_scheduler_status(x_api_key: str = Header()):
    """
    Get the current status of the scheduler
    """
    verify_api_key(x_api_key)
    
    try:
        jobs = daily_summary_scheduler.get_scheduled_jobs()
        return {
            "status": "success",
            "scheduler_running": daily_summary_scheduler.scheduler.running,
            "bdr_emails": daily_summary_scheduler.bdr_emails,
            "scheduled_jobs": jobs
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get status: {str(e)}")

@app.post("/api/scheduler/add-bdr")
def add_bdr_email(
    email: str,
    x_api_key: str = Header()
):
    """
    Add a BDR email to the daily summary list
    """
    verify_api_key(x_api_key)
    
    if email not in daily_summary_scheduler.bdr_emails:
        daily_summary_scheduler.bdr_emails.append(email)
        return {
            "status": "success",
            "message": f"Added {email} to daily summary list",
            "total_bdrs": len(daily_summary_scheduler.bdr_emails)
        }
    else:
        return {
            "status": "info",
            "message": f"{email} is already in the daily summary list",
            "total_bdrs": len(daily_summary_scheduler.bdr_emails)
        }

@app.delete("/api/scheduler/remove-bdr")
def remove_bdr_email(
    email: str,
    x_api_key: str = Header()
):
    """
    Remove a BDR email from the daily summary list
    """
    verify_api_key(x_api_key)
    
    if email in daily_summary_scheduler.bdr_emails:
        daily_summary_scheduler.bdr_emails.remove(email)
        return {
            "status": "success",
            "message": f"Removed {email} from daily summary list",
            "total_bdrs": len(daily_summary_scheduler.bdr_emails)
        }
    else:
        return {
            "status": "error",
            "message": f"{email} not found in daily summary list",
            "total_bdrs": len(daily_summary_scheduler.bdr_emails)
        }

# Error Handling and Monitoring Endpoints

@app.get("/api/health/slack")
def get_slack_health_status(x_api_key: str = Header()):
    """
    Get the health status of Slack integration
    """
    verify_api_key(x_api_key)
    
    try:
        health_status = health_monitor.get_health_status()
        return {
            "status": "success",
            "slack_health": health_status,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        return {
            "status": "error",
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }

@app.post("/api/health/reset")
def reset_health_status(x_api_key: str = Header()):
    """
    Reset health monitoring status (for testing)
    """
    verify_api_key(x_api_key)
    
    try:
        health_monitor.reset_health_status()
        return {
            "status": "success",
            "message": "Health status reset successfully"
        }
    except Exception as e:
        return {
            "status": "error",
            "error": str(e)
        }

@app.post("/api/slack/test-error-handling")
def test_error_handling(
    error_type: str = "network",
    x_api_key: str = Header()
):
    """
    Test error handling with simulated errors
    """
    verify_api_key(x_api_key)
    
    try:
        # Simulate different error types
        if error_type == "network":
            # Simulate network error
            raise Exception("Simulated network error")
        elif error_type == "rate_limit":
            # Simulate rate limit error
            from slack_sdk.errors import SlackApiError
            raise SlackApiError("Rate limited", {"error": "ratelimited", "retry_after": 60})
        elif error_type == "auth":
            # Simulate auth error
            from slack_sdk.errors import SlackApiError
            raise SlackApiError("Auth failed", {"error": "invalid_auth"})
        else:
            raise Exception(f"Simulated {error_type} error")
            
    except Exception as e:
        from app.error_handling import handle_slack_error, create_error_response
        from slack_sdk.errors import SlackApiError
        if isinstance(e, SlackApiError):
            error_response = handle_slack_error(e, f"test_error_handling_{error_type}")
        else:
            error_response = create_error_response(e, f"test_error_handling_{error_type}")
        
        return {
            "status": "test_completed",
            "error_type": error_type,
            "error_response": error_response
        }

@app.get("/api/errors/summary")
def get_error_summary(x_api_key: str = Header()):
    """
    Get a summary of recent errors
    """
    verify_api_key(x_api_key)
    
    try:
        health_status = health_monitor.get_health_status()
        return {
            "status": "success",
            "error_summary": {
                "total_errors": health_status["total_errors"],
                "error_counts": health_status["error_counts"],
                "health_status": health_status["status"],
                "last_check": health_status["last_check"]
            }
        }
    except Exception as e:
        return {
            "status": "error",
            "error": str(e)
        }

@app.post("/api/slack/fallback-test")
def test_fallback_mechanism(
    user_email: str,
    message: str = "Test fallback message",
    x_api_key: str = Header()
):
    """
    Test the fallback mechanism by sending a message that might fail
    """
    verify_api_key(x_api_key)
    
    try:
        # Try to send a message (this might fail and trigger fallback)
        result = send_dm_to_user(user_email, message)
        
        return {
            "status": "success",
            "result": result,
            "fallback_used": result.get("fallback_used", False)
        }
    except Exception as e:
        return {
            "status": "error",
            "error": str(e)
        }
