export type SeatSide = "top" | "bottom";

export type SeatingAssignment = {
  guestName: string;
  displayName: string;
  tableNumber: number;
  seatSide: SeatSide;
  seatPosition: number;
};

export type SeatingLookup = {
  code: string;
  assignments: SeatingAssignment[];
};


