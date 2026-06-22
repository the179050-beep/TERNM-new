export function FullPageLoader() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-white/80 backdrop-blur-sm">
      <img
        src="/load.svg"
        alt="تأميني"
        className="w-14 h-14 rounded-2xl object-contain"
      />
    </div>
  );
}
