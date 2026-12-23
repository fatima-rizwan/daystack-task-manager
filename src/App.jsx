
import { useEffect, useRef, useState } from "react";
import {
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Search,
  Plus,
} from "lucide-react";

import TaskItem from "./components/TaskItem";
import Fields from "./components/Fields";
import { playSound } from "./components/PlaySound";
import { CATEGORIES, today, read, write } from "./utils";
import SplashScreen from "./components/SplashScreen";
import Animate from "./components/Animate";

const VIEWS = {
  All: () => true,
  Today: (t) => !t.completed && t.due === today(),
  Overdue: (t) => !t.completed && t.due && t.due < today(),
  Active: (t) => !t.completed,
  Done: (t) => t.completed,
};

const BLANK = {
  priority: "medium",
  category: "Personal",
  due: "",
};

const load = () =>
  read("todos", []).map((t) => ({
    ...BLANK,
    subtasks: [],
    ...t,
  }));

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [todos, setTodos] = useState(load);
  const [text, setText] = useState("");
  const [draft, setDraft] = useState(BLANK);
  const [view, setView] = useState("All");
  const [category, setCategory] = useState("Every category");
  const [query, setQuery] = useState("");
  const [sound, setSound] = useState(() => read("sound", true));

  // Light mode is the default; saved user preference takes priority.
  const [dark, setDark] = useState(() => read("dark", true));

  const [toast, setToast] = useState(null);
  const dragId = useRef(null);

  useEffect(() => {
    write("todos", todos);
  }, [todos]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    write("sound", sound);
  }, [sound]);

  useEffect(() => {
    write("dark", dark);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 5000);

    return () => clearTimeout(timer);
  }, [toast]);

  const play = (type) => sound && playSound(type);

  const update = (id, changes) =>
    setTodos((list) =>
      list.map((t) => (t.id === id ? { ...t, ...changes } : t))
    );

  const add = (e) => {
    e.preventDefault();

    if (!text.trim()) return;

    setTodos([
      {
        ...draft,
        id: Date.now(),
        text: text.trim(),
        completed: false,
        subtasks: [],
        createdAt: new Date().toISOString(),
      },
      ...todos,
    ]);

    setText("");
    setView("All");
    setCategory("Every category");
    setQuery("");

    play("add");
  };

  const toggle = (todo) => {
    update(todo.id, { completed: !todo.completed });

    if (!todo.completed) play("complete");
  };

  const remove = (ids) => {
    const removed = todos
      .map((item, index) => ({ item, index }))
      .filter((r) => ids.includes(r.item.id));

    setTodos(todos.filter((t) => !ids.includes(t.id)));

    setToast({
      removed,
      message:
        removed.length === 1
          ? "Task deleted"
          : `${removed.length} tasks deleted`,
    });

    play("delete");
  };

  const undo = () => {
    setTodos((list) => {
      const next = [...list];

      toast.removed.forEach((r) =>
        next.splice(r.index, 0, r.item)
      );

      return next;
    });

    setToast(null);
  };

  const move = (fromId, toId) => {
    const from = todos.findIndex((t) => t.id === fromId);
    const to = todos.findIndex((t) => t.id === toId);

    if (from < 0 || to < 0 || from === to) return;

    const next = [...todos];
    next.splice(to, 0, ...next.splice(from, 1));

    setTodos(next);
  };

  const shown = todos.filter(
    (t) =>
      VIEWS[view](t) &&
      (category === "Every category" || t.category === category) &&
      [t.text, ...t.subtasks.map((s) => s.text)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );

  const completed = todos.filter(VIEWS.Done);

  const percent = todos.length
    ? Math.round((completed.length / todos.length) * 100)
    : 0;

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <>
      <Animate />

      <main>
        <header className="app-header">
          <div className="brand-block">
            <div className="brand-mark">
              <img src="/daystack-icon.svg" alt="DayStack logo" />
            </div>

            <div className="brand-copy">
              <h1>
                DayStack<span>.</span>
              </h1>

              <p>
                {new Date().toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </p>
            </div>
          </div>

          <button
            className="round"
            onClick={() => setSound(!sound)}
            aria-label={sound ? "Mute sounds" : "Turn sounds on"}
            title={sound ? "Mute sounds" : "Turn sounds on"}
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button
            className="round"
            onClick={() => setDark(!dark)}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Light mode" : "Dark mode"}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div
            className="ring"
            style={{ "--p": `${percent}%` }}
            title={`${completed.length} of ${todos.length} done`}
          >
            <span>{percent}%</span>
          </div>
        </header>

        <form className="card" onSubmit={add}>
          <div className="add">
            <input
              aria-label="New task"
              placeholder="What needs doing?"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <button className="primary" type="submit">
              <Plus size={18} />
              Add task
            </button>
          </div>

          <Fields value={draft} onChange={setDraft} />
        </form>

        <nav>
          {Object.entries(VIEWS).map(([name, test]) => (
            <button
              key={name}
              aria-pressed={view === name}
              onClick={() => setView(name)}
            >
              {name}
              <small>{todos.filter(test).length}</small>
            </button>
          ))}
        </nav>

        <div className="tools">
          <label className="search">
            <Search size={16} />

            <input
              aria-label="Search tasks"
              placeholder="Search tasks"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {["Every category", ...CATEGORIES].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {shown.length ? (
          <ul>
            {shown.map((todo) => (
              <TaskItem
                key={todo.id}
                todo={todo}
                onUpdate={(changes) => update(todo.id, changes)}
                onToggle={() => toggle(todo)}
                onDelete={() => remove([todo.id])}
                onDragStart={() => {
                  dragId.current = todo.id;
                }}
                onMove={() => {
                  move(dragId.current, todo.id);
                  dragId.current = null;
                }}
                onStep={(step) =>
                  move(
                    todo.id,
                    shown[shown.indexOf(todo) + step]?.id
                  )
                }
              />
            ))}
          </ul>
        ) : (
          <p className="empty">
            {todos.length
              ? "No tasks match. Try another tab, category or search."
              : "No tasks yet. Write your first one above."}
          </p>
        )}

        {completed.length > 0 && (
          <button
            className="clear"
            onClick={() => remove(completed.map((t) => t.id))}
          >
            Clear {completed.length} completed
          </button>
        )}

        {toast && (
          <div className="toast" role="status">
            {toast.message}
            <button onClick={undo}>Undo</button>
          </div>
        )}
      </main>
    </>
  );
}
