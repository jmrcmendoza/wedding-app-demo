export type Guest = {
  id: string;
  name: string;
  dietaryRequirements?: string | null;
};

export type Household = {
  code: string;
  guests: Guest[];
};

export type HouseholdLookup = {
  code: string;
  guests: (Guest & { attending?: boolean })[];
  message?: string | null;
};

export type RsvpGuestResponse = {
  id: string;
  name: string;
  attending: boolean;
  dietaryRequirements?: string | null;
};

export type RsvpHouseholdResponse = {
  code: string;
  guests: RsvpGuestResponse[];
  message?: string | null;
  submittedAt: string;
};

export type PendingHousehold = {
  code: string;
  guests: Guest[];
};

export type RsvpSummary = {
  totalInvited: number;
  attending: number;
  declined: number;
  pending: number;
  dietary: Record<string, number>;
  messages: {
    household: string;
    message: string;
    submittedAt: string;
  }[];
};

export type RsvpSubmitPayload = {
  householdCode: string;
  guests: {
    id: string;
    attending: boolean;
    dietaryRequirements?: string | null;
  }[];
  message?: string | null;
};

export type RsvpSubmitResult = {
  submissionId: string;
  submittedAt: string;
};

