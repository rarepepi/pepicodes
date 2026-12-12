import { useEffect, useState } from "react";

const TIME_ZONE = "America/New_York";
const FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  hourCycle: "h23",
  second: "2-digit",
  minute: "2-digit",
});

// The current time in New York. Prerendered pages get a placeholder, filled
// in once the page loads.
export function LocalTime() {
  const [now, setNow] = useState<Date>();

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span>
      {now ? `${FORMAT.format(now).toLowerCase()} et` : "--:--:-- et"}
    </span>
  );
}
