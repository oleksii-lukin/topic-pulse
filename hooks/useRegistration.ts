import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export function useRegistration(eventId: Id<"events"> | undefined | null) {
  const register = useMutation(api.eventRegistration.register);
  const withdraw = useMutation(api.eventRegistration.withdraw);
  const registration = useQuery(
    api.eventRegistration.getMyRegistration,
    eventId ? { eventId } : "skip"
  );
  const registrationCount = useQuery(
    api.eventRegistration.countByEvent,
    eventId ? { eventId } : "skip"
  );
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      await register({ eventId });
    } catch (err) {
      console.error("Failed to register:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      await withdraw({ eventId });
    } finally {
      setLoading(false);
    }
  };

  return {
    isRegistered: registration?.status === "registered",
    registrationCount: registrationCount ?? 0,
    loading,
    handleRegister,
    handleWithdraw,
  };
}
