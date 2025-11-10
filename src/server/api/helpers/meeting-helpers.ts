import { safeJsonParse } from "~/lib/utils";
import type { Attendee } from "~/server/types";
import type { meeting } from "~/server/db/schema";

export function calculateShowRateFromMeetings(
    meetingsWithBdr: Array<{
      meeting: typeof meeting.$inferSelect;
      bdrEmail: string | null;
      organizer: string | null;
    }>
  ): {
    completedWithAcceptedAttendees: number;
    noShowsWithAcceptedAttendees: number;
    showRate: number;
  } {
    let completedWithAcceptedAttendees = 0;
    let noShowsWithAcceptedAttendees = 0;
  
    for (const { meeting: m, bdrEmail, organizer } of meetingsWithBdr) {
      const attendees = safeJsonParse<Array<Attendee>>(m.attendees, []);
      if (attendees.length === 0) continue;
  
      const organizerData = organizer ? safeJsonParse<{ email?: string }>(organizer, {}) : null;
      const organizerEmail = organizerData?.email?.toLowerCase() ?? bdrEmail?.toLowerCase();
  
      const hasAcceptedAttendee = attendees.some((attendee) => {
        const attendeeEmail = attendee.email?.toLowerCase();
        if (attendeeEmail === organizerEmail || attendeeEmail === bdrEmail?.toLowerCase()) {
          return false;
        }
        return attendee.responseStatus?.toLowerCase() === "accepted";
      });
  
      if (hasAcceptedAttendee) {
        if (m.status === "completed") {
          completedWithAcceptedAttendees++;
        } else if (m.status === "no-show") {
          noShowsWithAcceptedAttendees++;
        }
      }
    }
  
    const showRate = completedWithAcceptedAttendees + noShowsWithAcceptedAttendees > 0
      ? (completedWithAcceptedAttendees / (completedWithAcceptedAttendees + noShowsWithAcceptedAttendees)) * 100
      : 0;
  
    return { completedWithAcceptedAttendees, noShowsWithAcceptedAttendees, showRate };
  }
  