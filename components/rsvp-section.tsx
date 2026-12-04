"use client";

import React, { useState } from "react";
import { Check, Loader2 } from "lucide-react";

import { RSVP_DEADLINE_LABEL } from "@/lib/rsvp/deadline";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

type Guest = {
  id: string;
  name: string;
  dietaryRequirements?: string;
  attending?: boolean;
};

type RsvpStep = "code" | "guests" | "attending" | "submitted";

type AttendanceStatus = "pending" | "accepted" | "declined";

export function RsvpSection() {
  const [step, setStep] = useState<RsvpStep>("code");
  const [householdCode, setHouseholdCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [guests, setGuests] = useState<Guest[]>([]);
  const [attendanceStatus, setAttendanceStatus] = useState<Record<string, AttendanceStatus>>({});
  const [dietaryNotes, setDietaryNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  
  const { ref: sectionRef, isVisible: sectionVisible } = useScrollAnimation();

  const fetchHousehold = async (code: string) => {
    setIsLoading(true);
    setError("");
    
    try {
      const response = await fetch("/api/rsvp/lookup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        let errorMessage = "We could not find that invitation. Please check your code.";

        try {
          const payload = (await response.json()) as { error?: string };
          if (payload?.error) {
            errorMessage = payload.error;
          }
        } catch {
          // ignore json parsing errors
        }

        setError(errorMessage);
        return;
      }

      const payload = (await response.json()) as {
        household: { code: string; guests: Guest[]; message?: string | null };
      };
      const household = payload.household;

      if (!household?.guests?.length) {
        setError("We could not find that invitation. Please check your code.");
        return;
      }

      setGuests(household.guests);
      // Initialize attendance status for all guests
      const initialStatus: Record<string, AttendanceStatus> = {};
      const initialDietary: Record<string, string> = {};
      household.guests.forEach((guest) => {
        if (typeof guest.attending === "boolean") {
          initialStatus[guest.id] = guest.attending ? "accepted" : "declined";
        } else {
          initialStatus[guest.id] = "pending";
        }
        initialDietary[guest.id] = guest.dietaryRequirements || "";
      });
      setAttendanceStatus(initialStatus);
      setDietaryNotes(initialDietary);
      setMessage(household.message ?? "");
      setStep("guests");
    } catch {
      setError("We could not reach the RSVP service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (householdCode.trim()) {
      fetchHousehold(householdCode.trim());
    }
  };

  const setGuestStatus = (guestId: string, status: AttendanceStatus) => {
    setAttendanceStatus(prev => ({
      ...prev,
      [guestId]: status,
    }));
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if all guests have responded
    const pendingGuests = Object.values(attendanceStatus).filter(s => s === "pending").length;
    if (pendingGuests > 0) {
      setError("Please respond for all guests before submitting.");
      return;
    }
    
    setIsLoading(true);
    setError("");
    
    const rsvpData = {
      householdCode,
      guests: guests.map((guest) => ({
        id: guest.id,
        name: guest.name,
        attending: attendanceStatus[guest.id] === "accepted",
        dietaryRequirements: attendanceStatus[guest.id] === "accepted" ? dietaryNotes[guest.id] : null,
      })),
      message: message.trim() ? message.trim() : null,
    };

    try {
      const response = await fetch("/api/rsvp/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(rsvpData),
      });

      if (!response.ok) {
        let errorMessage = "We could not submit your RSVP. Please try again.";

        try {
          const payload = (await response.json()) as { error?: string };
          if (payload?.error) {
            errorMessage = payload.error;
          }
        } catch {
          // ignore json parsing errors
        }

        setError(errorMessage);
        return;
      }

      setStep("submitted");
    } catch {
      setError("We could not submit your RSVP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const attendingCount = Object.values(attendanceStatus).filter(s => s === "accepted").length;
  const declinedCount = Object.values(attendanceStatus).filter(s => s === "declined").length;
  const allDeclined = declinedCount === guests.length && guests.length > 0;

  return (
    <section 
      id="rsvp"
      ref={sectionRef}
      className="px-6 py-24"
      style={{ backgroundColor: "#4F5A2F" }}
    >
      <div className="mx-auto max-w-2xl text-center">
        {/* Section Header */}
        <p
          className={`mb-4 text-sm uppercase tracking-[0.3em] animate-on-scroll ${sectionVisible ? "visible" : ""}`}
          style={{ color: "#C3C6A4" }}
        >
          We hope you can make it
        </p>
        <h2
          className={`mb-6 font-serif text-4xl font-light md:text-5xl animate-on-scroll delay-100 ${sectionVisible ? "visible" : ""}`}
          style={{ color: "#FBF7F0" }}
        >
          RSVP
        </h2>
        <p 
          className={`mb-12 animate-on-scroll delay-200 ${sectionVisible ? "visible" : ""}`}
          style={{ color: "#C3C6A4" }}
        >
          Kindly respond by {RSVP_DEADLINE_LABEL}
        </p>

        {/* Step 1: Enter Invite Code */}
        {step === "code" && (
          <form onSubmit={handleCodeSubmit} className={`space-y-6 animate-fade-in ${sectionVisible ? "visible" : ""}`} style={{ transitionDelay: "300ms" }}>
            <div className="text-left">
              <label 
                htmlFor="householdCode"
                className="mb-2 block text-sm uppercase tracking-[0.15em]"
                style={{ color: "#C3C6A4" }}
              >
                Enter Your Invite Code
              </label>
              <input
                type="text"
                id="householdCode"
                value={householdCode}
                onChange={(e) => setHouseholdCode(e.target.value.toUpperCase())}
                placeholder="e.g. DEMO01"
                className="w-full border-b-2 bg-transparent px-0 py-3 text-lg uppercase tracking-wider outline-none transition-colors placeholder:normal-case placeholder:tracking-normal focus:border-white"
                style={{ 
                  color: "#FBF7F0", 
                  borderColor: "#8E9367",
                }}
                required
              />
              <p 
                className="mt-2 text-sm"
                style={{ color: "#8E9367" }}
              >
                You can find your code on your invitation
              </p>
              {error && (
                <p 
                  className="mt-3 text-sm"
                  style={{ color: "#A98B96" }}
                >
                  {error}
                </p>
              )}
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center px-12 py-4 text-sm uppercase tracking-[0.2em] transition-all duration-300 hover:scale-105 disabled:opacity-70 disabled:hover:scale-100"
                style={{
                  backgroundColor: "#FBF7F0",
                  color: "#4F5A2F",
                }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Looking up...
                  </>
                ) : (
                  "Find My Invitation"
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Guest List with Accept/Decline */}
        {step === "guests" && (
          <form onSubmit={handleRsvpSubmit} className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8 text-left">
            <div>
              <p 
                className="mb-6 text-center text-sm uppercase tracking-[0.15em]"
                style={{ color: "#C3C6A4" }}
              >
                Please respond for each guest
              </p>
              
              {error && (
                <p 
                  className="mb-4 text-center text-sm"
                  style={{ color: "#A98B96" }}
                >
                  {error}
                </p>
              )}
              
              <div className="space-y-4">
                {guests.map((guest) => {
                  const status = attendanceStatus[guest.id];
                  return (
                    <div 
                      key={guest.id}
                      className="rounded-lg p-5 transition-all duration-300"
                      style={{ 
                        backgroundColor: status === "accepted" 
                          ? "rgba(142, 147, 103, 0.3)" 
                          : status === "declined"
                          ? "rgba(169, 139, 150, 0.15)"
                          : "rgba(142, 147, 103, 0.1)",
                      }}
                    >
                      {/* Guest Name */}
                      <p 
                        className="mb-4 text-center font-serif text-xl"
                        style={{ color: "#FBF7F0" }}
                      >
                        {guest.name}
                      </p>
                      
                      {/* Accept / Decline Buttons */}
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setGuestStatus(guest.id, "accepted")}
                          className="flex-1 rounded-md py-3 text-sm uppercase tracking-[0.1em] transition-all duration-300"
                          style={{ 
                            backgroundColor: status === "accepted" ? "#FBF7F0" : "transparent",
                            color: status === "accepted" ? "#4F5A2F" : "#C3C6A4",
                            border: status === "accepted" ? "2px solid #FBF7F0" : "1px solid #8E9367",
                          }}
                        >
                          Joyfully Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => setGuestStatus(guest.id, "declined")}
                          className="flex-1 rounded-md py-3 text-sm uppercase tracking-[0.1em] transition-all duration-300"
                          style={{ 
                            backgroundColor: status === "declined" ? "rgba(169, 139, 150, 0.3)" : "transparent",
                            color: status === "declined" ? "#FBF7F0" : "#C3C6A4",
                            border: status === "declined" ? "2px solid #A98B96" : "1px solid rgba(142, 147, 103, 0.5)",
                          }}
                        >
                          Regretfully Decline
                        </button>
                      </div>
                      
                      {/* Dietary requirements field - only show if accepted */}
                      {status === "accepted" && (
                        <div className="mt-4">
                          <input
                            type="text"
                            value={dietaryNotes[guest.id]}
                            onChange={(e) => setDietaryNotes(prev => ({
                              ...prev,
                              [guest.id]: e.target.value,
                            }))}
                            placeholder="Dietary requirements (optional)"
                            className="w-full border-b bg-transparent px-0 py-2 text-sm outline-none transition-colors placeholder:opacity-60 focus:border-white"
                            style={{ 
                              color: "#FBF7F0", 
                              borderColor: "#8E9367",
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Message */}
            <div>
              <label 
                htmlFor="message"
                className="mb-2 block text-sm uppercase tracking-[0.15em]"
                style={{ color: "#C3C6A4" }}
              >
                A Note for the Couple (Optional)
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full border-b-2 bg-transparent px-0 py-3 text-lg outline-none transition-colors focus:border-white"
                style={{ 
                  color: "#FBF7F0", 
                  borderColor: "#8E9367",
                }}
              />
            </div>

            {/* Summary & Submit */}
            <div className="pt-4 text-center">
              <p 
                className="mb-6"
                style={{ color: "#C3C6A4" }}
              >
                {attendingCount > 0 && `${attendingCount} attending`}
                {attendingCount > 0 && declinedCount > 0 && " · "}
                {declinedCount > 0 && `${declinedCount} unable to attend`}
                {attendingCount === 0 && declinedCount === 0 && "Please respond for each guest"}
              </p>
              {error && (
                <p
                  className="mb-4 text-sm"
                  style={{ color: "#A98B96" }}
                >
                  {error}
                </p>
              )}
              
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setStep("code");
                    setHouseholdCode("");
                    setGuests([]);
                    setAttendanceStatus({});
                    setDietaryNotes({});
                    setMessage("");
                    setError("");
                  }}
                  className="px-8 py-3 text-sm uppercase tracking-[0.15em] transition-colors"
                  style={{
                    color: "#C3C6A4",
                    borderColor: "#8E9367",
                  }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center justify-center px-12 py-4 text-sm uppercase tracking-[0.2em] transition-all duration-300 hover:scale-105 disabled:opacity-70 disabled:hover:scale-100"
                  style={{
                    backgroundColor: "#FBF7F0",
                    color: "#4F5A2F",
                  }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit RSVP"
                  )}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation */}
        {step === "submitted" && (
          <div className="animate-in fade-in zoom-in-95 duration-500 space-y-6">
            <div 
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full"
              style={{ backgroundColor: "#8E9367" }}
            >
              <Check className="h-8 w-8" style={{ color: "#FBF7F0" }} />
            </div>
            <h3 
              className="font-serif text-2xl"
              style={{ color: "#FBF7F0" }}
            >
              Thank You!
            </h3>
            <p style={{ color: "#C3C6A4" }}>
              {allDeclined 
                ? "Your response has been received. We will miss you!" 
                : "Your RSVP has been received. We cannot wait to celebrate with you!"
              }
            </p>
            {attendingCount > 0 && (
              <p 
                className="text-sm"
                style={{ color: "#8E9367" }}
              >
                {attendingCount} {attendingCount === 1 ? "guest" : "guests"} confirmed attending
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

