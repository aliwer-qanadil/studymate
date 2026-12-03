import { Link } from "react-router-dom";
import Label from "../common/Label.jsx";
import Diamond from "../common/Diamond.jsx";
import { dayLabel, fromEnum } from "../../api.js";
import { t } from "../../i18n.js";

// sessions = [{ groupId, title, subjectName, place, meetingDate, organized }], newest first
export default function RecentSessions({ sessions }) {
  return (
    <section>
      <Label className="mb-2">{t("profile.recentSessions")}</Label>

      {sessions.length === 0 && (
        <p className="mt-2 rounded-2xl border border-dashed border-navy/20 p-6 text-sm font-medium text-muted">
          {t("profile.noSessions")}
        </p>
      )}

      {sessions.map((session) => (
        <Link
          key={session.groupId}
          to={session.organized ? "/groups/" + session.groupId + "/applicants" : "/groups/" + session.groupId}
          className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-navy/10 py-5 last:border-b-0 hover:bg-warm/60"
        >
          <Diamond className="size-2.5" />
          <span className="min-w-48 flex-1 text-[16px] font-semibold wrap-anywhere">
            {session.subjectName} — {session.title}
          </span>
          <span className="text-[14px] font-medium text-muted">
            {fromEnum(session.place)} · {dayLabel(session.meetingDate)}
          </span>
          <span
            className={"ml-auto text-right text-[14px] font-semibold sm:w-36 " + (session.organized ? "text-peach-dark" : "text-ink")}
          >
            {session.organized ? t("profile.youOrganised") : t("profile.youJoined")}
          </span>
        </Link>
      ))}
    </section>
  );
}
