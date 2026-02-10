"use client";

import { useState } from "react";
import { Phone, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

interface CallButtonProps {
  donorId: string;
  donorName: string;
}

export default function CallButton({ donorId, donorName }: CallButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  const initiateCall = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/donors/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ donorId }),
      });

      console.log("i am here");
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to initiate call");
        return;
      }

      setIsCallActive(true);
      toast.success("Calling donor...");

      // Start timer
      const interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);

      // Store interval for cleanup
      (window as any).callInterval = interval;
    } catch (error) {
      toast.error("Call failed");
      console.error(error); //....
    } finally {
      setIsLoading(false);
    }
  };

  const endCall = () => {
    clearInterval((window as any).callInterval);
    setIsCallActive(false);
    setCallDuration(0);
    setIsOpen(false);
    toast.success("Call ended");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="gap-2 rounded-full bg-green-500 hover:bg-green-600"
        size="sm"
      >
        <Phone className="h-4 w-4" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen} >
        <DialogContent className="sm:max-w-sm z-9999">
          <DialogHeader>
            <DialogTitle>
              {isCallActive ? "Call in Progress" : "Call Donor"}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col items-center gap-6 py-8">
            {/* Donor Info */}
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">
                {donorName}
              </p>
              <p className="text-sm text-gray-500">
                {isCallActive ? "On call..." : "Ready to call"}
              </p>
            </div>

            {/* Call Duration */}
            {isCallActive && (
              <div className="text-3xl font-bold text-blue-600 font-mono">
                {formatTime(callDuration)}
              </div>
            )}

            {/* Call Button Status */}
            {!isCallActive ? (
              <Button
                onClick={initiateCall}
                disabled={isLoading}
                className="w-full gap-2 bg-green-600 hover:bg-green-700 h-12 text-base"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle className="h-5 w-5 animate-spin" />
                    Calling...
                  </>
                ) : (
                  <>
                    <Phone className="h-5 w-5" />
                    Start Call
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={endCall}
                className="w-full gap-2 bg-red-600 hover:bg-red-700 h-12 text-base"
              >
                <X className="h-5 w-5" />
                End Call
              </Button>
            )}

            {/* Privacy Notice */}
            <div className="text-xs text-gray-500 text-center bg-gray-50 p-3 rounded">
              Your privacy is protected. The actual phone number is not shared.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}