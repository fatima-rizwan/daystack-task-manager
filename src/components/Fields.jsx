
import { PRIORITIES, CATEGORIES } from "../utils";

export default function Fields({ value, onChange }) {
  const set = (key) => (e) => {
    onChange({
      ...value,
      [key]: e.target.value,
    });
  };

  return (
    <div className="fields task-fields">
      <select
        className="task-field-control"
        aria-label="Priority"
        value={value.priority}
        onChange={set("priority")}
      >
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p[0].toUpperCase() + p.slice(1)} priority
          </option>
        ))}
      </select>

      <select
        className="task-field-control"
        aria-label="Category"
        value={value.category}
        onChange={set("category")}
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <input
        className="task-field-control task-date"
        type="date"
        aria-label="Due date"
        value={value.due}
        onChange={set("due")}
      />
    </div>
  );
}
