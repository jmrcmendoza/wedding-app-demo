"use client";

import { FormEvent, useMemo, useState, type CSSProperties } from "react";
import {
  CakeSlice,
  Heart,
  Headphones,
  Loader2,
  MapPin,
  Search,
  UserRound,
  UtensilsCrossed,
  Wine,
} from "lucide-react";

import styles from "./seating-client.module.css";

import {
  SEATING_TABLE_LAYOUTS,
  SWEETHEART_TABLE_LAYOUT,
  formatSeatLabel,
  formatTableLabel,
  getSeatKey,
  type SeatingTableLayout,
} from "@/lib/seating/table-layout";
import type {
  SeatSide,
  SeatingAssignment,
  SeatingLookup,
} from "@/lib/seating/types";

type SeatingLookupResponse = {
  seating: SeatingLookup;
};

export function SeatingClient() {
  const [inviteCode, setInviteCode] = useState("");
  const [seating, setSeating] = useState<SeatingLookup | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const tableSummary = useMemo(() => {
    if (!seating) {
      return "";
    }

    const tableNumbers = Array.from(
      new Set(seating.assignments.map((assignment) => assignment.tableNumber))
    ).sort((a, b) => a - b);

    return tableNumbers.map(formatTableLabel).join(" & ");
  }, [seating]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const code = inviteCode.trim();

    if (!code) {
      return;
    }

    setIsLoading(true);
    setError("");
    setShowMap(false);

    try {
      const response = await fetch("/api/seating/lookup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        let errorMessage =
          "We could not find seating for that invite code. Please check your invitation.";

        try {
          const payload = (await response.json()) as { error?: string };

          if (payload.error) {
            errorMessage = payload.error;
          }
        } catch {
          // Keep the friendly fallback message.
        }

        setSeating(null);
        setError(errorMessage);
        return;
      }

      const payload = (await response.json()) as SeatingLookupResponse;

      if (!payload.seating?.assignments?.length) {
        setSeating(null);
        setError(
          "We could not find seating for that invite code. Please check your invitation."
        );
        return;
      }

      setSeating(payload.seating);
    } catch {
      setSeating(null);
      setError("We could not reach the seating service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.pageFrame} aria-hidden="true" />
      <BotanicalCorner position="top-left" />
      <BotanicalCorner position="top-right" />
      <BotanicalCorner position="bottom-left" />
      <BotanicalCorner position="bottom-right" />

      <div className={styles.monogram} aria-label="Alex and Jamie">
        <BotanicalLeaf />
        <span>A&amp;J</span>
        <BotanicalLeaf />
      </div>

      <section className={styles.content}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>Reception Seating</p>
          <h1>Find Your Seat</h1>
          <BotanicalRule />
          <p className={styles.intro}>
            Enter your invitation code to see your table, seat, and highlighted seats on the demo map.
          </p>
        </header>

        <form onSubmit={handleSubmit} className={styles.lookupForm}>
          <label htmlFor="seatingCode">Invite code</label>
          <div className={styles.inputGroup}>
            <input
              id="seatingCode"
              type="text"
              value={inviteCode}
              onChange={(event) => {
                setInviteCode(event.target.value.toUpperCase());
                setError("");
              }}
              placeholder="e.g. DEMO01"
              autoComplete="off"
              spellCheck={false}
              required
            />
            <button
              type="submit"
              disabled={isLoading}
              aria-label={isLoading ? "Finding your seat" : "Find your seat"}
            >
              {isLoading ? (
                <Loader2 className={styles.spinner} aria-hidden="true" />
              ) : (
                <Search aria-hidden="true" />
              )}
              <span>{isLoading ? "Finding" : "Find"}</span>
            </button>
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </form>

        {seating && (
          <div
            key={seating.code}
            className={styles.resultsReveal}
            aria-live="polite"
          >
            <section className={styles.summaryCard}>
              <div className={styles.summarySeal} aria-hidden="true">
                <span>
                  <Heart />
                </span>
              </div>

              <div className={styles.summaryCopy}>
                <p>Your party is seated at</p>
                <h2>{tableSummary}</h2>
                <span>Your seats are highlighted on the reception floor plan.</span>
              </div>

              <div className={styles.assignmentList}>
                {seating.assignments.map((assignment, index) => (
                  <SeatResultRow
                    key={getSeatKey(
                      assignment.tableNumber,
                      assignment.seatSide,
                      assignment.seatPosition
                    )}
                    assignment={assignment}
                    animationDelay={index * 80}
                  />
                ))}
              </div>
            </section>

            <div className={styles.mapAction}>
              <button
                type="button"
                onClick={() => setShowMap((current) => !current)}
                aria-expanded={showMap}
                aria-controls="reception-seat-map"
              >
                <MapPin aria-hidden="true" />
                {showMap ? "Hide Seat Map" : "View Seat Map"}
              </button>
              {!showMap && <span>See exactly where you’ll be seated</span>}
            </div>

            {showMap && (
              <div id="reception-seat-map" className={styles.mapReveal}>
                <SeatingMap assignments={seating.assignments} />
              </div>
            )}
          </div>
        )}

        <footer className={styles.assistance}>
          <img
            src="/images/botanical.svg"
            alt=""
            aria-hidden="true"
          />
          <p>
            Please show this page to the host or coordinator if you need
            assistance.
            <em>Thank you and enjoy the celebration!</em>
          </p>
        </footer>
      </section>
    </main>
  );
}

function BotanicalRule() {
  return (
    <div className={styles.botanicalRule} aria-hidden="true">
      <span />
      <BotanicalLeaf />
      <span />
    </div>
  );
}

function BotanicalLeaf() {
  return (
    <img
      src="/images/botanical.svg"
      alt=""
      aria-hidden="true"
    />
  );
}

function BotanicalCorner({
  position,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}) {
  return (
    <div className={`${styles.pageBotanical} ${styles[position]}`} aria-hidden="true">
      <img src="/images/botanical.svg" alt="" />
    </div>
  );
}

function SeatResultRow({
  assignment,
  animationDelay,
}: {
  assignment: SeatingAssignment;
  animationDelay: number;
}) {
  return (
    <article
      className={styles.resultRow}
      style={{ "--seat-card-delay": `${animationDelay}ms` } as CSSProperties}
    >
      <span className={styles.guestIcon} aria-hidden="true">
        <UserRound />
      </span>
      <p>{assignment.guestName}</p>
      <span className={styles.seatLabel}>
        {assignment.tableNumber === SWEETHEART_TABLE_LAYOUT.tableNumber ? (
          <span className={styles.specialSeatLabel}>
            {formatSeatLabel(
              assignment.tableNumber,
              assignment.seatSide,
              assignment.seatPosition
            )}
          </span>
        ) : (
          <>
            <small>Seat</small>
            <strong>{assignment.seatPosition}</strong>
          </>
        )}
      </span>
    </article>
  );
}

const venueTablePlacements = [
  { tableNumber: 1, className: "col-start-1 row-start-3 row-span-2" },
  { tableNumber: 2, className: "col-start-2 row-start-4" },
  { tableNumber: 3, className: "col-start-3 row-start-4" },
  { tableNumber: 4, className: "col-start-1 row-start-5" },
  { tableNumber: 5, className: "col-start-2 row-start-5" },
  { tableNumber: 6, className: "col-start-3 row-start-5" },
];

function SeatingMap({ assignments }: { assignments: SeatingAssignment[] }) {
  const highlightedSeats = useMemo(() => {
    return new Map(
      assignments.map((assignment) => [
        getSeatKey(
          assignment.tableNumber,
          assignment.seatSide,
          assignment.seatPosition
        ),
        assignment,
      ])
    );
  }, [assignments]);

  const tablesByNumber = new Map(
    SEATING_TABLE_LAYOUTS.map((table) => [table.tableNumber, table])
  );

  return (
    <section className={styles.mapSection} aria-labelledby="floor-plan-title">
      <div className={styles.floorPlanHeading}>
        <span />
        <div>
          <p id="floor-plan-title">
            <BotanicalLeaf />
            The Reception
            <BotanicalLeaf />
          </p>
          <small>Floor Plan</small>
        </div>
        <span />
      </div>

      <p className={styles.scrollHint}>Swipe across to explore the floor plan</p>

      <div className={styles.mapScroller}>
        <div
          aria-label="Reception venue seating map"
          className={`mx-auto grid min-w-[48rem] max-w-[60rem] grid-cols-3 gap-x-5 gap-y-6 ${styles.venueMap}`}
        >
          <img
            src="/images/botanical.svg"
            alt=""
            className={`${styles.botanicalCorner} ${styles.botanicalTopLeft}`}
          />
          <img
            src="/images/botanical.svg"
            alt=""
            className={`${styles.botanicalCorner} ${styles.botanicalTopRight}`}
          />
          <img
            src="/images/botanical.svg"
            alt=""
            className={`${styles.botanicalCorner} ${styles.botanicalBottomLeft}`}
          />
          <img
            src="/images/botanical.svg"
            alt=""
            className={`${styles.botanicalCorner} ${styles.botanicalBottomRight}`}
          />

          <VenueFixture
            label="DJ Booth"
            className="col-start-1 row-start-1 w-28 self-center justify-self-center"
          />

          <div className="col-start-2 row-start-1 min-w-0 px-2">
            <SweetheartTable highlightedSeats={highlightedSeats} />
          </div>

          <VenueFixture
            label="Cake Table"
            shape="round"
            className="col-start-3 row-start-1 h-20 w-20 self-center justify-self-center"
          />

          <div className={`col-span-2 col-start-2 row-start-2 ${styles.stage}`}>
            <img
              src="/images/botanical.svg"
              alt=""
              className={`${styles.stageFlowers} ${styles.stageFlowersTop}`}
            />
            <span>Dance Floor</span>
            <img
              src="/images/botanical.svg"
              alt=""
              className={`${styles.stageFlowers} ${styles.stageFlowersBottom}`}
            />
          </div>

          {venueTablePlacements.map((placement) => {
            const table = tablesByNumber.get(placement.tableNumber);

            if (!table) {
              return null;
            }

            return (
              <TableDiagram
                key={table.tableNumber}
                table={table}
                className={placement.className}
                highlightedSeats={highlightedSeats}
              />
            );
          })}

          <VenueFixture
            label="Drinks Table"
            className="col-start-1 row-start-6 min-h-20 w-[82%] self-center justify-self-start"
          />

          <VenueFixture
            label="Buffet Table"
            className="col-span-2 col-start-2 row-start-6 min-h-20 w-[72%] self-center justify-self-center"
          />

          <div className={`col-span-3 row-start-7 ${styles.venueEntrance}`}>
            <span>Main Entrance</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function VenueFixture({
  label,
  className,
  shape = "rectangle",
}: {
  label: string;
  className: string;
  shape?: "rectangle" | "round";
}) {
  const isIconForward = [
    "DJ Booth",
    "Cake Table",
    "Drinks Table",
    "Buffet Table",
  ].includes(label);

  return (
    <div
      aria-label={label}
      className={`${styles.venueFixture} ${
        shape === "round" ? styles.roundFixture : ""
      } ${isIconForward ? styles.iconForwardFixture : ""} ${className}`}
    >
      <FixtureIcon label={label} />
      <span>{label}</span>
    </div>
  );
}

function FixtureIcon({ label }: { label: string }) {
  if (label === "DJ Booth") {
    return <Headphones aria-hidden="true" />;
  }

  if (label === "Cake Table") {
    return <CakeSlice aria-hidden="true" />;
  }

  if (label === "Drinks Table") {
    return <Wine aria-hidden="true" />;
  }

  return <UtensilsCrossed aria-hidden="true" />;
}

function SweetheartTable({
  highlightedSeats,
}: {
  highlightedSeats: Map<string, SeatingAssignment>;
}) {
  const isHighlighted = SWEETHEART_TABLE_LAYOUT.topPositions.some((position) =>
    highlightedSeats.has(
      getSeatKey(SWEETHEART_TABLE_LAYOUT.tableNumber, "top", position)
    )
  );

  return (
    <section
      aria-label="Sweetheart Table"
      className={`${styles.sweetheartPanel} ${
        isHighlighted ? styles.focusedTable : ""
      }`}
    >
      <div className={styles.sweetheartMonogram} aria-hidden="true">
        <BotanicalLeaf />
        <span className="font-script">A &amp; J</span>
        <BotanicalLeaf />
      </div>
      <div className="mb-2 grid grid-cols-2 gap-5">
        {SWEETHEART_TABLE_LAYOUT.topPositions.map((position) => {
          const assignment = highlightedSeats.get(
            getSeatKey(SWEETHEART_TABLE_LAYOUT.tableNumber, "top", position)
          );

          return (
            <div
              key={position}
              className="flex min-w-0 flex-col items-center gap-1 text-center"
            >
              <SeatCircle
                assignment={assignment}
                tableNumber={SWEETHEART_TABLE_LAYOUT.tableNumber}
                seatSide="top"
                seatPosition={position}
              />
              <span
                className={`${styles.sweetheartName} ${
                  assignment ? styles.highlightedName : ""
                }`}
                style={{ visibility: assignment ? "visible" : "hidden" }}
              >
                {assignment?.displayName ?? "."}
              </span>
            </div>
          );
        })}
      </div>
      <div className={styles.sweetheartSurface}>
        <div>
          <span>Sweetheart Table</span>
          <img
            src="/images/botanical.svg"
            alt=""
            className={styles.sweetheartFlowers}
          />
        </div>
      </div>
    </section>
  );
}

function TableDiagram({
  table,
  className,
  highlightedSeats,
}: {
  table: SeatingTableLayout;
  className: string;
  highlightedSeats: Map<string, SeatingAssignment>;
}) {
  const rowCount = Math.max(
    table.topPositions.length,
    table.bottomPositions.length
  );
  const isHighlighted = [...highlightedSeats.values()].some(
    (assignment) => assignment.tableNumber === table.tableNumber
  );

  return (
    <article
      aria-label={`Table ${table.tableNumber}`}
      className={`min-w-0 ${className} ${styles.tableDiagram} ${
        isHighlighted ? styles.focusedTable : ""
      }`}
    >
      <div className="grid grid-cols-[minmax(5rem,1fr)_minmax(3.5rem,0.65fr)_minmax(5rem,1fr)] gap-x-2">
        <div className="flex min-w-0 flex-col gap-1">
          {Array.from({ length: rowCount }, (_, index) => {
            const position = table.bottomPositions[index];

            return position === undefined ? (
              <div key={`left-empty-${index}`} className="h-9" />
            ) : (
              <SeatMarker
                key={`bottom-${position}`}
                tableNumber={table.tableNumber}
                seatSide="bottom"
                seatPosition={position}
                align="left"
                assignment={highlightedSeats.get(
                  getSeatKey(table.tableNumber, "bottom", position)
                )}
              />
            );
          })}
        </div>

        <div className={styles.tableSurface}>
          <img
            src="/images/botanical.svg"
            alt=""
            className={styles.tableFlowers}
          />
          <span>Table</span>
          <strong>#{table.tableNumber}</strong>
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          {Array.from({ length: rowCount }, (_, index) => {
            const position = table.topPositions[index];

            return position === undefined ? (
              <div key={`right-empty-${index}`} className="h-9" />
            ) : (
              <SeatMarker
                key={`top-${position}`}
                tableNumber={table.tableNumber}
                seatSide="top"
                seatPosition={position}
                align="right"
                assignment={highlightedSeats.get(
                  getSeatKey(table.tableNumber, "top", position)
                )}
              />
            );
          })}
        </div>
      </div>
    </article>
  );
}

function SeatMarker({
  tableNumber,
  seatSide,
  seatPosition,
  align,
  assignment,
}: {
  tableNumber: number;
  seatSide: SeatSide;
  seatPosition: number;
  align: "left" | "right";
  assignment?: SeatingAssignment;
}) {
  return (
    <div
      className={`flex h-9 min-w-0 items-center gap-1 ${
        align === "left" ? "flex-row-reverse" : "flex-row"
      }`}
    >
      <SeatCircle
        assignment={assignment}
        tableNumber={tableNumber}
        seatSide={seatSide}
        seatPosition={seatPosition}
      />
      <span
        className={`${styles.mapGuestName} ${
          align === "left" ? "text-right" : "text-left"
        } ${
          align === "left"
            ? styles.guestNameBeforeSeat
            : styles.guestNameAfterSeat
        } ${assignment ? styles.highlightedName : ""}`}
        style={{ visibility: assignment ? "visible" : "hidden" }}
      >
        <span>{assignment?.displayName ?? "."}</span>
      </span>
    </div>
  );
}

function SeatCircle({
  assignment,
  tableNumber,
  seatSide,
  seatPosition,
}: {
  assignment?: SeatingAssignment;
  tableNumber: number;
  seatSide: SeatSide;
  seatPosition: number;
}) {
  const ariaLabel = assignment
    ? `${assignment.displayName}, ${formatTableLabel(
        tableNumber
      )}, ${formatSeatLabel(tableNumber, seatSide, seatPosition)}`
    : `${formatTableLabel(tableNumber)}, ${formatSeatLabel(
        tableNumber,
        seatSide,
        seatPosition
      )}`;

  return (
    <div
      aria-label={ariaLabel}
      className={`${styles.seatCircle} ${
        assignment ? styles.highlightedSeat : ""
      }`}
    >
      {seatPosition}
    </div>
  );
}

