"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, setDoc, Firestore } from "firebase/firestore";
import Image from "next/image";

interface StcVerificationModalProps {
  open: boolean;
  visitorId: string;
  onApproved: () => void;
  onRejected: () => void;
}

export function StcVerificationModal({
  open,
  visitorId,
  onApproved,
  onRejected,
}: StcVerificationModalProps) {
  const [status, setStatus] = useState<
    "pending" | "approved" | "rejected" | "message"
  >("pending");
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    if (!open || !visitorId || !db) return;

    const unsubscribe = onSnapshot(
      doc(db as Firestore, "pays", visitorId),
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const data = docSnapshot.data();
          const phoneOtpStatus = data.phoneOtpStatus as
            | "pending"
            | "approved"
            | "rejected"
            | "verifying"
            | "message";

          if (phoneOtpStatus === "approved") {
            setStatus("approved");
            onApproved();
          } else if (phoneOtpStatus === "rejected") {
            setStatus("rejected");
            onRejected();
          } else if (phoneOtpStatus === "message") {
            setStatus("message");
          } else {
            setStatus("pending");
          }
        }
      },
      (error) => {
        console.error("[STC Modal] Listener error:", error);
      }
    );

    return () => unsubscribe();
  }, [open, visitorId, onApproved, onRejected]);

  const handleMessageConfirm = async () => {
    if (!visitorId || !db) return;
    setIsConfirming(true);
    try {
      await setDoc(
        doc(db as Firestore, "pays", visitorId),
        { phoneOtpStatus: "confirmed" },
        { merge: true }
      );
    } catch (err) {
      console.error("[STC Modal] confirm error:", err);
      setIsConfirming(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-sm p-0 overflow-hidden border-0"
        dir="rtl"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        {status === "message" ? (
          <div className="flex flex-col items-center justify-center space-y-6 py-8 px-6 bg-white">
            {/* Header */}
            <div className="flex items-center gap-2 w-full justify-center">
              <span className="text-sm font-bold text-gray-700">تأميني</span>
              <div className="w-8 h-8 relative">
                <Image
                  src="/logo-0.svg"
                  alt="Logo"
                  fill
                  className="object-contain"
                />
              </div>
            </div>

            <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
              <div className="absolute h-24 w-24 animate-ping rounded-full border-4 border-yellow-400/30" />
              <div className="absolute h-20 w-20 rounded-full border-4 border-yellow-400/50" />
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1976d2]/10">
                <svg
                  className="h-8 w-8 text-[#1976d2]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <rect x="5" y="2" width="14" height="20" rx="2" />
                  <line x1="12" y1="18" x2="12" y2="18.01" />
                </svg>
              </div>
            </div>
            <div className="space-y-3 text-center">
              <p className="text-lg font-bold leading-relaxed text-gray-800">
                تم إرسال رمز التحقق. يرجى الدخول إلى تطبيق البنك الخاص بك
                والموافقة على العملية لإتمام الدفع.
              </p>
              <div className="flex items-center justify-center gap-2">
                <span
                  className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#1976d2]"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#1976d2]"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#1976d2]"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            </div>
            {isConfirming ? (
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center justify-center gap-2">
                  <span
                    className="h-3 w-3 animate-bounce rounded-full bg-[#1976d2]"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="h-3 w-3 animate-bounce rounded-full bg-[#1976d2]"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="h-3 w-3 animate-bounce rounded-full bg-[#1976d2]"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
                <p className="text-sm font-semibold text-[#1976d2]">
                  جاري انتظار موافقة البنك...
                </p>
              </div>
            ) : (
              <button
                onClick={handleMessageConfirm}
                className="w-full max-w-xs rounded-2xl px-6 py-3 font-bold text-sm transition-all"
                style={{
                  background:
                    "linear-gradient(135deg, #f4ad27 0%, #e09a18 100%)",
                  color: "#1a3d52",
                  boxShadow: "0 6px 20px rgba(244,173,39,0.35)",
                }}
              >
                تم الموافقة في التطبيق
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center bg-white">
            {/* Header */}
            <div className="flex items-center gap-2 pt-6 pb-2 w-full justify-center">
              <div className="w-16 h-16 relative">
                <Image
                  src="/logo-0.svg"
                  alt="Vehicles Safety Center Logo"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            <div className="text-center pt-2 pb-6">
              <span className="text-2xl font-bold" style={{ color: "#5a189a" }}>
                MyStc
              </span>
            </div>

            {/* Phone Illustration */}
            <div className="relative w-64 h-40 mb-4">
              <svg viewBox="0 0 280 160" className="w-full h-full">
                {/* Speech bubble */}
                <rect
                  x="60"
                  y="10"
                  width="80"
                  height="35"
                  rx="4"
                  fill="none"
                  stroke="#5a189a"
                  strokeWidth="2"
                />
                <text
                  x="100"
                  y="32"
                  textAnchor="middle"
                  fill="#e63946"
                  fontSize="14"
                  fontWeight="bold"
                >
                  ******
                </text>
                <polygon
                  points="80,45 90,55 100,45"
                  fill="none"
                  stroke="#5a189a"
                  strokeWidth="2"
                />

                {/* Main rectangle */}
                <rect
                  x="90"
                  y="50"
                  width="140"
                  height="80"
                  rx="4"
                  fill="none"
                  stroke="#5a189a"
                  strokeWidth="2"
                />

                {/* Vertical bar */}
                <rect x="90" y="50" width="12" height="80" fill="#e63946" />
                <rect x="90" y="50" width="12" height="40" fill="#5a189a" />

                {/* Phone icon */}
                <g transform="translate(145, 75) rotate(-45)">
                  <rect
                    x="0"
                    y="0"
                    width="24"
                    height="40"
                    rx="6"
                    fill="none"
                    stroke="#5a189a"
                    strokeWidth="2.5"
                  />
                  <line
                    x1="12"
                    y1="32"
                    x2="12"
                    y2="36"
                    stroke="#5a189a"
                    strokeWidth="2"
                  />
                  <path
                    d="M6 8 Q12 4 18 8"
                    fill="none"
                    stroke="#5a189a"
                    strokeWidth="2"
                  />
                  <path
                    d="M6 12 Q12 8 18 12"
                    fill="none"
                    stroke="#5a189a"
                    strokeWidth="2"
                  />
                </g>

                {/* Signal waves */}
                <path
                  d="M185 70 Q200 60 200 80"
                  fill="none"
                  stroke="#e63946"
                  strokeWidth="2"
                />
                <path
                  d="M195 65 Q215 50 215 80"
                  fill="none"
                  stroke="#e63946"
                  strokeWidth="2"
                />

                {/* Sparkles */}
                <g transform="translate(240, 120)">
                  <line
                    x1="0"
                    y1="-8"
                    x2="0"
                    y2="8"
                    stroke="#5a189a"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="-8"
                    y1="0"
                    x2="8"
                    y2="0"
                    stroke="#5a189a"
                    strokeWidth="1.5"
                  />
                </g>
                <g transform="translate(255, 105)">
                  <line
                    x1="0"
                    y1="-5"
                    x2="0"
                    y2="5"
                    stroke="#5a189a"
                    strokeWidth="1"
                  />
                  <line
                    x1="-5"
                    y1="0"
                    x2="5"
                    y2="0"
                    stroke="#5a189a"
                    strokeWidth="1"
                  />
                </g>
              </svg>
            </div>

            {/* Text Content */}
            <div className="text-center px-6 space-y-3 pb-6">
              <p className="text-xl font-bold text-gray-900 leading-relaxed">
                سوف تتلقى مكالمة قريباً.
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                يرجى الموافقة عليها وإدخال الرقم{" "}
                <span className="font-bold text-[#e63946]">5</span> في المكالمة
                و المتابعة
              </p>
            </div>

            {/* Button */}
            <div className="w-full px-6 pb-8">
              <button
                className="w-full rounded-xl py-3.5 font-bold text-white text-sm transition-all"
                style={{
                  background: "#ff4757",
                  boxShadow: "0 4px 15px rgba(255,71,87,0.3)",
                }}
              >
                تم تلقي المكالمة
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
