import { Link } from "react-router-dom";
import GroupCard from "../common/GroupCard.jsx";
import StatusPill from "./StatusPill.jsx";
import ScoreBreakdown from "../common/ScoreBreakdown.jsx";
import { t } from "../../i18n.js";

export default function RequestedList({ requests }) {
  return (
    <section>
      {requests.length === 0 && (
        <div className="rounded-2xl border border-dashed border-navy/20 p-6 text-sm font-medium text-muted">
          {t("requested.none")}{" "}
          <Link to="/browse" className="font-bold text-peach-dark hover:underline">
            {t("requested.browseGroups")}
          </Link>
        </div>
      )}

      <div className="flex flex-col gap-3.5">
        {requests.map((request) => (
          <div key={request.id}>
            <GroupCard
              group={request.group}
              label={t("common.matchTag", { score: request.score })}
              badge={<StatusPill request={request} />}
              mine={false}
              to={"/groups/" + request.groupId}
              buttonText={t("requested.openGroup")}
            />
            <div className="mt-2 rounded-2xl bg-warm p-5">
              <ScoreBreakdown breakdown={request.breakdown} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
