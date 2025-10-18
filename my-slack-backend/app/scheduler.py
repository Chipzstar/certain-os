"""
Daily Summary Automation Scheduler
Handles automated daily summaries for BDRs at 5:00 PM
"""

import os
import logging
from datetime import datetime, time, timedelta
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from apscheduler.triggers.date import DateTrigger
from dotenv import load_dotenv
from app.routing import route_message
from app.slack_bot import create_daily_summary_blocks

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DailySummaryScheduler:
    def __init__(self):
        self.scheduler = BackgroundScheduler()
        self.bdr_emails = self._load_bdr_emails()
        
    def _load_bdr_emails(self):
        """
        Load BDR email addresses from environment or database
        In a real implementation, this would query the database
        """
        # For now, return a list of test BDR emails
        # In production, this would come from the database
        return [
            "bdr1@omnicentra.com",
            "bdr2@omnicentra.com", 
            "bdr3@omnicentra.com",
            "ola@omnicentra.com"  # Include your email for testing
        ]
    
    def _generate_daily_summary_data(self, bdr_email: str):
        """
        Generate daily summary data for a specific BDR
        In a real implementation, this would query the database for actual data
        """
        # Mock data - in production, this would come from the database
        import random
        
        completed_tasks = random.randint(5, 12)
        pending_followups = [
            "Follow up with Acme Corp - demo scheduled",
            "Send proposal to TechCorp",
            "Schedule call with StartupXYZ",
            "Review contract with EnterpriseCorp"
        ]
        
        next_steps = [
            "Prepare Q4 pipeline review",
            "Update CRM with latest activities",
            "Schedule team meeting for tomorrow"
        ]
        
        performance_metrics = {
            "calls": random.randint(10, 25),
            "emails": random.randint(15, 35),
            "meetings": random.randint(2, 8),
            "demos": random.randint(1, 4)
        }
        
        return {
            "completed_tasks": completed_tasks,
            "pending_followups": pending_followups,
            "next_steps": next_steps,
            "performance_metrics": performance_metrics
        }
    
    def _send_daily_summary(self, bdr_email: str):
        """
        Send daily summary to a specific BDR
        """
        try:
            logger.info(f"Sending daily summary to {bdr_email}")
            
            # Generate summary data
            summary_data = self._generate_daily_summary_data(bdr_email)
            
            # Create summary blocks
            blocks = create_daily_summary_blocks(
                completed_tasks=summary_data["completed_tasks"],
                pending_followups=summary_data["pending_followups"],
                next_steps=summary_data["next_steps"],
                performance_metrics=summary_data["performance_metrics"]
            )
            
            # Route the message
            routing_result = route_message(
                user_email=bdr_email,
                message_type="daily_summary",
                blocks=blocks,
                fallback_text="Daily summary from CertainAI"
            )
            
            logger.info(f"Daily summary sent to {bdr_email}: {routing_result}")
            return routing_result
            
        except Exception as e:
            logger.error(f"Error sending daily summary to {bdr_email}: {e}")
            return {"error": str(e)}
    
    def send_daily_summaries(self):
        """
        Send daily summaries to all BDRs
        """
        logger.info("Starting daily summary distribution...")
        
        results = []
        for bdr_email in self.bdr_emails:
            result = self._send_daily_summary(bdr_email)
            results.append({
                "bdr_email": bdr_email,
                "result": result
            })
        
        logger.info(f"Daily summary distribution completed. Sent to {len(results)} BDRs")
        return results
    
    def schedule_daily_summaries(self):
        """
        Schedule daily summaries to run at 5:00 PM every weekday
        """
        # Schedule for weekdays only (Monday-Friday)
        self.scheduler.add_job(
            func=self.send_daily_summaries,
            trigger=CronTrigger(
                day_of_week='mon-fri',  # Monday to Friday
                hour=17,                # 5:00 PM
                minute=0,               # On the hour
                timezone='America/New_York'  # Adjust timezone as needed
            ),
            id='daily_summary_job',
            name='Daily Summary Distribution',
            replace_existing=True
        )
        
        logger.info("Daily summary job scheduled for weekdays at 5:00 PM")
    
    def schedule_test_summary(self, minutes_from_now: int = 1):
        """
        Schedule a test daily summary to run in X minutes
        Useful for testing without waiting until 5:00 PM
        """
        test_time = datetime.now().replace(second=0, microsecond=0) + \
                   timedelta(minutes=minutes_from_now)
        
        self.scheduler.add_job(
            func=self.send_daily_summaries,
            trigger=DateTrigger(run_date=test_time),
            id='test_daily_summary_job',
            name='Test Daily Summary',
            replace_existing=True
        )
        
        logger.info(f"Test daily summary scheduled for {test_time}")
    
    def start_scheduler(self):
        """
        Start the background scheduler
        """
        self.scheduler.start()
        logger.info("Daily summary scheduler started")
    
    def stop_scheduler(self):
        """
        Stop the background scheduler
        """
        self.scheduler.shutdown()
        logger.info("Daily summary scheduler stopped")
    
    def get_scheduled_jobs(self):
        """
        Get list of scheduled jobs
        """
        jobs = self.scheduler.get_jobs()
        return [
            {
                "id": job.id,
                "name": job.name,
                "next_run_time": job.next_run_time.isoformat() if job.next_run_time else None,
                "trigger": str(job.trigger)
            }
            for job in jobs
        ]

# Global scheduler instance
daily_summary_scheduler = DailySummaryScheduler()
