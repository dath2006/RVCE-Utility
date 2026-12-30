/* eslint-disable react/prop-types */

// An announcement published from the admin panel's form.
// The admin preview (rvce-utility-bknd/components/Bulletin.tsx) uses the same markup.
import { Check } from "@/lib/icons";

const typeLabels = { update: "Update", notice: "Notice", important: "Important" };

function Bulletin({ item }) {
  return (
    <div className="bl">
      <div className="bl-meta">
        <span className={`bl-chip bl-chip--${item.type}`}>
          {typeLabels[item.type] ?? typeLabels.update}
        </span>
        <time dateTime={item.date}>
          {new Date(item.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </time>
      </div>
      <h3 className="bl-title">{item.title}</h3>
      {item.intro && <p className="bl-intro">{item.intro}</p>}
      {item.sections.map((section, i) => (
        <section key={i}>
          {section.heading && <h4 className="bl-heading">{section.heading}</h4>}
          {section.points.length > 0 && (
            <ul className="bl-list">
              {section.points.map((point, j) => (
                <li key={j}>
                  <Check size={18} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

export default Bulletin;
