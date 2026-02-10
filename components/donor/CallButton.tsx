"use client";

import { useState } from "react";
import { Phone, Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import type { Donor } from "@/types";

interface CallButtonProps {
    donor: Donor;
}

export default function CallButton({ donor }: CallButtonProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const sendSMSAlert = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/send-sms", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    to: "+977" + donor.phone,
                    message: `Blood needed! ${donor.bloodType} blood type required urgently. Please respond if you can help. contact: ${donor.phone}`,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                toast.error(data.error || "Failed to send SMS");
                return;
            }

            toast.success("SMS alert sent successfully!");
        } catch (error) {
            toast.error("Failed to send SMS");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Button
                onClick={() => setIsOpen(true)}
                className="gap-2 rounded-full bg-green-500 hover:bg-green-600"
                size="sm"
                title="View donor details"
            >
                <Eye className="h-4 w-4" />
            </Button>

            <Dialog open={isOpen} onOpenChange={setIsOpen} >
                <DialogContent className="sm:max-w-sm z-9999">
                    <DialogHeader>
                        <DialogTitle>Donor Details</DialogTitle>
                    </DialogHeader>

                    <div className="flex flex-col gap-6 py-4">
                        {/* Donor Info */}
                        <div className="space-y-4">
                            <div className="pb-4 border-b">
                                <p className="text-2xl font-bold text-gray-900">
                                    {donor.name}
                                </p>
                                <div className="mt-2 inline-block bg-red-100 px-3 py-1 rounded-full">
                                    <p className="text-sm font-bold text-red-600">
                                        {donor.bloodType}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase">Phone</p>
                                    <p className="text-sm text-gray-900">{donor.phone}</p>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase">Email</p>
                                    <p className="text-sm text-gray-900">{donor.email}</p>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase">Availability</p>
                                    <p className="text-sm text-gray-900">
                                        {donor.isAvailable ? "Available" : "Not Available"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* SMS Alert Button */}
                        <Button
                            onClick={sendSMSAlert}
                            disabled={isLoading}
                            className="w-full gap-2 bg-blue-600 hover:bg-blue-700 h-10"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Phone className="h-4 w-4" />
                                    Send SMS Alert
                                </>
                            )}
                        </Button>

                        {/* Privacy Notice */}
                        <div className="text-xs text-gray-500 text-center bg-gray-50 p-3 rounded">
                            Your privacy is protected. No personal details are shared with the donor.
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}