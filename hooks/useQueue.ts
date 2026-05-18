import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export function useQueue(eventId: Id<"events"> | undefined | null) {
  const router = useRouter();
  const joinQueue = useMutation(api.queue.joinQueue);
  const leaveQueue = useMutation(api.queue.leaveQueue);
  const queueEntry = useQuery(
    api.queue.getMyQueueEntry,
    eventId ? { eventId } : "skip"
  );
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (queueEntry?.status === "matched" && queueEntry.matchedSessionId) {
      router.push(`/session/${queueEntry.matchedSessionId}`);
    }
  }, [queueEntry, router]);

  const handleJoin = async () => {
    if (!eventId) return;
    setJoining(true);
    try {
      await joinQueue({ eventId });
    } catch (err) {
      console.error("Failed to join queue:", err);
      setJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!eventId) return;
    await leaveQueue({ eventId });
    setJoining(false);
  };

  return {
    inQueue: queueEntry?.status === "waiting",
    joining,
    handleJoin,
    handleLeave,
  };
}
