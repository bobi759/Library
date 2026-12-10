type ReadingChallengeProps = {
  year: number;
  read: number;
  goal: number;
};

export default function ReadingChallenge({ year, read, goal }: ReadingChallengeProps) {
  const percent = goal > 0 ? Math.min(100, Math.round((read / goal) * 100)) : 0;

  // How many books you "should" have read by today to finish the goal on time.
  const now = new Date();
  const startOfYear = new Date(year, 0, 1);
  const startOfNextYear = new Date(year + 1, 0, 1);
  const yearElapsed =
    (now.getTime() - startOfYear.getTime()) /
    (startOfNextYear.getTime() - startOfYear.getTime());
  const difference = read - Math.floor(goal * yearElapsed);

  let status = "Right on track!";
  if (read >= goal) status = "Challenge complete! 🎉";
  else if (difference > 0) status = `${difference} book${difference === 1 ? "" : "s"} ahead of schedule`;
  else if (difference < 0) status = `${-difference} book${difference === -1 ? "" : "s"} behind schedule`;

  return (
    <section className="reading-challenge">
      <h2 className="sidebar-heading">{year} Reading Challenge</h2>
      <p className="reading-challenge__count">
        <strong>{read}</strong> of {goal} books
        <span className="reading-challenge__percent">{percent}%</span>
      </p>
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress__bar" style={{ width: `${percent}%` }} />
      </div>
      <p className="reading-challenge__status">{status}</p>
    </section>
  );
}
