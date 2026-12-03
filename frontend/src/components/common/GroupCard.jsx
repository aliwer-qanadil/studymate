import { Link } from "react-router-dom";
import CourseTag from "./CourseTag.jsx";
import Diamond from "./Diamond.jsx";
import { fromEnum, whenText } from "../../api.js";
import { t } from "../../i18n.js";

export default function GroupCard({ group, label, badge, mine, to, buttonText }) {
  return (
    <article
      className={
        "flex flex-col justify-between gap-4 rounded-l-md rounded-r-[18px] border border-l-[3px] border-navy/10 bg-paper px-5 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6 " +
        (mine ? "border-l-peach" : "border-l-navy")
      }
    >
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <CourseTag code={group.courseCode} dark />
          {badge}
          {label && (
            <span className={"text-[10px] font-bold tracking-[0.14em] " + (mine ? "text-peach-dark" : "text-navy")}>
              {label}
            </span>
          )}
        </div>
        <h3 className="mb-2 text-[19px] font-semibold wrap-anywhere">
          {group.subjectName} — {group.title}
        </h3>
        <div className="flex flex-wrap gap-4 text-[12.5px] font-semibold text-ink">
          <span className="flex items-center gap-2"><Diamond />{fromEnum(group.place)}</span>
          <span className="flex items-center gap-2"><Diamond />{whenText(group)}</span>
          <span className="flex items-center gap-2"><Diamond />{t("common.membersOf", { count: group.memberCount + 1, size: group.groupSize })}</span>
          {!mine && <span className="flex items-center gap-2 wrap-anywhere"><Diamond />{t("common.owner", { name: group.organizer.name })}</span>}
        </div>
      </div>

      <Link
        to={to}
        className="shrink-0 rounded-full bg-navy px-6 py-3 text-center text-[13px] font-bold text-white hover:bg-navy-dark"
      >
        {buttonText}
      </Link>
    </article>
  );
}
