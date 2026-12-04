import type { SeatSide } from "./types";

export type SeatingTableLayout = {
  tableNumber: number;
  topPositions: number[];
  bottomPositions: number[];
};

export const SWEETHEART_TABLE_NUMBER = 0;

export const SWEETHEART_TABLE_LAYOUT: SeatingTableLayout = {
  tableNumber: SWEETHEART_TABLE_NUMBER,
  topPositions: [1, 2],
  bottomPositions: [],
};

export const SEATING_TABLE_LAYOUTS: SeatingTableLayout[] = [
  {
    tableNumber: 1,
    topPositions: [1, 2, 3, 4],
    bottomPositions: [1, 2, 3, 4],
  },
  {
    tableNumber: 2,
    topPositions: [1, 2, 3, 4],
    bottomPositions: [5, 6, 7, 8],
  },
  {
    tableNumber: 3,
    topPositions: [1, 2, 3, 4],
    bottomPositions: [5, 6, 7, 8],
  },
  {
    tableNumber: 4,
    topPositions: [1, 2, 3, 4],
    bottomPositions: [7, 8, 9, 10, 11],
  },
  {
    tableNumber: 5,
    topPositions: [1, 2, 3, 4],
    bottomPositions: [5, 6, 7, 8],
  },
  {
    tableNumber: 6,
    topPositions: [1, 2, 3, 4],
    bottomPositions: [5, 6, 7, 8],
  },
];

export function getSeatKey(
  tableNumber: number,
  seatSide: SeatSide,
  seatPosition: number
) {
  return `${tableNumber}:${seatSide}:${seatPosition}`;
}

export function formatTableLabel(tableNumber: number) {
  return tableNumber === SWEETHEART_TABLE_NUMBER
    ? "Sweetheart Table"
    : `Table ${tableNumber}`;
}

export function formatSeatLabel(
  tableNumber: number,
  seatSide: SeatSide,
  seatPosition: number
) {
  if (tableNumber === SWEETHEART_TABLE_NUMBER) {
    return seatPosition === 1 ? "Groom seat" : "Bride seat";
  }

  // The demo renders the two logical sides as left and right.
  return `${seatSide === "top" ? "Right" : "Left"} seat ${seatPosition}`;
}

