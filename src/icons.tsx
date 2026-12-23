const paths: Record<string, string> = {
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16",
  heart: "M12 21 3.6 12a5.6 5.6 0 0 1 8.4-7 5.6 5.6 0 0 1 8.4 7Z",
  fish: "M6 12Q13 2 22 12 13 22 6 12L2 16V8z M16 8q-3 4 0 8M18 12h.1",
  drop: "M12 2Q5 11 5 14a7 7 0 0 0 14 0Q19 11 12 2z M9 14q0 3 3 3",
  bolt: "M14 2 4 14h7l-1 8 10-12h-7z",
  spark:
    "M10 4Q10 12 2 12q8 0 8 9 0-9 8-9-8 0-8-8zM19 2v6m-3-3h6m-3 12v4m-2-2h4",
  smile: "M12 2a10 10 0 1 0 .01 0 M8 9h.1m7.9 0h.1M8 14q4 5 8 0",
  eye: "M2 12q10-16 20 0-10 16-20 0z M12 9a3 3 0 1 0 .01 0",
  camera: "M3 7h4l2-3h6l2 3h4v13H3z M12 9a4 4 0 1 0 .01 0",
  home: "M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7",
  friends:
    "M9 4a4 4 0 1 0 .01 0M2 21a7 6 0 0 1 14 0M16 4a4 4 0 0 1 0 8m1 3q5 1 5 6",
  up: "M4 13l8-9 8 9M12 4v17",
  moon: "M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12z",
  play: "M7 4l14 8-14 8z",
  book: "M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 5v15",
  pin: "M12 22s8-7 8-14a8 8 0 1 0-16 0c0 7 8 14 8 14z M12 6a2 2 0 1 1-.01 4A2 2 0 0 1 12 6",
  gear: "M3 6h6m5 0h7M3 12h11m5 0h2M3 18h2m5 0h11 M9 3v6m6 0v6M7 15v6",
  key: "M3 6h18v12H3z M6 9h1m3 0h1m3 0h1m3 0h.1M7 14h10",
  arrow: "M4 12h15m-5-5 5 5-5 5",
  save: "M4 3h13l3 3v15H4z M8 3v6h8V3 M8 20v-7h8v7",
  sun: "M12 7a5 5 0 1 0 .1 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  bag: "M4 8h16l1 13H3z M8 8V6a4 4 0 0 1 8 0v2",
  pause: "M8 4v16m8-16v16",
  sound: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14",
  close: "M5 5l14 14M19 5 5 19",
  leaf: "M4 20C1 6 12 5 21 3c-1 13-7 18-17 17zm0 0 10-10",
};
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "paw" ? (
        <g fill="currentColor" stroke="none">
          <ellipse
            cx="4"
            cy="10"
            rx="2.5"
            ry="3.5"
            transform="rotate(-22 4 10)"
          />
          <ellipse cx="9" cy="5.5" rx="2.5" ry="3.6" />
          <ellipse cx="15.5" cy="5.5" rx="2.5" ry="3.6" />
          <ellipse
            cx="20"
            cy="10"
            rx="2.5"
            ry="3.5"
            transform="rotate(22 20 10)"
          />
          <path d="M5 18c0-2 2-3 4-6 2-3 5-3 7 0s4 4 4 7-3 4-6 3c-2-1-3-1-5 0-3 1-5-1-4-4z" />
        </g>
      ) : (
        <path d={paths[name]} />
      )}
    </svg>
  );
}
