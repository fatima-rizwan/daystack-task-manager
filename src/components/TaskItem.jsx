
import { useState } from "react";
import {
  Check,
  ChevronDown,
  GripVertical,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
} from "lucide-react";

import Fields from "./Fields";
import { today } from "../utils";

export default function TaskItem({
  todo,
  onUpdate,
  onToggle,
  onDelete,
  onMove,
  onStep,
  onDragStart,
}) {
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState(false);
  const [title, setTitle] = useState(todo.text);
  const [sub, setSub] = useState("");

  const done = todo.subtasks.filter((s) => s.done).length;
  const late = !todo.completed && todo.due && todo.due < today();

  const setSubs = (subtasks) => onUpdate({ subtasks });

  const addSub = (e) => {
    if (e.key !== "Enter" || !sub.trim()) return;

    setSubs([
      ...todo.subtasks,
      {
        id: Date.now(),
        text: sub.trim(),
        done: false,
      },
    ]);

    setSub("");
  };

  const saveTitle = () => {
    if (title.trim()) {
      onUpdate({ text: title.trim() });
    } else {
      setTitle(todo.text);
    }
  };

  return (
    <li
      className={`task ${todo.priority} ${todo.completed ? "done" : ""}`}
      draggable={drag}
      onDragStart={(e) => {
        e.dataTransfer.setData("text", todo.id);
        onDragStart();
      }}
      onDragEnd={() => setDrag(false)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onMove();
      }}
    >
      <div className="row task-row">
        <span
          className="grip task-grip"
          onMouseDown={() => setDrag(true)}
          onMouseUp={() => setDrag(false)}
          title="Drag to reorder"
        >
          <GripVertical size={16} />
        </span>

        <button
          className="check task-check"
          onClick={onToggle}
          aria-label="Toggle complete"
          aria-pressed={todo.completed}
        >
          {todo.completed && <Check size={14} strokeWidth={3} />}
        </button>

        <button
          className="body task-body"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <span className="title task-title">{todo.text}</span>

          <span className="meta task-meta">
            <span className="tag task-tag">{todo.category}</span>

            <span>{todo.priority} priority</span>

            {todo.due && (
              <span className={late ? "late" : ""}>
                {late ? "Overdue: " : "Due: "}
                {todo.due === today() ? "Today" : todo.due}
              </span>
            )}

            {todo.subtasks.length > 0 && (
              <span>
                {done}/{todo.subtasks.length} subtasks
              </span>
            )}
          </span>
        </button>

        <button
          className="icon task-icon"
          onClick={() => setOpen(!open)}
          aria-label="Edit task"
        >
          <ChevronDown
            size={18}
            className={open ? "flip" : ""}
          />
        </button>

        <button
          className="icon danger task-icon task-delete"
          onClick={onDelete}
          aria-label="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {open && (
        <div className="details task-details">
          <input
            className="task-title-input"
            aria-label="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) =>
              e.key === "Enter" && e.target.blur()
            }
          />

          <Fields
            value={todo}
            onChange={({ priority, category, due }) =>
              onUpdate({ priority, category, due })
            }
          />

          {todo.subtasks.map((s) => (
            <div className="sub task-sub" key={s.id}>
              <label>
                <input
                  type="checkbox"
                  checked={s.done}
                  onChange={() =>
                    setSubs(
                      todo.subtasks.map((x) =>
                        x.id === s.id
                          ? { ...x, done: !x.done }
                          : x
                      )
                    )
                  }
                />

                <span className={s.done ? "struck" : ""}>
                  {s.text}
                </span>
              </label>

              <button
                className="icon task-icon"
                aria-label="Remove subtask"
                onClick={() =>
                  setSubs(
                    todo.subtasks.filter((x) => x.id !== s.id)
                  )
                }
              >
                <X size={14} />
              </button>
            </div>
          ))}

          <input
            className="task-sub-input"
            placeholder="Add a subtask and press Enter"
            value={sub}
            onChange={(e) => setSub(e.target.value)}
            onKeyDown={addSub}
          />

          <div className="moves task-moves">
            <button
              className="icon task-icon task-move-btn"
              onClick={() => onStep(-1)}
            >
              <ArrowUp size={14} />
              Move up
            </button>

            <button
              className="icon task-icon task-move-btn"
              onClick={() => onStep(1)}
            >
              <ArrowDown size={14} />
              Move down
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
