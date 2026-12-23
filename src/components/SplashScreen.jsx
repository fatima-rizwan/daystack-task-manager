
import Animate from "./Animate";

export default function SplashScreen() {
  return (
    <section className="splash-screen">
      <Animate />

      <div className="splash-stars" />

      <div className="splash-content">
        <div className="splash-logo">
          <img src="/daystack-icon.svg" alt="DayStack logo" />
        </div>

        <h1>
          DayStack<span>.</span>
        </h1>

        <p>Make Every Day Count.</p>

        <div className="splash-loader">
          <span />
        </div>
      </div>

      <div className="splash-footer">
        PLAN YOUR DAY. OWN YOUR TIME.
      </div>
    </section>
  );
}
