import { Link } from "react-router-dom";
import Label from "../common/Label.jsx";
import ScoreBreakdown from "../common/ScoreBreakdown.jsx";
import { fromEnum, isPast, whenText } from "../../api.js";
import { t } from "../../i18n.js";

function MeetingPoint({ group }) {
  return (
    <div className="rounded-2xl border border-navy/10 bg-paper p-6">
      <Label className="mb-3">{t("group.meetingPoint")}</Label>
      <p className="text-[16px] leading-snug font-semibold wrap-anywhere">
        {fromEnum(group.place)}
        {group.exactSpot ? " — " + group.exactSpot : ""}
      </p>
      {group.exactSpot === null && (
        <p className="mt-2 text-[13px] font-medium text-muted">{t("group.spotLater")}</p>
      )}
    </div>
  );
}

function StatusBox({ group, myRequest, onJoin, onCancel, onLeave }) {
  const status = myRequest ? myRequest.status : null;

  if (group.status === "CANCELLED") {
    return <p className="text-[15px] leading-relaxed text-white/80">{t("group.ownerCancelled")}</p>;
  }

  if (status === "ACCEPTED") {
    return (
      <>
        <p className="text-[15px] leading-relaxed text-white/80 wrap-anywhere">
          {t("group.youreIn", { when: whenText(group), name: group.organizer.name })}
        </p>
        {!isPast(group) && (
          <button onClick={onLeave} className="mt-5 w-full rounded-full border border-white/30 py-3.5 text-sm font-bold text-white hover:bg-white/10">
            {t("group.leave")}
          </button>
        )}
      </>
    );
  }

  if (status === "PENDING") {
    return (
      <>
        <p className="text-[15px] leading-relaxed text-white/80 wrap-anywhere">
          {t("group.withOwner", { name: group.organizer.name, score: myRequest.score })}
        </p>
        <button onClick={onCancel} className="mt-5 w-full rounded-full border border-white/30 py-3.5 text-sm font-bold text-white hover:bg-white/10">
          {t("group.cancelRequest")}
        </button>
      </>
    );
  }

  if (status === "REJECTED") {
    return (
      <>
        <p className="text-[15px] leading-relaxed text-white/80 wrap-anywhere">{t("group.pickedOthers", { name: group.organizer.name })}</p>
        <Link to="/browse" className="mt-5 block w-full rounded-full bg-peach py-3.5 text-center text-sm font-bold text-navy">
          {t("group.browseOther")}
        </Link>
      </>
    );
  }

  if (group.status === "FULL") {
    return <p className="text-[15px] leading-relaxed text-white/80">{t("group.alreadyFull")}</p>;
  }

  return (
    <>
      <p className="text-[15px] leading-relaxed text-white/80">{t("group.seatsLeftAsk", { count: group.seatsLeft })}</p>
      <button onClick={onJoin} className="mt-5 w-full rounded-full bg-peach py-3.5 text-sm font-bold text-navy">
        {t("common.requestToJoin")}
      </button>
    </>
  );
}

export default function GroupSidebar({ group, myRequest, onJoin, onCancel, onLeave }) {
  return (
    <aside className="flex flex-col gap-5 bg-warm px-5 py-8 sm:px-7 lg:py-10">
      <MeetingPoint group={group} />

      <div className="rounded-2xl bg-navy p-6">
        <Label onDark className="mb-3">{t("group.yourPlace")}</Label>
        <StatusBox group={group} myRequest={myRequest} onJoin={onJoin} onCancel={onCancel} onLeave={onLeave} />
      </div>

      {myRequest && (
        <div className="rounded-2xl border border-navy/10 bg-paper p-6">
          <ScoreBreakdown breakdown={myRequest.breakdown} />
        </div>
      )}
    </aside>
  );
}
