import { Link } from "react-router-dom";
import Diamond from "../common/Diamond.jsx";
import Label from "../common/Label.jsx";
import { fromEnum, timeRange } from "../../api.js";
import { t } from "../../i18n.js";

// profile: the signed-in student's profile (null for guests).
// picks: open groups in subjects from the profile, best first.
export default function Sidebar({ profile, picks }) {
  return (
    <aside className="flex flex-col gap-4.5 bg-warm px-6 py-8">
      {profile && (
        <div className="rounded-2xl bg-navy p-5.5">
          <Label onDark className="mb-3">{t("browse.yourMonth")}</Label>
          <div className="flex items-baseline gap-2">
            <span className="text-[34px] font-bold text-white">{profile.sessionsThisMonth}</span>
            <span className="text-[13px] font-semibold text-white/70">
              {t("browse.sessionsThisMonth", { count: profile.sessionsThisMonth })}
            </span>
          </div>
          <p className="mt-3 text-[12.5px] font-medium leading-relaxed text-white/70">
            {t("browse.monthText", { joined: profile.sessionsJoined, organized: profile.groupsOrganized })}
          </p>
        </div>
      )}

      {profile && (
        <div className="rounded-2xl border border-navy/10 bg-paper p-5">
          <Label className="mb-3.5">{t("browse.pickedForYou")}</Label>
          {picks.length === 0 ? (
            <p className="text-[12.5px] font-medium leading-relaxed text-muted">
              {profile.subjects.length === 0 ? t("browse.addSubjectsForPicks") : t("browse.noPicks")}
            </p>
          ) : (
            <div className="flex flex-col gap-3.5">
              {picks.map((group) => (
                <Link key={group.id} to={"/groups/" + group.id} className="flex items-start gap-3 hover:opacity-80">
                  <div className="flex size-8.5 shrink-0 items-center justify-center rounded-[9px] bg-warm">
                    <Diamond className="size-2.5" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold wrap-anywhere">
                      {group.subjectName} — {group.title}
                    </div>
                    <div className="text-[11.5px] font-medium text-muted">
                      {fromEnum(group.place)} · {timeRange(group.startTime, group.endTime)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-dashed border-navy/20 bg-paper p-5">
        <div className="mb-1.5 text-sm font-semibold">{t("browse.nothingFits")}</div>
        <p className="mb-3.5 text-[12.5px] font-medium leading-relaxed text-muted">
          {t("browse.postYourOwn")}
        </p>
        <Link to="/create" className="block w-full rounded-full bg-peach p-3 text-center text-[13px] font-bold text-navy">
          {t("browse.createRequest")}
        </Link>
      </div>

      <div className="mt-auto font-serif text-[12.5px] italic text-muted">“Docendo discimus.”</div>
    </aside>
  );
}
